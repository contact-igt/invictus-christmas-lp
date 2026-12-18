import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, CalendarCheck, ChartColumn, Check, ChevronDown, FileCode2, Gauge, Menu, MonitorSmartphone, Network, SearchCheck, TextSearch, Waypoints } from 'lucide-react';
import { AnswerIllustration, ArchitectureIllustration, DigitalFrontDoor, EnquiryIllustration, SearchIllustration } from './illustrations';
import { availability, campaign, company, route } from '@/lib/campaign.mjs';
import { logos, phases, proof, questions, reels, work } from './content';
import { Action, CampaignClient, ClockedLogos, PrivacyChoices } from './interactions';
import { DeliveryPlan, HeroShowcase, LandingReels, SearchProof, WorkGallery } from './showcase';
import './refinement.css';
import './showcase.css';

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

const landingHighlights = ['One page for one treatment or campaign','Enquiry form, click-to-call and WhatsApp','Mobile-first, fast-loading build','Content written for the page','Scroll animations','Ad and analytics tracking readiness'];

const pillars = [
  {n:'01', title:'Google Search visibility', Art:SearchIllustration, copy:'Crawlable, fast pages with clear titles, descriptions, headings and structured data, so Google can understand your hospital, your specialities and where you are.'},
  {n:'02', title:'AI search readiness', Art:AnswerIllustration, copy:'SEO is Search Engine Optimisation. AEO is Answer Engine Optimisation: clear, question-led content that AI-powered search can read and summarise accurately. Designed for better discoverability across search engines and AI-powered search.'},
  {n:'03', title:'Patient confidence and enquiries', Art:EnquiryIllustration, copy:'When patients arrive, doctor profiles, treatment information and one-tap calling, WhatsApp and enquiry forms help them take the next step.'},
];

const readiness = [
  {Icon:SearchCheck, title:'Indexable pages', copy:'Server-rendered pages and clean URLs that search engines can crawl.'},
  {Icon:Network, title:'XML sitemap', copy:'A sitemap and robots.txt, submitted in Google Search Console when access allows.'},
  {Icon:FileCode2, title:'Metadata', copy:'Unique titles, descriptions and headings for every page.'},
  {Icon:Waypoints, title:'Structured data', copy:'Schema.org markup for your hospital, doctors and FAQs where it applies.'},
  {Icon:TextSearch, title:'SEO and AEO', copy:'Question-led content. Googlebot, OAI-SearchBot and Claude-SearchBot can reach public pages; training crawlers such as GPTBot, ClaudeBot and Google-Extended stay your choice.'},
  {Icon:MonitorSmartphone, title:'Responsive build', copy:'Designed for phones first, then tablets and desktops.'},
  {Icon:Gauge, title:'Page speed', copy:'Optimised images and code, checked against Core Web Vitals.'},
  {Icon:CalendarCheck, title:'Appointment enquiries', copy:'Enquiry forms, click-to-call and WhatsApp on the pages patients use.'},
  {Icon:ChartColumn, title:'Analytics', copy:'Conversion tracking readiness, so you can see which pages bring enquiries.'},
];

const included = [
  {id:'structure', title:'Website structure', image:'/media/work/pixel-d.webp', alt:'Pixel Eye Hospital homepage on desktop', w:1440, h:900,
    items:['Homepage and hospital overview','Speciality and treatment pages, as agreed','Doctor profiles','Appointment enquiries, click-to-call and WhatsApp','Contact and location details']},
  {id:'foundations', title:'Technical foundations', image:'/media/work/birthwave-m.webp', alt:'The Birthwave homepage on a phone', w:390, h:844,
    items:['Mobile-first, responsive build','Page-speed optimisation','SEO and AEO foundations','Structured data, sitemap and crawler access','Analytics and conversion tracking readiness']},
  {id:'content', title:'Content and support', image:'/media/work/namokar-d.webp', alt:'Namokar Eye & Oculoplasty Centre homepage on desktop', w:1440, h:900,
    items:['Content writing for agreed pages','Content structured with applicable NMC guidelines in mind','Review rounds before launch','Launch and handover walkthrough','Maintenance as per package terms']},
];

const nav = [['Our work','work'], ['Landing pages','landing-pages'], ['Discoverability','discoverability'], ['What’s included','included'], ['FAQs','faq']];
const faqs = questions.filter((_,index)=>[0,1,4,6,7,9].includes(index));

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
        <a href={route} className="brand" aria-label="Invictus Global Tech, campaign home"><Image className="wordmark" src="/media/igt-on-dark.webp" alt="Invictus Global Tech" width={1200} height={349} priority unoptimized/></a>
        <nav className="desktop-nav" aria-label="Main navigation">{nav.map(([label,id])=><a href={'#'+id} key={id}>{label}</a>)}</nav>
        <Action source="header" small>Start My Website Upgrade</Action>
        <details className="mobile-nav"><summary aria-label="Open navigation"><Menu size={22}/></summary><nav aria-label="Mobile navigation">{nav.map(([label,id])=><a href={'#'+id} key={id}>{label}</a>)}</nav></details>
      </div>
    </header>

    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="shell hero-stack">
          <div className="hero-intro">
            <p className="hero-kicker"><span aria-hidden="true"/>Christmas 2026 · Healthcare websites</p>
            <h1 id="hero-title">Upgrade your hospital’s <em>digital presence.</em></h1>
            <div className="hero-aside">
              <p className="hero-lede">Patient-first healthcare websites and treatment landing pages, built for every screen.</p>
              <div className="hero-actions">
                <Action source="hero">Start My Website Upgrade</Action>
                <a href="#work" className="hero-secondary">Explore Our Work <ArrowDown size={16} aria-hidden="true"/></a>
              </div>
            </div>
          </div>
          <HeroShowcase items={work}/>
          <div className="price-strip">
            <dl>
              <div><dt>Healthcare websites</dt><dd><small>from</small> ₹18,999</dd></div>
              <div><dt>Healthcare landing pages</dt><dd><small>from</small> ₹4,999</dd></div>
            </dl>
            <p className="availability">{waiting ? 'Christmas waiting list is open' : left === null ? 'Project availability confirmed on enquiry' : `${left} of 10 project slots available`}</p>
          </div>
        </div>
      </section>

      <section className="credibility" aria-labelledby="client-heading">
        <div className="client-shell">
          <h2 id="client-heading" className="shell">Healthcare brands we’ve designed and built for</h2>
          <ClockedLogos logos={logos}/>
        </div>
      </section>

      <section className="work-section" id="work" aria-labelledby="work-title">
        <div className="shell">
          <div className="work-head">
            <div><p className="work-kicker">Selected work <span>0{work.length} projects</span></p><h2 id="work-title">Healthcare work, <em>in motion.</em></h2></div>
            <p>Explore real websites we’ve designed and developed for healthcare brands. Switch between desktop and mobile to see each build on both screens.</p>
          </div>
          <WorkGallery items={work}/>
        </div>
      </section>

      <section className="reels-section" id="landing-pages" aria-labelledby="reels-title">
        <div className="shell reels-head">
          <div><p className="work-kicker">Treatment landing pages <span>{reels.length} live pages</span></p><h2 id="reels-title">Landing pages built <em>for enquiries.</em></h2></div>
          <p>One page for one treatment, written for the patient holding the phone. Every reel is a real page, recorded on mobile.</p>
        </div>
        <LandingReels items={reels}/>
        <div className="shell landing-offer">
          <p className="offer-price"><small>Landing pages from</small> ₹4,999</p>
          <ul>{landingHighlights.map(item=><li key={item}><Check size={15} aria-hidden="true"/>{item}</li>)}</ul>
          <Action source="landing-reels">Create My Landing Page</Action>
        </div>
      </section>

      <section className="discover" id="discoverability" aria-labelledby="discover-title">
        <div className="shell">
          <div className="discover-head">
            <p className="eyebrow">Search &amp; AI discoverability</p>
            <h2 id="discover-title">Your hospital deserves <em>to be discovered.</em></h2>
            <p>Patients search before they call. We build your website so search engines and AI-powered search can understand who you are, what you treat and where you are, and so the patients who find you feel confident enough to enquire.</p>
          </div>
          <ol className="pillars">{pillars.map(({n,title,Art,copy})=><li key={n}><figure className="pillar-art"><Art/></figure><span>{n}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
          <div className="readiness">
            <div className="readiness-head">
              <h3>What we set up</h3>
              <p>The technical foundations behind every website, so search engines and AI-powered search can find, read and trust your pages.</p>
              <figure className="readiness-art"><ArchitectureIllustration/></figure>
            </div>
            <ul className="readiness-grid">{readiness.map(({Icon,title,copy})=><li key={title}><span className="readiness-icon"><Icon size={20} strokeWidth={1.6} aria-hidden="true"/></span><h4>{title}</h4><p>{copy}</p></li>)}</ul>
            <p className="readiness-note">Illustrations are explanatory diagrams, not search results. Search engines and AI platforms decide what they show; we don’t promise rankings, indexing, AI citations or patient numbers.</p>
          </div>
        </div>
      </section>

      <section className="search-proof" id="search-proof" aria-labelledby="proof-title">
        <div className="shell">
          <div className="proof-head">
            <div><p className="eyebrow">Seen in search</p><h2 id="proof-title">Be found. Be trusted. <em>Be contacted.</em></h2></div>
            <p>What patients see when they search for hospitals we’ve built for by name.</p>
          </div>
          <SearchProof items={proof}/>
          <p className="proof-note">Illustrative search visibility observed at the time of capture. Search results may vary. Branded searches shown; they are not evidence of ranking for general searches.</p>
        </div>
      </section>

      <section className="included" id="included" aria-labelledby="included-title">
        <div className="shell included-grid">
          <div className="included-intro">
            <p className="eyebrow">Healthcare websites</p>
            <h2 id="included-title">Everything your hospital needs <em>to get online.</em></h2>
            <p className="offer-price"><small>Websites from</small> ₹18,999</p>
            <Action source="included">Start My Website Upgrade</Action>
            <p className="scope-note">Page count, hosting, domains, third-party fees and maintenance terms are confirmed in your quotation.</p>
          </div>
          <div className="included-groups">{included.map(group=><article key={group.id} className={'included-group group-'+group.id}>
            <div className="group-media"><Image src={group.image} alt={group.alt} width={group.w} height={group.h} sizes="(max-width: 700px) 90vw, 320px"/></div>
            <div><h3>{group.title}</h3><ul>{group.items.map(item=><li key={item}><Check size={15} aria-hidden="true"/>{item}</li>)}</ul></div>
          </article>)}</div>
        </div>
      </section>

      <section className="section delivery" id="timeline">
        <div className="shell">
          <div className="section-head"><div><p className="eyebrow">The delivery plan</p><h2>From brief to launch <em>in 10 days.</em></h2></div><p id="delivery-note">* {campaign.timeline}</p></div>
          <DeliveryPlan phases={phases}/>
        </div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="shell faq-grid"><div><p className="eyebrow">Before you enquire</p><h2>Common <em>questions.</em></h2><a className="quiet-link" href={'tel:'+company.phone}>Speak with Invictus <ArrowUpRight size={17}/></a></div>
        <div className="faq-list">{faqs.map(([question,answer])=><details key={question}><summary>{question}<ChevronDown size={19} aria-hidden="true"/></summary><p>{answer}</p></details>)}</div></div>
      </section>
      <section className="closing final-cta" id="assessment" aria-labelledby="closing-title">
        <div className="final-art" aria-hidden="true"><DigitalFrontDoor/></div>
        <div className="shell final-inner">
          <p className="final-kicker"><span aria-hidden="true"/>Christmas 2026</p>
          <h2 id="closing-title">Your hospital’s next digital upgrade <em>starts here.</em></h2>
          <p className="final-lede">Let’s build a website that reflects the quality of care you deliver.</p>
          <div className="final-actions">
            <Action source="closing" light>Start My Website Upgrade</Action>
            <Action source="landing-closing" small>Create My Landing Page</Action>
          </div>
          <p className="final-note"><Check size={15} aria-hidden="true"/>Complimentary review of your current digital presence with every enquiry.</p>
        </div>
      </section>
    </main>

    <footer className="site-footer">
      <div className="shell footer-top">
        <div className="footer-brand">
          <a href={company.website} className="footer-logo"><Image src="/media/igt-on-dark.webp" alt="Invictus Global Tech" width={1200} height={349} sizes="190px" unoptimized/></a>
          <p>Websites and treatment landing pages for hospitals and clinics.</p>
          <address>{company.name}<br/>{company.address}</address>
        </div>
        <nav className="footer-col" aria-label="Footer">
          <p className="footer-head">This page</p>
          <ul>{nav.map(([label,id])=><li key={id}><a href={'#'+id}>{label}</a></li>)}</ul>
        </nav>
        <div className="footer-col">
          <p className="footer-head">Contact</p>
          <ul>
            <li><a href={'tel:'+company.phone}>+91 63697 57054</a></li>
            <li><a href={'mailto:'+company.email}>{company.email}</a></li>
            <li><a href={company.website}>invictusglobaltech.com <ArrowUpRight size={14} aria-hidden="true"/></a></li>
          </ul>
        </div>
        <div className="footer-col">
          <p className="footer-head">Legal</p>
          <ul>
            <li><a href={route+'/privacy'}>Privacy notice</a></li>
            <li><a href={route+'/terms'}>Campaign terms</a></li>
            <li><PrivacyChoices/></li>
          </ul>
        </div>
      </div>
      <div className="footer-lettermark" aria-hidden="true"><span>INVICTUS</span></div>
      <div className="shell footer-bottom">
        <p>© 2026 {company.name}. All rights reserved.</p>
        <p>Christmas 2026 healthcare website offer · <a href={route+'/terms'}>Terms apply</a></p>
      </div>
    </footer>
    <div className="sticky" hidden><Action source="sticky">Start My Website Upgrade</Action></div>
  </CampaignClient>;
}
