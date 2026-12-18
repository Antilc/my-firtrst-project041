import { useEffect } from 'react'

export function ReactiveBackground() {
  useEffect(() => {
    function handleMove(event: PointerEvent) {
      const x = (event.clientX / window.innerWidth - 0.5) * 2
      const y = (event.clientY / window.innerHeight - 0.5) * 2
      const root = document.documentElement
      root.style.setProperty('--mouse-x', x.toFixed(3))
      root.style.setProperty('--mouse-y', y.toFixed(3))
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [])

  return (
    <div className="reactive-bg" aria-hidden="true">
      <span className="orb-wrap wrap-a"><i className="orb orb-a" /></span>
      <span className="orb-wrap wrap-b"><i className="orb orb-b" /></span>
      <span className="orb-wrap wrap-c"><i className="orb orb-c" /></span>
    </div>
  )
}
