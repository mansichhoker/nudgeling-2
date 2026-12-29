import { useEffect, useState } from 'react'
import { DEMO } from '../app/store.ts'
import { now } from '../app/time.ts'

export type Light = 'day' | 'evening' | 'night'

/** The sky outside. The sample day is always daytime, unless the address asks for another. */
function lightNow(): Light {
  const asked = new URLSearchParams(location.search).get('light')
  if (asked === 'night' || asked === 'evening' || asked === 'day') return asked
  if (DEMO) return 'day'
  const d = new Date(now())
  const h = d.getHours() + d.getMinutes() / 60
  return h < 5.5 || h >= 20.5 ? 'night' : h >= 17.25 || h < 6.5 ? 'evening' : 'day'
}

export function useLight(): Light {
  const [light, set] = useState(lightNow)
  useEffect(() => {
    const t = setInterval(() => set(lightNow()), 30_000)
    return () => clearInterval(t)
  }, [])
  return light
}
