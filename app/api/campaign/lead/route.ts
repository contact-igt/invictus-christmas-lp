import { NextRequest, NextResponse } from 'next/server';
import { availability } from '@/lib/campaign.mjs';
import { leadSchema } from '@/lib/lead-schema.mjs';
import { allowRequest, persist } from '@/lib/lead-store.mjs';

export const runtime = 'nodejs';
const headers = {'Cache-Control':'no-store'};
const respond = (body: unknown, status = 200) => NextResponse.json(body, {status, headers});
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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
  const localOrigin = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;
  if (!origin || (live ? origin !== liveOrigin : !localOrigin.test(origin))) return respond({message:'Open the campaign page to submit this enquiry.'}, 403);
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
    if (secret && !(await challenge(body.challenge,secret,new URL(liveOrigin || origin).hostname))) {
      return respond({message:'Please complete the verification and try again.'}, 400);
    }
    const saved = persist(validated.data, requestKey, availability().waiting);
    if ('conflict' in saved) return respond({message:'This form was already submitted with different details. Close and reopen it to send a new enquiry.'}, 409);
    return respond(saved, saved.duplicate ? 200 : 201);
  } catch {
    return respond({message:'We could not save your details. Please try again or call Invictus.'}, 503);
  }
}
