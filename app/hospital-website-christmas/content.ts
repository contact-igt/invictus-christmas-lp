/**
 * Project media registry for the hero showcase and the portfolio gallery.
 * Every clip is a real, signed-out recording of the client's public website.
 * `approval` records whether paid-placement permission has been confirmed by the client.
 */
export type Clip = { src:string; small?:string; poster:string; duration:number };
export type Work = {
  id:string; name:string; short:string; specialty:string; url:string; domain:string; summary:string;
  desktop:Clip; mobile:Clip;
  approval:'pending' | 'approved';
  source:string;
};

const clip = (id:string, duration:number) => ({
  desktop:{src:`/media/work/${id}-d.mp4`, small:`/media/work/${id}-d-sm.mp4`, poster:`/media/work/${id}-d.webp`, duration},
  mobile:{src:`/media/work/${id}-m.mp4`, poster:`/media/work/${id}-m.webp`, duration},
});

export const work:Work[] = [
  { id:'pixel', name:'Pixel Eye Hospitals', short:'Pixel Eye', specialty:'Eye hospital', url:'https://www.pixeleyehospitals.com/', domain:'pixeleyehospitals.com',
    summary:'An image-led eye hospital site that moves patients from conditions and care areas to the right specialist and a booking.',
    ...clip('pixel',6), approval:'pending', source:'Invictus V4 motion-ad source footage of the live site' },
  { id:'birthwave', name:'The Birthwave', short:'The Birthwave', specialty:'Maternity & women’s health', url:'https://www.thebirthwave.in/', domain:'thebirthwave.in',
    summary:'A warm, editorial maternity site that guides parents through care from preconception to birth preparation.',
    ...clip('birthwave',5), approval:'pending', source:'Invictus V4 motion-ad source footage of the live site' },
  { id:'namokar', name:'Namokar Eye & Oculoplasty Centre', short:'Namokar Eye', specialty:'Eye care & oculoplasty', url:'https://www.namokareyecare.com/', domain:'namokareyecare.com',
    summary:'Treatment-led navigation, specialist credentials and a consultation route on every screen.',
    ...clip('namokar',6.5), approval:'pending', source:'Signed-out capture of the live site, 18 Dec 2026 (scripts/capture-walkthrough.mjs)' },
  { id:'rio', name:'Rio Children’s Hospital', short:'Rio Children’s', specialty:'Women’s & children’s hospital', url:'https://www.riochildrenshospital.com/', domain:'riochildrenshospital.com',
    summary:'Emergency access, NICU and paediatric speciality information, organised for families across the hospital’s branches.',
    ...clip('rio',6), approval:'pending', source:'Invictus V4 motion-ad source footage of the live site' },
];

/** Vertical 9:16 landing-page walkthroughs (real recordings, Invictus V4 motion-ad source). */
export type Reel = { id:string; client:string; page:string; specialty:string; src:string; poster:string; approval:'pending'|'approved' };
const reel = (id:string, client:string, page:string, specialty:string):Reel =>
  ({id, client, page, specialty, src:`/media/reels/${id}.mp4`, poster:`/media/reels/${id}.webp`, approval:'pending'});
// One page per client and treatment: no repeats. Recorded signed-out from the live page on mobile (390 × 844).
export const reels:Reel[] = [
  reel('pixel-lasik','Pixel Eye Hospital','LASIK','Refractive surgery'),
  reel('shanti-cataract','Shanti EyeTech','Cataract surgery','Cataract care'),
  reel('envision','Envision Eye Clinic','LASIK evaluation','Refractive eye care'),
  reel('namokar-eyelid','Namokar Eye & Oculoplasty','Eyelid surgery','Oculoplasty'),
  reel('vbac-consultation','The Birthwave','VBAC consultation','Maternity care'),
];

/** Genuine Google Search captures, signed out, 18 December 2026. Branded queries only: they show discoverability, not ranking. */
export type Proof = { id:string; client:string; query:string; platform:'Google Search'; result:string; captured:string; geography:string; image:string; width:number; height:number; url:string };
export const proof:Proof[] = [
  {id:'pixel', client:'Pixel Eye Hospital', query:'Pixel Eye Hospitals Hyderabad', platform:'Google Search', result:'Organic result with sitelinks', captured:'18 Dec 2026', geography:'India (google.com, en, signed out)', image:'/media/proof/google-pixel.webp', width:900, height:770, url:'https://www.pixeleyehospitals.com'},
  {id:'namokar', client:'Namokar Eye & Oculoplasty Centre', query:'Namokar Eye & Oculoplasty Centre Delhi', platform:'Google Search', result:'AI Overview and organic result', captured:'18 Dec 2026', geography:'India (google.com, en, signed out)', image:'/media/proof/google-namokar.webp', width:900, height:870, url:'https://www.namokareyecare.com'},
  {id:'birthwave', client:'The Birthwave', query:'The Birthwave Chennai', platform:'Google Search', result:'Organic result with business details', captured:'18 Dec 2026', geography:'India (google.com, en, signed out)', image:'/media/proof/google-birthwave.webp', width:900, height:474, url:'https://www.thebirthwave.in'},
];

/** Full-colour client marks. `scale` evens out optical weight between wide and compact marks. */
export const logos:{id:string; name:string; width:number; height:number; scale:number}[] = [
  {id:'pixel-color', name:'Pixel Eye Hospital', width:380, height:89, scale:1},
  {id:'birthwave-logo', name:'The Birthwave', width:300, height:141, scale:1.15},
  {id:'namokar-color', name:'Namokar Eye & Oculoplasty Centre', width:380, height:92, scale:1},
  {id:'rio-color', name:'Rio Children’s Hospital', width:363, height:200, scale:1.3},
  {id:'anta', name:'Antardrashti Netralaya', width:263, height:170, scale:1.2},
  {id:'naitrika', name:'Dr. Aswini’s Naitrika Eye Care', width:300, height:107, scale:1.12},
  {id:'ophthall', name:'Ophthall', width:300, height:98, scale:1.05},
];

export const phases = [
  ['Day 1','Discovery','Define the scope, patients’ needs and content requirements.'],
  ['Days 2–3','Design','Plan the site structure and review the visual direction.'],
  ['Days 4–7','Development','Build the pages and connect enquiry channels.'],
  ['Days 8–9','Testing & review','Check the patient journey, mobile layouts and forms.'],
  ['Day 10','Launch & handover','Publish once approved and walk your team through the site.'],
];

export const questions = [
  ['Who is eligible for the Christmas offer?', 'Hospitals, clinics and independent healthcare practices in India can enquire. Invictus will review project fit, scope and readiness before accepting a project.'],
  ['Can you redesign our existing hospital website?', 'Yes. We can review the site you have and discuss which content, pages and patient journeys should carry over into the redesign.'],
  ['What is included in the website package?', 'The proposed scope covers a responsive site, agreed hospital and treatment pages, doctor information, appointment enquiries, foundational SEO, basic tracking and handover. We confirm the final scope and page count in your quotation.'],
  ['How does the 10-day delivery timeline work?', 'The target starts once we receive approved assets and content and agree the scope. Timely reviews, production access and any custom requirements affect the launch date.'],
  ['Will the website support appointment enquiries?', 'The proposed package includes contact and appointment enquiry forms, click-to-call and WhatsApp. Scheduling or CRM integrations are scoped separately.'],
  ['Is the website mobile responsive?', 'Yes. The website is designed for phones, tablets and desktops, with mobile access to doctor information, contact details and appointment enquiries.'],
  ['Is hosting and domain registration included?', 'Hosting, registration and third-party charges are confirmed in your quotation. If you already have hosting or a domain, we can review it during discovery.'],
  ['How does complimentary maintenance work?', 'Qualifying projects may be approved for up to 12 months of basic maintenance. The quotation confirms the duration, content allowance and any exclusions.'],
  ['Can Invictus manage our marketing after launch?', 'We can discuss healthcare SEO, paid campaigns, social media, Google Business Profile, CRM and WhatsApp automation as separate services.'],
  ['What happens if all 10 project slots are filled?', 'You can join the waiting list. We will review your details and can follow up about future availability. Project acceptance is confirmed separately.'],
];
