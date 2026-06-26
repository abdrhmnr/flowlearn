import { useState, useEffect } from 'react'
import { Music2, Play, Pause, SkipForward, Volume2, X } from 'lucide-react'
import { integrationsAPI } from '../../lib/api'

export default function SpotifyMiniPlayer() {
  const [connected,   setConnected]   = useState(false)
  const [collapsed,   setCollapsed]   = useState(false)
  const [nowPlaying,  setNowPlaying]  = useState(null)
  const [playing,     setPlaying]     = useState(false)

  useEffect(() => {
    /* Check Spotify connection */
    integrationsAPI.spotifyStatus()
      .then(({ data }) => setConnected(data.connected))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!connected) return
    const poll = setInterval(async () => {
      try {
        const { data } = await integrationsAPI.spotifyNowPlaying()
        setNowPlaying(data)
        setPlaying(data?.is_playing || false)
      } catch {}
    }, 5000)
    return () => clearInterval(poll)
  }, [connected])

  if (!connected || !nowPlaying) return null

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="fixed bottom-4 end-4 z-40 w-10 h-10 rounded-full bg-[#1DB954] flex items-center justify-center shadow-lg"
      >
        <Music2 size={18} className="text-white" />
      </button>
    )
  }

  return (
    <div className="border-t border-[--border] bg-[--bg-card] px-4 py-2.5 flex items-center gap-3">
      {/* Album art */}
      {nowPlaying.image ? (
        <img src={nowPlaying.image} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" alt="" />
      ) : (
        <div className="w-9 h-9 rounded-lg bg-[#1DB954]/20 flex items-center justify-center flex-shrink-0">
          <Music2 size={16} className="text-[#1DB954]" />
        </div>
      )}

      {/* Track info */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-[--text] truncate">{nowPlaying.name}</p>
        <p className="text-[11px] text-[--text-3] truncate">{nowPlaying.artist}</p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={async () => {
            await integrationsAPI.spotifyPlay({ action: playing ? 'pause' : 'play' })
            setPlaying(v => !v)
          }}
          className="btn-icon btn-ghost w-8 h-8"
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <button
          onClick={() => integrationsAPI.spotifyPlay({ action: 'next' })}
          className="btn-icon btn-ghost w-8 h-8"
        >
          <SkipForward size={14} />
        </button>
        <button
          onClick={() => setCollapsed(true)}
          className="btn-icon btn-ghost w-8 h-8"
        >
          <X size={14} />
        </button>
      </div>

      {/* Spotify logo */}
      <div className="w-4 h-4 flex-shrink-0">
        <svg viewBox="0 0 24 24" fill="#1DB954">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
        </svg>
      </div>
    </div>
  )
}
