import { create } from 'zustand'
import { authAPI } from '../lib/api'

export const useAuthStore = create((set, get) => ({
  user:    null,
  token:   localStorage.getItem('fl_token') || null,
  loading: false,

  /* Load current user */
  loadUser: async () => {
    if (!get().token) return
    try {
      const { data } = await authAPI.me()
      set({ user: data })
    } catch {
      set({ user: null, token: null })
      localStorage.removeItem('fl_token')
    }
  },

  /* Login */
  login: async (credentials) => {
    set({ loading: true })
    try {
      const { data } = await authAPI.login(credentials)
      localStorage.setItem('fl_token', data.token)
      set({ user: data.user, token: data.token, loading: false })
      return { ok: true }
    } catch (e) {
      set({ loading: false })
      return { ok: false, error: e.response?.data?.error || 'Error' }
    }
  },

  /* Register */
  register: async (payload) => {
    set({ loading: true })
    try {
      const { data } = await authAPI.register(payload)
      localStorage.setItem('fl_token', data.token)
      set({ user: data.user, token: data.token, loading: false })
      return { ok: true }
    } catch (e) {
      set({ loading: false })
      return { ok: false, error: e.response?.data?.error || 'Error' }
    }
  },

  /* Logout */
  logout: () => {
    localStorage.removeItem('fl_token')
    set({ user: null, token: null })
  },

  /* Update user */
  updateUser: (updates) => set((s) => ({ user: { ...s.user, ...updates } })),
}))

/* ── Settings Store ────────────────────────────────────── */
export const useSettingsStore = create((set, get) => ({
  theme:    localStorage.getItem('fl_theme')  || 'dark',
  language: localStorage.getItem('flowlearn_lang') || 'ar',
  accent:   localStorage.getItem('fl_accent') || 'violet',

  setTheme: (theme) => {
    localStorage.setItem('fl_theme', theme)
    const root = document.documentElement
    if (theme === 'dark')  root.classList.add('dark')
    else if (theme === 'light') root.classList.remove('dark')
    else {
      const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      sysDark ? root.classList.add('dark') : root.classList.remove('dark')
    }
    set({ theme })
  },

  setLanguage: async (lang) => {
    localStorage.setItem('flowlearn_lang', lang)
    const i18n = (await import('../lib/i18n')).default
    i18n.changeLanguage(lang)
    set({ language: lang })
  },

  setAccent: (accent) => {
    localStorage.setItem('fl_accent', accent)
    set({ accent })
    /* TODO: update CSS variable based on accent choice */
  },

  initTheme: () => {
    const t = get().theme
    if (t === 'dark') document.documentElement.classList.add('dark')
    else if (t === 'light') document.documentElement.classList.remove('dark')
    else {
      const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      sysDark ? document.documentElement.classList.add('dark') : document.documentElement.classList.remove('dark')
    }
  },
}))
