import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { media, showcase } from './content.js'
import './showcase.css'

const initial = 3
const interval = 5300
const frames = showcase.frames
const wrap = n => ((n % frames.length) + frames.length) % frames.length

export default function Showcase({ paused, onSelect }) {
  const root = useRef(null)
  const control = useRef(null)
  const [loaded, setLoaded] = useState(false)

  useLayoutEffect(() => {
    const region = root.current
    const rail = region.querySelector('.showcase-rail')
    const slots = Array.from(rail.children)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const events = new AbortController()
    const { signal } = events
    let tracks = []
    let width, step, tween, destination, drag, wheelTimer
    let tabStop = slots[initial].firstElementChild
    let visible = false
    let hovered = false
    let focused = false
    let stopped = false
    let dragged = false

    // All cards share one clock, a card-width apart. They wrap beyond the clipped edges.
    const position = () => tracks.length ? tracks[0].currentTime / interval : initial
    function seek(value) {
      const time = wrap(value) * interval
      for (const animation of tracks) animation.currentTime = time
    }
    function sync() {
      const play = visible && !document.hidden && !stopped && !hovered && !focused &&
        !reduced.matches && !drag && !wheelTimer && !tween
      for (const animation of tracks) {
        if (play) animation.play()
        else animation.pause()
      }
    }

    function layout() {
      if (!visible) return
      const nextWidth = rail.clientWidth
      const nextStep = slots[0].offsetWidth
      if (!nextWidth || !nextStep) return
      if (width === nextWidth && step === nextStep) return sync()
      width = nextWidth
      step = nextStep
      const current = position()
      for (const animation of tracks) animation.cancel()
      // Sample the arc on resize only. Native transform animations handle continuous motion.
      const keyframes = Array.from({ length: 33 }, (_, i) => {
        const x = (0.5 - i / 32) * slots.length * step
        const edge = x / (width / 2)
        const y = edge * edge * Math.min(width * 0.008, 15)
        return { transform: `translate3d(${x}px, ${y}px, 0) rotate(${edge * 1.7}deg)` }
      })
      tracks = slots.map((slot, i) => {
        const animation = slot.animate(keyframes, {
          duration: interval * slots.length, iterations: Infinity,
          delay: -wrap(slots.length / 2 - i) * interval,
        })
        animation.pause()
        return animation
      })
      seek(current)
      sync()
    }

    function moveTo(target) {
      tween?.kill()
      destination = target
      const positionNow = { value: position() }
      if (reduced.matches) {
        seek(target)
        tween = null
      } else {
        tween = gsap.to(positionNow, {
          value: target, duration: 0.62, ease: 'power3.out',
          onUpdate: () => seek(positionNow.value),
          onComplete: () => { tween = null; sync() },
        })
      }
      sync()
    }

    function center(index) {
      // Take the nearest path, including when stepping from the last image to the first.
      moveTo(index + slots.length * Math.round((position() - index) / slots.length))
    }

    function advance(direction) {
      center((tween ? destination : Math.round(position())) + direction)
    }

    function interrupt() {
      clearTimeout(wheelTimer)
      wheelTimer = null
      tween?.kill()
      tween = null
    }

    rail.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return
      interrupt()
      dragged = false
      drag = { id: event.pointerId, x: event.clientX, start: position(), time: event.timeStamp }
      event.target.setPointerCapture(event.pointerId)
      sync()
    }, { signal })
    rail.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return
      const dx = drag.x - event.clientX
      if (!dragged && Math.abs(dx) < 5) return
      dragged = true
      rail.dataset.dragging = 'true'
      seek(drag.start + dx / step)
    }, { signal })
    function release(event) {
      if (drag?.id !== event.pointerId) return
      const { start, x, time } = drag
      drag = null
      delete rail.dataset.dragging
      if (!dragged || event.type !== 'pointerup') return sync()
      const distance = (x - event.clientX) / step
      const coast = Math.max(-1.25, Math.min(1.25, distance * 95 / Math.max(80, event.timeStamp - time)))
      moveTo(Math.round(start + distance + coast))
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      rail.addEventListener(type, release, { signal })
    }
    // Leave ordinary vertical wheel gestures to the page.
    rail.addEventListener('wheel', event => {
      if (drag || event.ctrlKey) return
      const dx = event.deltaX || (event.shiftKey && event.deltaY)
      if (!dx || (!event.shiftKey && Math.abs(dx) <= Math.abs(event.deltaY))) return
      event.preventDefault()
      interrupt()
      seek(position() + dx * (event.deltaMode === 1 ? 16 : 1) / step)
      wheelTimer = setTimeout(() => { wheelTimer = null; moveTo(Math.round(position())) }, 130)
      sync()
    }, { signal, passive: false })

    region.addEventListener('pointerenter', e => { hovered = e.pointerType === 'mouse'; sync() }, { signal })
    region.addEventListener('pointerleave', () => { hovered = false; sync() }, { signal })
    region.addEventListener('focusin', e => {
      focused = e.target.matches(':focus-visible')
      if (rail.contains(e.target)) {
        tabStop.tabIndex = -1
        tabStop = e.target
        tabStop.tabIndex = 0
        if (focused && tracks.length) center(Number(tabStop.dataset.index))
      }
      sync()
    }, { signal })
    region.addEventListener('focusout', () => { focused = false; sync() }, { signal })
    region.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const direction = event.key === 'ArrowLeft' ? -1 : 1
      if (rail.contains(event.target)) {
        const index = wrap(Number(event.target.dataset.index) + direction)
        slots[index].firstElementChild.focus({ preventScroll: true })
      } else advance(direction)
    }, { signal })
    document.addEventListener('visibilitychange', sync, { signal })
    reduced.addEventListener('change', sync, { signal })
    const resize = new ResizeObserver(layout)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.001
      if (visible) {
        setLoaded(true)
        layout()
      } else {
        interrupt()
        sync()
      }
    }, { threshold: 0.001 })
    observer.observe(region)
    resize.observe(rail)
    control.current = {
      advance,
      select: event => event.detail === 0 || !dragged,
      pause(value) { stopped = value; sync() },
    }
    return () => {
      events.abort()
      observer.disconnect()
      resize.disconnect()
      interrupt()
      for (const animation of tracks) animation.cancel()
      control.current = null
    }
  }, [])

  useLayoutEffect(() => { control.current.pause(paused) }, [paused])

  return (
    <div id="showcase" ref={root} className="showcase" role="region" aria-roledescription="轮播图" aria-label="作品速览">
      <div className="showcase-rail">
        {frames.map((frame, i) => (
          <div className="showcase-slot" key={frame.image}>
            <button type="button" className="showcase-card" data-index={i} tabIndex={i === initial ? 0 : -1}
              aria-label={`查看作品《${frame.label}》`} aria-haspopup="dialog"
              onClick={event => { if (control.current.select(event)) onSelect(i) }}>
              {loaded && <img src={media(frame.image.replace('.webp', '-sm.webp'))}
                draggable="false" decoding="async" fetchPriority="low" alt={frame.alt} />}
            </button>
          </div>
        ))}
      </div>
      <div className="showcase-controls">
        <button type="button" aria-label="向前滑动作品" onClick={() => control.current.advance(-1)} />
        <button type="button" aria-label="向后滑动作品" onClick={() => control.current.advance(1)} />
      </div>
    </div>
  )
}
