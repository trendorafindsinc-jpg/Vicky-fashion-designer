import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, MeshDistortMaterial, ContactShadows } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { ArrowDown, ArrowUpRight, Menu, X, Instagram, Sparkles, Scissors, CalendarDays, Check, Send } from 'lucide-react';
import * as THREE from 'three';

function CoutureForm() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, state.pointer.x * .22, 2, delta);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -state.pointer.y * .12, 2, delta);
    ref.current.position.y = Math.sin(state.clock.elapsedTime * .65) * .08;
  });
  return <Float speed={1.1} rotationIntensity={.12} floatIntensity={.22}>
    <mesh ref={ref} scale={[1.05,1.35,.7]} castShadow>
      <icosahedronGeometry args={[1,5]} />
      <MeshDistortMaterial color="#a66c4c" roughness={.2} metalness={.62} distort={.22} speed={1.2} />
    </mesh>
    <mesh position={[0,-1.2,0]} rotation={[0,0,Math.PI/4]} scale={[.72,.09,.72]}>
      <torusGeometry args={[1,.12,24,80]} /><meshStandardMaterial color="#d9bd91" metalness={.8} roughness={.22}/>
    </mesh>
  </Float>;
}
function HeroScene() {
 return <Canvas camera={{position:[0,0,4.5],fov:38}} dpr={[1,1.5]} gl={{antialias:false,alpha:true}}>
  <ambientLight intensity={1.15}/><directionalLight position={[3,4,4]} intensity={3.2} color="#ffe1c0"/><pointLight position={[-3,-1,2]} intensity={2} color="#a65c3b"/>
  <CoutureForm/><Environment preset="studio"/><ContactShadows position={[0,-1.55,0]} opacity={.28} blur={2.5} scale={5}/>
  <EffectComposer multisampling={0}><Bloom intensity={.45} luminanceThreshold={.75}/><Vignette eskil={false} offset={.18} darkness={.65}/></EffectComposer>
 </Canvas>;
}
const looks=[{n:'The Form Edit',tag:'01 / SIGNATURE',desc:'Sculptural silhouettes. Quiet confidence.',img:'https://images.unsplash.com/photo-153910再_PLACEHOLDER?auto=format&fit=crop&w=900&q=85',fallback:'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85'},{n:'Soft Structure',tag:'02 / OCCASION',desc:'A little drama, beautifully restrained.',img:'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85'},{n:'After Hours',tag:'03 / EVENING',desc:'Made for the moments that stay with you.',img:'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85'}];
function App(){
 const [booking,setBooking]=useState(false),[sent,setSent]=useState(false),[mobile,setMobile]=useState(false);
 const [form,setForm]=useState({name:'',email:'',service:'Bespoke outfit',date:'',message:''});
 const hero=useRef<HTMLDivElement>(null);
 useEffect(()=>{const lenis=new Lenis({duration:1.15,smoothWheel:true});let raf=0;const tick=(t:number)=>{lenis.raf(t);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);gsap.fromTo('.hero-copy > *',{y:32,opacity:0},{y:0,opacity:1,duration:1,stagger:.13,ease:'power3.out',delay:.2});return()=>{cancelAnimationFrame(raf);lenis.destroy()}},[]);
 const submit=(e:React.FormEvent)=>{e.preventDefault();const subject=encodeURIComponent('Appointment request — '+form.name);const body=encodeURIComponent(Object.entries(form).map(([k,v])=>k+': '+v).join('\n'));window.location.href='mailto:hello@vickyfashion.com?subject='+subject+'&body='+body;setSent(true)};
 return <main>
 <nav className="nav"><a className="brand" href="#">VICKY<span>ATELIER</span></a><div className={'nav-links '+(mobile?'show':'')}><a href="#collections" onClick={()=>setMobile(false)}>Collections</a><a href="#atelier" onClick={()=>setMobile(false)}>The atelier</a><a href="#contact" onClick={()=>setMobile(false)}>Contact</a></div><button className="nav-cta" onClick={()=>setBooking(true)}>Book a fitting <ArrowUpRight size={15}/></button><button className="menu" onClick={()=>setMobile(!mobile)} aria-label="Toggle menu">{mobile?<X/>:<Menu/>}</button></nav>
 <section className="hero" ref={hero}><div className="hero-copy"><p className="eyebrow"><span/> INDEPENDENT FASHION HOUSE · LAGOS</p><h1>Wear the<br/><i>unforgettable.</i></h1><p className="intro">Clothing with presence. Crafted with intention. Designed to make every entrance feel like your own.</p><div className="hero-actions"><button className="primary" onClick={()=>setBooking(true)}>Create your piece <ArrowUpRight size={17}/></button><a className="text-link" href="#collections">Explore collections <ArrowDown size={15}/></a></div><div className="hero-note"><span>01 — 03</span><span>THE ART OF BEING SEEN</span></div></div><div className="hero-art"><div className="art-ring ring-one"/><div className="art-ring ring-two"/><div className="scene"><HeroScene/></div><div className="art-label"><span>FIG. 01</span><b>THE SIGNATURE FORM</b></div><div className="vertical-note">DESIGNED TO BE REMEMBERED</div></div><div className="hero-bottom"><span>MADE TO MEASURE · MADE FOR YOU</span><span>SCROLL TO DISCOVER ↓</span></div></section>
 <section className="manifesto" id="atelier"><div className="section-kicker">A DIFFERENT KIND OF DRESSING</div><p>Style is not what you wear.<br/>It is <i>how you arrive.</i></p><div className="manifesto-foot"><span>THE VICKY POINT OF VIEW</span><span>01 / PHILOSOPHY</span></div></section>
 <section className="collections" id="collections"><div className="section-head"><div><div className="section-kicker">CURATED WITH INTENTION</div><h2>Pieces with<br/><i>personality.</i></h2></div><p>From the first sketch to the final fitting, each piece is an expression of you.</p></div><div className="look-grid">{looks.map((l,i)=><article className="look" key={l.n}><div className="look-img"><img src={l.fallback||l.img} alt={l.n}/><span>{l.tag}</span><button onClick={()=>setBooking(true)} aria-label={'Enquire about '+l.n}><ArrowUpRight/></button></div><div className="look-meta"><h3>{l.n}</h3><p>{l.desc}</p></div></article>)}</div><div className="collection-foot"><span>THOUGHTFUL DESIGN. PERSONAL EXPRESSION.</span><button className="underlined" onClick={()=>setBooking(true)}>Discuss your look <ArrowUpRight size={15}/></button></div></section>
 <section className="craft"><div className="craft-image"><img src="https://images.unsplash.com/photo-1455390582262-044c1c4b3b1b?auto=format&fit=crop&w=1200&q=85" alt="Fashion designer sketching a garment"/></div><div className="craft-copy"><div className="section-kicker">THE ATELIER EXPERIENCE</div><h2>Personal.<br/><i>Precise.</i><br/>Entirely yours.</h2><p>Good design begins with listening. We take time to understand your occasion, your proportions and the details that make a piece feel unmistakably yours.</p><div className="craft-steps"><div><span>01</span><b>THE CONVERSATION</b></div><div><span>02</span><b>THE CREATION</b></div><div><span>03</span><b>THE FINAL FIT</b></div></div><button className="underlined" onClick={()=>setBooking(true)}>Start your story <ArrowUpRight size={15}/></button></div></section>
 <section className="quote"><Sparkles size={18}/><p>Elegance is a feeling.<br/><i>Let us make it tangible.</i></p><span>VICKY FASHION DESIGNER</span></section>
 <section className="contact" id="contact"><div><div className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</div><h2>Shall we<br/><i>make something?</i></h2></div><button className="primary" onClick={()=>setBooking(true)}>Book an appointment <ArrowUpRight/></button></section>
 <footer><a className="brand" href="#">VICKY<span>ATELIER</span></a><span>© {new Date().getFullYear()} VICKY FASHION DESIGNER</span><a href="https://instagram.com/" target="_blank" rel="noreferrer">INSTAGRAM <ArrowUpRight size={13}/></a></footer>
 {booking&&<div className="modal-backdrop" onClick={()=>setBooking(false)}><div className="booking-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setBooking(false)}><X/></button>{sent?<><Check size={32}/><h2>One step closer.</h2><p>Your email app should open with the appointment details. Send it to complete your request.</p><button className="primary" onClick={()=>{setBooking(false);setSent(false)}}>Close</button></>:<><div className="section-kicker">LET'S BEGIN</div><h2>Book a <i>fitting.</i></h2><p>Tell us a little about what you have in mind.</p><form onSubmit={submit}><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>What are we creating?<select value={form.service} onChange={e=>setForm({...form,service:e.target.value})}><option>Bespoke outfit</option><option>Occasion wear</option><option>Bridal</option><option>Consultation</option><option>Other</option></select></label><label>Preferred date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label className="wide">Tell us more<textarea rows={3} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label><button className="primary wide" type="submit">Send appointment request <Send size={15}/></button></form><small>Demo contact address — replace with Vicky's confirmed business email before launch.</small></>}</div></div>}
 </main>
}
export default App;
