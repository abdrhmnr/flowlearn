// pomodoro.js
import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { auth } from '../middleware/auth.js'
import { awardXP } from '../lib/xp.js'

export const pomodoroRouter = Router()
pomodoroRouter.post('/complete', auth, async (req,res) => {
  const sess = await prisma.pomodoroSession.create({ data:{...req.body, userId:req.user.id} })
  if (req.body.type==='focus') await awardXP(req.user.id,50,'pomodoro','🍅 جلسة تركيز','🍅')
  res.status(201).json(sess)
})
pomodoroRouter.get('/today', auth, async (req,res) => {
  const start = new Date(); start.setHours(0,0,0,0)
  const sessions = await prisma.pomodoroSession.findMany({ where:{userId:req.user.id,createdAt:{gte:start}}, orderBy:{createdAt:'asc'} })
  const timeline = {}
  sessions.filter(s=>s.type==='focus').forEach(s => {
    const h = new Date(s.createdAt).getHours()
    timeline[h] = (timeline[h]||0)+1
  })
  res.json({ sessions:sessions.filter(s=>s.type==='focus').length, minutes:sessions.reduce((a,s)=>a+s.minutes,0), streak:0, timeline })
})
pomodoroRouter.get('/stats', auth, async (req,res) => {
  const total = await prisma.pomodoroSession.aggregate({ _sum:{minutes:true}, where:{userId:req.user.id,type:'focus'} })
  res.json({ totalMinutes:total._sum.minutes||0 })
})
