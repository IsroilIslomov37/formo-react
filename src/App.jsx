import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import Lenis from 'lenis'
import './App.css'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

// заменить перед запуском
const CONFIG = { telegram: 'https://t.me/formo_kit_bot' }

const F_BODY = 'M70,0 L310,0 L242,70 L70,70 L70,120 L250,120 L180,192 L70,192 L70,260 L0,332 L0,70 Z'
const F_GOLD = 'M310,0 L345,0 L277,70 L242,70 Z'
const SHIRT = 'M120,40 L160,40 Q200,78 240,40 L280,40 L360,90 L320,150 L280,125 L280,360 L120,360 L120,125 L80,150 L40,90 Z'
const SHORTS = 'M110,0 L290,0 L312,170 L216,170 L200,66 L184,170 L88,170 Z'
// контур кройки в координатах сцены: shirt * 0.9 + (320,100)
const CUT = SHIRT.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${(x * 0.9 + 320).toFixed(1)},${(y * 0.9 + 100).toFixed(1)}`)

const STEPS = [
  { t: 'Mato', p: 'Har xil matolar orasidan oq mato tanlanadi.' },
  { t: 'Bichish', p: 'Qaychi matodan futbolka shaklini kesib oladi.' },
  { t: 'Tikish', p: 'Ism, raqam va logo futbolkaga tikiladi.' },
  { t: 'Shortik', p: 'Bir bosishda shortik futbolka uslubini oladi.' },
  { t: 'Qadoqlash', p: 'Forma firma qadogʻiga tartib bilan joylanadi.' },
  { t: 'Yetkazish', p: 'Qadoq yoʻlga chiqadi va eshigingizgacha yetib boradi.' },
  { t: 'Ulashish', p: 'Yangi formani doʻstlaringizga koʻrsating.' },
]

const FEATURES = [
  ['D', 'Dizayn studiyasi', 'Rang, old yozuv, orqa, logo va shortik — hammasi oʻzingizning qoʻlingizda.'],
  ['K', 'Klub formalari', 'Mashhur klublar katalogidan futbolka va shortik toʻplamini tanlang.'],
  ['F', 'Futbolka + shortik', 'Ism, raqam, shrift va oʻlchamlar S dan 3XL gacha.'],
  ['B', 'Buyurtmalarim', 'Faol va tugagan buyurtmalar bir joyda, holati koʻrinib turadi.'],
]
const HOW = [
  ['1', 'Tanlang', 'Dizayn yaratasiz yoki klub formasini tanlaysiz.'],
  ['2', 'Buyurtma bering', 'Oʻlcham, ism va raqamni kiritib savatga qoʻshasiz.'],
  ['3', 'Tasdiqlash', 'Operator buyurtmani tasdiqlab, tikuv sexiga uzatadi.'],
  ['4', 'Yetkazamiz', 'Biz 1–2 kunda bosamiz va eshigingizgacha yetkazamiz.'],
]

const Logo = ({ id, className, style }) => (
  <svg viewBox="0 0 345 332" className={className} style={style} aria-hidden="true">
    <path d={F_BODY} fill="#f3f4f8" />
    <path d={F_GOLD} fill="#d9a04a" />
  </svg>
)

/* единая сцена: всё нарисовано SVG, анимация привязана к скроллу */
function Stage() {
  return (
    <svg className="stage" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" role="img" aria-label="FORMO formasi yaratilish jarayoni">
      <defs>
        <pattern id="denim" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#2c4a8a" /><path d="M0 8L8 0" stroke="#3d62b0" strokeWidth="1.5" /></pattern>
        <pattern id="stripe" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#8b1e2d" /><rect width="12" height="24" fill="#a8283a" /></pattern>
        <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#1f7a5e" /><circle cx="9" cy="9" r="3" fill="#2fa07e" /></pattern>
        <clipPath id="stitchClip"><rect id="stitchRect" x="0" y="0" width="0" height="400" /></clipPath>
        <path id="shirtShape" d={SHIRT} />
        <g id="embro">
          <g transform="translate(176 92) scale(.14)"><path d={F_BODY} fill="#f2a33a" /><path d={F_GOLD} fill="#d9a04a" /></g>
          <text x="200" y="190" textAnchor="middle" fontSize="38" fontWeight="700" letterSpacing="1" fill="#f2a33a" stroke="#b5731c" strokeWidth="1" strokeDasharray="5 3">CHEMPION</text>
          <text x="200" y="285" textAnchor="middle" fontSize="108" fontWeight="700" fill="#f2a33a" stroke="#b5731c" strokeWidth="1.2" strokeDasharray="6 3">17</text>
        </g>
      </defs>

      {/* 1 — mato */}
      <g id="cloth" opacity="0">
        <rect x="300" y="80" width="400" height="400" rx="10" fill="url(#denim)" />
        <rect className="fab" x="300" y="80" width="400" height="400" rx="10" fill="url(#stripe)" opacity="0" />
        <rect className="fab" x="300" y="80" width="400" height="400" rx="10" fill="url(#dots)" opacity="0" />
        <rect className="fab" x="300" y="80" width="400" height="400" rx="10" fill="#f3f4f8" opacity="0" />
      </g>

      {/* 2 — bichish */}
      <path id="cutPath" d={CUT} fill="none" stroke="#f2a33a" strokeWidth="3" strokeDasharray="10 8" opacity="0" />
      <g id="scissors" opacity="0">
        <g transform="translate(-22 -22)">
          <path d="M6 6 L38 38" stroke="#c9ced8" strokeWidth="5" strokeLinecap="round" />
          <path d="M38 6 L6 38" stroke="#e6e9f0" strokeWidth="5" strokeLinecap="round" />
          <circle cx="40" cy="40" r="9" fill="none" stroke="#f2a33a" strokeWidth="4" />
          <circle cx="40" cy="4" r="9" fill="none" stroke="#f2a33a" strokeWidth="4" />
        </g>
      </g>

      {/* корпус: коробка (дно) */}
      <g id="boxBody" opacity="0">
        <rect x="330" y="290" width="340" height="180" rx="8" fill="#0f1a4a" stroke="#d9a04a" strokeWidth="3" />
        <rect x="330" y="290" width="340" height="26" fill="#161e48" />
      </g>

      {/* форма */}
      <g id="shirt" opacity="0">
        <g transform="translate(320 100) scale(.9)">
          <use href="#shirtShape" fill="#f3f4f8" stroke="#aab1cc" strokeWidth="3" />
          <path d="M160,40 Q200,78 240,40" fill="none" stroke="#c9ced8" strokeWidth="6" />
          <g clipPath="url(#stitchClip)"><use href="#embro" /></g>
        </g>
      </g>
      <g id="needle" opacity="0"><path d="M0 0 L26 -34" stroke="#e6e9f0" strokeWidth="3" strokeLinecap="round" /><circle cx="25" cy="-33" r="3" fill="#0b1230" /></g>

      <g id="shorts" opacity="0">
        <g transform="translate(520 170) scale(1.3)">
          <path id="shortsFill" d={SHORTS} fill="#3a4170" stroke="#aab1cc" strokeWidth="3" />
          <path className="sstripe" d="M110,0 L88,170 M290,0 L312,170" stroke="#f2a33a" strokeWidth="9" opacity="0" />
          <text className="snum" x="200" y="132" textAnchor="middle" fontSize="70" fontWeight="700" fill="#f2a33a" opacity="0">17</text>
          <g className="slogo" transform="translate(186 12) scale(.07)" opacity="0"><path d={F_BODY} fill="#f2a33a" /></g>
        </g>
      </g>

      {/* кнопка + курсор */}
      <g id="btn" opacity="0">
        <rect id="btnRect" x="325" y="488" width="350" height="46" rx="14" fill="#f2a33a1a" stroke="#f2a33a" strokeWidth="2" />
        <text x="500" y="518" textAnchor="middle" fontSize="20" fontWeight="500" letterSpacing="1" fill="#f2a33a">Futbolkaga moslashtirish</text>
      </g>
      <g id="cursor" opacity="0"><path d="M0 0 L0 30 L8 23 L14 36 L20 33 L14 21 L25 21 Z" fill="#fff" stroke="#070b1e" strokeWidth="2" strokeLinejoin="round" /></g>

      {/* крышка коробки */}
      <g id="lid" opacity="0">
        <rect x="320" y="262" width="360" height="52" rx="8" fill="#16245e" stroke="#d9a04a" strokeWidth="3" />
        <g transform="translate(404 270) scale(.1)"><path d={F_BODY} fill="#f3f4f8" /><path d={F_GOLD} fill="#d9a04a" /></g>
        <text x="458" y="299" fontSize="24" fontWeight="700" letterSpacing="9" fill="#f3f4f8">FORMO</text>
      </g>

      {/* 6 — дорога */}
      <g id="road" opacity="0">
        <g id="sky">
          {[40, 150, 290, 420, 560, 700, 840, 960, 1100, 1240, 1400].map((x, i) => (
            <rect key={x} x={x} y={330 - (i % 3) * 40} width={70 + (i % 4) * 14} height={110 + (i % 3) * 40} fill="#0b1230" stroke="#16245e" strokeWidth="2" />
          ))}
        </g>
        <rect x="-200" y="440" width="1600" height="140" fill="#10173a" />
        <g id="dash">{Array.from({ length: 24 }, (_, i) => <rect key={i} x={-200 + i * 120} y="500" width="60" height="6" fill="#8d95b5" opacity=".6" />)}</g>
        <g id="house">
          <rect x="1180" y="330" width="220" height="112" fill="#161e48" stroke="#d9a04a" strokeWidth="3" />
          <path d="M1160 332 L1290 250 L1420 332 Z" fill="#0b1230" stroke="#d9a04a" strokeWidth="3" />
          <rect x="1270" y="370" width="40" height="72" fill="#f2a33a" opacity=".85" />
        </g>
      </g>
      <g id="truck" opacity="0">
        <g transform="translate(350 300)">
          <rect x="0" y="0" width="260" height="140" rx="6" fill="#161e48" stroke="#d9a04a" strokeWidth="3" />
          <g transform="translate(96 40) scale(.12)"><path d={F_BODY} fill="#f3f4f8" /><path d={F_GOLD} fill="#d9a04a" /></g>
          <text x="130" y="112" textAnchor="middle" fontSize="16" fontWeight="700" letterSpacing="7" fill="#f3f4f8">FORMO</text>
          <path d="M260 40 L318 40 L346 84 L346 140 L260 140 Z" fill="#10173a" stroke="#d9a04a" strokeWidth="3" />
          <path d="M270 50 L314 50 L334 84 L270 84 Z" fill="#1fb5a0" opacity=".35" />
          <g transform="translate(60 144)"><g className="wheel"><circle r="22" fill="#070b1e" stroke="#8d95b5" strokeWidth="4" /><path d="M0 -18 V18 M-18 0 H18" stroke="#8d95b5" strokeWidth="3" /></g></g>
          <g transform="translate(290 144)"><g className="wheel"><circle r="22" fill="#070b1e" stroke="#8d95b5" strokeWidth="4" /><path d="M0 -18 V18 M-18 0 H18" stroke="#8d95b5" strokeWidth="3" /></g></g>
          <rect id="cargoBox" x="90" y="70" width="80" height="50" rx="4" fill="#0f1a4a" stroke="#d9a04a" strokeWidth="2" opacity="0" />
        </g>
      </g>
      <g id="parcel" opacity="0">
        <rect x="860" y="420" width="64" height="40" rx="4" fill="#0f1a4a" stroke="#d9a04a" strokeWidth="2.5" />
        <path d="M892 420 V460" stroke="#d9a04a" strokeWidth="3" />
        <g id="done"><circle cx="924" cy="418" r="16" fill="#1fb5a0" /><path d="M916 418 L922 424 L933 411" fill="none" stroke="#070b1e" strokeWidth="3.5" strokeLinecap="round" /></g>
      </g>

      {/* 7 — телефон с постом */}
      <g id="phone" opacity="0">
        <rect x="370" y="30" width="260" height="500" rx="34" fill="#0b1230" stroke="#8d95b5" strokeWidth="4" />
        <rect x="396" y="64" width="208" height="260" rx="14" fill="#10173a" />
        <g transform="translate(430 80) scale(.52)"><use href="#shirtShape" fill="#f3f4f8" /><g><use href="#embro" /></g></g>
        <circle cx="408" cy="352" r="14" fill="#f2a33a" />
        <rect x="430" y="344" width="90" height="8" rx="4" fill="#8d95b5" opacity=".5" />
        <text x="396" y="396" fontSize="18" fontWeight="500" fill="#f3f4f8">Yangi forma!</text>
        <text id="likes" x="396" y="428" fontSize="18" fill="#f2a33a">0 yoqdi</text>
        <g id="cm1" opacity="0"><rect x="396" y="446" width="170" height="26" rx="13" fill="#161e48" /><text x="410" y="464" fontSize="14" fill="#f3f4f8">Zoʻr forma!</text></g>
        <g id="cm2" opacity="0"><rect x="396" y="480" width="200" height="26" rx="13" fill="#161e48" /><text x="410" y="498" fontSize="14" fill="#f3f4f8">Menga ham kerak</text></g>
      </g>
      <g id="hearts">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${410 + i * 44} 440)`}><path className="heart" opacity="0" d="M0 -6 C-9 -18 -22 -4 0 12 C22 -4 9 -18 0 -6 Z" fill="#f2a33a" /></g>
        ))}
      </g>
    </svg>
  )
}

function Story({ lenisRef }) {
  const root = useRef(null)
  const bar = useRef(null)
  const stRef = useRef(null)
  const [step, setStep] = useState(0)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const q = (s) => root.current.querySelector(s)
      const qa = (s) => root.current.querySelectorAll(s)
      const box = { transformBox: 'fill-box', transformOrigin: '50% 50%' }
      gsap.set(['#shirt', '#shorts', '#cloth', '#scissors', '#lid', '#boxBody', '#truck', '#parcel', '#phone', '#cursor', '#btn', '#needle'].map(q), box)
      const cutLen = q('#cutPath').getTotalLength()
      gsap.set(qa('.heart'), { opacity: 0 })
      gsap.set(q('#cutPath'), { strokeDasharray: `${cutLen}`, strokeDashoffset: cutLen })

      const tl = gsap.timeline({ defaults: { ease: 'none' } })
      const fab = qa('.fab')
      // 0: mato
      tl.fromTo(q('#cloth'), { opacity: 0, y: 50, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.15 }, 0)
        .to(fab[0], { opacity: 1, duration: 0.12 }, 0.25)
        .to(fab[1], { opacity: 1, duration: 0.12 }, 0.5)
        .to(fab[2], { opacity: 1, duration: 0.15 }, 0.75)
        .to(q('#cloth'), { rotation: 2, duration: 0.5, yoyo: true, repeat: 1 }, 0.1)
      // 1: bichish
      tl.to(q('#scissors'), { opacity: 1, duration: 0.05 }, 1.0)
        .to(q('#cutPath'), { opacity: 1, strokeDashoffset: 0, duration: 0.8 }, 1.05)
        .to(q('#scissors'), { motionPath: { path: q('#cutPath'), align: q('#cutPath'), alignOrigin: [0.5, 0.5], autoRotate: true }, duration: 0.8 }, 1.05)
        .to(q('#shirt'), { opacity: 1, duration: 0.1 }, 1.85)
        .to([q('#cloth'), q('#cutPath'), q('#scissors')], { opacity: 0, duration: 0.12 }, 1.88)
      // 2: tikish
      tl.to(q('#needle'), { opacity: 1, duration: 0.05 }, 2.0)
        .fromTo(q('#needle'), { x: 380, y: 250 }, { x: 640, y: 250, duration: 0.85 }, 2.05)
        .to(q('#stitchRect'), { attr: { width: 400 }, duration: 0.85 }, 2.05)
        .to(q('#needle'), { opacity: 0, duration: 0.05 }, 2.92)
      // 3: shortik
      tl.to(q('#shirt'), { x: -170, scale: 0.85, duration: 0.3 }, 3.0)
        .fromTo(q('#shorts'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25 }, 3.2)
        .fromTo(q('#btn'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.15 }, 3.45)
        .fromTo(q('#cursor'), { opacity: 1, x: 980, y: 560 }, { x: 590, y: 512, duration: 0.3, ease: 'power2.out' }, 3.5)
        .to(q('#cursor'), { scale: 0.8, duration: 0.04, yoyo: true, repeat: 1 }, 3.8)
        .to(q('#btnRect'), { fill: '#f2a33a', duration: 0.05 }, 3.8)
        .to(q('#shortsFill'), { fill: '#f3f4f8', duration: 0.12 }, 3.85)
        .to(qa('.sstripe, .snum, .slogo'), { opacity: 1, duration: 0.12 }, 3.9)
        .to(q('#cursor'), { opacity: 0, duration: 0.05 }, 3.97)
      // 4: qadoqlash
      tl.to(q('#btn'), { opacity: 0, duration: 0.08 }, 4.0)
        .to(q('#boxBody'), { opacity: 1, duration: 0.12 }, 4.05)
        .to(q('#shirt'), { x: 0, y: 75, scale: 0.4, duration: 0.4 }, 4.1)
        .to(q('#shorts'), { x: -280, y: 75, scale: 0.4, duration: 0.4 }, 4.1)
        .fromTo(q('#lid'), { opacity: 1, y: -260 }, { y: 0, duration: 0.35, ease: 'bounce.out' }, 4.5)
        .to([q('#shirt'), q('#shorts')], { opacity: 0, duration: 0.05 }, 4.82)
      // 5: yetkazish
      tl.to(q('#road'), { opacity: 1, duration: 0.15 }, 5.0)
        .fromTo(q('#truck'), { opacity: 1, x: -900 }, { x: 0, duration: 0.4, ease: 'power2.out' }, 5.05)
        .to([q('#boxBody'), q('#lid')], { scale: 0.35, x: -20, y: 60, duration: 0.25, transformOrigin: '500px 380px' }, 5.4)
        .to([q('#boxBody'), q('#lid')], { opacity: 0, duration: 0.03 }, 5.65)
        .to(q('#cargoBox'), { opacity: 1, duration: 0.03 }, 5.65)
        .to(q('#dash'), { x: -1200, duration: 0.5 }, 5.5)
        .to(q('#sky'), { x: -500, duration: 0.5 }, 5.5)
        .fromTo(q('#house'), { x: 0 }, { x: -520, duration: 0.5, ease: 'power1.out' }, 5.5)
        .to(qa('.wheel'), { rotation: 900, duration: 0.5 }, 5.5)
        .to(q('#cargoBox'), { opacity: 0, duration: 0.03 }, 5.95)
        .fromTo(q('#parcel'), { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.1, ease: 'bounce.out' }, 5.95)
        .from(q('#done'), { scale: 0, duration: 0.08, transformOrigin: '50% 50%' }, 6.0)
      // 6: ulashish
      tl.to([q('#road'), q('#truck'), q('#parcel')], { opacity: 0, duration: 0.1 }, 6.05)
        .fromTo(q('#phone'), { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.15 }, 6.1)
      const likes = { v: 0 }
      tl.to(likes, { v: 128, duration: 0.5, onUpdate: () => { q('#likes').textContent = `${Math.round(likes.v)} yoqdi` } }, 6.3)
      qa('.heart').forEach((h, i) => { tl.set(h, { opacity: 1, y: 0 }, 6.25 + i * 0.1); tl.to(h, { opacity: 0, y: -330 - i * 14, duration: 0.45, ease: 'power1.out' }, 6.25 + i * 0.1) })
      tl.fromTo(q('#cm1'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.1 }, 6.55)
        .fromTo(q('#cm2'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.1 }, 6.72)
        .to({}, { duration: 0.15 }, 6.85)

      stRef.current = ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: () => `+=${window.innerHeight * 8}`, pin: true, scrub: 0.6, animation: tl, anticipatePin: 1,
        onUpdate: (self) => {
          gsap.set(bar.current, { scaleX: self.progress })
          setStep(Math.min(6, Math.floor(self.progress * 7)))
        },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const go = (i) => {
    const st = stRef.current
    const y = st.start + ((i + 0.5) / 7) * (st.end - st.start)
    lenisRef.current ? lenisRef.current.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: y })
  }

  return (
    <section className="story" ref={root} id="story">
      <Stage />
      <div className="caption">
        <div className="n">0{step + 1} / 07</div>
        <h2 key={step}>{STEPS[step].t}</h2>
        <p key={'p' + step}>{STEPS[step].p}</p>
      </div>
      <nav className="dots" aria-label="Qadamlar">
        {STEPS.map((s, i) => (
          <button key={s.t} className={i === step ? 'on' : ''} onClick={() => go(i)} aria-label={s.t}><b /><span>{s.t}</span></button>
        ))}
      </nav>
      <div className="bar" ref={bar} />
    </section>
  )
}

export default function App() {
  const lenisRef = useRef(null)
  const heroRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let off = () => {}
    if (!reduce) {
      const lenis = new Lenis({ lerp: 0.1 })
      lenisRef.current = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (t) => lenis.raf(t * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      off = () => { gsap.ticker.remove(tick); lenis.destroy() }
    }
    return off
  }, [])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero h1 span', { yPercent: 110, opacity: 0, stagger: 0.12, duration: 1, ease: 'power4.out', delay: 0.2 })
      gsap.from('.hero p, .hero .brand', { opacity: 0, y: 20, duration: 1, delay: 0.9 })
      gsap.utils.toArray('.floatF').forEach((el, i) => {
        gsap.to(el, { y: -26, rotation: i % 2 ? 8 : -8, duration: 2.6 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' })
        gsap.to(el, { yPercent: -120 * (i + 1), ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      })
      gsap.utils.toArray('.card, .block h2, .price').forEach((el) =>
        gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }))
    }, heroRef)
    return () => ctx.revert()
  }, [])

  return (
    <main ref={heroRef}>
      <header className="hero">
        <div className="brand"><Logo /> FORMO</div>
        <Logo className="floatF" style={{ left: '8%', top: '24%' }} />
        <Logo className="floatF" style={{ right: '9%', top: '58%', width: 'clamp(40px,6vw,86px)' }} />
        <div>
          <h1><span>Oʻz</span> <span><em>formangni</em></span> <span>yarat</span></h1>
          <p>Ism, raqam, rang, shrift va logo — hammasi sizning qoʻlingizda. Pastga suring va formaning tugʻilishini koʻring.</p>
        </div>
        <div className="hint">Surting<i /></div>
      </header>

      <Story lenisRef={lenisRef} />

      <section className="block"><div className="wrap">
        <div className="kicker">Ilova</div>
        <h2>Hamma narsa bitta ilovada</h2>
        <div className="grid4">{FEATURES.map(([i, t, p]) => <div className="card" key={t}><div className="ic">{i}</div><h3>{t}</h3><p>{p}</p></div>)}</div>
      </div></section>

      <section className="block steps"><div className="wrap">
        <div className="kicker">Qanday ishlaydi</div>
        <h2>Toʻrt oddiy qadam</h2>
        <div className="grid4">{HOW.map(([i, t, p]) => <div className="card" key={t}><div className="ic">{i}</div><h3>{t}</h3><p>{p}</p></div>)}</div>
      </div></section>

      <section className="block cta"><div className="wrap">
        <div className="kicker">Boshlang</div>
        <h2>Oʻz formangni bugun yarat</h2>
        <div className="price">189 000 soʻmdan</div>
        <div className="btns">
          <a className="btn" href={CONFIG.telegram} target="_blank" rel="noreferrer">Telegram orqali buyurtma</a>
          <span className="btn off">App Store — tez orada</span>
          <span className="btn off">Google Play — tez orada</span>
        </div>
      </div></section>

      <footer><div className="wrap"><div className="brand"><Logo /> FORMO</div><div>© FORMO · Oʻz formangni yarat</div></div></footer>
    </main>
  )
}
