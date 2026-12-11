import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { media, preview } from './content.js'
import './prism-carousel.css'

// The two zero-width slots let new neighbours slide in when the order wraps.
const slots = [-4, -3, -2, -1, 0, 1, 2, 3, 4]
const stripWidths = [0, 0.316, 0.104, 0.036, 0]
const wrap = (index, length) => ((index % length) + length) % length
const number = value => String(value).padStart(2, '0')

function slideStyle(offset, image) {
  const distance = Math.min(4, Math.abs(offset))
  const level = Math.min(3, Math.floor(distance))
  const fraction = distance - level
  return {
    '--front': Math.max(0, 1 - distance),
    '--strip': stripWidths[level] * (1 - fraction) + stripWidths[level + 1] * fraction,
    '--visibility': Math.min(1, 4 - distance),
    // A CSS variable used by an external stylesheet resolves relative URLs against that stylesheet.
    '--photo': `url("${new URL(media(image), document.baseURI).href}")`,
  }
}

export default function PrismCarousel({ items, autoplay, onSelect }) {
  const stage = useRef(null)
  const activeSlide = useRef(null)
  const gesture = useRef(null)
  const [position, setPosition] = useState(0)
  const [direction, setDirection] = useState(0)
  const [drag, setDrag] = useState(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const index = wrap(position, items.length)
  const current = items[index]
  const playing = autoplay && visible && !hovered && !focused && drag === null

  const move = useCallback(steps => {
    setDirection(Math.sign(steps))
    setPosition(previous => previous + steps)
  }, [])

  useEffect(() => {
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.35
      update()
    }, { threshold: 0.35 })
    observer.observe(stage.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => move(1), 4500)
    return () => window.clearTimeout(timer)
  }, [playing, position, move])

  useLayoutEffect(() => {
    if (stage.current.contains(document.activeElement)) activeSlide.current.focus({ preventScroll: true })
  }, [position])

  useEffect(() => {
    const element = stage.current
    let lastWheel = -Infinity
    function onWheel(event) {
      if (event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaY) >= Math.abs(event.deltaX))) return
      const delta = event.deltaX || event.deltaY
      if (!delta) return
      event.preventDefault()
      if (event.timeStamp - lastWheel > 180) move(Math.sign(delta))
      lastWheel = event.timeStamp
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [move])

  function onKeyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    setFocused(true)
    move(event.key === 'ArrowRight' ? 1 : -1)
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return
    gesture.current = { id: event.pointerId, x: event.clientX, time: event.timeStamp, moved: false }
    event.target.setPointerCapture(event.pointerId)
  }

  function updateDrag(event) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    const delta = start.x - event.clientX
    if (!start.moved && Math.abs(delta) < 6) return
    start.moved = true
    setDrag(Math.max(-1, Math.min(1, delta / stage.current.clientHeight)))
  }

  function endDrag(event) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId) return
    start.id = null
    setDrag(null)
    if (!start.moved || event.type !== 'pointerup') return
    const delta = start.x - event.clientX
    const speed = Math.abs(delta) / Math.max(1, event.timeStamp - start.time)
    if (Math.abs(delta) > stage.current.clientHeight * 0.18 || speed > 0.45) move(Math.sign(delta))
  }

  return (
    <div className="prism" role="group" aria-roledescription="轮播" aria-label="品牌设计作品，使用左右方向键切换画面"
      onPointerEnter={event => setHovered(event.pointerType === 'mouse')} onPointerLeave={() => setHovered(false)}
      onFocus={event => setFocused(event.target.matches(':focus-visible'))}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
      onKeyDown={onKeyDown}>
      <div className="prism-stage" ref={stage} data-direction={direction} data-dragging={drag !== null}
        onPointerDown={startDrag} onPointerMove={updateDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        {slots.map(offset => {
          const slide = items[wrap(position + offset, items.length)]
          const active = offset === 0
          const outside = Math.abs(offset) === 4
          return (
            <button key={position + offset} className="prism-slide" type="button" style={slideStyle(offset - (drag ?? 0), slide.image)}
              ref={active ? activeSlide : null} aria-current={active || undefined} aria-hidden={outside || undefined}
              aria-haspopup={active ? 'dialog' : undefined} tabIndex={active ? 0 : -1}
              aria-label={active ? `放大「${slide.label}」` : `切换到「${slide.label}」`}
              onClick={event => {
                if (event.detail && gesture.current?.moved) return
                if (active) onSelect(index)
                else move(offset)
              }}>
              <picture>
                {!active && <source type="image/avif" srcSet={preview(slide.image, 640)} />}
                <img src={media(slide.image)} alt={slide.alt} loading="lazy" decoding="async" draggable="false" width="1280" height="720" />
              </picture>
              {active && direction !== 0 && (
                <span className="prism-sweep" aria-hidden="true"><span className="prism-split" /></span>
              )}
            </button>
          )
        })}
      </div>
      <div className="prism-caption" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        <h3 key={current.label}>{current.label}</h3>
        <p key={current.image}>{current.alt}</p>
      </div>
      <div className="prism-controls">
        <button type="button" aria-label="上一张品牌画面" onClick={() => move(-1)}><span aria-hidden="true" /></button>
        <span className="prism-count">{number(index + 1)} / {number(items.length)}</span>
        <button type="button" aria-label="下一张品牌画面" onClick={() => move(1)}><span aria-hidden="true" /></button>
      </div>
    </div>
  )
}
