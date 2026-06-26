import { Router } from 'express'
import prisma      from '../lib/prisma.js'
import { auth }   from '../middleware/auth.js'

const router = Router()

router.get('/', auth, async (req, res) => {
  try {
    const uid  = req.user.id
    const now  = new Date()
    const tod  = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const week = new Date(now - 7 * 86400000)

    const [user, pomosToday, pomosWeek, tasksToday, tasksWeek, habits, journals, streak] = await Promise.all([
      prisma.user.findUnique({ where:{id:uid}, select:{xp:true,level:true,streak:true,maxStreak:true} }),
      prisma.pomodoroSession.findMany({ where:{userId:uid, createdAt:{gte:tod}, type:'focus'} }),
      prisma.pomodoroSession.findMany({ where:{userId:uid, createdAt:{gte:week}, type:'focus'} }),
      prisma.task.count({ where:{userId:uid, done:true, doneAt:{gte:tod}} }),
      prisma.task.count({ where:{userId:uid, done:true, doneAt:{gte:week}} }),
      prisma.habit.findMany({ where:{userId:uid}, include:{logs:{where:{date:{gte:tod}}}} }),
      prisma.journal.count({ where:{userId:uid} }),
      prisma.user.findUnique({ where:{id:uid}, select:{streak:true,maxStreak:true} }),
    ])

    const minsToday = pomosToday.reduce((s,p) => s + p.minutes, 0)
    const minsWeek  = pomosWeek.reduce((s,p)  => s + p.minutes, 0)

    /* Focus Quality Score: weighted formula */
    const sessScore  = Math.min(pomosToday.length * 12, 40)
    const taskScore  = Math.min(tasksToday * 10, 30)
    const streakScore= Math.min((streak?.streak || 0) * 2, 20)
    const habitScore = Math.min(habits.filter(h=>h.logs.length>0).length * 5, 10)
    const focusScore = sessScore + taskScore + streakScore + habitScore

    /* Timeline: sessions per hour */
    const timeline = {}
    pomosToday.forEach(p => {
      const h = new Date(p.createdAt).getHours()
      timeline[h] = (timeline[h] || 0) + 1
    })

    /* Recent activity */
    const recentTasks = await prisma.task.findMany({
      where:{userId:uid, done:true}, orderBy:{doneAt:'desc'}, take:5, select:{title:true,doneAt:true}
    })

    const recentActivity = recentTasks.map(t => ({
      description: `✅ ${t.title}`,
      time: formatRelative(t.doneAt),
    }))

    res.json({
      focusScore,
      hoursToday:    +(minsToday / 60).toFixed(1),
      hoursWeek:     +(minsWeek  / 60).toFixed(1),
      totalHours:    +(minsWeek  / 60).toFixed(0),
      tasksToday,
      tasksWeek,
      sessions:      pomosToday.length,
      xp:            user?.xp || 0,
      level:         user?.level || 1,
      streak:        user?.streak || 0,
      maxStreak:     user?.maxStreak || 0,
      journalCount:  journals,
      timeline,
      recentActivity,
    })
  } catch(e) { res.status(500).json({ error:e.message }) }
})

router.get('/weekly', auth, async (req, res) => {
  try {
    const uid  = req.user.id
    const days = Array.from({length:7}, (_,i) => {
      const d = new Date(); d.setDate(d.getDate()-i); return d
    }).reverse()

    const data = await Promise.all(days.map(async d => {
      const start = new Date(d.getFullYear(),d.getMonth(),d.getDate())
      const end   = new Date(start.getTime()+86400000)
      const [pomos,tasks] = await Promise.all([
        prisma.pomodoroSession.aggregate({ _sum:{minutes:true}, where:{userId:uid,createdAt:{gte:start,lt:end},type:'focus'} }),
        prisma.task.count({ where:{userId:uid,done:true,doneAt:{gte:start,lt:end}} }),
      ])
      return { date:start.toISOString(), hours:+((pomos._sum.minutes||0)/60).toFixed(1), tasks }
    }))

    res.json(data)
  } catch(e) { res.status(500).json({ error:e.message }) }
})

router.get('/focus', auth, async (req, res) => {
  try {
    const uid = req.user.id
    const tod = new Date(); tod.setHours(0,0,0,0)
    const sessions = await prisma.pomodoroSession.findMany({
      where:{userId:uid, createdAt:{gte:tod}},
      orderBy:{createdAt:'asc'}
    })
    res.json({ sessions: sessions.length, minutes: sessions.reduce((s,p)=>s+p.minutes,0) })
  } catch(e) { res.status(500).json({ error:e.message }) }
})

function formatRelative(date) {
  if (!date) return ''
  const diff = Date.now() - new Date(date).getTime()
  if (diff < 60000)      return 'الآن'
  if (diff < 3600000)    return `منذ ${Math.floor(diff/60000)} دقيقة`
  if (diff < 86400000)   return `منذ ${Math.floor(diff/3600000)} ساعة`
  return `منذ ${Math.floor(diff/86400000)} يوم`
}

export default router
