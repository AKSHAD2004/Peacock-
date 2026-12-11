import React, { useEffect, useRef, useState } from 'react'

const VIDEO_URL = 'https://thinkingods.com/demos/peacock-hero/hero.mp4'
// Second at which the fan starts opening. Change to match your clip.
const REVEAL_AT = 6.0
// Second at which the fan is fully open and covers the giant word.
const FAN_OPEN = 7.0

const rv = (d) => ({ '--d': d })

function Mark() {
  return (
    <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
      <rect x="12" y="18" width="2" height="12" rx="1" fill="#10201F" />
      <ellipse cx="13" cy="11" rx="11" ry="10" fill="#B8862A" />
      <ellipse cx="13" cy="11" rx="7.5" ry="6.8" fill="#0E7A5F" />
      <ellipse cx="13" cy="11" rx="4" ry="3.6" fill="#1F55A8" />
    </svg>
  )
}

function Hero() {
  const heroRef = useRef(null)
  const vidRef = useRef(null)
  const revealedRef = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [fanned, setFanned] = useState(false)
  const [thumbs, setThumbs] = useState(false)
  const [needsPlay, setNeedsPlay] = useState(false)

  const drawThumbs = () => {
    const v = vidRef.current
    if (!v || !v.videoWidth) return
    heroRef.current.querySelectorAll('canvas[data-crop]').forEach((c) => {
      const [x, y, s] = c.dataset.crop.split(',').map(Number)
      const size = Math.min(s * v.videoWidth, v.videoHeight)
      try { c.getContext('2d').drawImage(v, x * v.videoWidth, y * v.videoHeight, size, size, 0, 0, c.width, c.height) } catch (e) {}
    })
    setThumbs(true)
  }
  const reveal = () => {
    if (revealedRef.current) return
    revealedRef.current = true
    setRevealed(true)
    drawThumbs()
  }

  useEffect(() => {
    const v = vidRef.current
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) root.classList.add('reduce')

    const sample = () => {
      try {
        const c = document.createElement('canvas'); c.width = c.height = 1
        const g = c.getContext('2d', { willReadFrequently: true })
        const w = v.videoWidth, h = v.videoHeight
        g.drawImage(v, w * 0.94, h * 0.12, w * 0.04, h * 0.04, 0, 0, 1, 1)
        const [r, gg, b] = g.getImageData(0, 0, 1, 1).data
        root.style.setProperty('--bg', `rgb(${r},${gg},${b})`)
        root.style.setProperty('--ghost', `rgb(${Math.round(r * 0.8)},${Math.round(gg * 0.8)},${Math.round(b * 0.8)})`)
      } catch (e) { /* file:// or CORS: keep CSS fallbacks */ }
    }
    const fan = () => setFanned(true)
    const start = () => {
      v.muted = true
      const p = v.play()
      if (p && p.then) p.then(() => setPlaying(true)).catch(() => setNeedsPlay(true))
      else setPlaying(true)
    }
    const onLoaded = () => {
      sample()
      if (reduce) {
        v.currentTime = Math.max(0, (v.duration || 0) - 0.05)
        setPlaying(true); reveal(); fan()
      } else start()
    }
    const onTime = () => {
      if (v.currentTime >= REVEAL_AT) reveal()
      if (v.currentTime >= FAN_OPEN) fan()
    }
    const onEnded = () => { reveal(); fan() }
    const onError = () => { setPlaying(true); reveal() }
    const onSeeked = () => { if (reduce) drawThumbs() }

    v.addEventListener('loadeddata', onLoaded)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('ended', onEnded)
    v.addEventListener('error', onError)
    v.addEventListener('seeked', onSeeked)
    if (v.readyState >= 2) onLoaded()
    const t = setTimeout(() => { setPlaying(true); reveal() }, 12000)
    return () => {
      clearTimeout(t)
      v.removeEventListener('loadeddata', onLoaded)
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('ended', onEnded)
      v.removeEventListener('error', onError)
      v.removeEventListener('seeked', onSeeked)
    }
  }, [])

  const playClick = () => { const v = vidRef.current; v.muted = true; v.play().then(() => { setNeedsPlay(false); setPlaying(true) }) }
  const replay = () => {
    const v = vidRef.current
    revealedRef.current = false
    setRevealed(false); setFanned(false); setThumbs(false)
    v.currentTime = 0; v.muted = true
    v.play().then(() => setPlaying(true)).catch(() => setNeedsPlay(true))
  }

  const cls = ['hero', revealed && 'is-revealed', fanned && 'is-fanned', playing && 'is-playing'].filter(Boolean).join(' ')
  return (
    <header className={cls} ref={heroRef}>
      <video ref={vidRef} src={VIDEO_URL} muted autoPlay playsInline preload="auto" crossOrigin="anonymous" />
      <div className="word" aria-hidden="true">PEACOCK</div>
      <div className="overlay" />
      {needsPlay && <button className="pill playpill" onClick={playClick}>▶ Play intro</button>}

      <nav className="nav rv" style={rv(0)}>
        <a className="brand" href="#top"><Mark /><span>PEACOCK</span></a>
        <div className="links mono"><a href="#library">Library</a><a href="#templates">Templates</a><a href="#prompts">Prompts</a><a href="#pricing">Pricing</a></div>
        <div className="navr"><a className="signin mono" href="#signin">Sign in</a><a className="dark-pill" href="#access">Get access</a></div>
      </nav>

      <section className="copy">
        <div className="eyebrow mono rv" style={rv(1)}><i />Cinematic prompt library</div>
        <h1 className="rv" style={rv(2)}>Websites that open in <em>full colour</em></h1>
        <p className="lede rv" style={rv(3)}>Paste one prompt and get a page that lands, settles, then opens — every template is directed like a film opening.</p>
        <div className="ctas rv" style={rv(4)}>
          <a className="gold-pill" href="#access">Get the library <span className="arr">→</span></a>
          <a className="watch" href="#watch">Watch a build ↗</a>
        </div>
      </section>

      <aside className="cluster">
        <div className="trust rv" style={rv(5)}>
          <span className="avs"><b /><b /><b /><b /></span><span className="mono">Built for creators who ship</span>
        </div>
        <div className="cards">
          <Card d={6} head="Prompts / 01" crop="0.50,0.42,0.18" cap="Head study" stat="Copy · Paste" show={thumbs} />
          <Card d={7} head="Motion / 02" crop="0.36,0.30,0.22" cap="Eye-spots" stat="60fps" show={thumbs} off />
        </div>
      </aside>

      <div className="strip rv" style={rv(8)}>
        <div className="sp"><span className="mono">Species 03</span><i>Pavo cristatus</i></div>
        <div className="mono mid">Delhi NCR · 28.61° N</div>
        <button className="pill" onClick={replay}>↻ Replay</button>
      </div>
    </header>
  )
}

function Card({ d, head, crop, cap, stat, show, off }) {
  return (
    <div className={'card rv' + (off ? ' off' : '')} style={rv(d)}>
      <div className="mono chead">{head}</div>
      <div className="thumb">
        <canvas width="480" height="480" data-crop={crop} className={show ? 'on' : ''} />
        <span className="cap mono">{cap}</span>
      </div>
      <div className="cfoot"><span className="stat">{stat}</span><span className="dots"><i className="g" /><i /><i /></span></div>
    </div>
  )
}

function useInView() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.18 })
    el.querySelectorAll('.sr').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])
  return ref
}

function FanSvg() {
  const spokes = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI + (i / 10) * Math.PI
    return { x: 150 + Math.cos(a) * 120, y: 150 + Math.sin(a) * 120, i }
  })
  return (
    <svg className="fan" viewBox="0 0 300 170" aria-label="Fan opening from rest to display">
      <path className="arc" d="M30 150 A120 120 0 0 1 270 150" pathLength="1" />
      {spokes.map((s) => <line key={s.i} className="spoke" x1="150" y1="150" x2={s.x} y2={s.y} pathLength="1" style={{ '--i': s.i }} />)}
      {spokes.map((s) => (
        <g key={'e' + s.i} className="spot" style={{ '--i': s.i }}>
          <ellipse cx={s.x} cy={s.y} rx="9" ry="12" fill="#B8862A" /><ellipse cx={s.x} cy={s.y} rx="6" ry="8" fill="#0E7A5F" /><ellipse cx={s.x} cy={s.y} rx="3" ry="4" fill="#1F55A8" />
        </g>
      ))}
      <circle cx="150" cy="150" r="5" fill="#E2B85A" />
      <text x="30" y="168" className="svgl">REST</text><text x="240" y="168" className="svgl">DISPLAY</text>
    </svg>
  )
}

function Field() {
  const ref = useInView()
  return (
    <main className="field" ref={ref}>
      <div className="fhead">
        <div>
          <div className="mono kick sr" style={rv(0)}><span>02</span> Field notes — why a peacock</div>
          <h2 className="sr" style={rv(1)}>It lands, it settles, then opens in full colour.</h2>
        </div>
        <p className="sr" style={rv(2)}>A peacock doesn't show everything at once. It lands, settles, and only then opens the whole display in one move — which is how every template in the library is built.</p>
      </div>
      <div className="bento">
        <article className="note dark tall sr" style={rv(0)}>
          <div className="mono nl">Note 01 · Anatomy</div>
          <h3>The tail isn't actually the tail</h3>
          <p>The train is elongated upper-tail coverts. The real tail sits underneath and props it up.</p>
          <FanSvg />
        </article>
        <article className="note light sr" style={rv(1)}>
          <div className="mono nl">Note 02 · Colour</div>
          <h3>That blue isn't pigment</h3>
          <p>It's structural colour: microscopic layers in each feather barb bend light into blue and green.</p>
          <div className="chips"><span style={{ '--c': '#1F55A8' }}>Cobalt</span><span style={{ '--c': '#0E7A5F' }}>Emerald</span><span style={{ '--c': '#B8862A' }}>Bronze</span></div>
        </article>
        <article className="note light sr" style={rv(2)}>
          <div className="mono nl">Note 03 · Renewal</div>
          <h3>A new train every year</h3>
          <p>He sheds it after the breeding season and regrows it for the next.</p>
          <div className="mono lesson">→ Refresh the show, keep the bird</div>
        </article>
        <article className="note light wide sr" style={rv(3)}>
          <div><div className="mono nl">Note 04 · Home</div><h3>India's national bird</h3><p>Declared so in 1963, the Indian peacock is protected across the country.</p></div>
          <svg className="eye" viewBox="0 0 100 100" aria-hidden="true">
            {[46, 38, 30, 22, 14, 7].map((r, i) => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={['#B8862A', '#E2B85A', '#0E7A5F', '#1F55A8', '#0E7A5F', '#B8862A'][i]} strokeWidth="4" strokeDasharray={i % 2 ? '10 4' : '24 3'} />)}
          </svg>
        </article>
      </div>
      <div className="stats sr" style={rv(0)}>
        <div><div className="mono sl">Train</div><div className="sv">~1.5 m</div><div className="ruler"><i /></div></div>
        <div><div className="mono sl">Eye-spots</div><div className="sv">150+</div><div className="sdots">{[0, 1, 2, 3, 4, 5].map((n) => <i key={n} style={{ '--n': n }} />)}</div></div>
        <div><div className="mono sl">Colour</div><div className="sv">Zero <small>blue pigment</small></div><div className="shim" /></div>
        <div><div className="mono sl">Display</div><div className="sv gold"><i>One fan</i></div>
          <svg className="mini" viewBox="0 0 120 40"><path d="M5 38 A55 55 0 0 1 115 38" pathLength="1" /></svg></div>
      </div>
      <div className="closing sr" style={rv(0)}>
        <p>Pick a template. Paste the prompt. Open it in full colour.</p>
        <a className="gold-pill" href="#access">Get the library <span className="arr">→</span></a>
      </div>
    </main>
  )
}

export default function App() { return <><Hero /><Field /></> }
