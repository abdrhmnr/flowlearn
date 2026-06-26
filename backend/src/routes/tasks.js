import { Router } from 'express'
import prisma      from '../lib/prisma.js'
import { auth }   from '../middleware/auth.js'
import { awardXP }from '../lib/xp.js'

const router = Router()

router.post('/', auth, async (req,res) => {
  const task = await prisma.task.create({ data:{...req.body, userId:req.user.id} })
  res.status(201).json(task)
})
router.get('/today', auth, async (req,res) => {
  const start = new Date(); start.setHours(0,0,0,0)
  const tasks = await prisma.task.findMany({ where:{userId:req.user.id, dueDate:{gte:start}}, orderBy:{createdAt:'desc'} })
  res.json(tasks)
})
router.put('/:id', auth, async (req,res) => {
  const task = await prisma.task.update({ where:{id:req.params.id}, data:req.body })
  res.json(task)
})
router.patch('/:id/complete', auth, async (req,res) => {
  const task = await prisma.task.findUnique({ where:{id:req.params.id} })
  const done = !task.done
  const updated = await prisma.task.update({ where:{id:req.params.id}, data:{done, doneAt:done?new Date():null} })
  if (done) await awardXP(req.user.id, 25, 'task', `✅ ${task.title}`, '✅')
  res.json(updated)
})
router.delete('/:id', auth, async (req,res) => {
  await prisma.task.delete({ where:{id:req.params.id} })
  res.json({ok:true})
})

export default router
