import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'

gsap.config({ autoSleep: 30 })

const open = 'inset(0% 0% 0% 0%)'
const up = 'inset(100% 0% 0% 0%)'
const down = 'inset(0% 0% 100% 0%)'
const across = 'inset(0% 100% 0% 0%)'
const clean = 'transform,transformOrigin,clipPath'

// The outer mask and inner image move at different speeds, so the frame stays still.
function reveal(tl, targets, at, { mask = down, y = 42, duration = 1.15, stagger = 0 } = {}) {
  tl.fromTo(targets, { clipPath: mask, y }, {
    clipPath: open, y: 0, duration, stagger, clearProps: clean, immediateRender: true,
  }, at)
}

function settleImage(tl, images, at, stagger = 0) {
  tl.fromTo(images, { scale: 1.19, yPercent: 4 }, {
    scale: 1, yPercent: 0, duration: 1.65, stagger, ease: 'power3.out', clearProps: clean, immediateRender: true,
  }, at)
}

function typeIn(tl, line, at, stagger = 0.034) {
  tl.fromTo(line, { xPercent: -12, scaleX: 1.15, transformOrigin: 'left bottom' }, {
    xPercent: 0, scaleX: 1, duration: 1.48, clearProps: clean, immediateRender: true,
  }, at)
  tl.fromTo(line.children, { yPercent: 118, scaleY: 0.28, skewX: -9, transformOrigin: '50% 100%' }, {
    yPercent: 0, scaleY: 1, skewX: 0, stagger, duration: 1.16, clearProps: clean, immediateRender: true,
  }, at)
}

function opening(tl, hero) {
  const shutters = hero.querySelector('.opening-shutters')
  const word = hero.querySelector('.cover-word')
  tl.set(shutters, { display: 'block' }, 0)
    .fromTo(hero.querySelector('.hero-scene'), { scale: 1.14 }, {
      scale: 1, duration: 2.55, ease: 'power2.out', clearProps: 'transform',
    }, 0)
    .fromTo(shutters.children, { yPercent: i => i ? 7 : -7 }, {
      yPercent: i => i ? 102 : -102, duration: 1.42, ease: 'power3.inOut',
    }, 0)
    .set(shutters, { clearProps: 'display' }, 1.43)
    .set(shutters.children, { clearProps: 'transform' }, 1.43)
    .fromTo(word, { yPercent: 115, scaleX: 0.72, scaleY: 0.36, transformOrigin: '0% 100%' }, {
      yPercent: 0, scaleX: 1, scaleY: 1, duration: 1.52, immediateRender: true, clearProps: clean,
    }, 0.26)
    .fromTo(word, { '--cut': '0%' }, {
      '--cut': '100%', duration: 1.18, ease: 'power2.inOut', immediateRender: true, clearProps: '--cut',
    }, 0.87)
  typeIn(tl, hero.querySelector('.type-line'), 0.49, 0.064)
  reveal(tl, '.cover-figure', 0.44, { mask: 'inset(0% 0% 0% 100%)', y: 0, duration: 1.48 })
  settleImage(tl, '.cover-figure img', 0.44)
  if (window.scrollY <= 1) {
    reveal(tl, '.brand, .navigation a, .header-actions', 0.38, { y: -24, duration: 0.92, stagger: 0.058 })
  }
  reveal(tl, '.roles li', 1.03, { mask: up, y: 24, duration: 0.92, stagger: 0.075 })
  reveal(tl, '.hero-actions > a', 1.23, { mask: up, y: 36, stagger: 0.13 })
  reveal(tl, '.hero-footer', 1.32, { mask: up, y: 54, duration: 1.18 })
  reveal(tl, '.cover-tools > *, .film-credit', 1.47, { mask: across, y: 0, duration: 0.8, stagger: 0.052 })
}

function heading(tl, block) {
  typeIn(tl, block.querySelector('.type-line'), 0)
  reveal(tl, block.querySelectorAll('.heading-zh, .section-note'), 0.42, { mask: across, y: 12, stagger: 0.13 })
}

function profile(tl, block) {
  reveal(tl, '.portrait', 0, { y: 0, duration: 1.32 })
  settleImage(tl, '.portrait img', 0)
  reveal(tl, '.profile-detail', 0.18, { mask: across })
  reveal(tl, '.profile-contact', 0.35, { mask: up, y: 32 })
  reveal(tl, block.querySelectorAll('.intro p, .metrics > div'), 0.4, { mask: up, y: 30, stagger: 0.105 })
}

function project(tl, block) {
  reveal(tl, block.querySelectorAll('.work-still'), 0, { mask: across, y: 28, stagger: 0.115, duration: 1.23 })
  settleImage(tl, block.querySelectorAll('.work-still img'), 0, 0.115)
  reveal(tl, block.querySelector('.work-caption'), 0.24, { y: 60 })
  reveal(tl, block.querySelectorAll('.work-caption > :not(.frame-light)'), 0.42, { mask: up, y: 28, stagger: 0.085 })
}

function brand(tl, block) {
  const slides = block.querySelectorAll('.prism-slide:not([aria-hidden])')
  reveal(tl, slides, 0, { mask: up, y: 40, duration: 1.25, stagger: { each: 0.11, from: 'center' } })
  settleImage(tl, block.querySelector('.prism-slide[aria-current] img'), 0)
  reveal(tl, block.querySelectorAll('.prism-caption, .prism-controls'), 0.46, { mask: up, y: 30, stagger: 0.14 })
}

function capabilities(tl, block) {
  reveal(tl, block.children, 0, { mask: up, y: 78, stagger: 0.165, duration: 1.35 })
  reveal(tl, block.querySelectorAll('.discipline-mark'), 0.24, { mask: across, y: 0, stagger: 0.165 })
}

function closing(tl, section) {
  section.querySelectorAll('.type-line').forEach((line, i) => typeIn(tl, line, i * 0.21, 0.055))
  reveal(tl, '.contact-content .kicker', 0.34, { mask: across, y: 0 })
  // Keep the glass and the type registered while the light travels across the panes.
  reveal(tl, '.thank-pane', 0.48, { mask: across, y: 0, duration: 1.65, stagger: 0.05 })
  reveal(tl, '.contact-methods, .contact-footer', 0.72, { mask: up, y: 36, stagger: 0.15 })
}

export default function usePortfolioMotion() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const cues = new Map()
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const cue = cues.get(entry.target)
          if (!cue) continue
          const visible = entry.intersectionRatio >= (cue.build === opening ? 0.45 : 0.01)
          if (visible && !cue.tl) startCue(cue)
          else if (!visible && cue.tl) cue.tl.progress(1)
        }
      }, { threshold: [0.01, 0.45] })

      // Keep only unfinished sequences. The browser detects crossings even during anchor jumps.
      function startCue(cue) {
        const now = performance.now() / 1000
        cue.start = Math.max(now, (cue.previous?.start ?? -Infinity) + cue.gap)
        cue.tl = gsap.timeline({
          paused: true, defaults: { ease: 'power4.out' },
          onComplete: () => {
            observer.unobserve(cue.target)
            cues.delete(cue.target)
            cue.tl = null
            if (!cues.size) removeListeners()
          },
        })
        cue.build(cue.tl, cue.element)
        cue.element.classList.remove('motion-waiting')
        cue.tl.delay(cue.start - now).restart(true)
      }

      function watch(element, build, previous, gap = 0.55) {
        const target = build === closing ? element.querySelector('.contact-thank') : element
        const cue = { target, element, build, previous, gap }
        cues.set(target, cue)
        if (build !== opening) element.classList.add('motion-waiting')
        observer.observe(target)
        return cue
      }

      const main = document.getElementById('main')
      const hero = main.querySelector('.hero')
      const intro = watch(hero, opening)
      // Set the opening masks before the first paint. Other timelines are created on demand.
      if (hero.getBoundingClientRect().bottom > window.innerHeight * 0.45) startCue(intro)
      const blocks = { profile, work: project, brand, capabilities }
      for (const section of main.querySelectorAll('.section')) {
        const title = watch(section.querySelector('.section-heading'), heading)
        let previous = title
        for (const block of section.querySelectorAll('.profile-grid, .work-card, .prism, .capabilities-grid')) {
          previous = watch(block, blocks[section.id], previous, previous === title ? 0.55 : 0.3)
        }
      }
      watch(main.querySelector('#contact'), closing)

      function finishOnInput(event) {
        if (!event.target.closest('a, button')) return
        for (const cue of cues.values()) {
          const inOpeningNav = cue.build === opening && cue.tl && event.target.closest('.site-header')
          if (!inOpeningNav && !cue.element.contains(event.target)) continue
          if (!cue.tl) startCue(cue)
          cue.tl.progress(1)
          break
        }
      }
      document.addEventListener('focusin', finishOnInput)
      document.addEventListener('pointerdown', finishOnInput, true)
      function removeListeners() {
        document.removeEventListener('focusin', finishOnInput)
        document.removeEventListener('pointerdown', finishOnInput, true)
      }
      return () => {
        removeListeners()
        observer.disconnect()
        cues.forEach(({ element, tl }) => {
          tl?.revert()
          element.classList.remove('motion-waiting')
        })
        cues.clear()
      }
    })
    return () => media.revert()
  }, [])
}
