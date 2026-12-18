import { z } from 'zod';
import { channels } from './campaign.mjs';
import { publicUrl } from './lead-schema.mjs';

export const checks = [
  'Website presence', 'Mobile responsiveness', 'Basic performance', 'HTTPS', 'Service information',
  'Appointment CTA', 'Contact accessibility', 'SEO metadata', 'Instagram profile', 'Instagram recency',
  'Instagram completeness', 'Facebook profile', 'YouTube channel', 'YouTube education', 'YouTube recency',
  'Google Business Profile discoverability', 'Google Business Profile details',
  'Google Business Profile completeness', 'Google Business Profile links',
];
const defaults = {fit:30,need:25,readiness:20,growth:15,contact:10};
const weightsSchema = z.object(Object.fromEntries(Object.keys(defaults).map(key=>[key,z.number().int().nonnegative().max(100)])));
const findingSchema = z.object({
  check:z.enum(checks), result:z.enum(['present','gap','unknown']), source:z.string().max(500).transform(publicUrl),
  observedAt:z.iso.datetime({offset:true}), confidence:z.enum(['high','medium','low']),
});
const reportSchema = z.object({matched:z.boolean(),findings:z.array(findingSchema).max(checks.length)});

function configuredWeights() {
  try {
    const result = weightsSchema.parse(JSON.parse(process.env.CAMPAIGN_SCORE_WEIGHTS || JSON.stringify(defaults)));
    return Object.values(result).reduce((sum,weight)=>sum+weight,0) === 100 ? result : defaults;
  } catch {
    return defaults;
  }
}

export async function postIntegration(url, token, id, payload, kind) {
  if (!url || !token || process.env.CAMPAIGN_LIVE !== '1') return null;
  const endpoint = new URL(url);
  if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) throw new Error('Integration URL must use HTTPS.');
  const response = await fetch(endpoint, {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(12000),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,'Idempotency-Key':id},
    body:JSON.stringify(payload),
  });
  if (!response.ok) throw new Error('Integration rejected the request.');
  if (kind !== 'assessment') return true;
  const text = await response.text();
  if (text.length > 24000) throw new Error('Assessment response exceeds its contract.');
  return reportSchema.parse(JSON.parse(text));
}

export async function assess(lead, id) {
  let report;
  let providerStatus = 'unconfigured';
  const requestedAt = new Date().toISOString();
  try {
    report = await postIntegration(process.env.CAMPAIGN_ASSESSMENT_URL, process.env.CAMPAIGN_ASSESSMENT_TOKEN, id, {
      organisation:lead.hospital, city:lead.city, website:lead.website,
      profiles:Object.fromEntries(channels.flatMap(name=>lead.profiles[name]?.url?[[name,lead.profiles[name].url]]:[])),
      requestedChecks:checks,
    }, 'assessment');
    if (report) providerStatus = report.matched ? 'matched' : 'identity_unconfirmed';
  } catch {
    providerStatus = 'provider_error';
  }

  const verified = new Map();
  if (report?.matched) {
    for (const finding of report.findings) {
      if (finding.source && finding.result !== 'unknown' && finding.confidence !== 'low' &&
          Date.parse(finding.observedAt) <= Date.now()+60000) verified.set(finding.check,finding);
    }
  }
  const findings = checks.map(check=>verified.get(check) ?? {check,result:'unknown',source:'',observedAt:null,confidence:'unknown'});
  const status = verified.size === checks.length ? 'completed' : 'manual_review';
  const gaps = findings.filter(finding=>finding.result==='gap');
  return { status, providerStatus, requestedAt, findings, ...summary(lead, status, gaps, verified.size) };
}

function summary(lead, status, gaps, verifiedCount) {
  const weights = configuredWeights();
  const websiteNeed = lead.hasWebsite==='No' || ['Website redesign','New website'].includes(lead.objective);
  const effective = {
    fit:Math.min(1,(lead.type==='Other healthcare business'?.55:.78)+(/owner|founder|director|administrator|partner|doctor/i.test(lead.designation)?.22:0)),
    need:websiteNeed?1:(gaps.some(finding=>checks.slice(0,8).includes(finding.check))?.75:.35),
    readiness:lead.startDate ? ((Date.parse(lead.startDate) >= Date.now()-86400000 && Date.parse(lead.startDate) <= Date.now()+45*86400000) ? 1 : .65) : .45,
    growth:verifiedCount ? Math.min(gaps.length/5,1) : null,
    contact:lead.email?1:.8,
  };
  const breakdown = Object.fromEntries(Object.entries(effective).map(([key,value])=>[key,value===null?null:Math.round(value*weights[key])]));
  const observed = Object.values(breakdown).reduce((sum,value)=>sum+(value??0),0);
  const scoredMax = Object.keys(weights).reduce((sum,key)=>sum+(breakdown[key]===null?0:weights[key]),0);
  const score = scoredMax ? Math.round(observed*100/scoredMax) : null;
  return {
    hospital:lead.hospital, city:lead.city, contact:lead.contact, contactNumber:lead.phone,
    existingWebsite:lead.website||null, confirmedDigitalGaps:gaps,
    score, weights, breakdown, scoredMax,
    classification:status==='manual_review'?'Manual review':score>=70?'Priority lead':score>=45?'Qualified lead requiring consultation':'Standard follow-up',
    evidenceConfidence:verifiedCount===checks.length?'High coverage':verifiedCount?'Partial coverage':'Self-reported only',
    recommendedNextService:websiteNeed?'Hospital website discovery and scope review':gaps.length?'Consultation on verified digital opportunities':'Digital presence consultation',
    potentialBonus:websiteNeed?'Review eligibility for basic maintenance':'Digital presence assessment',
    sourceAttribution:lead.attribution,
    callbackRecommendation:lead.callback||'Confirm a convenient time with the contact',
  };
}
