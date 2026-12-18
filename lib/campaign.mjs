export const route = '/hospital-website-christmas';
export const company = {
  name: 'Invictus Global Tech Pvt Ltd',
  website: 'https://www.invictusglobaltech.com/',
  email: 'contact@invictusglobaltech.com',
  phone: '+916369757054',
  address: '5/9, Deena Dayalu St, Pondy Bazaar, T. Nagar, Chennai, Tamil Nadu 600017',
};

export const campaign = {
  capacity: 10,
  title: 'The Invictus Christmas Website Upgrade',
  timeline: 'Target delivery within 10 days of receiving approved content and assets and confirming the scope. Launch also depends on timely reviews and production access.',
  maintenance: 'Basic maintenance covers minor content updates within an agreed allowance, technical checks and reasonable bug fixes. Hosting, domain and third-party fees, major redesigns, new features and external integrations require separate agreement.',
};

export const businessTypes = [
  'Multispecialty hospital', 'Specialty hospital', 'Independent practice',
  'Clinic or diagnostic centre', 'Healthcare group', 'Other healthcare business',
];
export const objectives = ['New website', 'Website redesign', 'Treatment landing page', 'Patient enquiries', 'Digital growth'];
export const channels = ['Instagram', 'Facebook', 'YouTube', 'Google Business Profile'];
export const attributionKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'msclkid'];

export function availability() {
  const value = process.env.CAMPAIGN_ACCEPTED_PROJECTS;
  if (!value || !/^\d+$/.test(value)) return { waiting: false, left: null };
  const left = Math.max(0, campaign.capacity - Number(value));
  return { waiting: left === 0, left };
}
