import { Router }  from 'express'
import prisma       from '../lib/prisma.js'
import { auth }    from '../middleware/auth.js'
import { awardXP } from '../lib/xp.js'
import Anthropic    from '@anthropic-ai/sdk'

const router = Router()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

router.get('/', auth, async (req,res) => {
  const entries = await prisma.journal.findMany({ where:{userId:req.user.id}, orderBy:{createdAt:'desc'} })
  res.json(entries)
})
router.post('/', auth, async (req,res) => {
  const entry = await prisma.journal.create({ data:{...req.body, userId:req.user.id} })
  await awardXP(req.user.id, 30, 'journal', '📔 كتابة يومية', '📔')
  res.status(201).json(entry)
})
router.get('/:id', auth, async (req,res) => {
  const e = await prisma.journal.findFirst({ where:{id:req.params.id,userId:req.user.id} })
  if(!e) return res.status(404).json({error:'Not found'})
  res.json(e)
})
router.put('/:id', auth, async (req,res) => {
  const e = await prisma.journal.update({ where:{id:req.params.id}, data:req.body })
  res.json(e)
})
router.delete('/:id', auth, async (req,res) => {
  await prisma.journal.delete({ where:{id:req.params.id} })
  res.json({ok:true})
})
router.post('/:id/analyze', auth, async (req,res) => {
  const entry = await prisma.journal.findFirst({ where:{id:req.params.id,userId:req.user.id} })
  if(!entry) return res.status(404).json({error:'Not found'})
  try {
    const msg = await client.messages.create({
      model:'claude-sonnet-4-20250514', max_tokens:300,
      messages:[{role:'user',content:`حلّل هذه اليومية في جملتين تحفيزيتين: "${entry.content.slice(0,500)}"`}]
    })
    const analysis = msg.content[0].text
    await prisma.journal.update({ where:{id:entry.id}, data:{aiAnalysis:analysis} })
    res.json({ analysis })
  } catch(e) { res.status(500).json({ error:e.message }) }
})

export default router
