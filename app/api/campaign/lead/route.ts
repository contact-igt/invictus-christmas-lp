import { NextRequest, NextResponse } from 'next/server';
import { availability } from '@/lib/campaign.mjs';
import { leadSchema } from '@/lib/lead-schema.mjs';
import { allowRequest, persist } from '@/lib/lead-store.mjs';

export const runtime = 'nodejs';
const headers = {'Cache-Control':'no-store'};
const respond = (body: unknown, status = 200) => NextResponse.json(body, {status, headers});
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const GOOGLE_SHEET_WEBHOOK_URL =
  process.env.CAMPAIGN_GOOGLE_SHEET_URL ||
  'https://script.google.com/macros/s/AKfycbzlNaZNZUjCM-ErznPPrpCUXd0l8BTITgfvatIuEkl7iLOKOjH9aY_EjfuyWg8Zn3U/exec';

async function forwardToGoogleSheet(leadId: string, waitingList: boolean, lead: {
  contact: string;
  email: string;
  phone: string;
  hospital: string;
  city: string;
  type: string;
  specialty: string;
  branches: string;
  hasWebsite: string;
  website: string;
  objective: string;
  startDate: string;
  designation: string;
  callback: string;
  profiles: Record<string, { status: string; url: string } | undefined>;
  attribution: Record<string, string | undefined>;
}) {
  try {
    const profileLinks = Object.entries(lead.profiles || {})
      .filter(([, p]) => p?.url)
      .map(([name, p]) => `${name}: ${p?.url}`)
      .join(' | ');
    const res = await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        leadId,
        date: new Date().toISOString(),
        contact: lead.contact,
        email: lead.email,
        phone: lead.phone,
        hospital: lead.hospital,
        city: lead.city,
        type: lead.type,
        specialty: lead.specialty,
        branches: lead.branches,
        hasWebsite: lead.hasWebsite,
        website: lead.website,
        objective: lead.objective,
        startDate: lead.startDate,
        designation: lead.designation,
        callback: lead.callback,
        profileLinks,
        waitingList,
        attribution: lead.attribution,
      }),
    });
    if (!res.ok) {
      console.error('Google Sheet webhook returned non-OK status:', res.status);
    }
  } catch (err) {
    console.error('Google Sheet webhook error:', err);
  }
}

async function challenge(token: unknown, secret: string, hostname: string) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const result = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method:'POST', body:new URLSearchParams({secret, response:token}), signal:AbortSignal.timeout(5000),
  });
  if (!result.ok) throw new Error('Challenge service unavailable');
  const resultBody = await result.json();
  return resultBody.success === true && resultBody.hostname === hostname && resultBody.action === 'christmas_enquiry';
}

async function readPayload(request: NextRequest) {
  const stream = request.body?.getReader();
  if (!stream) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const {value, done} = await stream.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > 12000) {
        await stream.cancel();
        return null;
      }
      text += decoder.decode(value, {stream:true});
    }
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const live = process.env.CAMPAIGN_LIVE === '1';
  const liveOrigin = process.env.CAMPAIGN_ORIGIN;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const proxyHeader = process.env.CAMPAIGN_TRUSTED_IP_HEADER;
  if (live && (!liveOrigin || !secret || !process.env.CAMPAIGN_TURNSTILE_SITE_KEY || !process.env.CAMPAIGN_RATE_SECRET || !proxyHeader || !process.env.CAMPAIGN_DB_PATH)) {
    return respond({message:'The enquiry form is temporarily unavailable. Please call Invictus.'}, 503);
  }
  const origin = request.headers.get('origin');
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(',')[0].trim();
  const localOrigin = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;
  const sameOrigin = !!(origin && host && (origin === `https://${host}` || origin === `http://${host}`)) ||
    (!origin && request.headers.get('sec-fetch-site') === 'same-origin');
  if (live ? (origin !== liveOrigin && !sameOrigin) : (!localOrigin.test(origin || '') && !sameOrigin)) {
    return respond({message:'Open the campaign page to submit this enquiry.'}, 403);
  }
  if (!request.headers.get('content-type')?.startsWith('application/json')) return respond({message:'Unsupported submission.'}, 415);
  const requestKey = request.headers.get('idempotency-key') ?? '';
  if (!uuid.test(requestKey)) return respond({message:'Open the form again and retry.'}, 400);

  try {
    const ip = proxyHeader ? request.headers.get(proxyHeader)?.trim() : 'local';
    if (!ip) return respond({message:'The enquiry form is temporarily unavailable. Please try again shortly.'}, 503);
    if (!allowRequest(ip)) return respond({message:'Too many attempts. Please wait a few minutes or call Invictus.'}, 429);
    const body = await readPayload(request);
    if (!body || body.companyWebsite) return respond({message:'Review your details and try again.'}, 400);
    const validated = leadSchema.safeParse(body.lead);
    if (!validated.success) {
      const errors = Object.fromEntries(validated.error.issues.map(issue => [issue.path[0], issue.message]));
      return respond({message:'Please check the highlighted fields.', errors}, 422);
    }
    if (secret && !(await challenge(body.challenge,secret,new URL(liveOrigin || origin || `https://${host}`).hostname))) {
      return respond({message:'Please complete the verification and try again.'}, 400);
    }
    const saved = persist(validated.data, requestKey, availability().waiting);
    if ('conflict' in saved) return respond({message:'This form was already submitted with different details. Close and reopen it to send a new enquiry.'}, 409);
    if (!saved.duplicate && saved.receipt) {
      await forwardToGoogleSheet(saved.receipt, saved.waiting, validated.data);
    }
    return respond(saved, saved.duplicate ? 200 : 201);
  } catch {
    return respond({message:'We could not save your details. Please try again or call Invictus.'}, 503);
  }
}
