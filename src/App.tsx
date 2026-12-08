import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, Float, ContactShadows } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { ArrowDown, ArrowUpRight, CalendarDays, Check, Menu, X, Send, ShoppingBag, Scissors, Shirt } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

type MotionState = { progress: number; velocity: number };
const motion: MotionState = { progress: 0, velocity: 0 };

function CameraWalk() {
  const { camera, scene } = useThree();
  useFrame((_, delta) => {
    const p = THREE.MathUtils.clamp(motion.progress, 0, 1);
    const targetZ = 11 - p * 54;
    const sway = Math.sin(p * Math.PI * 7) * .62;
    const speed = Math.min(Math.abs(motion.velocity), 2);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, sway, 2.4 + speed, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.15 + Math.sin(p * Math.PI * 5) * .18, 2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 2.5 + speed, delta);
    camera.lookAt(sway * .25, 1.8, targetZ - 8);
    if (scene.fog) {
      (scene.fog as THREE.Fog).near = THREE.MathUtils.damp((scene.fog as THREE.Fog).near, 5 + p * 4, 2, delta);
      (scene.fog as THREE.Fog).far = THREE.MathUtils.damp((scene.fog as THREE.Fog).far, 34 + p * 28, 2, delta);
    }
  });
  return null;
}


function awningTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#b83f2d'; ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? '#f0d7a4' : '#244d42';
    ctx.fillRect(x, 0, 32, 128);
  }
  return new THREE.CanvasTexture(canvas);
}
function FabricRoll({ position, color, rotation = 0 }: { position: [number, number, number]; color: string; rotation?: number }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh castShadow><cylinderGeometry args={[.22, .22, 1.25, 24]}/><meshStandardMaterial color={color} roughness={.85}/></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.08, .08, 1.28, 16]}/><meshStandardMaterial color="#d8c49b"/></mesh>
  </group>;
}
function HangingCloth({ position, color, width = .72 }: { position: [number, number, number]; color: string; width?: number }) {
  return <mesh position={position} castShadow>
    <boxGeometry args={[width, 1.65, .035]}/>
    <meshStandardMaterial color={color} roughness={.92} side={THREE.DoubleSide}/>
  </mesh>;
}
function Stall({ z, side, index }: { z: number; side: -1 | 1; index: number }) {
  const awning = useMemo(() => awningTexture(), []);
  const x = side * 4.35;
  const colors = ['#d84d35', '#e2ad48', '#276454', '#31516d', '#9b3e62'];
  const fabrics = ['#dfb344', '#a83d32', '#315b4b', '#d5c3a0', '#694b78'];
  return <group position={[x, 0, z]}>
    <mesh position={[0, 1.8, 0]} castShadow><boxGeometry args={[3.35, 3.6, 5.8]}/><meshStandardMaterial color={index % 2 ? '#a98b6b' : '#c5a27b'} roughness={1}/></mesh>
    <mesh position={[-side * .12, 3.25, .1]}><boxGeometry args={[3.7, .18, 6.1]}/><meshStandardMaterial color="#4d392b"/></mesh>
    <mesh position={[0, 3.75, -.15]} rotation={[side * -.08, 0, side * -.12]}><boxGeometry args={[3.9, .16, 6.4]}/><meshStandardMaterial map={awning} roughness={1}/></mesh>
    {[ -1.6, 1.6 ].map((v) => <mesh key={v} position={[v, 1.85, 2.7]}><cylinderGeometry args={[.055, .075, 3.7, 8]}/><meshStandardMaterial color="#49372b"/></mesh>)}
    <mesh position={[0, 2.55, 3.13]}><boxGeometry args={[2.8, .52, .08]}/><meshStandardMaterial color={colors[index % colors.length]}/></mesh>
    <Text position={[0, 2.55, 3.19]} fontSize={.19} color="#fff4d8" anchorX="center" anchorY="middle" maxWidth={2.6}>{['MAMA ANKARA','LACE & LUXURY','READY TO WEAR','FABRIC MARKET','TAILORING'][index % 5]}</Text>
    <mesh position={[0, .55, 2.2]}><boxGeometry args={[3.1, .65, 1.15]}/><meshStandardMaterial color="#76533b"/></mesh>
    {[-1, 0, 1].map((n) => <HangingCloth key={n} position={[n * .88, 1.52, 2.68]} color={fabrics[(index + n + 5) % fabrics.length]} width={.74}/>)}
    <FabricRoll position={[-.9, .95, 1.8]} color={fabrics[index % fabrics.length]} rotation={Math.PI / 2}/>
    <FabricRoll position={[.15, .95, 1.8]} color={fabrics[(index + 1) % fabrics.length]} rotation={Math.PI / 2}/>
    <FabricRoll position={[1.15, .95, 1.8]} color={fabrics[(index + 2) % fabrics.length]} rotation={Math.PI / 2}/>
    <pointLight position={[0, 3, 1]} intensity={index % 2 ? 2.4 : 3.2} color="#ffd59a" distance={8}/>
  </group>;
}
function MarketUmbrella({ position, color }: { position: [number, number, number]; color: string }) {
  return <group position={position}>
    <mesh position={[0, 2.65, 0]} rotation={[0, 0, 0]}><coneGeometry args={[1.9, .48, 10]}/><meshStandardMaterial color={color} roughness={1} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0, 1.25, 0]}><cylinderGeometry args={[.035, .05, 2.6, 8]}/><meshStandardMaterial color="#59432f"/></mesh>
  </group>;
}
function Mannequin({ position, color }: { position: [number, number, number]; color: string }) {
  return <group position={position}>
    <mesh position={[0, .95, 0]}><cylinderGeometry args={[.2, .34, 1.05, 18]}/><meshStandardMaterial color={color} roughness={.7}/></mesh>
    <mesh position={[0, 1.62, 0]}><sphereGeometry args={[.19, 18, 18]}/><meshStandardMaterial color="#8c6148"/></mesh>
    <mesh position={[0, .25, 0]}><cylinderGeometry args={[.34, .34, .08, 20]}/><meshStandardMaterial color="#3d332b"/></mesh>
  </group>;
}
function MarketStreet() {
  return <group>
    <mesh position={[0, -.18, -18]} receiveShadow><boxGeometry args={[13, .35, 78]}/><meshStandardMaterial color="#777064" roughness={1}/></mesh>
    <mesh position={[0, -.005, -18]}><boxGeometry args={[.09, .015, 78]}/><meshStandardMaterial color="#d4c5a0"/></mesh>
    {Array.from({ length: 8 }, (_, i) => <React.Fragment key={i}>
      <Stall z={5 - i * 8.1} side={-1} index={i}/>
      <Stall z={1 - i * 8.1} side={1} index={(i + 2) % 5}/>
    </React.Fragment>)}
    <MarketUmbrella position={[-1.7, 0, 2]} color="#d64d35"/>
    <MarketUmbrella position={[1.9, 0, -10]} color="#e1b54d"/>
    <MarketUmbrella position={[-1.9, 0, -25]} color="#2c6652"/>
    <Mannequin position={[-1.65, 0, -5]} color="#bd4937"/>
    <Mannequin position={[1.7, 0, -19]} color="#d8b34f"/>
    <Mannequin position={[-1.7, 0, -34]} color="#315c50"/>
    <mesh position={[0, 5.7, -19]}><boxGeometry args={[.12, .12, 42]}/><meshStandardMaterial color="#6e5943"/></mesh>
    <Text position={[0, 6.35, 7]} fontSize={.48} color="#f7e4c5" anchorX="center" outlineWidth={.012} outlineColor="#4b2d1e">VICKY FASHION DESIGNER</Text>
    <Text position={[0, 5.85, 7]} fontSize={.16} color="#f2c783" anchorX="center">FABRIC • STYLE • PERFECT FIT</Text>
    <ContactShadows position={[0, -.005, -18]} opacity={.28} scale={18} blur={2.8} far={22}/>
  </group>;
}
function DynamicMarketLighting() {
  const warm = useRef<THREE.PointLight>(null);
  const daylight = useRef<THREE.DirectionalLight>(null);
  useFrame((_, delta) => {
    const p = THREE.MathUtils.clamp(motion.progress, 0, 1);
    const speed = Math.min(Math.abs(motion.velocity), 2);
    if (warm.current) warm.current.intensity = THREE.MathUtils.damp(warm.current.intensity, 12 + p * 7 + speed * 1.5, 2, delta);
    if (daylight.current) {
      daylight.current.intensity = THREE.MathUtils.damp(daylight.current.intensity, 2.2 - p * .55, 1.5, delta);
      daylight.current.color.lerp(new THREE.Color(p > .55 ? '#f5b66f' : '#ffe1b0'), Math.min(delta, 1));
    }
  });
  return <>
    <directionalLight ref={daylight} position={[3, 9, 6]} intensity={2.1} color="#ffe1b0" castShadow/>
    <pointLight ref={warm} position={[-3, 4, 1]} intensity={12} color="#ffb15e" distance={18}/>
  </>;
}
function MarketScene() {
  return <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.15, 11], fov: 57 }} gl={{ antialias: true, alpha: false }}>
    <color attach="background" args={['#b9a38a']}/>
    <fog attach="fog" args={['#b9a38a', 8, 38]}/>
    <ambientLight intensity={1.05}/>
    <directionalLight position={[3, 9, 6]} intensity={2.1} color="#ffe1b0" castShadow/>
    <pointLight position={[-3, 4, 1]} intensity={15} color="#ffb15e" distance={18}/>
    <Suspense fallback={null}><MarketStreet/></Suspense>
    <CameraWalk/>
    <EffectComposer multisampling={0}><Bloom intensity={.24} luminanceThreshold={.82}/><Vignette eskil={false} offset={.24} darkness={.42}/></EffectComposer>
  </Canvas>;
}

const sections = [
  { no: '00', tag: 'WELCOME TO THE MARKET', title: <>Your fabric.<br/><i>Your style.</i></>, body: 'Buy your cloth and bring it — or let us buy it and fit it for you. Step into the market, find your inspiration and let Vicky turn beautiful fabric into an outfit made just for you.', cta: 'EXPLORE THE MARKET', hint: 'SCROLL TO WALK THROUGH THE MARKET' },
  { no: '01', tag: 'BRING YOUR OWN FABRIC', title: <>Buy your cloth.<br/><i>Bring it to us.</i></>, body: 'Found the perfect Ankara, lace, aso-oke or English fabric? Bring it along. We will help you turn it into a beautifully fitted outfit made around your style.', cta: 'I HAVE MY FABRIC', hint: 'YOUR FABRIC · OUR CRAFT' },
  { no: '02', tag: 'WE CAN SOURCE IT FOR YOU', title: <>No cloth?<br/><i>No wahala.</i></>, body: 'Tell us the colour, fabric and look you want. We can help source the material and take care of the sewing from start to finish.', cta: 'HELP ME FIND FABRIC', hint: 'WE SOURCE · WE SEW · YOU SLAY' },
  { no: '03', tag: 'MADE TO FIT YOU', title: <>From market<br/><i>to masterpiece.</i></>, body: 'From everyday looks to special occasions, traditional styles and statement outfits, every piece is made with attention to your measurements and details.', cta: 'SEE WHAT WE MAKE', hint: 'YOUR IDEA, TAILORED YOUR WAY' },
  { no: '04', tag: 'LET’S MAKE YOUR OUTFIT', title: <>Ready when<br/><i>you are.</i></>, body: 'Tell us what you want to make, whether you already have your fabric or need us to source it. Let’s get your outfit started.', cta: 'START YOUR ORDER', hint: 'VICKY FASHION DESIGNER · ILARO, OGUN STATE' }
];


function BridalFigure() {
  const dress = useRef<THREE.Group>(null);
  useFrame((state, delta) => { if (dress.current) dress.current.rotation.y += delta * .32; });
  const skirt = new THREE.CylinderGeometry(.18, 1.05, 1.75, 48, 1, false);
  return <group ref={dress} position={[0,-.2,0]}>
    <mesh position={[0,1.05,0]}><sphereGeometry args={[.19,24,24]}/><meshStandardMaterial color="#b77f62" roughness={.8}/></mesh>
    <mesh position={[0,1.42,0]}><capsuleGeometry args={[.16,.62,8,16]}/><meshStandardMaterial color="#b77f62" roughness={.8}/></mesh>
    <mesh position={[-.27,1.43,0]} rotation={[0,0,-.18]}><capsuleGeometry args={[.075,.62,8,12]}/><meshStandardMaterial color="#b77f62"/></mesh>
    <mesh position={[.27,1.43,0]} rotation={[0,0,.18]}><capsuleGeometry args={[.075,.62,8,12]}/><meshStandardMaterial color="#b77f62"/></mesh>
    <mesh geometry={skirt} position={[0,.12,0]}><meshPhysicalMaterial color="#f4eee6" roughness={.32} metalness={.02} clearcoat={.5}/></mesh>
    <mesh position={[0,.95,0]}><sphereGeometry args={[.3,32,20]}/><meshPhysicalMaterial color="#fffaf3" roughness={.24} clearcoat={.7}/></mesh>
    <mesh position={[0,2.05,0]}><sphereGeometry args={[.16,24,24]}/><meshStandardMaterial color="#b77f62"/></mesh>
    <mesh position={[0,2.24,-.02]}><sphereGeometry args={[.19,24,18]}/><meshStandardMaterial color="#241b18"/></mesh>
    <mesh position={[0,2.12,-.19]}><boxGeometry args={[.48,.62,.025]}/><meshStandardMaterial color="#fffaf3" transparent opacity={.82}/></mesh>
    <mesh position={[-.12,-.9,0]}><cylinderGeometry args={[.055,.06,.55,12]}/><meshStandardMaterial color="#b77f62"/></mesh>
    <mesh position={[.12,-.9,0]}><cylinderGeometry args={[.055,.06,.55,12]}/><meshStandardMaterial color="#b77f62"/></mesh>
    {Array.from({length:7},(_,i)=><mesh key={i} position={[0,.3+i*.12,.0]} rotation={[0,0,0]}><torusGeometry args={[.38+i*.055,.012,6,48]}/><meshStandardMaterial color="#d8cbbd" roughness={.45}/></mesh>)}
  </group>;
}
function BridalShowcase() {
  const [angleHint,setAngleHint] = useState('360° VIEW');
  return <section className="bridal-section" id="bridal">
    <div className="bridal-backdrop"/>
    <div className="bridal-intro"><span>THE BRIDAL ATELIER / 01</span><h2>One moment.<br/><i>All eyes on you.</i></h2><p>A gown should be beautiful from every angle. Meet the sample bridal look, turning slowly to reveal its silhouette and details.</p><small>ROTATES AUTOMATICALLY · SCROLL TO EXPLORE</small></div>
    <div className="bridal-model"><Canvas camera={{position:[0,1.5,5.4],fov:38}} dpr={[1,1.5]}><color attach="background" args={['#171310']}/><ambientLight intensity={1.4}/><spotLight position={[3,5,4]} intensity={75} angle={.55} penumbra={.8} color="#ffe5c4"/><pointLight position={[-3,2,-2]} intensity={35} color="#d9b58d"/><BridalFigure/><mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.05,0]}><circleGeometry args={[2.5,64]}/><meshStandardMaterial color="#29221d" roughness={.45}/></mesh></Canvas><div className="bridal-caption">VICKY BRIDAL / SAMPLE LOOK</div></div>
    <div className="bridal-side-note">THE ART OF THE PERFECT FIT <span>✦</span> ILARO, NIGERIA</div>
  </section>;
}

function App() {
  const root = useRef<HTMLElement>(null);
  const [booking, setBooking] = useState(false);
  const [sent, setSent] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [form, setForm] = useState({ name: '', contact: '', fabric: 'I have my own fabric', outfit: 'Ankara outfit', message: '' });

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const change = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const idle = window.setTimeout(() => setSceneReady(true), 450);
    return () => window.clearTimeout(idle);
  }, [reduced]);

  useLayoutEffect(() => {
    if (reduced || !root.current) {
      motion.progress = 0;
      return;
    }
    const lenis = new Lenis({ duration: 1.25, smoothWheel: true, touchMultiplier: 1.1 });
    lenis.on('scroll', (event: { velocity: number }) => {
      motion.velocity = event.velocity;
      ScrollTrigger.update();
      root.current?.style.setProperty('--scroll-blur', Math.min(Math.abs(event.velocity) * .16, 2.2) + 'px');
      root.current?.style.setProperty('--scroll-shift', Math.min(Math.abs(event.velocity) * 3, 18) + 'px');
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1.25, onUpdate: self => { motion.progress = self.progress; const next = Math.min(4, Math.floor(self.progress * 5)); setActive(previous => previous === next ? previous : next); } }
      }).to(motion, { progress: 1, ease: 'none' });
      gsap.utils.toArray<HTMLElement>('.market-copy').forEach((el) => {
        gsap.fromTo(el, { autoAlpha: 0, y: 54, filter: 'blur(12px)' }, {
          autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1,
          scrollTrigger: { trigger: el.closest('.market-section'), start: 'top 72%', end: 'top 28%', scrub: .8 }
        });
      });
    }, root);
    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      ScrollTrigger.refresh();
    };
  }, [reduced]);

  const go = (index: number) => document.getElementById('market-' + index)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = encodeURIComponent('Fashion order enquiry — ' + form.name);
    const body = encodeURIComponent(Object.entries(form).map(([key, value]) => key + ': ' + value).join('\n'));
    window.location.href = 'mailto:hello@vickyfashion.com?subject=' + subject + '&body=' + body;
    setSent(true);
  };

  return <main className={'market-world ' + (reduced ? 'reduced-motion' : '')} ref={root}>
    <div className="market-photo" aria-hidden="true"/>
    {!reduced && <div className="market-canvas">{sceneReady ? <MarketScene/> : <div className="market-loading">THE MARKET IS OPENING…</div>}</div>}
    <div className="market-atmosphere"/>
    <nav className="market-nav">
      <a className="market-logo" href="#market-0">VICKY <span>FASHION DESIGNER</span></a>
      <div className={'market-links ' + (mobile ? 'is-open' : '')}><button onClick={() => go(1)}>Bring your fabric</button><button onClick={() => go(2)}>We source fabric</button><button onClick={() => go(3)}>Our work</button></div>
      <button className="market-order" onClick={() => setBooking(true)}>START AN ORDER <ArrowUpRight size={15}/></button>
      <button className="market-menu" onClick={() => setMobile(!mobile)} aria-label="Toggle menu">{mobile ? <X/> : <Menu/>}</button>
    </nav>
    <div className="market-progress"><span>MARKET WALK</span><div>{sections.map((section, index) => <button key={section.no} className={active === index ? 'active' : ''} onClick={() => go(index)} aria-label={'Go to ' + section.tag}><i/></button>)}</div><b>0{active + 1}<small> / 05</small></b></div>
    <div className="market-journey">{sections.map((section, index) => <section className={'market-section market-section-' + index} id={'market-' + index} key={section.no}>
      <div className="market-copy">
        <div className="market-kicker"><span>{section.no}</span> / {section.tag}</div>
        <h1>{section.title}</h1>
        <p>{section.body}</p>
        {index === 0 ? <button className="market-text-cta" onClick={() => go(1)}>{section.cta} <ArrowDown size={16}/></button> : <button className="market-text-cta" onClick={() => { setForm({ ...form, fabric: index === 1 ? 'I have my own fabric' : index === 2 ? 'Please source fabric for me' : form.fabric }); setBooking(true); }}>{section.cta} <ArrowUpRight size={16}/></button>}
        <div className="market-hint">{section.hint}</div>
      </div>
      <div className="market-number">{section.no}<span> / 04</span></div>
      {index === 0 && <button className="market-scroll" onClick={() => go(1)}>SCROLL INTO THE MARKET <ArrowDown size={16}/></button>}
    </section>)}</div>
    <BridalShowcase/>
    <section className="portfolio-section" id="designs">
      <div className="editorial-heading"><span>THE VICKY COLLECTION / 01</span><h2>Made to be <i>remembered.</i></h2><p>A glimpse of the looks and details that inspire our work.</p></div>
      <div className="design-grid">
        <article className="design-card design-card-tall"><img src="https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=85" alt="Elegant bridal gown sample"/><span>01 / BRIDAL EDIT</span><h3>The unforgettable entrance</h3></article>
        <article className="design-card"><img src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85" alt="African occasion wear sample"/><span>02 / OCCASION</span><h3>Colour with confidence</h3></article>
        <article className="design-card"><img src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85" alt="Fashion editorial sample"/><span>03 / SIGNATURE STYLE</span><h3>Details make the look</h3></article>
      </div>
      <p className="sample-note">SAMPLE GALLERY · VICKY'S OWN DESIGNS WILL REPLACE THESE IMAGES</p>
    </section>
    <section className="film-section" id="videos">
      <div className="film-copy"><span>BEHIND THE STITCH / 02</span><h2>Every outfit has<br/><i>a story.</i></h2><p>From the first fabric choice to the final fitting, see the craft behind a beautiful finish.</p><button onClick={() => setBooking(true)}>PLAN YOUR OUTFIT <ArrowUpRight size={16}/></button></div>
      <div className="film-frame"><img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=85" alt="Fashion atelier video placeholder"/><div className="film-play">▶</div><small>FASHION FILM PLACEHOLDER</small></div>
    </section>
    <section className="testimonial-section" id="testimonials">
      <div className="editorial-heading"><span>NOTES FROM THE FITTING ROOM / 03</span><h2>Made with care.<br/><i>Worn with joy.</i></h2></div>
      <div className="testimonial-grid"><article><b>“</b><p>The fit, the finish and the little details made all the difference. I felt completely myself.</p><span>SAMPLE TESTIMONIAL · CUSTOMER NAME</span></article><article><b>“</b><p>From choosing the fabric to the final outfit, the whole experience felt personal and thoughtful.</p><span>SAMPLE TESTIMONIAL · CUSTOMER NAME</span></article><article><b>“</b><p>Exactly the look I had imagined. Beautiful work and so much attention to detail.</p><span>SAMPLE TESTIMONIAL · CUSTOMER NAME</span></article></div>
      <p className="sample-note">ILLUSTRATIVE PLACEHOLDERS · NOT REAL CUSTOMER REVIEWS</p>
    </section>
    <footer className="market-footer"><a className="market-logo" href="#market-0">VICKY <span>FASHION DESIGNER</span></a><span>BUY YOUR CLOTH AND BRING IT — OR WE BUY IT AND FIT IT FOR YOU.</span><span>ILARO, OGUN STATE, NIGERIA</span></footer>
    {booking && <div className="market-modal-backdrop" onClick={() => setBooking(false)}><div className="market-modal" onClick={event => event.stopPropagation()}><button className="market-close" onClick={() => setBooking(false)}><X/></button>{sent ? <><Check size={30}/><h2>Enquiry prepared.</h2><p>Your email app should open with your order details. Send the message to complete your enquiry.</p><button className="market-submit" onClick={() => { setBooking(false); setSent(false); }}>CLOSE</button></> : <><div className="market-modal-kicker">LET’S MAKE SOMETHING BEAUTIFUL</div><h2>What are we <i>sewing?</i></h2><p>Bring your own fabric, or let us help you find the right one.</p><form onSubmit={submit}><label>Your name<input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })}/></label><label>Phone / WhatsApp<input required value={form.contact} onChange={event => setForm({ ...form, contact: event.target.value })}/></label><label className="full">Your fabric<select value={form.fabric} onChange={event => setForm({ ...form, fabric: event.target.value })}><option>I have my own fabric</option><option>Please source fabric for me</option><option>I need advice before deciding</option></select></label><label className="full">What would you like sewn?<select value={form.outfit} onChange={event => setForm({ ...form, outfit: event.target.value })}><option>Ankara outfit</option><option>Lace / occasion wear</option><option>Aso-oke outfit</option><option>Corporate wear</option><option>Bridal outfit</option><option>Traditional outfit</option><option>Other bespoke design</option></select></label><label className="full">Tell us what you have in mind<textarea rows={3} value={form.message} onChange={event => setForm({ ...form, message: event.target.value })}/></label><button className="market-submit full" type="submit">SEND MY ORDER ENQUIRY <Send size={15}/></button></form><small>Contact routing will be connected to Vicky’s confirmed WhatsApp or business email before final handover.</small></>}</div></div>}
  </main>;
}

export default App;
