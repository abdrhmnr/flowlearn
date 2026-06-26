import { Router } from 'express'
import prisma      from '../lib/prisma.js'
import { auth }   from '../middleware/auth.js'

const router = Router()
const SPOTIFY_CLIENT_ID     = process.env.SPOTIFY_CLIENT_ID
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET
const DISCORD_CLIENT_ID     = process.env.DISCORD_CLIENT_ID
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET
const BASE                  = process.env.CLIENT_URL || 'http://localhost:5173'

/* ── Spotify ──────────────────────────────────────── */
router.get('/spotify/auth', auth, (req,res) => {
  const scopes = 'user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private streaming'
  const params = new URLSearchParams({
    response_type:'code', client_id:SPOTIFY_CLIENT_ID,
    scope:scopes, redirect_uri:`${process.env.API_URL||'http://localhost:3001'}/api/integrations/spotify/callback`,
    state: req.user.id,
  })
  res.json({ url:`https://accounts.spotify.com/authorize?${params}` })
})

router.get('/spotify/callback', async(req,res) => {
  const { code, state:userId } = req.query
  try {
    const tokenRes = await fetch('https://accounts.spotify.com/api/token',{
      method:'POST',
      headers:{ 'Content-Type':'application/x-www-form-urlencoded',
        Authorization:`Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')}` },
      body:new URLSearchParams({ grant_type:'authorization_code', code,
        redirect_uri:`${process.env.API_URL||'http://localhost:3001'}/api/integrations/spotify/callback` }),
    })
    const data = await tokenRes.json()
    await prisma.user.update({ where:{id:userId}, data:{ spotifyToken:JSON.stringify(data) } })
    res.redirect(`${BASE}/settings?spotify=connected`)
  } catch(e) { res.redirect(`${BASE}/settings?spotify=error`) }
})

router.get('/spotify/status', auth, async(req,res) => {
  const user = await prisma.user.findUnique({ where:{id:req.user.id}, select:{spotifyToken:true} })
  res.json({ connected:!!user?.spotifyToken })
})

router.get('/spotify/now-playing', auth, async(req,res) => {
  const user = await prisma.user.findUnique({ where:{id:req.user.id}, select:{spotifyToken:true} })
  if(!user?.spotifyToken) return res.json(null)
  try {
    const token = JSON.parse(user.spotifyToken)
    const r = await fetch('https://api.spotify.com/v1/me/player/currently-playing',{
      headers:{ Authorization:`Bearer ${token.access_token}` }
    })
    if(r.status===204) return res.json(null)
    const data = await r.json()
    res.json({
      name:    data?.item?.name,
      artist:  data?.item?.artists?.[0]?.name,
      image:   data?.item?.album?.images?.[0]?.url,
      is_playing: data?.is_playing,
      progress:   data?.progress_ms,
      duration:   data?.item?.duration_ms,
    })
  } catch(e) { res.json(null) }
})

router.get('/spotify/playlists', auth, async(req,res) => {
  const user = await prisma.user.findUnique({ where:{id:req.user.id}, select:{spotifyToken:true} })
  if(!user?.spotifyToken) return res.json([])
  try {
    const token = JSON.parse(user.spotifyToken)
    const r = await fetch('https://api.spotify.com/v1/me/playlists?limit=20',{
      headers:{ Authorization:`Bearer ${token.access_token}` }
    })
    const data = await r.json()
    res.json(data.items||[])
  } catch { res.json([]) }
})

router.post('/spotify/play', auth, async(req,res) => {
  const user = await prisma.user.findUnique({ where:{id:req.user.id}, select:{spotifyToken:true} })
  if(!user?.spotifyToken) return res.status(400).json({error:'Not connected'})
  const token = JSON.parse(user.spotifyToken)
  const { action } = req.body
  const endpoint = action==='next' ? 'next' : action==='prev' ? 'previous' : action==='play' ? 'play' : 'pause'
  const method   = action==='next'||action==='prev' ? 'POST' : action==='play' ? 'PUT' : 'PUT'
  await fetch(`https://api.spotify.com/v1/me/player/${endpoint}`,{
    method, headers:{ Authorization:`Bearer ${token.access_token}`, 'Content-Type':'application/json' },
    body: action==='play' ? JSON.stringify({}) : undefined,
  })
  res.json({ok:true})
})

/* ── Discord ──────────────────────────────────────── */
router.get('/discord/auth', auth, (req,res) => {
  const params = new URLSearchParams({
    response_type:'code', client_id:DISCORD_CLIENT_ID,
    scope:'identify guilds', redirect_uri:`${process.env.API_URL||'http://localhost:3001'}/api/integrations/discord/callback`,
    state: req.user.id,
  })
  res.json({ url:`https://discord.com/api/oauth2/authorize?${params}` })
})

router.get('/discord/callback', async(req,res) => {
  const { code, state:userId } = req.query
  try {
    const tokenRes = await fetch('https://discord.com/api/oauth2/token',{
      method:'POST',
      headers:{ 'Content-Type':'application/x-www-form-urlencoded' },
      body:new URLSearchParams({ grant_type:'authorization_code', code,
        redirect_uri:`${process.env.API_URL||'http://localhost:3001'}/api/integrations/discord/callback`,
        client_id:DISCORD_CLIENT_ID, client_secret:DISCORD_CLIENT_SECRET }),
    })
    const data = await tokenRes.json()
    await prisma.user.update({ where:{id:userId}, data:{ discordToken:JSON.stringify(data) } })
    res.redirect(`${BASE}/settings?discord=connected`)
  } catch { res.redirect(`${BASE}/settings?discord=error`) }
})

router.get('/discord/status', auth, async(req,res) => {
  const user = await prisma.user.findUnique({ where:{id:req.user.id}, select:{discordToken:true} })
  res.json({ connected:!!user?.discordToken })
})

router.post('/discord/presence', auth, async(req,res) => {
  res.json({ ok:true })
})

/* ── Export ──────────────────────────────────────── */
router.get('/export', auth, async(req,res) => {
  const uid = req.user.id
  const { format='json' } = req.query
  const [user,journals,tasks,habits] = await Promise.all([
    prisma.user.findUnique({ where:{id:uid}, select:{name:true,email:true,xp:true,level:true,streak:true} }),
    prisma.journal.findMany({ where:{userId:uid}, orderBy:{createdAt:'desc'} }),
    prisma.task.findMany({ where:{userId:uid} }),
    prisma.habit.findMany({ where:{userId:uid}, include:{logs:true} }),
  ])

  const exportData = { user, journals, tasks, habits, exportedAt:new Date().toISOString() }

  if(format==='json') {
    res.setHeader('Content-Disposition','attachment; filename="flowlearn-export.json"')
    res.setHeader('Content-Type','application/json')
    return res.json(exportData)
  }

  if(format==='md') {
    let md = `# FlowLearn Export — ${user.name}\n\n`
    md += `## اليوميات\n\n`
    journals.forEach(j => { md += `### ${new Date(j.createdAt).toLocaleDateString('ar')}\n\n${j.content}\n\n---\n\n` })
    res.setHeader('Content-Disposition','attachment; filename="flowlearn-export.md"')
    res.setHeader('Content-Type','text/markdown')
    return res.send(md)
  }

  res.json(exportData)
})

export default router
