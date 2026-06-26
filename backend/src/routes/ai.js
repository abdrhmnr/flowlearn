import { Router } from 'express'
import Anthropic   from '@anthropic-ai/sdk'
import prisma      from '../lib/prisma.js'
import { auth }    from '../middleware/auth.js'

const router = Router()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

/* ── Road Map Generator ──────────────────────────── */
router.post('/roadmap', auth, async (req, res) => {
  const { skill, level, timeframe } = req.body
  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: `أنشئ خارطة طريق تعلم تفصيلية لـ "${skill}"
المستوى الحالي: ${level}
الإطار الزمني: ${timeframe}

أرجع JSON فقط بهذا الشكل بدون أي نص إضافي:
{
  "phases": [
    {
      "title": "اسم المرحلة",
      "duration": "مدة المرحلة",
      "steps": [
        { "title": "عنوان الخطوة", "done": false },
        ...
      ]
    }
  ]
}`
      }]
    })

    const text   = msg.content[0].text.replace(/```json|```/g,'').trim()
    const parsed = JSON.parse(text)
    res.json(parsed)
  } catch (e) {
    console.error('AI Roadmap error:', e.message)
    res.status(500).json({ error: e.message })
  }
})

/* ── AI Coach (daily suggestions) ───────────────── */
router.get('/coach', auth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where:{id:req.user.id} })
    const recentPomo = await prisma.pomodoroSession.count({
      where: { userId:req.user.id, createdAt:{ gte: new Date(Date.now()-7*86400000) } }
    })
    const recentTasks = await prisma.task.count({
      where: { userId:req.user.id, done:true, doneAt:{ gte: new Date(Date.now()-7*86400000) } }
    })

    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `أنت مدرب إنتاجية ذكي. المستخدم:
- الاسم: ${user.name}
- Streak: ${user.streak} يوم
- جلسات بومودورو هذا الأسبوع: ${recentPomo}
- مهام مكتملة هذا الأسبوع: ${recentTasks}
- هدف اليوم: ${user.todayGoal || 'لم يحدد'}

اكتب اقتراحاً تحفيزياً وعملياً واحداً لا يتجاوز جملتين. لا تستخدم عناوين أو نقاط.`
      }]
    })

    res.json({ message: msg.content[0].text })
  } catch (e) {
    res.json({ message: 'استمر في عملك الرائع! كل خطوة صغيرة تقربك من هدفك.' })
  }
})

/* ── Journal AI Analysis ─────────────────────────── */
router.post('/analyze-journal', auth, async (req, res) => {
  const { entryId } = req.body
  try {
    const entry = await prisma.journal.findFirst({ where:{id:entryId, userId:req.user.id} })
    if (!entry) return res.status(404).json({ error: 'Entry not found' })

    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      messages: [{
        role: 'user',
        content: `حلّل هذه اليومية وقدم ملاحظات مفيدة وبنّاءة في جملتين إلى ثلاث. كن إيجابياً ومشجعاً:

"${entry.content}"`
      }]
    })

    const analysis = msg.content[0].text
    await prisma.journal.update({ where:{id:entryId}, data:{ aiAnalysis: analysis } })
    res.json({ analysis })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

/* ── General AI Chat ─────────────────────────────── */
router.post('/chat', auth, async (req, res) => {
  const { messages, context } = req.body
  try {
    const user = await prisma.user.findUnique({ where:{id:req.user.id} })
    const system = `أنت مساعد FlowLearn الذكي. تساعد المستخدم على التعلم والإنتاجية.
المستخدم: ${user.name} | المستوى: ${user.level} | XP: ${user.xp}
كن مختصراً ومفيداً ومشجعاً دائماً.`

    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system,
      messages: messages.map(m => ({ role:m.role, content:m.content })),
    })

    res.json({ content: msg.content[0].text })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

export default router
