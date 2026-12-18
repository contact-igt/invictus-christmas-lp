import { database, transaction } from '../lib/lead-store.mjs';
import { assess, postIntegration } from '../lib/assessment.mjs';

const db = database();
const once = process.argv.includes('--once');
const canNotify = process.env.CAMPAIGN_LIVE==='1' && process.env.CAMPAIGN_SALES_WEBHOOK_URL && process.env.CAMPAIGN_SALES_WEBHOOK_TOKEN;
let running=true;
process.on('SIGTERM',()=>{running=false});
process.on('SIGINT',()=>{running=false});

function claim() {
  return transaction(db,()=>{
    const now=Date.now();
    const job=db.prepare(`SELECT * FROM jobs WHERE finished IS NULL AND due<=?
      AND (kind='assessment' OR ?=1) ORDER BY due LIMIT 1`).get(now,Number(!!canNotify));
    if(job) db.prepare('UPDATE jobs SET due=?, attempts=attempts+1 WHERE lead=? AND kind=?')
      .run(now+120000,job.lead,job.kind);
    return job;
  });
}
function finish(job) {
  db.prepare('UPDATE jobs SET finished=? WHERE lead=? AND kind=?').run(Date.now(),job.lead,job.kind);
}

while (running) {
  const job=claim();
  if (!job) {
    if (once) break;
    await new Promise(resolve=>setTimeout(resolve,3500));
    continue;
  }
  try {
    const lead=db.prepare('SELECT payload,assessment,waiting FROM leads WHERE id=?').get(job.lead);
    if (!lead) { finish(job); continue; }
    if (job.kind==='assessment') {
      const assessment=await assess(JSON.parse(lead.payload),job.lead);
      transaction(db,()=>{
        db.prepare('UPDATE leads SET status=?, assessment=? WHERE id=?').run(assessment.status,JSON.stringify(assessment),job.lead);
        db.prepare(`INSERT OR IGNORE INTO jobs (lead,kind,due) VALUES (?,'sales',?)`).run(job.lead,Date.now());
        finish(job);
      });
    } else {
      await postIntegration(process.env.CAMPAIGN_SALES_WEBHOOK_URL,process.env.CAMPAIGN_SALES_WEBHOOK_TOKEN,job.lead,{
        leadId:job.lead,waitingList:!!lead.waiting,summary:JSON.parse(lead.assessment),
      },'sales');
      finish(job);
    }
  } catch {
    const retry = Math.min(3600000,15000*2**Math.min(job.attempts,8));
    db.prepare('UPDATE jobs SET due=? WHERE lead=? AND kind=?').run(Date.now()+retry,job.lead,job.kind);
    console.error('Campaign worker could not complete the current job. Retry scheduled.');
  }
}
