'use client';

import Image from 'next/image';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CircleCheck, Maximize2, MessageCircle, Pause, Play as PlayIcon, X } from 'lucide-react';
import { attributionKeys, businessTypes, channels, company, objectives, route } from '@/lib/campaign.mjs';
import type { projects } from './content';
import { createPlayback } from './playback';

type Project = typeof projects[number];
type EventData = Record<string,string|number|boolean>;
type CampaignWindow = Window & {
  dataLayer?: Array<EventData | IArguments>;
  turnstile?: { render: (target: HTMLElement, settings: Record<string,unknown>) => string; reset: (id: string) => void; remove:(id:string)=>void };
};
type View = {kind:'form'; source:string} | {kind:'video'; project:Project} | {kind:'privacy'};
type Receipt = {receipt:string|null; duplicate:boolean; waiting:boolean; status?:string; bonusConfirmed?:boolean};
const appWindow = () => window as CampaignWindow;
function consentCommand(command: 'default' | 'update', allowed: boolean) {
  function push(...args: unknown[]) {
    if (!args.length) return;
    const layer = appWindow().dataLayer ??= [];
    // Google Tag Manager consumes the command as a gtag arguments object.
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  }
  push('consent',command,{
    analytics_storage: allowed?'granted':'denied',ad_storage: allowed?'granted':'denied',
    ad_user_data:'denied',ad_personalization:'denied',
  });
}
const useCampaign = () => {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('Campaign context is unavailable.');
  return ctx;
};
const Context = createContext<{
  waiting:boolean; playback:ReturnType<typeof createPlayback>; open:(view:View)=>void; emit:(event:string, data?:EventData)=>void;
  consent:()=>boolean; setConsent:(allow:boolean)=>void;
} | null>(null);

export function CampaignClient({children,waiting,whatsapp,tracking,siteKey}:{
  children:ReactNode; waiting:boolean; whatsapp:string; tracking:string; siteKey:string;
}) {
  const [view,setView] = useState<View|null>(null);
  const [playback] = useState(createPlayback);
  useEffect(()=>playback.connect(),[playback]);
  useLayoutEffect(()=>playback.setBlocked(view!==null),[playback,view]);
  useEffect(()=>{
    const bar = document.querySelector<HTMLElement>('.sticky');
    if (!bar) return;
    const inline = document.querySelectorAll('.hero-actions .button, .closing-actions .button');
    if (!('IntersectionObserver' in window)) {
      bar.hidden = false;
      return;
    }
    const inView = new Set<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= .5) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      bar.hidden = inView.size > 0;
    }, { threshold:.5, rootMargin:'-64px 0px -55px' });
    inline.forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  },[]);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement|null>(null);
  const tracked = useRef(false);
  const keys = useRef(new Set<string>());
  const consent = useCallback(() => { try { return localStorage.getItem('igt-campaign-analytics') === 'yes' } catch { return false } }, []);
  const emit = useCallback((event:string,data:EventData={}) => {
    if (!consent()) return;
    const w = appWindow();
    w.dataLayer ??= [];
    if (tracking && !document.querySelector('#campaign-gtm')) {
      w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
      const script = document.createElement('script');
      script.id = 'campaign-gtm';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtm.js?id='+tracking;
      document.head.append(script);
    }
    if (!tracked.current) {
      tracked.current = true;
      w.dataLayer.push({event:'campaign_view',campaign:'christmas_hospital_2026'});
    }
    if (event !== 'campaign_view') w.dataLayer.push({event,campaign:'christmas_hospital_2026',...data});
  },[consent,tracking]);

  const setConsent = (allow:boolean) => {
    try { localStorage.setItem('igt-campaign-analytics',allow?'yes':'no') } catch { return; }
    consentCommand('update',allow);
    if (allow) emit('campaign_view');
  };
  const open = (next:View) => {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setView(next);
    if (next.kind === 'form') {
      if (next.source === 'hero') emit('hero_cta_click',{placement:next.source});
      emit('eligibility_form_start',{placement:next.source});
    }
  };

  const conversion = (saved:Receipt, attemptKey:string, callback:string) => {
    if (saved.duplicate || !saved.receipt || keys.current.has(saved.receipt)) return;
    keys.current.add(saved.receipt);
    emit('generate_lead',{event_id:attemptKey,waiting_list:saved.waiting});
    if (callback) emit('callback_request',{event_id:attemptKey});
  };

  useEffect(() => {
    consentCommand('default',consent());
    emit('campaign_view');
    const work = document.getElementById('work');
    if (!work || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting) && consent()) { emit('portfolio_view'); observer.disconnect(); }
    },{rootMargin:'0px 0px -10% 0px'});
    observer.observe(work);
    return () => observer.disconnect();
  },[consent,emit]);

  const dismiss = () => {
    dialog.current?.close();
    setView(null);
    trigger.current?.focus({preventScroll:true});
  };

  useLayoutEffect(() => {
    if (!view || !dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    dialog.current.querySelector<HTMLElement>('#dialog-title')?.focus({preventScroll:true});
  },[view]);

  return <Context.Provider value={{waiting,playback,open,emit,consent,setConsent}}>
    <div onClick={event => {
      const target = event.target instanceof Element ? event.target.closest('.mobile-nav nav a') : null;
      target?.closest('details')?.removeAttribute('open');
    }}>{children}</div>
    <dialog ref={dialog} className={view?.kind === 'video' ? 'dialog video-dialog' : 'dialog'} aria-labelledby="dialog-title" onCancel={event=>{
      event.preventDefault();
      dismiss();
    }} onClick={event=>{if(event.target===event.currentTarget && view?.kind !== 'form') dismiss()}}>
      {view && <div className="dialog-inner">
        <button type="button" className="dialog-close" aria-label="Close dialog" onClick={dismiss}><X size={23}/></button>
        {view.kind==='form' && <Qualification source={view.source} whatsapp={whatsapp} siteKey={siteKey} conversion={conversion}/>}
        {view.kind==='video' && <><p className="eyebrow">{view.project.specialty}</p><h2 id="dialog-title" tabIndex={-1}>{view.project.name}</h2>
          <video controls playsInline preload="metadata" poster={'/media/'+view.project.id+'.webp'} onPlay={()=>emit('portfolio_video_play',{project:view.project.id})} aria-label={view.project.name+' silent website walkthrough'}>
            <source src={'/media/'+view.project.id+'.mp4'} type="video/mp4"/><source src={'/media/'+view.project.id+'.webm'} type="video/webm"/>
          </video>
          <p className="video-note">Silent walkthrough of the website homepage.</p><a className="quiet-link" href={view.project.url} target="_blank" rel="noreferrer">View website <ArrowUpRight size={16}/></a>
        </>}
        {view.kind==='privacy' && <><h2 id="dialog-title" tabIndex={-1}>Privacy choices</h2><p>Allow optional campaign analytics and advertising attribution. Your enquiry can be submitted with either choice.</p><div className="actions">
          <button className="button" onClick={()=>{setConsent(true);dismiss()}}>Allow analytics</button>
          <button className="button outline" onClick={()=>{setConsent(false);dismiss()}}>Use essential features only</button>
        </div><a className="quiet-link" href={route+'/privacy'}>Read the privacy notice</a></>}
      </div>}
    </dialog>
  </Context.Provider>;
}

export function PrivacyChoices() {
  const {open} = useCampaign();
  return <button type="button" className="privacy-choices" onClick={()=>open({kind:'privacy'})}>Privacy choices</button>;
}

export function Action({source,children,small,light}:{source:string;children?:ReactNode;small?:boolean;light?:boolean}) {
  const {waiting,open} = useCampaign();
  return <button type="button" className={['button',small?'button-small':'',light?'light':''].join(' ')} onClick={()=>open({kind:'form',source})}>
    {waiting ? 'Join the waiting list' : children ?? 'Unlock My Christmas Offer'} <ArrowRight size={small?16:19} aria-hidden="true"/>
  </button>;
}

export function ProjectFilm({project,hero=false}:{project:Project;hero?:boolean}) {
  const {playback,open,emit} = useCampaign();
  const video = useRef<HTMLVideoElement>(null);
  const [playing,setPlaying] = useState(false);

  useEffect(()=>{
    const node=video.current;
    if (node) return playback.register(node);
  },[playback]);

  const preview=' / '+project.name;
  return <div className="project-film">
    <video ref={video} muted loop playsInline preload="none" poster={'/media/'+project.id+'.webp'}
      data-mp4={'/media/'+project.id+'.mp4'} data-webm={'/media/'+project.id+'.webm'}
      data-mobile={hero?'/media/birthwave-hero.mp4':undefined}
      aria-label={project.name+' silent website walkthrough'}
      onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setPlaying(false)}/>
    <div className="film-controls">
      <button type="button" className="inline-play" onClick={()=>{
        if (video.current && playback.toggle(video.current)) emit('portfolio_video_play',{project:project.id});
      }} aria-label={(playing?'Pause':'Play')+preview}>
        {playing?<Pause size={16}/>:<PlayIcon size={15} fill="currentColor"/>}
      </button>
      <button type="button" onClick={()=>open({kind:'video',project})} aria-label={'Open '+project.name+' full walkthrough'} title="Open full walkthrough"><Maximize2 size={17}/></button>
    </div>
  </div>;
}

export function ClockedLogos({logos}:{logos:string[][]}) {
  const [paused,setPaused] = useState(false);
  return <div className="logo-band">
    <div className={'logos '+(paused?'paused':'')} tabIndex={0} aria-label="Healthcare client logos">
      <div className="logo-track">{[false,true].map(clone=><ul key={String(clone)} aria-hidden={clone || undefined} className="logo-set">{logos.map(([id,name])=>
        <li key={id}><Image unoptimized loading="lazy" src={'/media/'+id+'.webp'} alt={clone?'':name} width={160} height={60}/></li>
      )}</ul>)}</div>
    </div>
    <button type="button" className="logo-motion" aria-pressed={paused} aria-label={paused?'Resume logo motion':'Pause logo motion'} onClick={()=>setPaused(!paused)}>{paused?<PlayIcon size={15}/>:<Pause size={15}/>}</button>
  </div>;
}

const initial = { hospital:'',city:'',type:'',specialty:'',branches:'',hasWebsite:'Not sure',website:'',
  objective:'New website',startDate:'',contact:'',phone:'',email:'',designation:'',callback:'',consent:false,
  profiles:{} as Record<string,{status:'Yes'|'No'|'Not sure';url:string}> };
const stepFields = [
  ['hospital','city','type','specialty','branches'],
  ['hasWebsite','website','objective','startDate','profiles'],
  ['contact','phone','email','designation','callback','consent'],
];
const titles = ['About your hospital','Your digital presence','Your contact details'];

function Qualification({source,whatsapp,siteKey,conversion}:{
  source:string;whatsapp:string;siteKey:string;conversion:(result:Receipt, attemptKey:string,callback:string)=>void;
}) {
  const {waiting,emit,consent,setConsent}=useCampaign();
  const [step,setStep] = useState(0);
  const [lead,setLead] = useState(initial);
  const [attributionConsent,setAttributionConsent] = useState(()=>consent());
  const [errors,setErrors] = useState<Record<string,string>>({});
  const [message,setMessage] = useState('');
  const [submitting,setSubmitting] = useState(false);
  const [saved,setSaved] = useState<Receipt|null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const key = useRef('');
  const token = useRef('');
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef('');
  const finished = useRef(false);
  const busy = useRef(false);
  const set = (field:keyof typeof initial,value:string|boolean) => {
    setLead(current=>({...current,[field]:value}));
    setErrors(current=>({...current,[field]:''}));
  };
  const field = (name:keyof typeof initial,label:string,type='text',required=false,autoComplete?:string) => <label>
    {label}{required&&<span className="required"> *</span>}
    <input name={name} type={type} value={String(lead[name])} onChange={event=>set(name,event.target.value)}
      autoComplete={autoComplete} maxLength={name==='phone'?32:name==='website'?500:name==='email'?240:name==='branches'?4:120}
      inputMode={name==='branches'?'numeric':undefined} aria-required={required || undefined} aria-invalid={!!errors[name]}
      aria-describedby={errors[name]?'err-'+name:undefined}/>
    {errors[name]&&<small id={'err-'+name} className="field-error">{errors[name]}</small>}
  </label>;
  const select = (name:keyof typeof initial,label:string,options:string[],empty?:string,required=false) => <label>
    {label}{required&&<span className="required"> *</span>}<select name={name} value={String(lead[name])} onChange={event=>set(name,event.target.value)}
    aria-required={required || undefined} aria-invalid={!!errors[name]} aria-describedby={errors[name]?'err-'+name:undefined}>
    {empty&&<option value="">{empty}</option>}{options.map(option=><option key={option}>{option}</option>)}</select>
    {errors[name]&&<small id={'err-'+name} className="field-error">{errors[name]}</small>}
  </label>;

  const hasSaved = saved !== null;
  useEffect(()=>{ heading.current?.focus() },[step,hasSaved]);

  useEffect(()=>{
    if (!siteKey || step !== 2 || !widget.current || saved) return;
    let cancelled=false;
    const render = () => {
      if (cancelled || !widget.current || widgetId.current || !appWindow().turnstile) return;
      widgetId.current = appWindow().turnstile!.render(widget.current,{
        sitekey:siteKey, size:'flexible', action:'christmas_enquiry', callback:(value:string)=>{token.current=value},
        'expired-callback':()=>{token.current=''}, 'error-callback':()=>{token.current=''},
      });
    };
    let script = document.querySelector<HTMLScriptElement>('#igt-turnstile');
    if (!script) {
      script=document.createElement('script');
      script.id='igt-turnstile'; script.async=true;
      script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      document.head.append(script);
    }
    script.addEventListener('load',render);
    render();
    return ()=>{
      cancelled=true;
      script.removeEventListener('load',render);
      if(widgetId.current) appWindow().turnstile?.remove(widgetId.current);
      widgetId.current=''; token.current='';
    };
  },[siteKey,step,saved]);

  const receiptId = saved?.receipt;
  useEffect(()=>{
    if (!receiptId || finished.current) return;
    let cancelled = false;
    const timer = window.setInterval(async()=>{
      try {
        const response = await fetch('/api/campaign/lead/'+receiptId,{cache:'no-store'});
        if (!response.ok || cancelled) return;
        const result = await response.json();
        if (cancelled) return;
        setSaved(current=>current?{...current,...result}:current);
        if (result.status === 'completed' && !finished.current) {
          finished.current = true;
          emit('offer_assessment_completed',{event_id:key.current});
        }
      } catch { /* Keep showing the last confirmed status. */ }
    },6000);
    return ()=>{cancelled=true;window.clearInterval(timer)};
  },[receiptId,emit]);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    setMessage('');
    const form=event.currentTarget;
    busy.current=true;
    const validator=await import('@/lib/lead-schema.mjs').catch(()=>null);
    busy.current=false;
    if (!validator) {
      setMessage('The form could not load its validation. Please try again.');
      return;
    }
    const validated=validator.leadSchema.safeParse(lead);
    const problems=validated.success?{}:Object.fromEntries(validated.error.issues.map(issue=>[String(issue.path[0]),issue.message]));
    const visible=Object.fromEntries(Object.entries(problems).filter(([field])=>stepFields[step].includes(field)));
    if (Object.keys(visible).length) {
      setErrors(visible);
      requestAnimationFrame(()=>form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
      return;
    }
    if (step<2) {
      emit('eligibility_step_complete',{step:step+1,placement:source});
      setStep(step+1);
      return;
    }
    if (siteKey && !token.current) {setMessage('Please complete the verification to send your enquiry.');return;}
    if (!validated.success) {setErrors(problems);setStep(stepFields.findIndex(fields=>fields.some(field=>field in problems)));return;}

    if (attributionConsent !== consent()) setConsent(attributionConsent);
    const params=new URLSearchParams(location.search);
    const attribution=Object.fromEntries(attributionKeys.flatMap(name=>{
      const value=params.get(name);
      return value&&/^[A-Za-z0-9._+~:-]{1,150}$/.test(value)?[[name,value]]:[];
    }));
    const trap = new FormData(form).get('companyWebsite');
    key.current ||= crypto.randomUUID();
    busy.current=true;
    setSubmitting(true);
    emit('eligibility_step_complete',{step:3,placement:source});
    emit('lead_submit_attempt',{event_id:key.current,placement:source});
    try {
      const response=await fetch('/api/campaign/lead',{
        method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key.current},
        body:JSON.stringify({lead:{...lead,attributionConsent,attribution:attributionConsent?attribution:{}},companyWebsite:trap,challenge:token.current}),
        signal:AbortSignal.timeout(12000),
      });
      const result=await response.json();
      if (!response.ok) {
        if (result.errors) {
          setErrors(result.errors);
          const invalid=stepFields.findIndex(fields=>fields.some(field=>field in result.errors));
          if(invalid>=0) setStep(invalid);
        }
        setMessage(result.message||'Your enquiry could not be saved. Try again.');
        return;
      }
      setSaved(result);
      conversion(result,key.current,lead.callback);
    } catch {
      setMessage('We couldn’t confirm that your enquiry was saved. Try again to reuse the same submission.');
    } finally {
      if (widgetId.current) appWindow().turnstile?.reset(widgetId.current);
      token.current='';
      busy.current=false;
      setSubmitting(false);
    }
  }

  if (saved) return <div className="success">
    <span className="success-icon"><CircleCheck size={32}/></span>
    <p className="eyebrow">{saved.waiting?'Waiting list enquiry received':'Enquiry received'}</p>
    <h2 id="dialog-title" tabIndex={-1} ref={heading}>You’re one step closer to a stronger digital presence.</h2>
    <p>{saved.waiting?'We’ve received your hospital’s details for the waiting list. Our team can follow up about future availability.':'We’ve received your hospital’s details. Our team will review your digital presence and confirm your personalised Christmas offer.'}</p>
    <p className="status" role="status"><Check size={16}/>{saved.bonusConfirmed?'Bonus eligibility confirmed':saved.status==='completed'?'Assessment completed':saved.status==='manual_review'?'Manual review required':'Assessment pending'}</p>
    {(lead.hasWebsite==='No'||lead.objective==='Website redesign')&&!saved.bonusConfirmed&&<p>Your website maintenance bonus eligibility will be assessed by our team.</p>}
    <p className="form-footnote">Invictus confirms project acceptance separately.</p>
    {whatsapp?<a className="button" href={'https://wa.me/'+whatsapp} onClick={()=>emit('whatsapp_click',{placement:'success'})} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Message Invictus on WhatsApp</a>:
      <a className="button" href={'tel:'+company.phone}>Call Invictus <ArrowUpRight size={16}/></a>}
  </div>;

  return <>
    <p className="eyebrow">{waiting?'Christmas waiting list':'Christmas offer eligibility'}</p>
    <h2 id="dialog-title" tabIndex={-1} ref={heading}>{titles[step]}</h2>
    <p className="step-number">Step {step+1} of 3</p>
    <div className="step-track" aria-hidden="true">{[0,1,2].map(i=><span key={i} className={i<=step?'active':''}/>)}</div>
    <form noValidate onSubmit={submit}>
      <div className="form-fields">
      {step===0&&<>
        <div className="wide">{field('hospital','Hospital or clinic name','text',true,'organization')}</div>
        {field('city','City or location','text',true,'address-level2')}
        {select('type','Type of healthcare business',businessTypes,'Choose one',true)}
        {field('specialty','Primary specialty')}{field('branches','Number of branches')}
      </>}
      {step===1&&<>
        {select('hasWebsite','Do you currently have a website?',['Yes','No','Not sure'])}
        {field('website','Existing website URL')}
        {select('objective','Main objective',objectives)}
        {field('startDate','Preferred start date','date')}
        <fieldset className="wide profiles"><legend>Social and business profiles</legend>
          {channels.map(channel=>{
            const profile=lead.profiles[channel]??{status:'Not sure',url:''};
            return <div className="profile-row" key={channel}><label>{channel}<select value={profile.status} onChange={event=>{
              const status=event.target.value as typeof profile.status;
              setLead(current=>({...current,profiles:{...current.profiles,[channel]:{status,url:status==='Yes'?profile.url:''}}}));
            }}><option>Not sure</option><option>Yes</option><option>No</option></select></label>
            {profile.status==='Yes'&&<label>Public profile URL<input maxLength={500} value={profile.url} onChange={event=>{
              const url=event.target.value;
              setLead(current=>({...current,profiles:{...current.profiles,[channel]:{...profile,url}}}));
            }}/></label>}</div>;
          })}
        </fieldset>
      </>}
      {step===2&&<>
        {field('contact','Contact person','text',true,'name')}{field('phone','Mobile or WhatsApp','tel',true,'tel')}
        {field('email','Work email','email',false,'email')}{field('designation','Designation','text',false,'organization-title')}
        <div className="wide">{select('callback','Preferred callback time',['Morning (9 am–12 pm IST)','Afternoon (12–4 pm IST)','Evening (4–7 pm IST)'],'Any time')}</div>
        <label className="wide checkbox"><input name="consent" type="checkbox" checked={lead.consent} onChange={event=>set('consent',event.target.checked)} aria-required="true" aria-invalid={!!errors.consent} aria-describedby={errors.consent?'err-consent':undefined}/><span>I agree that Invictus may contact me about this enquiry. <span className="required">*</span>{errors.consent&&<small id="err-consent" className="field-error">{errors.consent}</small>}</span></label>
        <label className="wide checkbox"><input type="checkbox" checked={attributionConsent} onChange={event=>setAttributionConsent(event.target.checked)}/><span>Allow optional campaign analytics and advertising attribution.</span></label>
        <p className="wide form-footnote">Share business details only. <a href={route+'/privacy'} target="_blank" rel="noreferrer">Privacy notice</a></p>
        {siteKey&&<div className="wide" ref={widget}/>}
      </>}
      </div>
      <div className="trap" aria-hidden="true"><label>Company website confirmation<input name="companyWebsite" tabIndex={-1} autoComplete="off"/></label></div>
      {message&&<p className="submission-error" role="alert">{message}</p>}
      <div className="form-actions">{step>0&&<button type="button" className="quiet-link" disabled={submitting} onClick={()=>{setMessage('');setStep(step-1)}}><ArrowLeft size={17}/> Back</button>}
        <button className="button" disabled={submitting} type="submit">{submitting?'Saving your enquiry…':step<2?'Continue':waiting?'Join the waiting list':'Unlock My Christmas Offer'} <ArrowRight size={18}/></button></div>
    </form>
  </>;
}
