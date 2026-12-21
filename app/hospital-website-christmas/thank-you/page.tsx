import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowLeft, ArrowUpRight, Check, MessageCircle, Sparkles } from 'lucide-react';
import { company, route } from '@/lib/campaign.mjs';
import '../refinement.css';
import '../showcase.css';
import './thank-you.css';
import { ThankYouTracker } from './tracker';

export const metadata: Metadata = {
  title: 'Enquiry Received | Invictus Global Tech',
  robots: { index: false, follow: true },
};

const nextSteps = [
  {
    n: '01',
    title: 'Digital presence review',
    copy: 'Our team reviews your current website, Google Search visibility, and patient enquiry flow.',
  },
  {
    n: '02',
    title: 'Personalised Christmas offer',
    copy: 'We prepare a clear scope, delivery timeline, and Christmas campaign offer tailored to your hospital.',
  },
  {
    n: '03',
    title: 'Consultation & kickoff',
    copy: 'We reach out at your preferred callback window to walk through our findings and confirm next steps.',
  },
];

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ waiting?: string; bonus?: string; receipt?: string }>;
}) {
  const params = await searchParams;
  const waiting = params.waiting === '1';
  const bonusPrompt = params.bonus === '1';
  const receipt = params.receipt || undefined;
  const whatsappEnv = process.env.CAMPAIGN_WHATSAPP ?? '';
  const whatsapp = /^\d{8,15}$/.test(whatsappEnv) ? whatsappEnv : '';

  return (
    <>
      <ThankYouTracker receipt={receipt} />
      <header className="site-header">
        <div className="shell ty-header-row">
          <a href={route} className="brand" aria-label="Invictus Global Tech, campaign home">
            <Image
              className="wordmark"
              src="/media/igt-on-dark.webp"
              alt="Invictus Global Tech"
              width={1200}
              height={349}
              priority
              unoptimized
            />
          </a>
          <a href={route} className="button button-small">
            <ArrowLeft size={16} aria-hidden="true" /> Back to campaign
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero ty-hero" aria-labelledby="ty-title">
          <div className="ty-bg-motion" aria-hidden="true">
            <span className="ty-orb ty-orb-1" />
            <span className="ty-orb ty-orb-2" />
            <span className="ty-grid-glow" />
          </div>
          <div className="shell ty-hero-grid">
            <div>
              <div className="ty-success-mark" aria-hidden="true">
                <span className="ty-success-glow" />
                <span className="ty-success-circle">
                  <svg viewBox="0 0 28 28" width="28" height="28" fill="none">
                    <path
                      className="ty-success-tick"
                      d="M6.5 14.5L11.5 19.5L21.5 9"
                      stroke="#ffffff"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
              <p className="hero-kicker">
                <span aria-hidden="true" />
                {waiting ? 'Christmas waiting list · Enquiry received' : 'Christmas 2026 · Enquiry received'}
              </p>
              <h1 id="ty-title" className="ty-title">
                You’re one step closer <span className="ty-nowrap">to&nbsp;a</span>
                <em>stronger digital presence.</em>
              </h1>
              <p className="ty-lede">
                {waiting
                  ? 'We’ve received your hospital’s details for the Christmas waiting list. Our team will follow up as soon as a slot opens.'
                  : 'We’ve received your hospital’s details. Our team is reviewing your digital presence and will confirm your personalised Christmas offer shortly.'}
              </p>
              <div className="ty-actions">
                {whatsapp ? (
                  <a
                    className="button"
                    href={'https://wa.me/' + whatsapp}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={18} /> Message Invictus on WhatsApp
                  </a>
                ) : (
                  <a className="button" href={'tel:' + company.phone}>
                    Call Invictus <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                <a className="button outline-dark" href={route + '#work'}>
                  Explore Our Work
                </a>
              </div>
            </div>

            <aside className="ty-status-card" aria-label="Included with your enquiry">
              <div className="ty-status-badge">
                <Sparkles size={14} aria-hidden="true" />
                <span>{waiting ? 'Priority waiting list' : 'Christmas 2026 priority slot'}</span>
              </div>
              <h2 className="ty-card-title">What you’ve unlocked with this enquiry</h2>
              <ul className="ty-perks">
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>Complimentary website &amp; Google visibility review</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>10-day target launch from approved content</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{bonusPrompt ? 'Website maintenance bonus eligibility check' : 'Patient-first design built for mobile & appointments'}</span>
                </li>
              </ul>
              <p className="ty-fasttrack">
                Want to fast-track your slot today? Call{' '}
                <a href={'tel:' + company.phone}>+91&nbsp;63697&nbsp;57054</a> for an immediate walkthrough.
              </p>
            </aside>
          </div>
        </section>

        <section className="section ty-next" aria-labelledby="next-title">
          <div className="shell">
            <div className="ty-next-head">
              <div>
                <p className="eyebrow">What happens next</p>
                <h2 id="next-title">From enquiry to launch in three steps.</h2>
              </div>
              <a className="quiet-link green" href={route}>
                <ArrowLeft size={16} aria-hidden="true" /> Return to campaign overview
              </a>
            </div>
            <ol className="ty-steps">
              {nextSteps.map((step, index) => {
                const done = index === 0;
                return (
                  <li className={`ty-step ${done ? 'is-done' : ''}`} key={step.n}>
                    <div className="ty-step-rail">
                      <span className={`ty-step-num ${done ? 'is-done' : ''}`}>
                        {done ? <Check size={16} strokeWidth={2.6} aria-hidden="true" /> : step.n}
                      </span>
                      <span className={`ty-step-pill ${done ? 'is-done' : ''}`}>
                        {done ? 'Received' : 'Up next'}
                      </span>
                      {index < nextSteps.length - 1 && (
                        <span
                          className={`ty-step-line ${done ? 'is-done' : ''}`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <article className="ty-step-card">
                      <h3>{step.title}</h3>
                      <p>{step.copy}</p>
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-bottom">
          <p>© 2026 {company.name}. All rights reserved.</p>
          <p>
            <a href={route + '/privacy'}>Privacy notice</a> · <a href={route + '/terms'}>Campaign terms</a>
          </p>
        </div>
      </footer>
    </>
  );
}
