import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Brain, Plus, RotateCcw, Layers, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { flashcardsAPI } from '../lib/api'

export default function FlashcardsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [view,     setView]    = useState('decks')  // decks | review | newDeck | newCard
  const [deck,     setDeck]    = useState(null)
  const [cardIdx,  setCardIdx] = useState(0)
  const [flipped,  setFlipped] = useState(false)
  const [newDeck,  setNewDeck] = useState({ title:'', color:'#8b5cf6' })
  const [newCard,  setNewCard] = useState({ front:'', back:'' })

  const { data: decks = [] } = useQuery({ queryKey:['decks'], queryFn:()=>flashcardsAPI.decks().then(r=>r.data) })
  const { data: due   = [] } = useQuery({ queryKey:['due'],   queryFn:()=>flashcardsAPI.due().then(r=>r.data) })

  const createDeckMut = useMutation({ mutationFn:()=>flashcardsAPI.addDeck(newDeck), onSuccess:()=>{ qc.invalidateQueries(['decks']); setView('decks'); setNewDeck({title:'',color:'#8b5cf6'}) } })
  const createCardMut = useMutation({ mutationFn:()=>flashcardsAPI.addCard(deck?.id, newCard), onSuccess:()=>{ qc.invalidateQueries(['decks']); setView('decks'); setNewCard({front:'',back:''}) } })
  const reviewMut     = useMutation({ mutationFn:({id,r})=>flashcardsAPI.review(id,{rating:r}), onSuccess:()=>{ qc.invalidateQueries(['due']); setFlipped(false); setCardIdx(i=>i+1) } })

  const card = due[cardIdx]

  if (view === 'review') return (
    <div className="max-w-lg mx-auto space-y-6 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t('flashcards.dueToday')}: {due.length}</h1>
        <button onClick={()=>setView('decks')} className="btn-ghost">{t('common.back')}</button>
      </div>

      {!card || cardIdx >= due.length ? (
        <div className="card p-10 text-center">
          <span className="text-4xl block mb-4">🎉</span>
          <h2 className="text-xl font-bold text-[--text] mb-2">انتهيت من المراجعة!</h2>
          <p className="text-sm text-[--text-2] mb-6">راجعت {Math.min(cardIdx, due.length)} بطاقة اليوم</p>
          <button onClick={()=>{setView('decks');setCardIdx(0)}} className="btn-primary">{t('common.done')}</button>
        </div>
      ) : (
        <>
          <div className="text-xs text-[--text-3] text-center">{cardIdx+1} / {due.length}</div>
          <div className="progress"><div className="progress-fill" style={{width:`${(cardIdx/due.length)*100}%`}}/></div>

          <div className="card p-8 min-h-[280px] flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-card-hover transition-all"
            onClick={()=>setFlipped(v=>!v)}>
            <p className="text-xs text-[--text-3] mb-4 uppercase tracking-wide">
              {flipped ? t('flashcards.back') : t('flashcards.front')}
            </p>
            <p className="text-xl font-medium text-[--text] leading-relaxed">
              {flipped ? card.back : card.front}
            </p>
            {!flipped && <p className="text-xs text-[--text-3] mt-6">{t('flashcards.flip')} ↓</p>}
          </div>

          {flipped && (
            <div className="grid grid-cols-4 gap-2 animate-slide-up">
              {[
                { r:'again', l:t('flashcards.again'), c:'btn-danger' },
                { r:'hard',  l:t('flashcards.hard'),  c:'btn-secondary' },
                { r:'good',  l:t('flashcards.good'),  c:'btn-secondary' },
                { r:'easy',  l:t('flashcards.easy'),  c:'btn-primary' },
              ].map(b=>(
                <button key={b.r} onClick={()=>reviewMut.mutate({id:card.id,r:b.r})} className={`${b.c} py-3`}>{b.l}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t('flashcards.title')}</h1>
        <div className="flex gap-2">
          {due.length > 0 && (
            <button onClick={()=>setView('review')} className="btn-primary gap-2">
              <RotateCcw size={15}/> {t('flashcards.dueToday')} ({due.length})
            </button>
          )}
          <button onClick={()=>setView('newDeck')} className="btn-secondary gap-2">
            <Plus size={15}/> {t('flashcards.newDeck')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {decks.map(d=>(
          <div key={d.id} className="card-hover p-5"
            onClick={()=>{setDeck(d);setView('newCard')}}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:d.color+'22'}}>
                <Layers size={20} style={{color:d.color}}/>
              </div>
              <div>
                <p className="text-sm font-semibold text-[--text]">{d.title}</p>
                <p className="text-xs text-[--text-3]">{d.cards?.length||0} بطاقة</p>
              </div>
              <ChevronRight size={14} className="text-[--text-3] ms-auto"/>
            </div>
            <div className="progress">
              <div className="progress-fill" style={{width:'60%'}}/>
            </div>
          </div>
        ))}
      </div>

      {decks.length===0 && (
        <div className="empty-state">
          <div className="empty-icon"><Brain size={22}/></div>
          <p className="empty-title">{t('common.empty')}</p>
        </div>
      )}

      {view==='newDeck' && (
        <div className="modal-overlay" onClick={()=>setView('decks')}>
          <div className="modal-box max-w-sm" onClick={e=>e.stopPropagation()}>
            <h3 className="text-base font-bold text-[--text] mb-4">{t('flashcards.newDeck')}</h3>
            <input value={newDeck.title} onChange={e=>setNewDeck(d=>({...d,title:e.target.value}))} className="input mb-4" placeholder="عنوان المجموعة"/>
            <div className="flex gap-2 mb-4">
              {['#8b5cf6','#10b981','#f59e0b','#ef4444','#3b82f6'].map(c=>(
                <button key={c} onClick={()=>setNewDeck(d=>({...d,color:c}))}
                  className={`w-8 h-8 rounded-lg border-2 transition-all ${newDeck.color===c?'scale-125 border-white':'border-transparent'}`}
                  style={{background:c}}/>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={()=>setView('decks')} className="btn-secondary flex-1">{t('common.cancel')}</button>
              <button onClick={()=>createDeckMut.mutate()} disabled={!newDeck.title} className="btn-primary flex-1">{t('common.create')}</button>
            </div>
          </div>
        </div>
      )}

      {view==='newCard' && (
        <div className="modal-overlay" onClick={()=>setView('decks')}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <h3 className="text-base font-bold text-[--text] mb-4">{t('flashcards.addCard')} — {deck?.title}</h3>
            <label className="input-label">{t('flashcards.front')}</label>
            <textarea value={newCard.front} onChange={e=>setNewCard(c=>({...c,front:e.target.value}))} className="input h-24 resize-none mb-3" placeholder="السؤال أو المصطلح..."/>
            <label className="input-label">{t('flashcards.back')}</label>
            <textarea value={newCard.back} onChange={e=>setNewCard(c=>({...c,back:e.target.value}))} className="input h-24 resize-none mb-4" placeholder="الإجابة أو الشرح..."/>
            <div className="flex gap-2">
              <button onClick={()=>setView('decks')} className="btn-secondary flex-1">{t('common.cancel')}</button>
              <button onClick={()=>createCardMut.mutate()} disabled={!newCard.front||!newCard.back} className="btn-primary flex-1">{t('common.add')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
