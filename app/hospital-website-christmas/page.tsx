import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, CalendarCheck, Check, ChevronDown, LayoutTemplate, Menu, ShieldCheck, Sparkle, Stethoscope } from 'lucide-react';
import { availability, campaign, company, route } from '@/lib/campaign.mjs';
import { logos, phases, projects, questions } from './content';
import { Comparison } from './comparison';
import { Action, CampaignClient, ClockedLogos, ProjectFilm, PrivacyChoices } from './interactions';
import './refinement.css';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const origin = process.env.CAMPAIGN_ORIGIN || 'https://www.invictusglobaltech.com';
  const title = 'Christmas Hospital Website Upgrade | Invictus Global Tech';
  const description = 'Patient-first websites for hospitals and clinics. Explore our healthcare work and request a personalised Christmas offer.';
  return {
    title, description,
    alternates:{canonical:new URL(route,origin).href},
    robots:{index: process.env.CAMPAIGN_INDEX === '1' && process.env.CAMPAIGN_LIVE === '1',follow:true},
    openGraph:{title,description,type:'website',url:new URL(route,origin).href,images:[new URL('/media/og.webp',origin).href]},
    twitter:{card:'summary_large_image'},
  };
}

const included = [
  { icon:LayoutTemplate, title:'A responsive website', copy:'A homepage, hospital overview and agreed service pages designed for phones, tablets and desktops.' },
  { icon:Stethoscope, title:'Clear routes to care', copy:'Doctor profiles and speciality pages help patients identify the right service and practitioner.' },
  { icon:CalendarCheck, title:'Appointment enquiries', copy:'Enquiry forms, call and WhatsApp links, and maps help patients reach your team.' },
  { icon:ShieldCheck, title:'Ready for handover', copy:'Foundational SEO, analytics, HTTPS configuration support and basic team training.' },
];

const nav = [['Our work','work'], ['What’s included','included'], ['Delivery','timeline'], ['FAQs','faq']];
const faqs = questions.filter((_,index)=>[0,1,4,6,7,9].includes(index));

function Preview({project,hero=false}:{project:typeof projects[number];hero?:boolean}) {
  return <div className="browser-window">
    <div className="browser-bar" aria-hidden="true"><span className="window-dots"><i/><i/><i/></span><span>{project.domain}</span></div>
    <ProjectFilm project={project} hero={hero}/>
  </div>;
}

function Project({project}:{project:typeof projects[number]}) {
  return <article className={'project project-'+project.id}>
    <div className="project-info">
      <p className="eyebrow">{project.specialty}</p>
      <h3>{project.name}</h3>
      <p>{project.features}</p>
      <a className="quiet-link" href={project.url} target="_blank" rel="noreferrer"
        aria-label={'Visit '+project.name+' website (opens in a new tab)'}>Visit website <ArrowUpRight size={17}/></a>
    </div>
    <div className="project-preview"><Preview project={project}/></div>
  </article>;
}

export default function CampaignPage() {
  const {waiting,left} = availability();
  const whatsappEnv = process.env.CAMPAIGN_WHATSAPP ?? '';
  const whatsapp = /^\d{8,15}$/.test(whatsappEnv) ? whatsappEnv : '';
  const trackingEnv = process.env.CAMPAIGN_GTM_ID ?? '';
  const tracking = /^GTM-[A-Z0-9]+$/.test(trackingEnv) ? trackingEnv : '';
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'Organization','@id':company.website+'#organization',name:company.name,url:company.website,telephone:company.phone,email:company.email},
    {'@type':'Service',name:'Hospital Website Development',serviceType:'Healthcare website development',areaServed:'India',provider:{'@id':company.website+'#organization'}},
  ]};

  return <CampaignClient waiting={waiting} whatsapp={whatsapp} tracking={tracking} siteKey={process.env.CAMPAIGN_TURNSTILE_SITE_KEY ?? ''}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <a href="#main" className="skip">Skip to content</a>
    <header className="site-header">
      <div className="shell nav-row">
        <a href={route} aria-label="Invictus Christmas website campaign"><Image className="wordmark" src="/media/igt.webp" alt="Invictus Global Tech" width={152} height={46} unoptimized/></a>
        <nav className="desktop-nav" aria-label="Main navigation">{nav.map(([label,id])=><a href={'#'+id} key={id}>{label}</a>)}</nav>
        <Action source="header" small>Check eligibility</Action>
        <details className="mobile-nav"><summary aria-label="Open navigation"><Menu size={23}/></summary><nav aria-label="Mobile navigation">{nav.map(([label,id])=><a href={'#'+id} key={id}>{label}</a>)}</nav></details>
      </div>
    </header>

    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="shell hero-grid">
          <div className="hero-title">
            <p className="season"><Sparkle aria-hidden="true" size={17} fill="currentColor"/> Christmas offer for hospitals and clinics</p>
            <h1 id="hero-title"><span>Your hospital deserves</span> <span>a better <em>digital front door.</em></span></h1>
          </div>
          <div className="hero-copy">
            <p className="hero-summary">A professionally designed healthcare website, built in 10 days.<a href="#delivery-note" aria-label="10-day delivery conditions">*</a></p>
            <div className="hero-actions"><Action source="hero"/><a href="#work" className="quiet-link">Explore Our Healthcare Websites <ArrowDown size={17} aria-hidden="true"/></a></div>
            <p className="availability">{waiting ? 'Christmas waiting list is open' : left === null ? 'Project availability confirmed on enquiry' : `${left} of 10 project slots available`}</p>
          </div>
        </div>
        <figure className="shell showcase">
          <div className="hero-stage"><Preview project={projects[0]} hero/></div>
          <figcaption><div><span className="caption-dot"/><strong>The Birthwave</strong><span className="hero-specialty">Maternity &amp; women’s health</span></div><a href={projects[0].url} className="quiet-link" target="_blank" rel="noreferrer" aria-label="Visit The Birthwave website (opens in a new tab)">Visit site <ArrowUpRight size={16}/></a></figcaption>
        </figure>
      </section>

      <section className="credibility" aria-labelledby="client-heading">
        <div className="shell client-shell">
          <h2 id="client-heading">Healthcare brands<br/> we’ve worked with</h2>
          <ClockedLogos logos={logos}/>
        </div>
      </section>

      <section className="section shell work-section" id="work">
        <div className="section-head"><div><p className="eyebrow">Selected projects</p><h2>Built around the patient.</h2></div><p>Three healthcare websites that make it easier to find services, meet specialists and enquire about appointments.</p></div>
        <div className="project-grid">
          <Project project={projects[1]}/>
          <Project project={projects[0]}/>
          <Project project={projects[2]}/>
        </div>
      </section>

      <section className="section transformation" id="transformation">
        <div className="shell">
          <div className="section-head"><div><p className="eyebrow">Namokar Eye &amp; Oculoplasty Centre</p><h2>Same clinic. A clearer way in.</h2></div><p>Compare the August 2026 homepage with today’s website. Drag the control to see how the navigation and consultation journey changed.</p></div>
          <Comparison/>
        </div>
      </section>

      <section className="section shell included-section" id="included">
        <div className="section-head"><div><p className="eyebrow">What’s included</p><h2>Built for your patients.<br/>Ready for your team.</h2></div><p>We agree the page count, integrations and scope with you before development starts.</p></div>
        <div className="included-grid">{included.map(({icon:Icon,title,copy})=><article key={title}><span className="icon-tile"><Icon size={23} aria-hidden="true"/></span><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
        <p className="scope-note">Custom requirements, additional pages, hosting, domains and third-party fees are agreed separately.</p>
      </section>

      <section className="section delivery" id="timeline">
        <div className="shell">
          <div className="section-head"><div><p className="eyebrow">The delivery plan</p><h2>From brief to launch<br/>in 10 days.</h2></div><p id="delivery-note">* {campaign.timeline}</p></div>
          <ol className="timeline">{phases.map(([day,title,copy])=><li key={day}><span className="timeline-dot"/><p className="eyebrow">{day}</p><h3>{title}</h3><p>{copy}</p></li>)}</ol>
        </div>
      </section>

      <section className="section shell" id="assessment">
        <div className="assessment">
          <div><p className="eyebrow">Complimentary assessment</p><h2>Start with a look at your current website.</h2></div>
          <div className="assessment-detail">
            <p>Share a few details about your practice. We’ll review your digital presence and discuss what your patients need from the site.</p>
            <p className="offer-condition"><Check size={19} aria-hidden="true"/> Qualifying projects may include up to 12 months of basic maintenance, subject to confirmed terms.</p>
            <Action source="bonus">Request My Complimentary Assessment</Action>
          </div>
        </div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="shell faq-grid"><div><p className="eyebrow">Before you enquire</p><h2>Common questions.</h2><a className="quiet-link" href={'tel:'+company.phone}>Speak with Invictus <ArrowUpRight size={17}/></a></div>
        <div className="faq-list">{faqs.map(([question,answer])=><details key={question}><summary>{question}<ChevronDown size={19} aria-hidden="true"/></summary><p>{answer}</p></details>)}</div></div>
      </section>

      <section className="section closing" aria-labelledby="closing-title">
        <div className="shell closing-grid">
          <div><p className="eyebrow">Christmas website upgrade</p><h2 id="closing-title">Give patients a clearer way to find you.</h2></div>
          <div className="closing-actions"><Action source="closing" light/><a className="quiet-link" href={'tel:'+company.phone}>Call Invictus <ArrowUpRight size={17}/></a></div>
        </div>
      </section>
    </main>

    <footer className="site-footer">
      <div className="shell footer">
        <div><strong>Invictus Global Tech Pvt Ltd.</strong><p>{company.address}</p></div>
        <div><a href={'mailto:'+company.email}>{company.email}</a><a href={'tel:'+company.phone}>+91 63697 57054</a></div>
        <div className="footer-links"><a href={route+'/privacy'}>Privacy notice</a><a href={route+'/terms'}>Campaign terms</a><PrivacyChoices/><a href={company.website}>Company website <ArrowUpRight size={15}/></a></div>
      </div>
      <div className="shell footer-mark"><Image src="/media/igt-wide.webp" alt="" width={1600} height={450} unoptimized/></div>
    </footer>
    <div className="sticky" hidden><Action source="sticky"/></div>
  </CampaignClient>;
}
