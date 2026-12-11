import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { brandProject, capabilities, coverSizes, heroFilm, media, metrics, preview, profile, projects, showcase } from './content.js'
import AmbientBackdrop from './backgrounds/AmbientBackdrop.jsx'
import FrameBorder from './FrameBorder.jsx'
import PrismCarousel from './PrismCarousel.jsx'
import Showcase from './Showcase.jsx'
import usePortfolioMotion from './usePortfolioMotion.js'

const links = [
  ['home', '首页'],
  ['profile', '个人经历'],
  ['work', '精选项目'],
  ['brand', '品牌设计'],
  ['capabilities', '个人优势'],
  ['contact', '联系我'],
]

function Brand({ onNavigate }) {
  return (
    <a className="brand" href="#home" aria-label="宋彪作品集首页" onClick={onNavigate}>
      <span className="brand-name">宋彪<span lang="en">SONG BIAO</span></span>
    </a>
  )
}

function Header() {
  const [active, setActive] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const floating = active !== 'home' || menuOpen
  const menuButton = useRef(null)
  const header = useRef(null)

  useEffect(() => {
    // Observe a one-pixel strip at the navigation boundary, including on anchor jumps.
    let observer
    let observedHeight = 0
    function observeSections() {
      const height = document.documentElement.clientHeight
      if (height === observedHeight) return
      observedHeight = height
      observer?.disconnect()
      const top = Math.min(Math.floor(height * 0.35), 240)
      observer = new IntersectionObserver(entries => {
        const current = entries.findLast(entry => entry.isIntersecting)
        if (current) setActive(current.target.id === 'showcase' ? 'profile' : current.target.id)
      }, { rootMargin: `-${top}px 0px -${Math.max(0, height - top - 1)}px 0px` })
      for (const [id] of links) observer.observe(document.getElementById(id))
      observer.observe(document.getElementById('showcase'))
    }
    observeSections()
    window.addEventListener('resize', observeSections)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', observeSections)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const desktop = window.matchMedia('(min-width: 761px)')
    function dismiss(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    function onOutside(event) {
      if (!header.current?.contains(event.target)) setMenuOpen(false)
    }
    function onResize() {
      if (desktop.matches) setMenuOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', onOutside)
    desktop.addEventListener('change', onResize)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', onOutside)
      desktop.removeEventListener('change', onResize)
    }
  }, [menuOpen])

  return (
    <header ref={header} className={`site-header ${floating ? 'floating' : ''}`}>
      <div className="shell header-inner">
        <Brand onNavigate={() => setMenuOpen(false)} />
        <nav id="primary-navigation" className={`navigation ${menuOpen ? 'expanded' : ''}`} aria-label="主导航">
          {links.slice(0, -1).map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="header-contact" href="#contact" aria-current={active === 'contact' ? 'location' : undefined} onClick={() => setMenuOpen(false)}>
            <span className="mail-icon" aria-hidden="true" />联系我
          </a>
          <button ref={menuButton} type="button" className={`menu-toggle ${menuOpen ? 'open' : ''}`} aria-label={menuOpen ? '关闭导航' : '打开导航'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}

function TypeLine({ children }) {
  return (
    <span className="type-window" lang="en">
      <span className="type-line">
        {Array.from(children, (letter, i) => <span className="type-glyph" key={i}>{letter}</span>)}
      </span>
    </span>
  )
}

function Hero({ galleryOpen, onFilm, wantsMotion, setWantsMotion }) {
  const film = heroFilm.frames[0]
  const root = useRef(null)
  const video = useRef(null)
  const [visible, setVisible] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => !document.hidden)
  const [renderer, setRenderer] = useState('idle')
  const [AeroShards, setAeroShards] = useState(null)
  const [videoFile] = useState(() => window.matchMedia('(max-width: 760px)').matches ? film.compact : film.video)
  const [openingAt] = useState(() => performance.now())
  const [clipFailed, setClipFailed] = useState(false)
  const playing = wantsMotion && visible && tabVisible && !galleryOpen
  const videoOnly = renderer === 'video'
  const showVideo = videoOnly && !clipFailed

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.02), { threshold: 0.02 })
    observer.observe(root.current)
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onPreference = () => {
      setWantsMotion(!preference.matches && !navigator.connection?.saveData)
      if (preference.matches) setRenderer('idle')
    }
    const onVisibility = () => setTabVisible(!document.hidden)
    preference.addEventListener('change', onPreference)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', onPreference)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [setWantsMotion])

  useEffect(() => {
    if (!playing || renderer !== 'idle') return
    // No renderer or video download until the opening has settled and the hero is visible.
    let cancelled = false
    const timer = window.setTimeout(async () => {
      if (!navigator.gpu || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setRenderer('video')
        return
      }
      try {
        const scene = await import('./backgrounds/AeroShards.jsx')
        if (cancelled) return
        setAeroShards(() => scene.default)
        setRenderer('loading')
      } catch {
        if (!cancelled) setRenderer('video')
      }
    }, Math.max(0, openingAt + 2250 - performance.now()))
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [playing, renderer, openingAt])

  useEffect(() => {
    const clip = video.current
    if (!clip || !showVideo || !playing) return
    let current = true
    clip.play().catch(error => {
      if (current && error.name !== 'AbortError') setWantsMotion(false)
    })
    return () => {
      current = false
      clip.pause()
    }
  }, [playing, showVideo, setWantsMotion])

  return (
    <section className="hero" id="home" aria-labelledby="hero-title" ref={root}>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-scene">
          <picture>
            <source type="image/avif" srcSet={media('optimized/aero-shards-poster.avif')} />
            <img className="scene-poster" src={media(film.poster)} alt="" fetchPriority="high" />
          </picture>
          {showVideo && <video ref={video} muted loop playsInline preload="none" src={media(videoFile)}
            onError={() => setClipFailed(true)} />}
          {AeroShards && (renderer === 'ready' || renderer === 'loading') && <AeroShards className={renderer === 'ready' ? 'ready' : ''} paused={!playing} mouseInteraction={playing}
            intro={false} dpr={1.5} onReady={() => setRenderer('ready')} onError={() => setRenderer('video')} />}
        </div>
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="opening-shutters" aria-hidden="true"><span /><span /></div>
      <div className="hero-inner">
        <div className="shell cover-stage">
          <div className="hero-body">
            <h1 className="hero-title" id="hero-title" aria-label="宋彪的设计作品集">
              <span className="type-window" lang="en"><span className="cover-word" data-ink="PORTFOLIO">PORTFOLIO</span></span>
              <TypeLine>DESIGN</TypeLine>
            </h1>
            <ul className="roles" aria-label="设计领域">{profile.disciplines.map(role => <li key={role}>{role}</li>)}</ul>
            <div className="hero-actions">
              <a className="work-cta" href="#work"><span className="grid-symbol" aria-hidden="true"><i /><i /><i /><i /></span>浏览精选项目</a>
              <a className="profile-link" href="#profile">认识宋彪</a>
            </div>
          </div>
          <picture className="cover-figure">
            <source type="image/avif" sizes={coverSizes}
              srcSet={`${media('optimized/song-biao-techwear-640.avif')} 640w, ${media('optimized/song-biao-techwear.avif')} 1024w`} />
            <img src={media('song-biao-techwear.webp')} width="1024" height="1536" fetchPriority="high" alt="宋彪的三维卡通形象，身穿银白色连帽外套，侧身望向左方" />
          </picture>
        </div>
        <div className="hero-footer">
          <div className="shell cover-band">
            <dl className="cover-tools">
              <dt>创作工具</dt>
              <dd lang="en"><abbr title="Cinema 4D">C4D</abbr></dd>
              <dd lang="en">Blender</dd>
              <dd lang="en"><abbr title="After Effects">AE</abbr></dd>
              <dd lang="en"><abbr title="Premiere Pro">PR</abbr></dd>
              <dd lang="en">AI</dd>
            </dl>
            <div className="film-credit">
              <button className="film-title" type="button" onClick={onFilm} aria-label={`查看背景片段《${heroFilm.title}》`}>
                <span className="film-label">背景影像</span>
                <span className="film-name">{heroFilm.title}</span>
              </button>
              {(!clipFailed || !videoOnly) && (
                <button type="button" className="motion-toggle" aria-label={playing ? '暂停背景动画' : '播放背景动画'} title={playing ? '暂停背景动画' : '播放背景动画'} onClick={() => setWantsMotion(!wantsMotion)}>
                  <span className={playing ? 'pause-icon' : 'play-icon'} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function SectionHeading({ english, children, id, note }) {
  return (
    <div className="section-heading">
      <h2 id={id} aria-label={`${english} · ${children}`}>
        <TypeLine>{english}</TypeLine>
        <span className="heading-zh">{children}</span>
      </h2>
      {note && <p className="section-note">{note}</p>}
    </div>
  )
}

function Profile() {
  return (
    <section className="section profile-section" id="profile" aria-labelledby="profile-title">
      <div className="shell">
        <SectionHeading english="PROFILE" id="profile-title">个人经历</SectionHeading>
        <div className="profile-grid">
          <aside className="profile-aside">
            <figure className="portrait">
              <img src={media('song-biao.webp')} width="849" height="850" loading="lazy" fetchPriority="low" decoding="async" alt="宋彪的侧面肖像" />
              <figcaption><strong>{profile.name}</strong><span lang="en">SONG BIAO</span></figcaption>
            </figure>
            <FrameBorder className="profile-contact">
              <a href={`mailto:${profile.email}`}><span>邮箱</span>{profile.email}</a>
            </FrameBorder>
          </aside>
          <FrameBorder className="profile-detail">
            <div className="intro"><p>{profile.introduction}</p><p>{profile.practice}</p></div>
            <dl className="metrics">
              {metrics.map(({ label, value, unit }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}<span className={unit === '年' ? 'unit-zh' : undefined}>{unit}</span></dd>
                </div>
              ))}
            </dl>
          </FrameBorder>
        </div>
      </div>
    </section>
  )
}

function Projects({ onSelect }) {
  return (
    <section className="section work-section" id="work" aria-labelledby="work-title">
      <div className="shell">
        <SectionHeading english="SELECTED WORK" id="work-title" note={`${projects.length} 部短片`}>精选项目</SectionHeading>
        <div className="work-grid">
          {projects.map(project => (
            <article key={project.id} className="work-card" aria-labelledby={`work-${project.id}`}>
              <div className="work-stills" role="group" aria-label={`${project.title}的分镜`}>
                {project.frames.map((frame, index) => (
                  <button key={frame.image} type="button" className="work-still" aria-haspopup="dialog"
                    aria-label={`放大《${project.title}》的${frame.label}`} onClick={() => onSelect(project, index)}>
                    <picture>
                      <source type="image/avif" sizes="(max-width: 860px) 45vw, min(28vw, 530px)"
                        srcSet={`${preview(frame.image, 560)} 560w, ${preview(frame.image, 960)} 960w`} />
                      <img src={media(frame.image)} alt={frame.alt} width={project.width} height={project.height} loading="lazy" fetchPriority="low" decoding="async" />
                    </picture>
                    <span className="still-time" aria-hidden="true">{frame.time}</span>
                  </button>
                ))}
              </div>
              <FrameBorder className={project.id === 'nubank' ? 'work-caption work-caption--center' : 'work-caption'}>
                <p className="work-english" lang="en">{project.english}</p>
                <h3 id={`work-${project.id}`}><button className="project-opener" type="button" aria-haspopup="dialog" onClick={() => onSelect(project)}>{project.title}</button></h3>
                <p className="work-kind">{project.meta}</p>
                <p className="work-description">{project.description}</p>
              </FrameBorder>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function BrandDesign({ galleryOpen, onSelect }) {
  const [autoplay, setAutoplay] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setAutoplay(!preference.matches)
    preference.addEventListener('change', onChange)
    return () => preference.removeEventListener('change', onChange)
  }, [])

  const toggleLabel = autoplay ? '暂停品牌轮播' : '播放品牌轮播'
  const projectNote = (
    <>
      <span lang="en">{brandProject.title}</span>
      <button className="motion-toggle" type="button" aria-label={toggleLabel} title={toggleLabel} onClick={() => setAutoplay(!autoplay)}>
        <span className={autoplay ? 'pause-icon' : 'play-icon'} aria-hidden="true" />
      </button>
    </>
  )
  return (
    <section className="section brand-section" id="brand" aria-labelledby="brand-title">
      <div className="shell">
        <SectionHeading english={brandProject.english} id="brand-title" note={projectNote}>品牌设计</SectionHeading>
        <PrismCarousel items={brandProject.frames} autoplay={autoplay && !galleryOpen} onSelect={index => onSelect(brandProject, index)} />
      </div>
    </section>
  )
}

function Gallery({ project, start, onDismiss }) {
  const ref = useRef(null)
  const [index, setIndex] = useState(start)
  const frame = project.frames[index]
  const isShowcase = project === showcase
  const advance = step => setIndex(i => (i + step + project.frames.length) % project.frames.length)

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      opener?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog ref={ref} className={isShowcase ? 'gallery showcase-viewer' : 'gallery'} aria-labelledby="gallery-title"
      onKeyDown={event => {
        if (isShowcase && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault()
          advance(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      onCancel={event => { event.preventDefault(); onDismiss() }} onClick={event => { if (event.target === ref.current) onDismiss() }}>
      <div className="gallery-panel">
        <div className="gallery-header">
          <div><p className="work-english" lang="en">{project.english}</p><h2 id="gallery-title">{project.title}</h2></div>
          <button className="gallery-close" type="button" onClick={onDismiss} aria-label="关闭项目详情" autoFocus><span aria-hidden="true" /></button>
        </div>
        {project.meta && <p className="gallery-context">{project.meta}</p>}
        {project.description && <p className="gallery-description">{project.description}</p>}
        <figure className="gallery-frame">
          {frame.video ? <video key={frame.video} controls playsInline muted loop preload="metadata" aria-label={frame.label} poster={frame.poster && media(frame.poster)} src={media(frame.video)} /> : <img key={frame.image} src={media(frame.image)} alt={frame.alt} />}
          <figcaption aria-live="polite">
            <span>{frame.label}{frame.time && <small className="frame-time">{frame.time}</small>}</span>
            <span>{index + 1} / {project.frames.length}</span>
          </figcaption>
        </figure>
        {isShowcase ? (
          <div className="showcase-controls">
            <button type="button" aria-label="上一张作品" onClick={() => advance(-1)} />
            <button type="button" aria-label="下一张作品" onClick={() => advance(1)} />
          </div>
        ) : project.frames.length > 1 && <div className="frame-picker" role="group" aria-label="作品画面">{project.frames.map((item, i) => <button key={item.label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{item.label}</button>)}</div>}
      </div>
    </dialog>
  )
}

function Capabilities() {
  return (
    <section className="section capabilities-section" id="capabilities" aria-labelledby="capabilities-title">
      <div className="shell">
        <SectionHeading english="CAPABILITIES" id="capabilities-title">个人优势</SectionHeading>
        <div className="capabilities-grid">{capabilities.map(item => (
          <FrameBorder as="article" className="capability" key={item.mark}>
            <div className={`discipline-mark mark-${item.mark}`} aria-hidden="true"><i /><i /><i /></div>
            <p className="work-english" lang="en">{item.english}</p>
            <h3>{item.title}</h3><p className="capability-copy">{item.text}</p>
          </FrameBorder>
        ))}</div>
      </div>
    </section>
  )
}

// Small optical offsets repeat across the ribs of the glass.
const refractions = [[0, 0], [0.38, 1.8], [-0.24, 3.6], [-0.42, -1.3], [0.18, -2.4]]

function ContactArt() {
  return (
    <div className="contact-art" aria-hidden="true">
      <img src={media('contact-glass.webp')} width="2170" height="725" loading="lazy" decoding="async" alt="" />
      <div className="contact-thank" lang="en" style={{ '--panes': refractions.length }}>
        {refractions.map(([x, y], index) => (
          <div className="thank-pane" key={index} style={{ '--pane': index }}>
            <svg viewBox="0 0 600 180" preserveAspectRatio="none" focusable="false"
              style={{ transform: `translate(${x}%, ${y}%)` }}>
              {index === 0
                ? <text id="thank-type" x="10" y="168" textLength="580" lengthAdjust="spacingAndGlyphs">THANK</text>
                : <use href="#thank-type" />}
            </svg>
          </div>
        ))}
      </div>
    </div>
  )
}

function Contact() {
  const [copyState, setCopyState] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyState('邮箱已复制')
    } catch {
      setCopyState('请选中邮箱地址复制')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopyState(''), 3200)
  }
  return (
    <section className="contact-section" id="contact" aria-labelledby="contact-title">
      <ContactArt />
      <div className="shell contact-inner">
        <div className="contact-content">
          <p className="kicker section-label"><span lang="en">CONTACT</span><span className="slash">/</span>联系我</p>
          <h2 className="display contact-title" id="contact-title" lang="en" aria-label="Let’s talk">
            <TypeLine>LET’S</TypeLine>
            <TypeLine>TALK.</TypeLine>
          </h2>
          <div className="contact-methods">
            <div className="email-line"><span className="method-title">邮箱</span><a href={`mailto:${profile.email}`}>{profile.email}</a>
              <button type="button" className="copy-button" onClick={copyEmail} aria-label="复制邮箱地址" title="复制邮箱地址"><span className="copy-icon" aria-hidden="true" /></button>
              <span className="copy-message" role="status">{copyState}</span>
            </div>
          </div>
        </div>
        <footer className="contact-footer"><span>© {new Date().getFullYear()} 宋彪<span className="footer-slash">/</span><span lang="en">SONG BIAO</span></span><a href="#home">返回顶部</a></footer>
      </div>
    </section>
  )
}

export default function App() {
  const [selection, setSelection] = useState(null)
  const [wantsMotion, setWantsMotion] = useState(() => !navigator.connection?.saveData && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const selectProject = (project, start = 0) => setSelection({ project, start })

  useLayoutEffect(() => {
    const hash = window.location.hash
    const section = document.getElementById(hash.slice(1))
    if (!section || window.scrollY !== 0) return
    const alignSection = () => section.scrollIntoView({ behavior: 'instant', block: 'start' })
    alignSection()
    // Font metrics can shift sections below the fold. Respect any scroll since navigation.
    const initialScroll = window.scrollY
    document.fonts.ready.then(() => {
      if (section.isConnected && window.location.hash === hash && window.scrollY === initialScroll) alignSection()
    })
  }, [])

  usePortfolioMotion()

  return (
    <>
      <a className="skip-link" href="#main">跳到主要内容</a>
      <Header />
      <main id="main">
        <Hero galleryOpen={Boolean(selection)} onFilm={() => selectProject(heroFilm)}
          wantsMotion={wantsMotion} setWantsMotion={setWantsMotion} />
        <AmbientBackdrop paused={!wantsMotion || Boolean(selection)} />
        <Showcase paused={!wantsMotion || Boolean(selection)} onSelect={i => selectProject(showcase, i)} />
        <Profile />
        <Projects onSelect={selectProject} />
        <BrandDesign galleryOpen={Boolean(selection)} onSelect={selectProject} />
        <Capabilities />
        <Contact />
      </main>
      {selection && <Gallery project={selection.project} start={selection.start} onDismiss={() => setSelection(null)} />}
    </>
  )
}
