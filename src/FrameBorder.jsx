import { useEffect, useRef } from 'react'
import './frame-border.css'

// The rounded inset path starts just after the top-left corner and runs clockwise.
function closestEdgePosition(frame, event) {
  const { left, top, width, height } = frame.getBoundingClientRect()
  const x = event.detail ? event.clientX - left : width / 2
  const y = event.detail ? event.clientY - top : 0
  const radius = parseFloat(getComputedStyle(frame).borderTopLeftRadius)
  const corner = Math.PI * radius / 2
  const horizontal = width - 2 * radius
  const vertical = height - 2 * radius
  const half = horizontal + vertical + 2 * corner
  const alongX = Math.min(horizontal, Math.max(0, x - radius))
  const alongY = Math.min(vertical, Math.max(0, y - radius))
  const distances = [y, width - x, height - y, x]
  const offsets = [
    alongX,
    horizontal + corner + alongY,
    half + horizontal - alongX,
    half + horizontal + corner + vertical - alongY,
  ]
  return 100 * offsets[distances.indexOf(Math.min(...distances))] / (2 * half)
}

export default function FrameBorder({ as: Tag = 'div', className, children }) {
  const light = useRef(null)

  useEffect(() => {
    const layer = light.current
    const observer = new IntersectionObserver(([entry]) => {
      layer.style.setProperty('--frame-play', entry.isIntersecting ? 'running' : 'paused')
    })
    observer.observe(layer)
    return () => observer.disconnect()
  }, [])

  function changeSpeed(speed) {
    for (const animation of light.current.getAnimations({ subtree: true })) {
      if (animation.animationName === 'frame-flow' || animation.animationName === 'frame-drift') {
        animation.updatePlaybackRate(speed)
      }
    }
  }

  function pulse(event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const layer = light.current
    const origin = closestEdgePosition(layer, event)
    for (const direction of [-1, 1]) {
      const spark = document.createElement('span')
      spark.className = 'frame-pulse'
      layer.append(spark)
      const animation = spark.animate([
        { offsetDistance: origin + '%', opacity: 0.9 },
        { offsetDistance: (origin + direction * 35) + '%', opacity: 1, offset: 0.7 },
        { offsetDistance: (origin + direction * 50) + '%', opacity: 0 },
      ], { duration: 1050, easing: 'cubic-bezier(.2,.45,.4,1)' })
      animation.onfinish = () => spark.remove()
    }
  }

  return (
    <Tag className={`frame-border ${className}`} onClick={pulse}
      onPointerEnter={event => { if (event.pointerType === 'mouse') changeSpeed(1.65) }}
      onPointerLeave={() => changeSpeed(1)}>
      <span ref={light} className="frame-light" aria-hidden="true">
        <span className="frame-haze" />
        <span className="frame-swell" />
        <span className="frame-swell" />
        <span className="frame-swell" />
      </span>
      {children}
    </Tag>
  )
}
