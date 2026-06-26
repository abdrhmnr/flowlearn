// friends.js
import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { auth } from '../middleware/auth.js'
export const friendsRouter = Router()
friendsRouter.get('/', auth, async(req,res) => {
  const fs = await prisma.friendship.findMany({ where:{OR:[{userAId:req.user.id},{userBId:req.user.id}],status:'accepted'}, include:{userA:{select:{id:true,name:true,username:true,xp:true,streak:true}},userB:{select:{id:true,name:true,username:true,xp:true,streak:true}}} })
  res.json(fs.map(f => f.userAId===req.user.id ? f.userB : f.userA))
})
friendsRouter.get('/pending', auth, async(req,res) => {
  const pending = await prisma.friendship.findMany({ where:{userBId:req.user.id,status:'pending'}, include:{userA:{select:{id:true,name:true,username:true}}} })
  res.json(pending.map(p=>({...p.userA,friendshipId:p.id})))
})
friendsRouter.get('/search', auth, async(req,res) => {
  const {q} = req.query
  if(!q||q.length<2) return res.json([])
  const users = await prisma.user.findMany({ where:{OR:[{username:{contains:q}},{name:{contains:q}}],NOT:{id:req.user.id}}, select:{id:true,name:true,username:true}, take:10 })
  res.json(users)
})
friendsRouter.post('/:id/add', auth, async(req,res) => {
  const existing = await prisma.friendship.findFirst({ where:{OR:[{userAId:req.user.id,userBId:req.params.id},{userAId:req.params.id,userBId:req.user.id}]} })
  if(existing) return res.status(409).json({error:'Already exists'})
  const f = await prisma.friendship.create({ data:{userAId:req.user.id,userBId:req.params.id,status:'pending'} })
  res.status(201).json(f)
})
friendsRouter.post('/:id/accept', auth, async(req,res) => {
  const f = await prisma.friendship.updateMany({ where:{id:req.params.id,userBId:req.user.id}, data:{status:'accepted'} })
  res.json(f)
})
friendsRouter.post('/:id/decline', auth, async(req,res) => {
  await prisma.friendship.deleteMany({ where:{id:req.params.id,userBId:req.user.id} })
  res.json({ok:true})
})
friendsRouter.delete('/:id', auth, async(req,res) => {
  await prisma.friendship.deleteMany({ where:{OR:[{userAId:req.user.id,userBId:req.params.id},{userAId:req.params.id,userBId:req.user.id}]} })
  res.json({ok:true})
})

// messages.js
export const messagesRouter = Router()
messagesRouter.get('/', auth, async(req,res) => {
  const msgs = await prisma.message.findMany({ where:{OR:[{senderId:req.user.id},{receiverId:req.user.id}]}, include:{sender:{select:{id:true,name:true,username:true}},receiver:{select:{id:true,name:true,username:true}}}, orderBy:{createdAt:'desc'} })
  const convMap = {}
  msgs.forEach(m => {
    const other = m.senderId===req.user.id ? m.receiver : m.sender
    if(!convMap[other.id]) convMap[other.id] = { user:other, lastMessage:m, unread:0 }
    if(m.receiverId===req.user.id && !m.read) convMap[other.id].unread++
  })
  res.json(Object.values(convMap))
})
messagesRouter.get('/:uid', auth, async(req,res) => {
  const msgs = await prisma.message.findMany({ where:{OR:[{senderId:req.user.id,receiverId:req.params.uid},{senderId:req.params.uid,receiverId:req.user.id}]}, orderBy:{createdAt:'asc'} })
  await prisma.message.updateMany({ where:{senderId:req.params.uid,receiverId:req.user.id,read:false}, data:{read:true} })
  res.json(msgs)
})
messagesRouter.post('/:uid', auth, async(req,res) => {
  const msg = await prisma.message.create({ data:{senderId:req.user.id,receiverId:req.params.uid,text:req.body.text} })
  res.status(201).json(msg)
})

// goals.js
export const goalsRouter = Router()
goalsRouter.get('/', auth, async(req,res) => {
  const {type} = req.query
  res.json(await prisma.goal.findMany({ where:{userId:req.user.id,...(type?{type}:{})}, orderBy:{createdAt:'desc'} }))
})
goalsRouter.post('/', auth, async(req,res) => { res.status(201).json(await prisma.goal.create({data:{...req.body,userId:req.user.id}})) })
goalsRouter.put('/:id', auth, async(req,res) => { res.json(await prisma.goal.update({where:{id:req.params.id},data:req.body})) })
goalsRouter.patch('/:id/complete', auth, async(req,res) => {
  const g = await prisma.goal.update({where:{id:req.params.id},data:{completed:true,completedAt:new Date()}})
  const {awardXP} = await import('../lib/xp.js')
  await awardXP(req.user.id, g.type==='monthly'?200:100, 'goal', `🎯 هدف مكتمل: ${g.title}`, '🎯')
  res.json(g)
})
goalsRouter.delete('/:id', auth, async(req,res) => { await prisma.goal.delete({where:{id:req.params.id}}); res.json({ok:true}) })

// study-rooms.js
export const studyRoomsRouter = Router()
studyRoomsRouter.get('/', auth, async(req,res) => {
  const rooms = await prisma.studyRoom.findMany({ include:{members:{include:{user:{select:{id:true,name:true}}}},_count:{select:{members:true}}}, orderBy:{createdAt:'desc'} })
  res.json(rooms.map(r=>({...r, memberCount:r._count.members})))
})
studyRoomsRouter.post('/', auth, async(req,res) => {
  const room = await prisma.studyRoom.create({ data:{name:req.body.name,creatorId:req.user.id,members:{create:{userId:req.user.id}}} })
  res.status(201).json(room)
})
studyRoomsRouter.get('/:id', auth, async(req,res) => {
  const room = await prisma.studyRoom.findUnique({ where:{id:req.params.id}, include:{members:{include:{user:{select:{id:true,name:true,username:true}}}}} })
  res.json(room)
})
studyRoomsRouter.post('/:id/join', auth, async(req,res) => {
  const existing = await prisma.studyRoomMember.findFirst({ where:{roomId:req.params.id,userId:req.user.id} })
  if(!existing) await prisma.studyRoomMember.create({data:{roomId:req.params.id,userId:req.user.id}})
  res.json({ok:true})
})
studyRoomsRouter.post('/:id/leave', auth, async(req,res) => {
  await prisma.studyRoomMember.deleteMany({ where:{roomId:req.params.id,userId:req.user.id} })
  res.json({ok:true})
})
