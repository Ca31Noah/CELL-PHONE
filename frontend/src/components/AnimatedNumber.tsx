import { useEffect, useRef, useState } from 'react'

const DURATION_MS = 600

// Counts from the previous value to the new one whenever the value changes.
export function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  const previous = useRef(0)

  useEffect(() => {
    const from = previous.current
    const to = value
    previous.current = value

    if (from === to) {
      return
    }

    const start = performance.now()
    let frame = 0

    const step = (now: number) => {
      const progress = Math.min((now - start) / DURATION_MS, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(from + (to - from) * eased))

      if (progress < 1) {
        frame = requestAnimationFrame(step)
      }
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return <>{display}</>
}
