import { useSyncExternalStore } from 'react'

/**
 * Where we are, kept after the # of the address. The page itself never loads again, so Biscuit
 * can walk from one screen to the next.
 */
export const ROUTES = [
  'door', 'hello', 'energy', 'today', 'task', 'start', 'stuck', 'empty', 'bones', 'safe', 'tools', 'music', 'focus', 'buddy', 'pick', 'dump', 'habits', 'welcome', 'back', 'settings',
] as const
export type Route = (typeof ROUTES)[number]
export type Place = { name: Route; arg: string | null }

function read(): Place {
  const [name, arg] = location.hash.replace(/^#\/?/, '').split('/')
  return { name: ROUTES.includes(name as Route) ? (name as Route) : 'door', arg: arg ? decodeURIComponent(arg) : null }
}

let place = read()
/** 1 when going deeper, -1 when coming back, 0 when it is a jump */
let way = 0
const depth = () => (typeof history.state?.depth === 'number' ? (history.state.depth as number) : 0)
let at = depth()

const listeners = new Set<() => void>()
const before = new Set<() => void>()
const tell = () => {
  for (const f of listeners) f()
}

/** Runs just before the screen changes, while the old one can still be measured. */
export const beforeLeaving = (f: () => void) => {
  before.add(f)
  return () => void before.delete(f)
}

export const currentPlace = () => place
export const direction = () => way

export const href = (name: Route, arg?: string | null) => (name === 'door' ? '#/' : `#/${name}${arg ? `/${encodeURIComponent(arg)}` : ''}`)

export function go(name: Route, arg: string | null = null, how: { replace?: boolean; way?: number } = {}) {
  if (place.name === name && place.arg === arg) return
  for (const f of before) f()
  way = how.way ?? (how.replace ? 0 : 1)
  if (!how.replace) at = depth() + 1
  history[how.replace ? 'replaceState' : 'pushState']({ depth: at }, '', location.pathname + location.search + href(name, arg))
  place = { name, arg }
  tell()
}

/** Back to where we came from. After a direct visit there is nothing behind us: then `home`. */
export function back(home: Route = 'today') {
  if (depth() > 0) history.back()
  else go(home, null, { replace: true, way: -1 })
}

addEventListener('popstate', () => {
  const next = read()
  if (next.name === place.name && next.arg === place.arg) return
  for (const f of before) f()
  way = depth() < at ? -1 : 1
  at = depth()
  place = next
  tell()
})

export const usePlace = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => place,
  )
