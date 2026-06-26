import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Users2, Plus, Send, Timer, LogIn, LogOut, Wifi } from 'lucide-react'
import { io } from 'socket.io-client'
import toast from 'react-hot-toast'
import { studyRoomsAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'

export default function StudyWithMePage() {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const qc   = useQueryClient()

  const [activeRoom, setActiveRoom] = useState(null)
  const [messages,   setMessages]   = useState([])
  const [msgInput,   setMsgInput]   = useState('')
  const [creating,   setCreating]   = useState(false)
  const [roomName,   setRoomName]   = useState('')
  const [members,    setMembers]    = useState([])
  const socketRef = useRef(null)
  const msgEndRef  = useRef(null)

  const { data: rooms = [] } = useQuery({
    queryKey: ['study-rooms'],
    queryFn: () => studyRoomsAPI.list().then(r => r.data),
    refetchInterval: 10000,
  })

  const createMut = useMutation({
    mutationFn: () => studyRoomsAPI.create({ name: roomName }),
    onSuccess: (res) => {
      qc.invalidateQueries(['study-rooms'])
      toast.success('تم إنشاء الغرفة!')
      setCreating(false); setRoomName('')
      joinRoom(res.data)
    },
  })

  useEffect(() => {
    if (!activeRoom) return
    const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'
    const token = localStorage.getItem('fl_token')
    socketRef.current = io(`${BASE}/study`, { auth: { token }, query: { roomId: activeRoom.id } })
    const s = socketRef.current
    s.on('message',   (msg)  => setMessages(m => [...m, msg]))
    s.on('members',   (list) => setMembers(list))
    s.on('joined',    (u)    => toast(`${u.name} انضم للغرفة 👋`))
    s.on('left',      (u)    => toast(`${u.name} غادر الغرفة`))
    return () => { s.disconnect(); setMessages([]); setMembers([]) }
  }, [activeRoom])

  useEffect(() => { msgEndRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  const joinRoom = async (room) => {
    try {
      await studyRoomsAPI.join(room.id)
      setActiveRoom(room)
    } catch { toast.error(t('common.error')) }
  }

  const leaveRoom = async () => {
    if (!activeRoom) return
    await studyRoomsAPI.leave(activeRoom.id).catch(()=>{})
    socketRef.current?.disconnect()
    setActiveRoom(null); setMessages([]); setMembers([])
  }

  const sendMessage = () => {
    if (!msgInput.trim() || !socketRef.current) return
    socketRef.current.emit('message', { text: msgInput.trim() })
    setMsgInput('')
  }

  return (
    <div className="max-w-5xl mx-auto page-enter">
      <div className="flex items-center justify-between mb-5">
        <h1 className="section-title">{t('studyWith.title')}</h1>
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus size={16}/> {t('studyWith.createRoom')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Room list */}
        <div className="space-y-3">
          {rooms.map(room => (
            <div key={room.id}
              className={`card-hover p-4 ${activeRoom?.id===room.id?'border-primary-400 dark:border-primary-600':''}`}>
              <div className="flex items-start justify-between mb-2">
                <p className="text-sm font-semibold text-[--text]">{room.name}</p>
                <div className="flex items-center gap-1 text-emerald-500">
                  <Wifi size={11}/>
                  <span className="text-[10px]">{room.memberCount || 0}</span>
                </div>
              </div>
              <p className="text-xs text-[--text-3] mb-3">
                <Users2 size={11} className="inline me-1"/>{room.memberCount || 0} {t('studyWith.members')}
              </p>
              {activeRoom?.id === room.id ? (
                <button onClick={leaveRoom} className="btn-danger w-full text-xs py-1.5">
                  <LogOut size={13}/> {t('common.back')}
                </button>
              ) : (
                <button onClick={() => joinRoom(room)} className="btn-primary w-full text-xs py-1.5">
                  <LogIn size={13}/> {t('studyWith.joinRoom')}
                </button>
              )}
            </div>
          ))}

          {rooms.length === 0 && (
            <div className="empty-state py-10">
              <div className="empty-icon"><Users2 size={22}/></div>
              <p className="text-sm text-[--text-2]">{t('common.empty')}</p>
            </div>
          )}
        </div>

        {/* Active room */}
        <div className="md:col-span-2">
          {activeRoom ? (
            <div className="card flex flex-col h-[520px]">
              {/* Room header */}
              <div className="flex items-center justify-between p-4 border-b border-[--border]">
                <div>
                  <p className="text-sm font-bold text-[--text]">{activeRoom.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {members.map(m => (
                      <div key={m.id} title={m.name}
                        className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-[9px] font-bold text-primary-600 dark:text-primary-400">
                        {m.name?.[0]}
                      </div>
                    ))}
                    <span className="text-xs text-[--text-3]">{members.length} {t('studyWith.online')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"/>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">{t('studyWith.studying')}</span>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m, i) => {
                  const isMe = m.userId === user?.id
                  return (
                    <div key={i} className={`flex gap-2 ${isMe?'flex-row-reverse':''}`}>
                      <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-[10px] font-bold text-primary-600 dark:text-primary-400 flex-shrink-0">
                        {m.userName?.[0]}
                      </div>
                      <div className={`max-w-[70%] ${isMe?'items-end':'items-start'} flex flex-col gap-0.5`}>
                        {!isMe && <p className="text-[10px] text-[--text-3]">{m.userName}</p>}
                        <div className={`px-3 py-2 rounded-2xl text-sm ${
                          isMe
                            ? 'bg-primary-600 text-white rounded-te-none'
                            : 'bg-[--bg-2] text-[--text] rounded-ts-none'
                        }`}>
                          {m.text}
                        </div>
                      </div>
                    </div>
                  )
                })}
                {messages.length === 0 && (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-[--text-3]">ابدأ المحادثة 👋</p>
                  </div>
                )}
                <div ref={msgEndRef}/>
              </div>

              {/* Input */}
              <div className="p-3 border-t border-[--border] flex gap-2">
                <input
                  value={msgInput}
                  onChange={e=>setMsgInput(e.target.value)}
                  onKeyDown={e=>e.key==='Enter'&&sendMessage()}
                  className="input flex-1"
                  placeholder={t('studyWith.sendMsg')}
                />
                <button onClick={sendMessage} disabled={!msgInput.trim()} className="btn-primary px-3">
                  <Send size={15}/>
                </button>
              </div>
            </div>
          ) : (
            <div className="card flex items-center justify-center h-[520px]">
              <div className="text-center">
                <Users2 size={40} className="text-[--text-3] mx-auto mb-3"/>
                <p className="text-sm text-[--text-2]">انضم لغرفة أو أنشئ غرفة جديدة</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create modal */}
      {creating && (
        <div className="modal-overlay" onClick={()=>setCreating(false)}>
          <div className="modal-box max-w-sm" onClick={e=>e.stopPropagation()}>
            <h3 className="text-base font-bold text-[--text] mb-4">{t('studyWith.createRoom')}</h3>
            <label className="input-label">{t('studyWith.roomName')}</label>
            <input value={roomName} onChange={e=>setRoomName(e.target.value)} className="input mb-4"
              placeholder="مثال: دراسة React معاً..." onKeyDown={e=>e.key==='Enter'&&roomName.trim()&&createMut.mutate()} />
            <div className="flex gap-2">
              <button onClick={()=>setCreating(false)} className="btn-secondary flex-1">{t('common.cancel')}</button>
              <button onClick={()=>createMut.mutate()} disabled={!roomName.trim()||createMut.isPending} className="btn-primary flex-1">
                {createMut.isPending ? t('common.loading') : t('common.create')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
