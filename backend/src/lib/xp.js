// src/lib/xp.js
import prisma from './prisma.js'

const XP_PER_LEVEL = 500

export async function awardXP(userId, amount, type, description = '', emoji = '⭐') {
  await prisma.xPHistory.create({ data:{ userId, amount, type, description, emoji } })
  const user = await prisma.user.findUnique({ where:{id:userId}, select:{xp:true,level:true} })
  const newXP    = user.xp + amount
  const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1
  await prisma.user.update({ where:{id:userId}, data:{ xp:newXP, level:newLevel } })
  return { xp:newXP, level:newLevel, gained:amount }
}
