import { z } from 'zod';
import { attributionKeys, businessTypes, channels, objectives } from './campaign.mjs';

export function phoneNumber(value) {
  if (!/^[+\d\s().-]+$/.test(value)) return '';
  const digits = value.replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(digits)) return '+91' + digits;
  if (/^0[6-9]\d{9}$/.test(digits)) return '+91' + digits.slice(1);
  if (/^91[6-9]\d{9}$/.test(digits)) return '+' + digits;
  if (value.startsWith('+') && /^[1-9]\d{7,14}$/.test(digits)) return '+' + digits;
  return '';
}

export function publicUrl(value) {
  const raw = value.trim();
  if (!raw || raw.length > 500) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port ||
        !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname) ||
        /\.(localhost|local|internal|invalid|test|example|onion)$/i.test(url.hostname)) return '';
    return url.origin + url.pathname;
  } catch {
    return '';
  }
}

const optionalText = (max = 120) => z.string().trim().max(max).optional().default('');
const requiredText = (label) => z.string().trim().min(2, 'Enter ' + label + '.').max(120);

export const leadSchema = z.object({
  hospital: requiredText('the hospital or clinic name'),
  city: requiredText('your city or location'),
  type: z.enum(businessTypes, 'Choose a type of healthcare business.'),
  specialty: optionalText(),
  branches: optionalText(4).refine(v => !v || /^[1-9]\d{0,3}$/.test(v), 'Enter a valid branch count.'),
  hasWebsite: z.enum(['Yes', 'No', 'Not sure']),
  website: optionalText(500).transform(publicUrl),
  objective: z.enum(objectives),
  startDate: optionalText(10).pipe(z.union([z.literal(''), z.iso.date()])),
  profiles: z.object(Object.fromEntries(channels.map(channel => [
    channel, z.object({ status: z.enum(['Yes','No','Not sure']), url: optionalText(500).transform(publicUrl) }).optional(),
  ]))).default({}),
  contact: requiredText('your name'),
  phone: z.string().trim().max(32).transform(phoneNumber).refine(Boolean, 'Enter a valid mobile or WhatsApp number.'),
  email: optionalText(240).pipe(z.union([z.literal(''),z.email('Enter a valid email address.')])).transform(v => v.toLowerCase()),
  designation: optionalText(),
  callback: z.enum(['','Morning (9 am–12 pm IST)','Afternoon (12–4 pm IST)','Evening (4–7 pm IST)']).default(''),
  consent: z.literal(true, 'Give permission for Invictus to contact you about this enquiry.'),
  attributionConsent: z.boolean().default(false),
  attribution: z.object(Object.fromEntries(attributionKeys.map(key => [
    key, z.string().max(150).regex(/^[A-Za-z0-9._+~:-]*$/).optional(),
  ]))).optional(),
}).transform(lead => ({ ...lead, attribution: lead.attributionConsent ? (lead.attribution ?? {}) : {} }));
