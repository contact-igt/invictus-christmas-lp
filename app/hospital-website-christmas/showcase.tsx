'use client';
import Image from 'next/image';

import { ArrowLeft, ArrowRight, ArrowUpRight, Monitor, Pause, Play, Smartphone } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Proof, Reel, Work } from './content';
import { useStage } from './interactions';

type Mode = 'desktop' | 'mobile';

function useMedia(query:string, fallback=false) {
  const [matches,setMatches] = useState(fallback);
  useLayoutEffect(()=>{
    const media = matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[query]);
  return matches;
}

/** Drives a progress bar from the playing video without re-rendering React. */
function useProgress(video:()=>HTMLVideoElement|null|undefined, bar:()=>HTMLElement|null|undefined, active:boolean, key:unknown) {
  useEffect(()=>{
    const fill = bar();
    if (fill) fill.style.setProperty('--p','0');
    if (!active) return;
    let frame = 0;
    const tick = () => {
      const node = video(), target = bar();
      if (node && target && node.duration) target.style.setProperty('--p',String(Math.min(1,node.currentTime/node.duration)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[active,key,video,bar]);
}

function playSafely(video:HTMLVideoElement, onBlocked:()=>void, onStarted:()=>void) {
  video.muted = true;
  video.playsInline = true;
  const attempt = video.play();
  if (attempt) attempt.then(onStarted).catch((error:DOMException)=>{
    // AbortError means a newer load() or pause() superseded this call: not a policy block.
    if (error.name === 'NotAllowedError') onBlocked();
  });
}

export function Laptop({domain,children,className=''}:{domain:string;children:ReactNode;className?:string}) {
  return <div className={'laptop '+className}>
    <div className="laptop-lid">
      <div className="laptop-screen">
        <div className="screen-bar" aria-hidden="true"><span className="screen-dots"><i/><i/><i/></span><span className="screen-url">{domain}</span></div>
        <div className="screen-media">{children}</div>
      </div>
    </div>
    <div className="laptop-base" aria-hidden="true"><span/></div>
  </div>;
}

function Phone({children}:{children:ReactNode}) {
  return <div className="phone"><div className="phone-screen"><span className="phone-island" aria-hidden="true"/>{children}</div></div>;
}

/* ───────────────────────── Hero: one laptop, a sequence of real walkthroughs ───────────────────────── */

export function HeroShowcase({items}:{items:Work[]}) {
  const {playback,emit} = useStage();
  const stage = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement|null)[]>([]);
  const bars = useRef<(HTMLSpanElement|null)[]>([]);
  const [index,setIndex] = useState(0);
  const [shown,setShown] = useState(0);
  const [granted,setGranted] = useState(false);
  const [userPaused,setUserPaused] = useState(false);
  const [userPlay,setUserPlay] = useState(false);
  const [blocked,setBlocked] = useState(false);
  const [playing,setPlaying] = useState(false);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const compact = useMedia('(max-width: 900px)');
  // On phones the hero shows each site's real mobile walkthrough in a phone, in front of the laptop.
  const handheld = useMedia('(max-width: 700px)');
  const indexRef = useRef(index);
  useLayoutEffect(()=>{ indexRef.current = index; },[index]);

  useEffect(()=>{
    const node = stage.current;
    if (node) return playback.register(node,setGranted);
  },[playback]);

  const run = granted && !userPaused && (!reduced || userPlay);
  const source = useCallback((i:number)=>handheld ? items[i].mobile.src : compact ? items[i].desktop.small ?? items[i].desktop.src : items[i].desktop.src,[handheld,compact,items]);

  const load = useCallback((i:number)=>{
    const node = videos.current[i];
    const src = source(i);
    if (node && node.dataset.src !== src) {
      node.dataset.src = src;
      node.src = src;
    }
    return node;
  },[source]);

  // Play the requested clip while this stage holds the playback grant.
  useEffect(()=>{
    const node = load(index);
    if (!node) return;
    node.loop = reduced;
    if (!run) {
      node.pause();
      return;
    }
    playSafely(node,()=>setBlocked(true),()=>setBlocked(false));
  },[index,run,reduced,load]);

  // Retire the previous layer once the new clip is on screen, so it restarts cleanly when revisited.
  useEffect(()=>{
    const timer = window.setTimeout(()=>{
      videos.current.forEach((node,i)=>{
        if (node && i !== shown) { node.pause(); if (node.readyState) node.currentTime = 0; }
      });
    },700);
    return ()=>window.clearTimeout(timer);
  },[shown]);

  // Warm the next clip shortly after the current one starts.
  useEffect(()=>{
    if (!run) return;
    const timer = window.setTimeout(()=>{
      const next = load((index+1)%items.length);
      if (next) next.preload = 'auto';
    },1800);
    return ()=>window.clearTimeout(timer);
  },[index,run,load,items.length]);

  useProgress(useCallback(()=>videos.current[indexRef.current],[]),useCallback(()=>bars.current[indexRef.current],[]),run,index);

  const select = (i:number) => {
    if (i === index) return;
    setIndex(i);
    // Without playback there is no 'playing' event, so show the chosen poster straight away.
    if (!run) setShown(i);
  };
  const toggle = () => {
    const node = videos.current[index];
    if (!node) return;
    if (playing) {
      setUserPaused(true);
      node.pause();
      return;
    }
    setUserPaused(false);
    setUserPlay(true);
    load(index);
    // Start inside the gesture so a previously blocked autoplay can proceed.
    playSafely(node,()=>setBlocked(true),()=>{setBlocked(false);setShown(index)});
    emit('portfolio_video_play',{project:items[index].id});
  };

  const current = items[shown];
  const screens = <>
        {items.map((item,i)=><video key={item.id} ref={node=>{videos.current[i]=node}}
          className={i===shown?'is-on':''} muted playsInline preload={i===0?'metadata':'none'} poster={handheld?item.mobile.poster:item.desktop.poster}
          aria-hidden={i!==shown || undefined} aria-label={i===shown?item.name+' website walkthrough, silent':undefined}
          onPlaying={()=>{ if (i===indexRef.current) { setShown(i); setPlaying(true); } }}
          onPause={()=>{ if (i===indexRef.current) setPlaying(false); }}
          onEnded={()=>{ if (i===indexRef.current && !reduced) setIndex((i+1)%items.length); }}
          onError={()=>{ if (i===indexRef.current && run) window.setTimeout(()=>setIndex((i+1)%items.length),900); }}/>)}
        {blocked && !playing && <button type="button" className="screen-start" onClick={toggle}><Play size={18} fill="currentColor"/> Play walkthrough</button>}
  </>;
  return <figure className={'hero-showcase'+(handheld?' is-handheld':'')}>
    <div ref={stage} className="hero-laptop-wrap">
      {handheld
        ? <div className="hero-duo">
            {/* The laptop keeps the desktop build in view as a still; only the phone plays. */}
            <Laptop domain={current.domain} className="hero-laptop hero-duo-laptop">
              {items.map((item,i)=><Image key={item.id} src={item.desktop.poster} alt="" fill sizes="360px" className={i===shown?'is-on':''} priority={i===0}/>)}
            </Laptop>
            <div className="hero-duo-phone"><Phone>{screens}</Phone></div>
          </div>
        : <Laptop domain={current.domain} className="hero-laptop">{screens}</Laptop>}
    </div>
    <figcaption className="hero-reel">
      <span className="sr-only" aria-live="polite">Now showing {current.name}</span>
      <button type="button" className="reel-toggle" onClick={toggle} aria-label={(playing?'Pause':'Play')+' website walkthroughs'}>
        {playing?<Pause size={14}/>:<Play size={14} fill="currentColor"/>}
      </button>
      <ol>{items.map((item,i)=><li key={item.id}>
        <button type="button" className={i===index?'is-active':''} aria-pressed={i===index} aria-label={'Show '+item.name} onClick={()=>select(i)}>
          <span className="reel-bar"><span ref={node=>{bars.current[i]=node}}/></span>
          <span className="reel-name">{item.short}</span>
        </button>
      </li>)}</ol>
    </figcaption>
  </figure>;
}

/* ───────────────────────── Portfolio gallery ───────────────────────── */

export function WorkGallery({items}:{items:Work[]}) {
  const {playback,emit} = useStage();
  const stage = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement|null>(null);
  const bars = useRef<(HTMLSpanElement|null)[]>([]);
  const tabs = useRef<(HTMLButtonElement|null)[]>([]);
  const [position,setPosition] = useState({index:0,from:0});
  const index = position.index;
  const [mode,setMode] = useState<Mode>('mobile');
  const [switching,setSwitching] = useState(false);
  const [granted,setGranted] = useState(false);
  const [userPaused,setUserPaused] = useState(false);
  const [userPlay,setUserPlay] = useState(false);
  const [blocked,setBlocked] = useState(false);
  const [playing,setPlaying] = useState(false);
  const [drag,setDrag] = useState(0);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const compact = useMedia('(max-width: 1100px)');
  const n = items.length;

  // Mobile first: each project plays its phone walkthrough, then desktop, then the next project.
  // Once the visitor picks a device themselves, auto-advance keeps that device.
  const modeChosen = useRef(false);

  useEffect(()=>{
    const node = stage.current;
    if (node) return playback.register(node,setGranted);
  },[playback]);

  const run = granted && !userPaused && (!reduced || userPlay);
  const auto = !reduced && !userPaused;

  const go = useCallback((next:number)=>{
    setPosition(current=>({index:((next%n)+n)%n,from:current.index}));
    if (!modeChosen.current) setMode('mobile');
    setBlocked(false);
  },[n]);
  const step = useCallback((delta:number)=>{
    setPosition(current=>({index:(current.index+delta+n)%n,from:current.index}));
    if (!modeChosen.current) setMode('mobile');
    setBlocked(false);
  },[n]);
  const swapTimer = useRef(0);
  useEffect(()=>()=>window.clearTimeout(swapTimer.current),[]);
  // End of a clip: phone → desktop on the same project, desktop → next project (phone again).
  const advance = () => {
    if (modeChosen.current || mode === 'desktop') { step(1); return; }
    setSwitching(true);
    swapTimer.current = window.setTimeout(()=>{ setMode('desktop'); requestAnimationFrame(()=>setSwitching(false)); },170);
  };

  useEffect(()=>{
    const node = video.current;
    if (!node) return;
    node.loop = reduced;
    if (!run) { node.pause(); return; }
    playSafely(node,()=>setBlocked(true),()=>setBlocked(false));
  },[run,index,mode,reduced]);

  const progressBar = useCallback(()=>bars.current[index],[index]);
  useProgress(useCallback(()=>video.current,[]),progressBar,run,index+mode);

  const changeMode = (next:Mode) => {
    modeChosen.current = true;
    if (next === mode) return;
    if (reduced) { setMode(next); return; }
    setSwitching(true);
    window.setTimeout(()=>{ setMode(next); requestAnimationFrame(()=>setSwitching(false)); },170);
  };
  const toggle = () => {
    const node = video.current;
    if (playing) { setUserPaused(true); node?.pause(); return; }
    setUserPaused(false);
    setUserPlay(true);
    if (node) playSafely(node,()=>setBlocked(true),()=>setBlocked(false));
    emit('portfolio_video_play',{project:items[index].id});
  };

  // Deliberate horizontal gestures only: vertical page scrolling stays native (touch-action: pan-y).
  const gesture = useRef<{x:number;y:number;id:number;horizontal:boolean|null}|null>(null);
  const dragged = useRef(false);
  const onPointerDown = (event:React.PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    gesture.current = {x:event.clientX,y:event.clientY,id:event.pointerId,horizontal:null};
    dragged.current = false;
  };
  const onPointerMove = (event:React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    const dx = event.clientX-g.x, dy = event.clientY-g.y;
    if (g.horizontal === null && Math.hypot(dx,dy) > 8) {
      g.horizontal = Math.abs(dx) > Math.abs(dy)*1.2;
      if (g.horizontal) (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }
    if (g.horizontal) { dragged.current = true; setDrag(dx); }
  };
  const onPointerEnd = (event:React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    if (g.horizontal) {
      const dx = event.clientX-g.x;
      const limit = Math.min(90,(viewport.current?.clientWidth ?? 400)*.12);
      if (dx < -limit) step(1); else if (dx > limit) step(-1);
    }
    gesture.current = null;
    setDrag(0);
  };

  // Trackpad: a clearly horizontal swipe moves one project; vertical wheel input is untouched.
  useEffect(()=>{
    const node = viewport.current;
    if (!node) return;
    let sum = 0, lock = 0, reset = 0;
    const wheel = (event:WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)*1.3) return;
      event.preventDefault();
      if (Date.now() < lock) return;
      sum += event.deltaX;
      window.clearTimeout(reset);
      reset = window.setTimeout(()=>{ sum = 0; },180);
      if (Math.abs(sum) > 70) {
        step(sum > 0 ? 1 : -1);
        sum = 0;
        lock = Date.now()+650;
      }
    };
    node.addEventListener('wheel',wheel,{passive:false});
    return ()=>{ node.removeEventListener('wheel',wheel); window.clearTimeout(reset); };
  },[step]);

  const onKey = (event:React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
  };
  const onTabKey = (event:React.KeyboardEvent, i:number) => {
    const move = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (event.key === 'Home' || event.key === 'End' || move) {
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? n-1 : (i+move+n)%n;
      go(next);
      tabs.current[next]?.focus();
    }
  };

  const current = items[index];
  const offset = (i:number, base=index) => { let o = (i-base+n)%n; if (o > n/2) o -= n; return o; };
  // A slide that wraps from one side to the other moves while invisible instead of sweeping across.
  const jumps = items.map((_,i)=>Math.abs(offset(i)-offset(i,position.from)) > 1);

  return <div className={'gallery'+(switching?' is-switching':'')} data-mode={mode} ref={stage}>
    <div className="gallery-bar">
      <div className="segmented" role="group" aria-label="Preview device">
        <span className="segmented-thumb" aria-hidden="true"/>
        <button type="button" aria-pressed={mode==='mobile'} onClick={()=>changeMode('mobile')}><Smartphone size={16} aria-hidden="true"/> Mobile</button>
        <button type="button" aria-pressed={mode==='desktop'} onClick={()=>changeMode('desktop')}><Monitor size={16} aria-hidden="true"/> Desktop</button>
      </div>
      <div className="gallery-nav">
        <button type="button" className="round" onClick={toggle} aria-label={playing?'Pause walkthrough and auto-advance':'Play walkthrough and auto-advance'}>
          {playing?<Pause size={16}/>:<Play size={16} fill="currentColor"/>}
        </button>
        <span className="gallery-count" aria-hidden="true"><b>{String(index+1).padStart(2,'0')}</b> / {String(n).padStart(2,'0')}</span>
        <button type="button" className="round" onClick={()=>step(-1)} aria-label="Previous project"><ArrowLeft size={18}/></button>
        <button type="button" className="round" onClick={()=>step(1)} aria-label="Next project"><ArrowRight size={18}/></button>
      </div>
    </div>

    <div className={'gallery-viewport'+(drag?' is-dragging':'')} id="gallery-stage" ref={viewport} tabIndex={0} role="region" aria-roledescription="carousel"
      aria-label={'Healthcare website gallery, '+mode+' view. Use the arrow keys to change project.'}
      onKeyDown={onKey} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
      style={{'--drag':drag+'px'} as CSSProperties}>
      {items.map((item,i)=>{
        const o = offset(i);
        const active = o === 0;
        const clip = mode === 'desktop' ? item.desktop : item.mobile;
        const media = active
          ? <video key={item.id+mode} ref={video} muted playsInline preload="auto" poster={clip.poster}
              src={mode==='desktop' && compact ? clip.small ?? clip.src : clip.src}
              aria-label={item.name+' '+mode+' website walkthrough, silent'}
              onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
              onEnded={()=>{ if (auto) advance(); }}
              onError={()=>{ setPlaying(false); if (auto) window.setTimeout(advance,900); }}/>
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={clip.poster} alt="" loading="lazy" decoding="async"/>;
        return <div key={item.id} className={'slide'+(active?' is-active':'')+(Math.abs(o)>1?' is-far':'')+(jumps[i]?' is-jump':'')}
          style={{'--o':o} as CSSProperties} aria-hidden={!active || undefined}
          onClick={()=>{ if (!active && !dragged.current) go(i); }}>
          {mode==='desktop' ? <Laptop domain={item.domain}>{media}</Laptop> : <Phone>{media}</Phone>}
          {active && blocked && !playing && <button type="button" className="screen-start" onClick={toggle}><Play size={18} fill="currentColor"/> Play walkthrough</button>}
        </div>;
      })}
    </div>

    <div className="gallery-info" aria-live="polite">
      <div key={current.id} className="gallery-copy">
        <p className="gallery-kicker">{current.specialty}</p>
        <h3>{current.name}</h3>
        <p>{current.summary}</p>
        <a href={current.url} target="_blank" rel="noreferrer" className="live-link">Visit {current.domain} <ArrowUpRight size={16} aria-hidden="true"/></a>
      </div>
    </div>

    <div className="gallery-tabs" role="tablist" aria-label="Choose a project">
      {items.map((item,i)=><button key={item.id} ref={node=>{tabs.current[i]=node}} type="button" role="tab" aria-selected={i===index}
        aria-controls="gallery-stage" tabIndex={i===index?0:-1} onKeyDown={event=>onTabKey(event,i)} onClick={()=>go(i)} className={i===index?'is-active':''}>
        <span className="tab-bar"><span ref={node=>{bars.current[i]=node}}/></span>
        <span className="tab-index">{String(i+1).padStart(2,'0')}</span>
        <span className="tab-name">{item.short}</span>
        <span className="tab-meta">{item.specialty}</span>
      </button>)}
    </div>
  </div>;
}

/* ───────────────────────── Landing-page reels ───────────────────────── */

export function LandingReels({items}:{items:Reel[]}) {
  const {playback,emit} = useStage();
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement|null)[]>([]);
  const videos = useRef<(HTMLVideoElement|null)[]>([]);
  const bars = useRef<(HTMLSpanElement|null)[]>([]);
  const [active,setActive] = useState(0);
  const [granted,setGranted] = useState(false);
  const [userPaused,setUserPaused] = useState(false);
  const [userPlay,setUserPlay] = useState(false);
  const [playing,setPlaying] = useState(false);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const n = items.length;

  useEffect(()=>{
    const node = stage.current;
    if (node) return playback.register(node,setGranted);
  },[playback]);

  const run = granted && !userPaused && (!reduced || userPlay);

  useEffect(()=>{
    videos.current.forEach((node,i)=>{
      if (!node) return;
      if (i === active && run) {
        if (!node.getAttribute('src')) node.src = items[i].src;
        node.loop = reduced;
        playSafely(node,()=>setPlaying(false),()=>{});
      } else {
        node.pause();
        if (i !== active && node.readyState) node.currentTime = 0;
      }
    });
  },[active,run,reduced,items]);

  const progressBar = useCallback(()=>bars.current[active],[active]);
  useProgress(useCallback(()=>videos.current[active],[active]),progressBar,run,active);

  // Keep the active reel in view by scrolling the strip only (never the page).
  const reveal = useCallback((i:number)=>{
    const strip = track.current, card = cards.current[i];
    if (!strip || !card) return;
    const left = card.offsetLeft - strip.offsetLeft, right = left + card.offsetWidth;
    if (left < strip.scrollLeft + 8 || right > strip.scrollLeft + strip.clientWidth - 8) {
      strip.scrollTo({left:Math.max(0,left - (strip.clientWidth - card.offsetWidth)/2), behavior:reduced?'auto':'smooth'});
    }
  },[reduced]);
  const select = useCallback((i:number)=>{ const next=(i+n)%n; setActive(next); reveal(next); },[n,reveal]);

  // After a manual swipe, hand playback to the reel the visitor settled on.
  useEffect(()=>{
    const strip = track.current;
    if (!strip) return;
    let timer = 0;
    const settle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(()=>{
        const view = strip.getBoundingClientRect();
        const visible = (i:number) => {
          const r = cards.current[i]?.getBoundingClientRect();
          return r ? Math.max(0,Math.min(r.right,view.right)-Math.max(r.left,view.left))/r.width : 0;
        };
        setActive(current=>{
          if (visible(current) >= .6) return current;
          let best = current, score = 0;
          for (let i=0;i<n;i++) { const v = visible(i); if (v > score) { score = v; best = i; } }
          return best;
        });
      },140);
    };
    strip.addEventListener('scroll',settle,{passive:true});
    return ()=>{ strip.removeEventListener('scroll',settle); window.clearTimeout(timer); };
  },[n]);

  const toggle = () => {
    const node = videos.current[active];
    if (playing) { setUserPaused(true); node?.pause(); return; }
    setUserPaused(false); setUserPlay(true);
    if (node) { if (!node.getAttribute('src')) node.src = items[active].src; playSafely(node,()=>{},()=>{}); }
    emit('portfolio_video_play',{project:items[active].id});
  };

  return <div className="reels" ref={stage}>
    <div className="shell reels-controls">
      <p className="reels-now" aria-live="polite"><b>{items[active].page}</b> · {items[active].client}</p>
      <div className="gallery-nav">
        <button type="button" className="round round-dark" onClick={toggle} aria-label={playing?'Pause landing page reels':'Play landing page reels'}>
          {playing?<Pause size={16}/>:<Play size={16} fill="currentColor"/>}
        </button>
        <button type="button" className="round round-dark" onClick={()=>select(active-1)} aria-label="Previous landing page"><ArrowLeft size={18}/></button>
        <button type="button" className="round round-dark" onClick={()=>select(active+1)} aria-label="Next landing page"><ArrowRight size={18}/></button>
      </div>
    </div>
    <div className="reels-track" ref={track} role="list" aria-label="Landing page walkthroughs">
      {items.map((item,i)=><div key={item.id} role="listitem" ref={node=>{cards.current[i]=node}} className={'reel'+(i===active?' is-active':'')}>
        <button type="button" className="reel-hit" onClick={()=>select(i)} aria-pressed={i===active} aria-label={'Play '+item.page+' landing page for '+item.client}/>
        <span className="reel-progress"><span ref={node=>{bars.current[i]=node}}/></span>
        <video ref={node=>{videos.current[i]=node}} muted playsInline preload="none" poster={item.poster}
          aria-label={item.client+' '+item.page+' landing page walkthrough, silent'}
          onPlaying={()=>{ if (i===active) setPlaying(true); }} onPause={()=>{ if (i===active) setPlaying(false); }}
          onEnded={()=>{ if (i===active && !reduced && !userPaused) select(i+1); }}/>
        <span className="reel-caption"><small>{item.specialty}</small><b>{item.page}</b><span>{item.client}</span></span>
      </div>)}
    </div>
  </div>;
}

/* ───────────────────────── Search proof ───────────────────────── */

export function SearchProof({items}:{items:Proof[]}) {
  const [active,setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement|null)[]>([]);
  const n = items.length;
  const onKey = (event:React.KeyboardEvent, i:number) => {
    const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!move && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? n-1 : (i+move+n)%n;
    setActive(next); tabs.current[next]?.focus();
  };
  const item = items[active];
  return <div className="proof">
    <div className="proof-rail">
      <p className="proof-platform"><span aria-hidden="true" className="g-dot"/>Google Search</p>
      <div className="proof-tabs" role="tablist" aria-label="Search capture">
        {items.map((entry,i)=><button key={entry.id} ref={node=>{tabs.current[i]=node}} type="button" role="tab" id={'proof-tab-'+entry.id}
          aria-selected={i===active} aria-controls="proof-panel" tabIndex={i===active?0:-1} onClick={()=>setActive(i)} onKeyDown={event=>onKey(event,i)}>
          <b>{entry.client}</b><span>“{entry.query}”</span>
        </button>)}
      </div>
    </div>
    <figure className="proof-panel" id="proof-panel" role="tabpanel" aria-labelledby={'proof-tab-'+item.id}>
      <div className="proof-shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={item.id} src={item.image} width={item.width} height={item.height} loading="lazy" decoding="async"
          alt={'Google Search results for “'+item.query+'” showing '+item.result.toLowerCase()+' for '+item.client+'.'}/>
      </div>
      <figcaption>
        <dl>
          <div><dt>Query</dt><dd>{item.query}</dd></div>
          <div><dt>Result</dt><dd>{item.result}</dd></div>
          <div><dt>Captured</dt><dd>{item.captured}</dd></div>
          <div><dt>Where</dt><dd>{item.geography}</dd></div>
        </dl>
      </figcaption>
    </figure>
  </div>;
}

/* ───────────────────────── Delivery plan ───────────────────────── */

const outcomes = ['Scope and page list agreed','Visual direction ready for your review','Working site on a private preview link','Checked on phones, tablets and desktops','Live website and a team walkthrough'];

export function DeliveryPlan({phases}:{phases:string[][]}) {
  const root = useRef<HTMLDivElement>(null);
  const [active,setActive] = useState(0);
  const [seen,setSeen] = useState(false);
  const [held,setHeld] = useState(false);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const n = phases.length;

  // Draw the line once the plan scrolls into view.
  useEffect(()=>{
    const node = root.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry])=>{ if (entry.isIntersecting) { setSeen(true); io.disconnect(); } },{threshold:.35});
    io.observe(node);
    return ()=>io.disconnect();
  },[]);

  // Walk through the phases until the visitor picks one.
  useEffect(()=>{
    if (!seen || held || reduced) return;
    const timer = window.setInterval(()=>setActive(i=>(i+1)%n),3200);
    return ()=>window.clearInterval(timer);
  },[seen,held,reduced,n]);

  const pick = (i:number) => { setHeld(true); setActive(i); };
  const onKey = (event:React.KeyboardEvent, i:number) => {
    const move = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!move) return;
    event.preventDefault();
    const next = (i+move+n)%n;
    pick(next);
    root.current?.querySelectorAll<HTMLButtonElement>('.plan-step')[next]?.focus();
  };
  const [day,title] = phases[active];

  return <div ref={root} className={'plan'+(seen||reduced?' is-seen':'')} style={{'--plan':(active/(n-1))} as CSSProperties}>
    <div className="plan-rail">
    <div className="plan-track" aria-hidden="true"><span/></div>
    <ol className="plan-steps">
      {phases.map(([d,t,copy],i)=><li key={d} className={(i===active?'is-active':'')+(i<active?' is-done':'')} style={{'--i':i} as CSSProperties}>
        <button type="button" className="plan-step" aria-current={i===active?'step':undefined}
          onClick={()=>pick(i)} onMouseEnter={()=>pick(i)} onFocus={()=>pick(i)} onKeyDown={event=>onKey(event,i)}>
          <span className="plan-dot" aria-hidden="true"/>
          <span className="plan-day">{d}</span>
          <span className="plan-title">{t}</span>
          <span className="plan-copy">{copy}</span>
        </button>
      </li>)}
    </ol>
    </div>
    <p className="plan-outcome" aria-live="polite"><span>{day} · {title}</span>{outcomes[active]}</p>
  </div>;
}
