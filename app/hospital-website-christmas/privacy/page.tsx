import { company, route } from '@/lib/campaign.mjs';

export const metadata = {title:'Campaign privacy notice | Invictus Global Tech'};

export default function Privacy() {
  return <main className="section shell legal">
    <a className="quiet-link" href={route}>← Back to the campaign</a>
    <h1>Campaign privacy notice</h1>
    <p>Invictus Global Tech Pvt Ltd uses the business and contact details you submit to review your hospital’s enquiry and follow up about the Christmas website campaign.</p>
    <h2>What we collect</h2><p>We collect your organisation details, contact details, project preferences and any public website or business profile links you supply. Please share business information only. The form does not request patient records or health information.</p>
    <h2>How we use your information</h2><p>We save your enquiry, check for duplicates and assess relevant public business information to help our team prepare a discussion. The assessment is for internal review. A limited submission identifier and technical safeguards help protect the form against abuse.</p>
    <h2>Optional campaign analytics</h2><p>If you opt in, the page records campaign activity and can associate advertising attribution with your enquiry. You can change your selection under Privacy choices on the campaign page. Enquiries can be submitted with analytics disabled.</p>
    <h2>Contact Invictus</h2><p>For questions about access, correction or deletion of your enquiry details, email <a href={'mailto:'+company.email}>{company.email}</a>.</p>
  </main>;
}
