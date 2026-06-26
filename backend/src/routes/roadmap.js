import { Router } from 'express'
import prisma      from '../lib/prisma.js'
import { auth }   from '../middleware/auth.js'
import { awardXP }from '../lib/xp.js'
import fetch       from 'node-fetch'
import Anthropic   from '@anthropic-ai/sdk'

const router = Router()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

router.get('/', auth, async (req, res) => {
  const maps = await prisma.roadmap.findMany({ where:{userId:req.user.id}, orderBy:{createdAt:'desc'} })
  res.json(maps)
})

router.post('/generate', auth, async (req, res) => {
  const { skill, level, timeframe } = req.body
  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2500,
      messages: [{ role:'user', content:
        `Create a detailed learning roadmap for "${skill}". Level: ${level}. Timeframe: ${timeframe}.
Return ONLY valid JSON, no markdown, no explanation:
{"phases":[{"title":"Phase name","duration":"Duration","steps":[{"title":"Step title","done":false}]}]}`
      }]
    })

    const text = msg.content[0].text.replace(/```json|```/g,'').trim()
    const { phases } = JSON.parse(text)

    const map = await prisma.roadmap.create({
      data: { userId:req.user.id, skill, level, timeframe, phases }
    })
    await awardXP(req.user.id, 100, 'roadmap', `🗺️ خريطة طريق: ${skill}`)
    res.status(201).json(map)
  } catch(e) {
    res.status(500).json({ error: e.message })
  }
})

router.get('/:id', auth, async (req, res) => {
  const map = await prisma.roadmap.findFirst({ where:{id:req.params.id, userId:req.user.id} })
  if (!map) return res.status(404).json({ error:'Not found' })
  res.json(map)
})

router.put('/:id', auth, async (req, res) => {
  const map = await prisma.roadmap.update({ where:{id:req.params.id}, data:req.body })
  res.json(map)
})

router.delete('/:id', auth, async (req, res) => {
  await prisma.roadmap.delete({ where:{id:req.params.id} })
  res.json({ ok:true })
})

export default router
