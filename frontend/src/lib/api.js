import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: `${BASE}/api`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

/* Attach JWT token */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fl_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

/* Handle 401 → logout */
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fl_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

/* ── Auth ──────────────────────────────────────────── */
export const authAPI = {
  login:    (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  me:       ()  => api.get('/auth/me'),
  update:   (d) => api.patch('/auth/profile', d),
  password: (d) => api.patch('/auth/password', d),
  checkin:  (d) => api.post('/auth/checkin', d),
}

/* ── Plans ─────────────────────────────────────────── */
export const plansAPI = {
  list:        ()      => api.get('/plans'),
  get:         (id)    => api.get(`/plans/${id}`),
  create:      (d)     => api.post('/plans', d),
  update:      (id, d) => api.put(`/plans/${id}`, d),
  remove:      (id)    => api.delete(`/plans/${id}`),
  addGroup:    (id, d) => api.post(`/plans/${id}/groups`, d),
  updateGroup: (id, gid, d) => api.put(`/plans/${id}/groups/${gid}`, d),
  removeGroup: (id, gid)    => api.delete(`/plans/${id}/groups/${gid}`),
}

/* ── Tasks ─────────────────────────────────────────── */
export const tasksAPI = {
  create:   (d)     => api.post('/tasks', d),
  update:   (id, d) => api.put(`/tasks/${id}`, d),
  complete: (id)    => api.patch(`/tasks/${id}/complete`),
  remove:   (id)    => api.delete(`/tasks/${id}`),
  today:    ()      => api.get('/tasks/today'),
}

/* ── Projects ──────────────────────────────────────── */
export const projectsAPI = {
  list:   ()      => api.get('/projects'),
  create: (d)     => api.post('/projects', d),
  update: (id, d) => api.put(`/projects/${id}`, d),
  remove: (id)    => api.delete(`/projects/${id}`),
}

/* ── Pomodoro ──────────────────────────────────────── */
export const pomodoroAPI = {
  start:   (d) => api.post('/pomodoro/start', d),
  complete:(d) => api.post('/pomodoro/complete', d),
  today:   ()  => api.get('/pomodoro/today'),
  stats:   ()  => api.get('/pomodoro/stats'),
}

/* ── Journal ───────────────────────────────────────── */
export const journalAPI = {
  list:   (p) => api.get('/journal', { params: p }),
  get:    (id)    => api.get(`/journal/${id}`),
  create: (d)     => api.post('/journal', d),
  update: (id, d) => api.put(`/journal/${id}`, d),
  remove: (id)    => api.delete(`/journal/${id}`),
  analyze:(id)    => api.post(`/journal/${id}/analyze`),
}

/* ── Flashcards ────────────────────────────────────── */
export const flashcardsAPI = {
  decks:    ()      => api.get('/flashcards'),
  cards:    (did)   => api.get(`/flashcards/${did}/cards`),
  addDeck:  (d)     => api.post('/flashcards', d),
  addCard:  (did,d) => api.post(`/flashcards/${did}/cards`, d),
  review:   (cid,d) => api.patch(`/flashcards/cards/${cid}/review`, d),
  due:      ()      => api.get('/flashcards/due'),
}

/* ── Habits ────────────────────────────────────────── */
export const habitsAPI = {
  list:   ()      => api.get('/habits'),
  create: (d)     => api.post('/habits', d),
  track:  (id)    => api.post(`/habits/${id}/track`),
  update: (id, d) => api.put(`/habits/${id}`, d),
  remove: (id)    => api.delete(`/habits/${id}`),
}

/* ── YouTube ───────────────────────────────────────── */
export const youtubeAPI = {
  list:   ()      => api.get('/youtube'),
  add:    (d)     => api.post('/youtube', d),
  update: (id, d) => api.put(`/youtube/${id}`, d),
  remove: (id)    => api.delete(`/youtube/${id}`),
}

/* ── Kanban ────────────────────────────────────────── */
export const kanbanAPI = {
  boards: ()          => api.get('/kanban'),
  board:  (id)        => api.get(`/kanban/${id}`),
  create: (d)         => api.post('/kanban', d),
  addCard:(bid, col, d) => api.post(`/kanban/${bid}/cards`, { col, ...d }),
  moveCard:(bid, cid, d) => api.patch(`/kanban/${bid}/cards/${cid}/move`, d),
  removeCard:(bid,cid)   => api.delete(`/kanban/${bid}/cards/${cid}`),
}

/* ── Stats ─────────────────────────────────────────── */
export const statsAPI = {
  overview: ()  => api.get('/stats'),
  weekly:   ()  => api.get('/stats/weekly'),
  monthly:  (m) => api.get('/stats/monthly', { params: { month: m } }),
  focus:    ()  => api.get('/stats/focus'),
}

/* ── XP & Achievements ─────────────────────────────── */
export const xpAPI = {
  me:          () => api.get('/xp/me'),
  leaderboard: (t)=> api.get('/xp/leaderboard', { params: { type: t } }),
  achievements:()  => api.get('/xp/achievements'),
  history:     (p) => api.get('/xp/history', { params: p }),
  yearWrapped: (y) => api.get(`/xp/year-wrapped/${y}`),
}

/* ── Road Map ──────────────────────────────────────── */
export const roadmapAPI = {
  list:     ()  => api.get('/roadmap'),
  generate: (d) => api.post('/roadmap/generate', d),
  get:      (id)=> api.get(`/roadmap/${id}`),
  update:   (id,d) => api.put(`/roadmap/${id}`, d),
  remove:   (id)   => api.delete(`/roadmap/${id}`),
}

/* ── Study Rooms ───────────────────────────────────── */
export const studyRoomsAPI = {
  list:   ()      => api.get('/study-rooms'),
  create: (d)     => api.post('/study-rooms', d),
  join:   (id)    => api.post(`/study-rooms/${id}/join`),
  leave:  (id)    => api.post(`/study-rooms/${id}/leave`),
  get:    (id)    => api.get(`/study-rooms/${id}`),
}

/* ── Friends ───────────────────────────────────────── */
export const friendsAPI = {
  list:    ()     => api.get('/friends'),
  search:  (q)    => api.get('/friends/search', { params: { q } }),
  add:     (id)   => api.post(`/friends/${id}/add`),
  accept:  (id)   => api.post(`/friends/${id}/accept`),
  decline: (id)   => api.post(`/friends/${id}/decline`),
  remove:  (id)   => api.delete(`/friends/${id}`),
  pending: ()     => api.get('/friends/pending'),
}

/* ── Messages ──────────────────────────────────────── */
export const messagesAPI = {
  conversations: ()      => api.get('/messages'),
  thread:        (uid)   => api.get(`/messages/${uid}`),
  send:          (uid,d) => api.post(`/messages/${uid}`, d),
}

/* ── Goals ─────────────────────────────────────────── */
export const goalsAPI = {
  list:   (t) => api.get('/goals', { params: { type: t } }),
  create: (d) => api.post('/goals', d),
  update: (id,d) => api.put(`/goals/${id}`, d),
  complete:(id)  => api.patch(`/goals/${id}/complete`),
  remove:  (id)  => api.delete(`/goals/${id}`),
}

/* ── Calendar ──────────────────────────────────────── */
export const calendarAPI = {
  connect:  (p, d) => api.post(`/calendar/${p}/connect`, d),
  events:   (p)    => api.get(`/calendar/${p}/events`),
  sync:     (p)    => api.post(`/calendar/${p}/sync`),
  disconnect:(p)   => api.delete(`/calendar/${p}`),
}

/* ── AI ────────────────────────────────────────────── */
export const aiAPI = {
  chat:     (d) => api.post('/ai/chat', d),
  coach:    ()  => api.get('/ai/coach'),
  suggest:  ()  => api.get('/ai/suggest'),
  analyze:  (d) => api.post('/ai/analyze', d),
}

/* ── Integrations ──────────────────────────────────── */
export const integrationsAPI = {
  spotifyConnect:    ()  => api.get('/integrations/spotify/auth'),
  spotifyStatus:     ()  => api.get('/integrations/spotify/status'),
  spotifyNowPlaying: ()  => api.get('/integrations/spotify/now-playing'),
  spotifyPlay:       (d) => api.post('/integrations/spotify/play', d),
  spotifyPlaylists:  ()  => api.get('/integrations/spotify/playlists'),
  discordConnect:    ()  => api.get('/integrations/discord/auth'),
  discordStatus:     ()  => api.get('/integrations/discord/status'),
  discordPresence:   (d) => api.post('/integrations/discord/presence', d),
  export:            (f) => api.get('/integrations/export', { params: { format: f }, responseType: 'blob' }),
}

export default api
