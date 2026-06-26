import { Router } from 'express'
import prisma      from '../lib/prisma.js'
import { auth }   from '../middleware/auth.js'

const router = Router()

const ACHIEVEMENTS = [
  { id:'first_pomo',    title:'أول بومودورو!',       desc:'أكمل جلسة تركيز أولى',     type:'pomodoro', emoji:'🍅', xp:50  },
  { id:'streak_7',      title:'أسبوع متواصل',        desc:'7 أيام دراسة متواصلة',     type:'streak',   emoji:'🔥', xp:100 },
  { id:'streak_30',     title:'شهر متواصل',          desc:'30 يوم دراسة متواصلة',    type:'streak',   emoji:'🏆', xp:500 },
  { id:'tasks_10',      title:'منجز',                desc:'أكمل 10 مهام',             type:'task',     emoji:'✅', xp:75  },
  { id:'tasks_100',     title:'آلة الإنجاز',         desc:'أكمل 100 مهمة',            type:'task',     emoji:'⚡', xp:300 },
  { id:'xp_1000',       title:'ألف نقطة',            desc:'اجمع 1000 XP',             type:'xp',       emoji:'💫', xp:100 },
  { id:'xp_10000',      title:'عاشر الآلاف',         desc:'اجمع 10,000 XP',           type:'xp',       emoji:'🌟', xp:500 },
  { id:'roadmap_1',     title:'رسّام الطرق',         desc:'أنشئ خارطة طريق أولى',    type:'plan',     emoji:'🗺️', xp:100 },
  { id:'journal_7',     title:'كاتب منتظم',          desc:'اكتب يوميات 7 أيام',      type:'plan',     emoji:'📔', xp:150 },
  { id:'flashcard_50',  title:'مراجع متميز',         desc:'راجع 50 بطاقة',            type:'plan',     emoji:'🃏', xp:100 },
  { id:'friends_5',     title:'اجتماعي',             desc:'أضف 5 أصدقاء',            type:'plan',     emoji:'👥', xp:75  },
  { id:'level_5',       title:'مستوى 5',             desc:'بلغ المستوى 5',            type:'xp',       emoji:'⭐', xp:200 },
  { id:'level_10',      title:'محترف',               desc:'بلغ المستوى 10',           type:'xp',       emoji:'🎖️',xp:500 },
]

router.get('/me', auth, async (req, res) => {
  const user = await prisma.user.findUnique({ where:{id:req.user.id}, select:{xp:true,level:true,streak:true} })
  res.json(user)
})

router.get('/achievements', auth, async (req, res) => {
  const uid = req.user.id
  const unlocked = await prisma.userAchievement.findMany({ where:{userId:uid} })
  const unlockedIds = new Set(unlocked.map(u=>u.achievementId))

  const [user, pomosCount, tasksCount, journalCount, friendsCount, flashCount] = await Promise.all([
    prisma.user.findUnique({ where:{id:uid}, select:{xp:true,level:true,streak:true} }),
    prisma.pomodoroSession.count({ where:{userId:uid} }),
    prisma.task.count({ where:{userId:uid,done:true} }),
    prisma.journal.count({ where:{userId:uid} }),
    prisma.friendship.count({ where:{OR:[{userAId:uid},{userBId:uid}], status:'accepted'} }),
    prisma.flashcard.count({ where:{deck:{userId:uid}} }),
  ])

  const progressMap = {
    first_pomo:   pomosCount > 0 ? 100 : 0,
    streak_7:     Math.min((user.streak/7)*100,100),
    streak_30:    Math.min((user.streak/30)*100,100),
    tasks_10:     Math.min((tasksCount/10)*100,100),
    tasks_100:    Math.min((tasksCount/100)*100,100),
    xp_1000:      Math.min((user.xp/1000)*100,100),
    xp_10000:     Math.min((user.xp/10000)*100,100),
    journal_7:    Math.min((journalCount/7)*100,100),
    flashcard_50: Math.min((flashCount/50)*100,100),
    friends_5:    Math.min((friendsCount/5)*100,100),
    level_5:      Math.min((user.level/5)*100,100),
    level_10:     Math.min((user.level/10)*100,100),
  }

  const list = ACHIEVEMENTS.map(a => ({
    ...a,
    unlocked:   unlockedIds.has(a.id),
    unlockedAt: unlocked.find(u=>u.achievementId===a.id)?.unlockedAt || null,
    progress:   Math.round(progressMap[a.id] || 0),
  }))

  /* Auto-unlock new ones */
  for (const a of list) {
    if (a.progress >= 100 && !a.unlocked) {
      await prisma.userAchievement.create({ data:{ userId:uid, achievementId:a.id } }).catch(()=>{})
    }
  }

  res.json(list)
})

router.get('/leaderboard', auth, async (req, res) => {
  const { type = 'global_weekly' } = req.query
  const [scope, period] = type.split('_')
  const since = period === 'weekly'
    ? new Date(Date.now()-7*86400000)
    : period === 'monthly'
      ? new Date(Date.now()-30*86400000)
      : new Date(0)

  let users
  if (scope === 'friends') {
    const friendships = await prisma.friendship.findMany({
      where:{ OR:[{userAId:req.user.id},{userBId:req.user.id}], status:'accepted' }
    })
    const friendIds = friendships.map(f=>f.userAId===req.user.id?f.userBId:f.userAId)
    friendIds.push(req.user.id)
    users = await prisma.user.findMany({
      where:{ id:{in:friendIds} },
      select:{ id:true, name:true, username:true, xp:true, level:true, avatar:true },
      orderBy:{ xp:'desc' }, take:50,
    })
  } else {
    users = await prisma.user.findMany({
      select:{ id:true, name:true, username:true, xp:true, level:true, avatar:true },
      orderBy:{ xp:'desc' }, take:50,
    })
  }

  res.json(users)
})

router.get('/history', auth, async (req, res) => {
  const { view='all', year, month } = req.query
  const uid = req.user.id
  let where = { userId:uid }

  if (view === 'day') {
    const d = new Date(); d.setHours(0,0,0,0)
    where.createdAt = { gte:d }
  } else if (view === 'month') {
    const m = month ? parseInt(month) : new Date().getMonth()
    const y = year  ? parseInt(year)  : new Date().getFullYear()
    where.createdAt = { gte:new Date(y,m,1), lt:new Date(y,m+1,1) }
  } else if (view === 'year') {
    const y = year ? parseInt(year) : new Date().getFullYear()
    where.createdAt = { gte:new Date(y,0,1), lt:new Date(y+1,0,1) }
  }

  const history = await prisma.xPHistory.findMany({ where, orderBy:{createdAt:'desc'}, take:100 })
  res.json(history)
})

router.get('/year-wrapped/:year', auth, async (req, res) => {
  const uid = req.user.id
  const y   = parseInt(req.params.year)
  const start = new Date(y,0,1), end = new Date(y+1,0,1)

  const [pomos, tasks, journals, achievements, user] = await Promise.all([
    prisma.pomodoroSession.findMany({ where:{userId:uid,createdAt:{gte:start,lt:end},type:'focus'} }),
    prisma.task.count({ where:{userId:uid,done:true,doneAt:{gte:start,lt:end}} }),
    prisma.journal.count({ where:{userId:uid,createdAt:{gte:start,lt:end}} }),
    prisma.userAchievement.count({ where:{userId:uid,unlockedAt:{gte:start,lt:end}} }),
    prisma.user.findUnique({ where:{id:uid}, select:{maxStreak:true} }),
  ])

  const totalMins = pomos.reduce((s,p)=>s+p.minutes,0)

  /* Best month */
  const monthlyMinutes = {}
  pomos.forEach(p => {
    const m = new Date(p.createdAt).getMonth()
    monthlyMinutes[m] = (monthlyMinutes[m]||0) + p.minutes
  })
  const bestMonthIdx = Object.entries(monthlyMinutes).sort((a,b)=>b[1]-a[1])[0]?.[0]
  const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']

  res.json({
    year: y,
    totalHours:        Math.round(totalMins/60),
    pomodoroSessions:  pomos.length,
    tasksCompleted:    tasks,
    journalEntries:    journals,
    achievementsCount: achievements,
    maxStreak:         user?.maxStreak || 0,
    bestMonth:         bestMonthIdx ? MONTHS[bestMonthIdx] : null,
    bestMonthHours:    bestMonthIdx ? Math.round((monthlyMinutes[bestMonthIdx]||0)/60) : 0,
  })
})

export default router
