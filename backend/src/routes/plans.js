// ═══════════════════════════════════════════════
// plans.js
// ═══════════════════════════════════════════════
import { Router } from 'express'
import prisma      from '../lib/prisma.js'
import { auth }   from '../middleware/auth.js'
import { awardXP }from '../lib/xp.js'

export const plansRouter = Router()

plansRouter.get('/', auth, async (req,res) => {
  const plans = await prisma.plan.findMany({ where:{userId:req.user.id}, include:{groups:{include:{tasks:{orderBy:{createdAt:'asc'}}}}}, orderBy:{createdAt:'desc'} })
  res.json(plans)
})
plansRouter.post('/', auth, async (req,res) => {
  const plan = await prisma.plan.create({ data:{...req.body, userId:req.user.id} })
  await awardXP(req.user.id,50,'plan',`📚 خطة جديدة: ${plan.title}`)
  res.status(201).json(plan)
})
plansRouter.get('/:id', auth, async (req,res) => {
  const plan = await prisma.plan.findFirst({ where:{id:req.params.id,userId:req.user.id}, include:{groups:{include:{tasks:true}}} })
  if(!plan) return res.status(404).json({error:'Not found'})
  res.json(plan)
})
plansRouter.put('/:id', auth, async (req,res) => {
  const plan = await prisma.plan.update({ where:{id:req.params.id}, data:req.body })
  res.json(plan)
})
plansRouter.delete('/:id', auth, async (req,res) => {
  await prisma.plan.delete({ where:{id:req.params.id} })
  res.json({ok:true})
})
plansRouter.post('/:id/groups', auth, async (req,res) => {
  const group = await prisma.planGroup.create({ data:{...req.body, planId:req.params.id} })
  res.status(201).json(group)
})
plansRouter.put('/:id/groups/:gid', auth, async (req,res) => {
  const group = await prisma.planGroup.update({ where:{id:req.params.gid}, data:req.body })
  res.json(group)
})
plansRouter.delete('/:id/groups/:gid', auth, async (req,res) => {
  await prisma.planGroup.delete({ where:{id:req.params.gid} })
  res.json({ok:true})
})
