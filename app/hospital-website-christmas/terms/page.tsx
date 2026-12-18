import { campaign, company, route } from '@/lib/campaign.mjs';

export const metadata = {title:'Christmas campaign terms | Invictus Global Tech'};

export default function Terms() {
  return <main className="section shell legal">
    <a className="quiet-link" href={route}>← Back to the campaign</a>
    <h1>Christmas campaign terms</h1>
    <p>The Invictus Christmas Website Upgrade is for hospitals, clinics and independent healthcare practices in India. Invictus may accept a maximum of 10 projects.</p>
    <h2>Enquiries and project acceptance</h2><p>Submitting an enquiry starts a review. Invictus confirms project acceptance and commercial terms separately. The waiting list records interest in future availability.</p>
    <h2>Scope and delivery</h2><p>{campaign.timeline} Additional pages, custom requirements, hosting, domains and third-party charges are confirmed in the quotation.</p>
    <h2>Conditional bonuses</h2><p>Invictus confirms eligibility, duration and allowances in the quotation. {campaign.maintenance}</p>
    <p>For campaign questions, contact <a href={'mailto:'+company.email}>{company.email}</a>.</p>
  </main>;
}
