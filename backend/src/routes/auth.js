import { Router }  from 'express'
import bcrypt       from 'bcryptjs'
import jwt          from 'jsonwebtoken'
import { z }        from 'zod'
import prisma       from '../lib/prisma.js'
import { auth }     from '../middleware/auth.js'
import { awardXP }  from '../lib/xp.js'

const router = Router()
const SECRET = process.env.JWT_SECRET || 'flowlearn_dev_secret_32chars_min!'

const sign = (id) => jwt.sign({ id }, SECRET, { expiresIn: '30d' })

/* Register */
router.post('/register', async (req, res) => {
  try {
    const body = z.object({
      name:     z.string().min(2),
      username: z.string().min(3).regex(/^[a-zA-Z0-9_]+$/),
      email:    z.string().email(),
      password: z.string().min(6),
    }).parse(req.body)

    const exists = await prisma.user.findFirst({
      where: { OR: [{ email: body.email }, { username: body.username }] }
    })
    if (exists) return res.status(409).json({ error: 'البريد أو اسم المستخدم مستخدم مسبقاً' })

    const hash = await bcrypt.hash(body.password, 10)
    const user = await prisma.user.create({
      data: { ...body, password: hash },
      select: safeFields,
    })

    res.status(201).json({ token: sign(user.id), user })
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors[0].message })
    res.status(500).json({ error: e.message })
  }
})

/* Login */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: 'بيانات غير صحيحة' })

    /* Update streak */
    const today    = new Date().toDateString()
    const lastDate = user.lastActiveDate?.toDateString()
    const yesterday= new Date(Date.now() - 86400000).toDateString()
    const newStreak = lastDate === yesterday ? user.streak + 1
                    : lastDate === today     ? user.streak
                    : 1

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { streak: newStreak, maxStreak: Math.max(user.maxStreak, newStreak), lastActiveDate: new Date() },
      select: safeFields,
    })

    if (newStreak > user.streak) await awardXP(user.id, 20, 'streak', '🔥 Streak يومي!')
    res.json({ token: sign(user.id), user: updated })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

/* Me */
router.get('/me', auth, async (req, res) => {
  const user = await prisma.user.findUnique({ where:{id:req.user.id}, select: safeFields })
  res.json(user)
})

/* Update profile */
router.patch('/profile', auth, async (req, res) => {
  try {
    const allowed = ['name','username','bio','avatar','links','profilePublic','language','theme','accent','todayGoal']
    const data = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)))
    const user = await prisma.user.update({ where:{id:req.user.id}, data, select: safeFields })
    res.json(user)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

/* Change password */
router.patch('/password', auth, async (req, res) => {
  try {
    const { current, newPass } = req.body
    const user = await prisma.user.findUnique({ where:{id:req.user.id} })
    if (!(await bcrypt.compare(current, user.password)))
      return res.status(400).json({ error: 'كلمة المرور الحالية غير صحيحة' })
    const hash = await bcrypt.hash(newPass, 10)
    await prisma.user.update({ where:{id:req.user.id}, data:{password:hash} })
    res.json({ ok: true })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

/* Daily Check-in */
router.post('/checkin', auth, async (req, res) => {
  try {
    const { goal, energy, sleep } = req.body
    const checkin = await prisma.checkIn.create({ data: { userId:req.user.id, goal, energy, sleep } })
    if (goal) await prisma.user.update({ where:{id:req.user.id}, data:{ todayGoal: goal } })
    await awardXP(req.user.id, 10, 'checkin', '☀️ تسجيل يومي')
    res.status(201).json(checkin)
  } catch (e) { res.status(500).json({ error: e.message }) }
})

const safeFields = {
  id:true,name:true,username:true,email:true,bio:true,avatar:true,
  level:true,xp:true,streak:true,maxStreak:true,todayGoal:true,
  profilePublic:true,links:true,theme:true,language:true,accent:true,
  lastActiveDate:true,createdAt:true
}

export default router
