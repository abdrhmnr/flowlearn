// flashcards.js
import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { auth } from '../middleware/auth.js'
import { awardXP } from '../lib/xp.js'
const r1 = Router()
r1.get('/', auth, async(req,res) => { res.json(await prisma.flashcardDeck.findMany({where:{userId:req.user.id},include:{cards:true}})) })
r1.post('/', auth, async(req,res) => { res.status(201).json(await prisma.flashcardDeck.create({data:{...req.body,userId:req.user.id}})) })
r1.get('/due', auth, async(req,res) => { res.json(await prisma.flashcard.findMany({where:{deck:{userId:req.user.id},nextReview:{lte:new Date()}},include:{deck:true}})) })
r1.get('/:id/cards', auth, async(req,res) => { res.json(await prisma.flashcard.findMany({where:{deckId:req.params.id}})) })
r1.post('/:id/cards', auth, async(req,res) => { res.status(201).json(await prisma.flashcard.create({data:{...req.body,deckId:req.params.id}})) })
r1.patch('/cards/:id/review', auth, async(req,res) => {
  const {rating} = req.body
  const card = await prisma.flashcard.findUnique({where:{id:req.params.id}})
  let ease = card.ease, interval = card.interval
  if(rating==='again') { ease=Math.max(1.3,ease-0.2); interval=1 }
  else if(rating==='hard') { ease=Math.max(1.3,ease-0.15); interval=Math.ceil(interval*1.2) }
  else if(rating==='good') { interval=Math.ceil(interval*ease) }
  else { ease+=0.1; interval=Math.ceil(interval*ease*1.3) }
  const nextReview = new Date(Date.now()+interval*86400000)
  const updated = await prisma.flashcard.update({where:{id:req.params.id},data:{ease,interval,nextReview,reviews:{increment:1}}})
  await awardXP(req.user.id,5,'flashcard','🃏 مراجعة بطاقة','🃏')
  res.json(updated)
})
r1.delete('/:id', auth, async(req,res) => { await prisma.flashcardDeck.delete({where:{id:req.params.id}}); res.json({ok:true}) })
export { r1 as flashcardsRouter }

// habits.js
const r2 = Router()
r2.get('/', auth, async(req,res) => {
  const tod = new Date(); tod.setHours(0,0,0,0)
  res.json(await prisma.habit.findMany({where:{userId:req.user.id},include:{logs:{where:{date:{gte:tod}}}}}))
})
r2.post('/', auth, async(req,res) => { res.status(201).json(await prisma.habit.create({data:{...req.body,userId:req.user.id}})) })
r2.post('/:id/track', auth, async(req,res) => {
  const today = new Date(); today.setHours(0,0,0,0)
  const existing = await prisma.habitLog.findFirst({where:{habitId:req.params.id,date:{gte:today}}})
  if(existing) { await prisma.habitLog.delete({where:{id:existing.id}}); return res.json({tracked:false}) }
  await prisma.habitLog.create({data:{habitId:req.params.id}})
  await awardXP(req.user.id,15,'habit','💪 عادة يومية','💪')
  res.json({tracked:true})
})
r2.put('/:id', auth, async(req,res) => { res.json(await prisma.habit.update({where:{id:req.params.id},data:req.body})) })
r2.delete('/:id', auth, async(req,res) => { await prisma.habit.delete({where:{id:req.params.id}}); res.json({ok:true}) })
export { r2 as habitsRouter }

// youtube.js
const r3 = Router()
r3.get('/', auth, async(req,res) => { res.json(await prisma.youtubeItem.findMany({where:{userId:req.user.id},orderBy:{createdAt:'desc'}})) })
r3.post('/', auth, async(req,res) => { res.status(201).json(await prisma.youtubeItem.create({data:{...req.body,userId:req.user.id}})) })
r3.put('/:id', auth, async(req,res) => {
  const item = await prisma.youtubeItem.update({where:{id:req.params.id},data:{...req.body,watchedAt:req.body.watched?new Date():null}})
  if(req.body.watched) await awardXP(req.user.id,20,'youtube','🎬 فيديو مشاهد','🎬')
  res.json(item)
})
r3.delete('/:id', auth, async(req,res) => { await prisma.youtubeItem.delete({where:{id:req.params.id}}); res.json({ok:true}) })
export { r3 as youtubeRouter }

// kanban.js
const r4 = Router()
r4.get('/', auth, async(req,res) => { res.json(await prisma.kanbanBoard.findMany({where:{userId:req.user.id},include:{cards:{orderBy:{order:'asc'}}}})) })
r4.post('/', auth, async(req,res) => {
  const board = await prisma.kanbanBoard.create({data:{
    title:req.body.title, userId:req.user.id,
    columns:req.body.columns||['todo','inprogress','done']
  }})
  res.status(201).json(board)
})
r4.get('/:id', auth, async(req,res) => { res.json(await prisma.kanbanBoard.findFirst({where:{id:req.params.id,userId:req.user.id},include:{cards:true}})) })
r4.post('/:id/cards', auth, async(req,res) => {
  const {col,...rest} = req.body
  res.status(201).json(await prisma.kanbanCard.create({data:{...rest,columnId:col,boardId:req.params.id}}))
})
r4.patch('/:id/cards/:cid/move', auth, async(req,res) => {
  res.json(await prisma.kanbanCard.update({where:{id:req.params.cid},data:{columnId:req.body.col}}))
})
r4.delete('/:id/cards/:cid', auth, async(req,res) => { await prisma.kanbanCard.delete({where:{id:req.params.cid}}); res.json({ok:true}) })
export { r4 as kanbanRouter }

// projects.js
const r5 = Router()
r5.get('/', auth, async(req,res) => { res.json(await prisma.project.findMany({where:{userId:req.user.id},orderBy:{createdAt:'desc'}})) })
r5.post('/', auth, async(req,res) => { res.status(201).json(await prisma.project.create({data:{...req.body,userId:req.user.id}})) })
r5.put('/:id', auth, async(req,res) => { res.json(await prisma.project.update({where:{id:req.params.id},data:req.body})) })
r5.delete('/:id', auth, async(req,res) => { await prisma.project.delete({where:{id:req.params.id}}); res.json({ok:true}) })
export { r5 as projectsRouter }
