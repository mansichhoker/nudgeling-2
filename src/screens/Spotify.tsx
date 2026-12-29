import { useState } from 'react'
import { Button, Sheet } from '../ui/kit.tsx'
import { stop } from '../ui/music.ts'

const KINDS = ['playlist', 'album', 'track', 'artist', 'episode', 'show']

/** Only real Spotify links become a player. Everything else is turned down with a hint. */
export function spotifyPlayer(link: string): string | null {
  const uri = /^spotify:([a-z]+):([A-Za-z0-9]{10,40})$/.exec(link.trim())
  if (uri && KINDS.includes(uri[1])) return `https://open.spotify.com/embed/${uri[1]}/${uri[2]}`
  try {
    const u = new URL(link.trim())
    const m = /^\/(?:intl-[a-z-]+\/)?([a-z]+)\/([A-Za-z0-9]{10,40})\/?$/.exec(u.pathname)
    return u.hostname === 'open.spotify.com' && m && KINDS.includes(m[1]) ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null
  } catch {
    return null
  }
}

const KEY = 'nudgeling2.spotify'
const saved = () => {
  try {
    return spotifyPlayer(localStorage.getItem(KEY) ?? '')
  } catch {
    return null
  }
}

/** Your own music, in Spotify's own player. No account is connected and nothing is shared with us. */
export function Spotify({ onClose }: { onClose: () => void }) {
  const [src, setSrc] = useState(saved)
  const [link, setLink] = useState('')
  const [wrong, setWrong] = useState(false)
  const use = () => {
    const found = spotifyPlayer(link)
    setWrong(!found)
    if (!found) return
    stop()
    setSrc(found)
    try {
      localStorage.setItem(KEY, found.replace('/embed', ''))
    } catch {
      // then it is only for now
    }
  }
  return (
    <Sheet title="Your Spotify" onClose={onClose}>
      {src ? (
        <>
          <iframe className="spotify" src={src} title="Spotify player" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
          <Button look="text" onClick={() => setSrc(null)}>
            Use another link
          </Button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            use()
          }}
        >
          <p className="note">In Spotify, open a playlist, tap Share, then Copy link. Paste it here and it plays inside Nudgeling.</p>
          <div className="field gap-m">
            <label className="label" htmlFor="spotify">
              Link from Spotify
            </label>
            <input id="spotify" type="url" inputMode="url" autoCapitalize="none" autoComplete="off" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://open.spotify.com/playlist/…" aria-describedby="spotify-hint" aria-invalid={wrong} />
          </div>
          <p id="spotify-hint" className="note gap-s" role="status">
            {wrong ? 'That doesn’t look like a Spotify link yet. It starts with https://open.spotify.com.' : 'The player comes from Spotify, so Spotify can see that you use it.'}
          </p>
          <Button type="submit" className="gap-m">
            Show the player
          </Button>
        </form>
      )}
    </Sheet>
  )
}
