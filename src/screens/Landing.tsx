import { useEffect, useState } from 'react'
import { useApp } from '../app/store.ts'
import { Button, useTitle } from '../ui/kit.tsx'
import { go } from '../ui/route.ts'
import { still, wait } from '../ui/motion.ts'
import { mayPlay, unlock } from '../ui/sounds.ts'
import { biscuit, isHere, useWorld } from '../world/stage.ts'

/**
 * One screen, nothing to scroll: the name, the puppy, one button. If the browser keeps the page
 * silent until it is touched, the button first calls him, so that his bark can be heard exactly
 * when it is seen.
 */
export function Landing() {
  useTitle('Nudgeling')
  const met = useApp((s) => s.met)
  const sounds = useApp((s) => s.sounds)
  const [part, setPart] = useState<'wait' | 'coming' | 'here'>(isHere() || still() ? 'here' : 'wait')
  useWorld('door', { away: part === 'wait' })

  const come = async () => {
    setPart('coming')
    await document.fonts.ready
    await biscuit('arrive')
    setPart('here')
  }

  useEffect(() => {
    if (part === 'here') return
    let left = false
    // Give the picture a moment to stand before something runs through it.
    void Promise.all([mayPlay(), wait(420)]).then(([loud]) => {
      if (!left && (loud || !sounds)) void come()
    })
    return () => {
      left = true
    }
  }, [])

  const next = () => {
    unlock()
    go(met ? 'today' : 'hello')
  }

  return (
    <main className="screen no-nav door" data-part={part}>
      <h1 className="name" tabIndex={-1} aria-label="Nudgeling">
        {[...'Nudgeling'].map((letter, i) => (
          <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>
            {letter}
          </span>
        ))}
      </h1>
      <div className="stage" data-stage />
      {part === 'wait' ? (
        <Button
          onClick={() => {
            unlock()
            void come()
          }}
        >
          Call Biscuit
        </Button>
      ) : (
        <Button className="door-start" onClick={next}>
          {met ? 'Carry on' : 'Start'}
        </Button>
      )}
    </main>
  )
}
