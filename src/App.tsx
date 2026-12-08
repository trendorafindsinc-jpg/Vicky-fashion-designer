import React, { useEffect, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, ContactShadows, Text, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { ArrowDown, ArrowUpRight, CalendarDays, Check, Menu, X, Send, DoorOpen } from 'lucide-react';
import * as THREE from 'three';
import Lenis from 'lenis';

const roomProgress = { current: 0 };

function CameraWalk() {
  useFrame(({ camera }) => {
    const p = THREE.MathUtils.clamp(roomProgress.current, 0, 1);
    const z = 8 - p * 32;
    const roomWave = Math.sin(p * Math.PI * 4) * .42;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, roomWave, 2.2, 1 / 60);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.65 + Math.sin(p * Math.PI * 4) * .08, 2, 1 / 60);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 2.8, 1 / 60);
    camera.lookAt(roomWave * .45, 1.55, z - 5);
  });
  return null;
}

function Portal({ z, index }: { z: number; index: number }) {
  const colors = ['#c49b76', '#d6c1a0', '#b77b67', '#d7c8ac'];
  return <group position={[0, 0, z]}>
    <mesh position={[-3.5, 2.1, 0]}><boxGeometry args={[.12, 4.2, .22]}/><meshStandardMaterial color={colors[index]} metalness={.6} roughness={.3}/></mesh>
    <mesh position={[3.5, 2.1, 0]}><boxGeometry args={[.12, 4.2, .22]}/><meshStandardMaterial color={colors[index]} metalness={.6} roughness={.3}/></mesh>
    <mesh position={[0, 4.2, 0]}><boxGeometry args={[7.1, .12, .22]}/><meshStandardMaterial color={colors[index]} metalness={.6} roughness={.3}/></mesh>
    <Text position={[0, 3.75, -.03]} fontSize={.16} color="#e8d6c2" anchorX="center" letterSpacing={.16}>{['THE ANKARA EXHIBITION','OCCASION WEAR GALLERY','THE POWER COLLECTION','BRIDAL & BESPOKE'][index]}</Text>
    <pointLight position={[0, 3.3, -1]} color={colors[index]} intensity={index === 0 ? 16 : 12} distance={9}/>
  </group>;
}

function makeFabric(kind: 'ankara' | 'english' | 'corporate' | 'bridal') {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const palettes = {
    ankara: ['#153f39', '#e7b34d', '#c64f36', '#f0d9a5'],
    english: ['#d9c8ad', '#9e8065', '#f1e8d9', '#6d6257'],
    corporate: ['#202b3b', '#b6a27e', '#d9dce0', '#536477'],
    bridal: ['#eee2d0', '#c5a17d', '#fff9f0', '#b89b82']
  };
  const p = palettes[kind];
  ctx.fillStyle = p[0]; ctx.fillRect(0, 0, 256, 256);
  if (kind === 'ankara') {
    for (let y = -32; y < 288; y += 64) for (let x = -32; x < 288; x += 64) {
      ctx.save(); ctx.translate(x + 32, y + 32); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = p[1]; ctx.fillRect(-18, -18, 36, 36);
      ctx.fillStyle = p[2]; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = p[3]; ctx.lineWidth = 5; ctx.strokeRect(-25, -25, 50, 50);
      ctx.restore();
    }
  } else if (kind === 'corporate') {
    ctx.strokeStyle = p[1]; ctx.lineWidth = 3;
    for (let x = 0; x <= 256; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
    ctx.strokeStyle = '#ffffff22'; ctx.lineWidth = 1;
    for (let x = 8; x <= 256; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
  } else if (kind === 'english') {
    ctx.strokeStyle = p[1]; ctx.lineWidth = 7;
    for (let x = 0; x <= 256; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
    ctx.strokeStyle = p[2]; ctx.lineWidth = 3;
    for (let y = 0; y <= 256; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  } else {
    ctx.strokeStyle = p[1]; ctx.lineWidth = 4;
    for (let y = 18; y < 256; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(128, y - 24, 256, y); ctx.stroke(); }
    for (let x = 18; x < 256; x += 42) { ctx.fillStyle = p[2]; ctx.beginPath(); ctx.arc(x, (x * 3) % 256, 4, 0, Math.PI * 2); ctx.fill(); }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

function DisplayForm({ position, kind, scale = 1 }: { position: [number, number, number]; kind: 'ankara' | 'english' | 'corporate' | 'bridal'; scale?: number }) {
  const texture = useMemo(() => makeFabric(kind), [kind]);
  return <group position={position} scale={scale}>
    <mesh position={[0, .13, 0]}><cylinderGeometry args={[.48, .55, .22, 48]}/><meshStandardMaterial color="#b9a68e" metalness={.55} roughness={.28}/></mesh>
    <mesh position={[0, 1.55, 0]} castShadow><cylinderGeometry args={[.16, .31, 1.25, 48, 1, true]}/><meshStandardMaterial map={texture} roughness={kind === 'bridal' ? .24 : .48} metalness={kind === 'bridal' ? .12 : .02} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0, 2.3, 0]}><sphereGeometry args={[.22, 24, 24]}/><meshStandardMaterial color="#c8a58c" roughness={.65}/></mesh>
    <mesh position={[0, .87, 0]}><coneGeometry args={[.55, .8, 48, 1, true]}/><meshStandardMaterial map={texture} roughness={kind === 'bridal' ? .24 : .48} metalness={kind === 'bridal' ? .12 : .02} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0, 2.58, 0]}><cylinderGeometry args={[.035, .035, .35, 12]}/><meshStandardMaterial color="#c8a58c"/></mesh>
    <mesh position={[0, .27, 0]}><cylinderGeometry args={[.045, .045, .25, 12]}/><meshStandardMaterial color="#b99a7a" metalness={.8}/></mesh>
    {kind === 'corporate' && <mesh position={[0, 1.92, .17]}><boxGeometry args={[.1, .7, .035]}/><meshStandardMaterial color="#b6a27e" metalness={.4}/></mesh>}
  </group>;
}

function makeCampaignArt(index: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const palettes = [
    ['#173d38','#dcae52','#f1dfbf'], ['#d8c4a8','#8d5946','#f6eee2'],
    ['#26364a','#b89c79','#e8dfd0'], ['#eee2d1','#b88f6c','#fffaf2']
  ];
  const [base, accent, light] = palettes[index % palettes.length];
  const g=ctx.createLinearGradient(0,0,512,640); g.addColorStop(0,base); g.addColorStop(1,'#171512');
  ctx.fillStyle=g; ctx.fillRect(0,0,512,640);
  ctx.strokeStyle=accent; ctx.lineWidth=3; ctx.strokeRect(24,24,464,592);
  ctx.fillStyle=light; ctx.font='24px Georgia'; ctx.fillText('VICKY FASHION',42,72);
  ctx.fillStyle=accent; ctx.font='italic 62px Georgia'; ctx.fillText(['ANKARA','OCCASION','POWER','BRIDAL'][index%4],42,142);
  ctx.fillStyle=light; ctx.globalAlpha=.92;
  ctx.beginPath(); ctx.moveTo(256,190); ctx.bezierCurveTo(210,190,195,225,207,270); ctx.lineTo(165,500); ctx.quadraticCurveTo(256,545,347,500); ctx.lineTo(305,270); ctx.bezierCurveTo(317,225,302,190,256,190); ctx.fill();
  ctx.globalAlpha=1; ctx.fillStyle=accent;
  ctx.beginPath(); ctx.moveTo(220,255); ctx.lineTo(292,255); ctx.lineTo(347,500); ctx.quadraticCurveTo(256,545,165,500); ctx.closePath(); ctx.fill();
  ctx.fillStyle=light; ctx.font='18px Arial'; ctx.fillText('DESIGNED TO BE REMEMBERED',42,580);
  const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace; return texture;
}
function GalleryArtwork({position, rotation, index}:{position:[number,number,number];rotation:[number,number,number];index:number}) {
  const texture=useMemo(()=>makeCampaignArt(index),[index]);
  return <group position={position} rotation={rotation}>
    <mesh><boxGeometry args={[1.95,2.55,.12]}/><meshStandardMaterial color="#b99a75" metalness={.72} roughness={.24}/></mesh>
    <mesh position={[0,0,.071]}><planeGeometry args={[1.78,2.38]}/><meshStandardMaterial map={texture} roughness={.62}/></mesh>
    <pointLight position={[0,0,.6]} color="#f6dfbd" intensity={2.2} distance={3}/>
  </group>;
}

function StoreArchitecture() {
  const roomZ = [3, -5, -13, -21, -29];
  return <group>
    <mesh position={[0, -.13, -12]} receiveShadow><boxGeometry args={[9, .25, 42]}/><meshStandardMaterial color="#e5ddd1" metalness={.12} roughness={.28}/></mesh>
    <mesh position={[0, 4.55, -12]}><boxGeometry args={[9, .18, 42]}/><meshStandardMaterial color="#eee6db" metalness={.12} roughness={.24}/></mesh>
    <mesh position={[-4.55, 2.2, -12]}><boxGeometry args={[.18, 4.6, 42]}/><meshStandardMaterial color="#e9e1d6" metalness={.08} roughness={.32}/></mesh>
    <mesh position={[4.55, 2.2, -12]}><boxGeometry args={[.18, 4.6, 42]}/><meshStandardMaterial color="#e9e1d6" roughness={.32}/></mesh>
    {roomZ.map((z, i) => <Portal key={i} z={z} index={Math.min(i, 3)}/>)}
    {[0,1,2,3].map((i)=><React.Fragment key={i}><GalleryArtwork position={[-4.43,2.45,-2.5-i*8]} rotation={[0,Math.PI/2,0]} index={i}/><GalleryArtwork position={[4.43,2.45,-6.5-i*8]} rotation={[0,-Math.PI/2,0]} index={(i+1)%4}/></React.Fragment>)}
    <DisplayForm position={[-1.55, 0, 0]} kind="ankara" scale={1.04}/>
    <DisplayForm position={[1.5, 0, -7.2]} kind="english" scale={1.02}/>
    <DisplayForm position={[-1.45, 0, -14.7]} kind="corporate" scale={1.04}/>
    <DisplayForm position={[1.45, 0, -22]} kind="bridal" scale={1.02}/>
    {[0,1,2,3].map((i) => <group key={i} position={[0, 0, -i * 8]}>
      <mesh position={[-3.4, 1.25, -2.8]}><boxGeometry args={[.08, 2.5, .08]}/><meshStandardMaterial color="#b08b69" metalness={.7}/></mesh>
      <mesh position={[3.4, 1.25, -2.8]}><boxGeometry args={[.08, 2.5, .08]}/><meshStandardMaterial color="#b08b69" metalness={.7}/></mesh>
      <mesh position={[0, 4.45, -2.8]}><boxGeometry args={[6.8, .06, .06]}/><meshStandardMaterial color="#b08b69" metalness={.7}/></mesh>
      <pointLight position={[0, 3.8, -2.4]} color={i % 2 ? '#d7c2a7' : '#f1cda7'} intensity={8} distance={8}/>
    </group>)}
    <Sparkles count={55} scale={[7, 4, 34]} size={1.3} speed={.18} opacity={.32} color="#e5c6a2"/>
    <Environment preset="city" />
    <ContactShadows position={[0, -.01, -12]} opacity={.3} scale={12} blur={2.6} far={20}/>
  </group>;
}

function StoreScene() {
  return <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 1.65, 8], fov: 48 }} gl={{ antialias: true, alpha: false }}>
    <color attach="background" args={['#e8e0d5']}/>
    <fog attach="fog" args={['#e8e0d5', 10, 34]}/>
    <ambientLight intensity={.72}/>
    <directionalLight position={[2, 7, 5]} intensity={2.2} color="#ffe5c7" castShadow/>
    <pointLight position={[-3, 3, 1]} intensity={12} color="#b77d5d" distance={12}/>
    <StoreArchitecture/>
    <CameraWalk/>
    <EffectComposer multisampling={0}><Bloom intensity={.42} luminanceThreshold={.78}/><Vignette eskil={false} offset={.22} darkness={.62}/></EffectComposer>
  </Canvas>;
}

const rooms = [
  { number: '00', label: 'THE GALLERY', title: <>An exhibition<br/><i>of style.</i></>, copy: 'Welcome to the Vicky Fashion Gallery. Explore wearable art, signature collections and original designs presented as an ever-changing exhibition.', action: 'ENTER THE HOUSE', hint: 'SCROLL TO WALK INSIDE' },
  { number: '01', label: 'ANKARA ATELIER', title: <>Find your<br/><i>silhouette.</i></>, copy: 'Ankara takes centre stage in a vibrant exhibition of Nigerian prints, expressive colour and beautifully tailored silhouettes.', action: 'EXPLORE SIGNATURE', hint: 'ROOM ONE · SIGNATURE LOOKS' },
  { number: '02', label: 'ENGLISH WEAR GALLERY', title: <>Make an<br/><i>entrance.</i></>, copy: 'Explore polished English wear and occasion looks through curated fashion campaigns, elegant portraits and statement pieces.', action: 'DISCOVER OCCASION', hint: 'ROOM TWO · OCCASION WEAR' },
  { number: '03', label: 'CORPORATE STYLE SUITE', title: <>Your moment.<br/><i>Your design.</i></>, copy: 'A gallery dedicated to modern power dressing: tailored suits, office-ready dresses and sharp separates for women and men.', action: 'EXPLORE BRIDAL', hint: 'ROOM THREE · BRIDAL & BESPOKE' },
  { number: '04', label: 'THE FITTING SUITE', title: <>Made for you.<br/><i>Only you.</i></>, copy: 'Step beyond the exhibition and commission a look of your own. Book a private consultation at our Ilaro atelier.', action: 'BOOK A PRIVATE FITTING', hint: 'THE FINAL ROOM · YOUR APPOINTMENT' }
];

function App() {
  const [booking, setBooking] = useState(false);
  const [sent, setSent] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', service: 'Bespoke outfit', date: '', message: '' });

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.35, smoothWheel: true });
    let raf = 0;
    const tick = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      roomProgress.current = max > 0 ? window.scrollY / max : 0;
      const idx = Math.min(4, Math.max(0, Math.round(roomProgress.current * 4)));
      setActive(idx);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.removeEventListener('scroll', update); };
  }, []);

  const goRoom = (index: number) => document.getElementById('room-' + index)?.scrollIntoView({ behavior: 'smooth' });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent('Private fitting request — ' + form.name);
    const body = encodeURIComponent(Object.entries(form).map(([k, v]) => k + ': ' + v).join('\n'));
    window.location.href = 'mailto:hello@vickyfashion.com?subject=' + subject + '&body=' + body;
    setSent(true);
  };

  return <main className="walkthrough">
    <div className="world"><StoreScene/></div>
    <div className="world-shade"/>
    <nav className="walk-nav"><a className="wordmark" href="#room-0">VICKY <span>FASHION GALLERY</span></a><div className={'walk-links ' + (mobile ? 'open' : '')}><button onClick={() => goRoom(1)}>Collections</button><button onClick={() => goRoom(3)}>Bridal & Bespoke</button><button onClick={() => goRoom(4)}>Fittings</button></div><button className="nav-book" onClick={() => setBooking(true)}>BOOK A VISIT <ArrowUpRight size={14}/></button><button className="mobile-menu" onClick={() => setMobile(!mobile)} aria-label="Menu">{mobile ? <X/> : <Menu/>}</button></nav>
    <div className="room-progress"><span>HOUSE GUIDE</span><div>{rooms.map((r, i) => <button key={r.number} className={active === i ? 'current' : ''} onClick={() => goRoom(i)} aria-label={'Go to ' + r.label}><i/></button>)}</div><b>0{active + 1} <small>/ 05</small></b></div>
    {rooms.map((room, i) => <section className={'walk-room room-' + i} id={'room-' + i} key={room.number}>
      <div className="room-copy">
        <div className="room-kicker"><span>{room.number}</span> / {room.label}</div>
        <h1>{room.title}</h1>
        <p>{room.copy}</p>
        {i === 4 ? <button className="gold-button" onClick={() => setBooking(true)}>{room.action} <CalendarDays size={16}/></button> : <button className="room-link" onClick={() => i === 0 ? goRoom(1) : i === 3 ? setBooking(true) : goRoom(i + 1)}>{room.action} <ArrowUpRight size={16}/></button>}
        <div className="room-caption">{room.hint}</div>
      </div>
      <div className="room-index">{room.number}<span> / 04</span></div>
      {i === 0 && <button className="scroll-cue" onClick={() => goRoom(1)}><span>SCROLL TO ENTER</span><ArrowDown size={16}/></button>}
    </section>)}
    <footer className="walk-footer"><a className="wordmark" href="#room-0">VICKY <span>FASHION HOUSE</span></a><span>A CURATED EXHIBITION OF PERSONAL STYLE</span><span className="atelier-address">ILARO, OGUN STATE, NIGERIA</span><a href="https://instagram.com/" target="_blank" rel="noreferrer">INSTAGRAM <ArrowUpRight size={13}/></a></footer>
    {booking && <div className="modal-backdrop" onClick={() => setBooking(false)}><div className="booking-modal" onClick={e => e.stopPropagation()}><button className="close" onClick={() => setBooking(false)}><X/></button>{sent ? <><Check size={32}/><h2>Almost there.</h2><p>Your email app should open with the appointment details. Send it to complete your request.</p><button className="gold-button" onClick={() => { setBooking(false); setSent(false); }}>Close</button></> : <><div className="form-kicker">THE PRIVATE VIEWING ROOM · APPOINTMENTS</div><h2>Let's create <i>your piece.</i></h2><p>Tell us what you have in mind and Vicky's team can take it from there.</p><form onSubmit={submit}><label>Your name<input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}/></label><label>Email address<input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}/></label><label>What are we creating?<select value={form.service} onChange={e => setForm({...form, service: e.target.value})}><option>Bespoke outfit</option><option>Ankara outfit</option><option>English wear</option><option>Corporate wear</option><option>Occasion wear</option><option>Bridal</option><option>Consultation</option></select></label><label>Preferred date<input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})}/></label><label className="wide">Your vision<textarea rows={3} value={form.message} onChange={e => setForm({...form, message: e.target.value})}/></label><button className="gold-button wide" type="submit">SEND FITTING REQUEST <Send size={15}/></button></form><small>Sample booking flow — Vicky's confirmed contact details and a booking database are still required for launch.</small></>}</div></div>}
  </main>;
}

export default App;
