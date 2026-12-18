import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { leadSchema, phoneNumber, publicUrl } from '../lib/lead-schema.mjs';
import { availability } from '../lib/campaign.mjs';
import { database, persist, receipt } from '../lib/lead-store.mjs';
import { assess } from '../lib/assessment.mjs';

let folder;
const base = {
  hospital:'QA Example Hospital', city:'Test City', type:'Specialty hospital', hasWebsite:'No',
  objective:'New website', contact:'Sample Reviewer', phone:'+91 90000 00123', consent:true,
};
before(()=>{
  folder = mkdtempSync(join(tmpdir(),'igt-qa-'));
  process.env.CAMPAIGN_DB_PATH=join(folder,'test.sqlite');
});
after(()=>{ database().close(); rmSync(folder,{recursive:true,force:true}); });

test('normalises mobile numbers and optional business URLs',()=>{
  assert.equal(phoneNumber('09876543210'),'+919876543210');
  assert.equal(phoneNumber('+1 (202) 555-0123'),'+12025550123');
  assert.equal(phoneNumber('hello'), '');
  assert.equal(publicUrl('clinic.example.org/departments?phone=123#staff'),'https://clinic.example.org/departments');
  assert.equal(publicUrl('file:///etc/hosts'),'');
  assert.equal(publicUrl('http://127.0.0.1'),'');
  assert.equal(leadSchema.parse({...base,website:'no website',attribution:{gclid:'test'}}).website,'');
  assert.deepEqual(leadSchema.parse({...base,attribution:{gclid:'test'}}).attribution,{});
  assert.equal(leadSchema.safeParse({...base,consent:false}).success,false);
});
test('commits lead and assessment job, handles repeats and conflicting keys',()=>{
  const lead=leadSchema.parse(base);
  const key=randomUUID();
  const result=persist(lead,key,false);
  assert.equal(result.duplicate,false);
  assert.ok(result.receipt);
  assert.equal(receipt(result.receipt).status,'pending');
  assert.equal(persist(lead,key,false).receipt,result.receipt);
  assert.equal(persist({...lead,city:'Different City'},key,false).conflict,true);
  const duplicateKey=randomUUID();
  assert.deepEqual(persist(lead,duplicateKey,false),{receipt:null,duplicate:true,waiting:false});
  assert.equal(persist({...lead,city:'Different City'},duplicateKey,false).conflict,true);
  assert.equal(database().prepare('SELECT count(*) AS n FROM leads').get().n,1);
  assert.equal(database().prepare('SELECT count(*) AS n FROM jobs WHERE kind=?').get('assessment').n,1);
});
test('capacity fallback and waiting list receive independent enquiries',()=>{
  delete process.env.CAMPAIGN_ACCEPTED_PROJECTS;
  assert.deepEqual(availability(),{waiting:false,left:null});
  process.env.CAMPAIGN_ACCEPTED_PROJECTS='9';
  assert.deepEqual(availability(),{waiting:false,left:1});
  process.env.CAMPAIGN_ACCEPTED_PROJECTS='10';
  assert.deepEqual(availability(),{waiting:true,left:0});
  assert.equal(persist(leadSchema.parse(base),randomUUID(),true).waiting,true);
});
test('unavailable provider preserves leads and leaves durable internal follow-up',()=>{
  const worker=spawnSync(process.execPath,[resolve('scripts/worker.mjs'),'--once'],{env:{...process.env,CAMPAIGN_LIVE:'0'}});
  assert.equal(worker.status,0,worker.stderr.toString());
  assert.equal(database().prepare('SELECT count(*) AS n FROM leads WHERE status=?').get('manual_review').n,2);
  assert.equal(database().prepare('SELECT count(*) AS n FROM jobs WHERE kind=? AND finished IS NULL').get('sales').n,2);
});
test('provider failure keeps inaccessible profiles unknown and contact details private',async()=>{
  process.env.CAMPAIGN_LIVE='1';
  process.env.CAMPAIGN_ASSESSMENT_TOKEN='testing';
  process.env.CAMPAIGN_ASSESSMENT_URL='https://provider.example.org/audit';
  const original=globalThis.fetch;
  globalThis.fetch=async(url,options)=>{
    assert.equal(url,'https://provider.example.org/audit');
    const sent=JSON.parse(options.body);
    assert.equal(sent.organisation,base.hospital);
    assert.equal(sent.phone,undefined);
    return new Response('',{status:503});
  };
  try {
    const result=await assess(leadSchema.parse(base),randomUUID());
    assert.equal(result.providerStatus,'provider_error');
    assert.equal(result.status,'manual_review');
    assert.equal(result.breakdown.growth,null);
    assert.deepEqual(result.confirmedDigitalGaps,[]);
    assert.ok(result.findings.every(finding=>finding.result==='unknown'));
  } finally {
    globalThis.fetch=original;
    delete process.env.CAMPAIGN_LIVE;
  }
});
