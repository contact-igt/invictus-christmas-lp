# Invictus Christmas website upgrade

An isolated Next.js and TypeScript campaign at `/hospital-website-christmas`, with a Node 24+ SQLite lead store and background worker.

## Run locally

```sh
npm ci
npm run dev
npm run worker
```

Visit [the local campaign](http://127.0.0.1:3066/hospital-website-christmas). The web process and worker default to the same private `.data/campaign.sqlite` path when started in the project directory. Local preview accepts loopback origins, saves real rows to the local database, and queues sales notification delivery without contacting any external recipient. Use synthetic enquiries for testing.

For an optimised preview, run `npm run build` then `npm start`. To match the delivered review URL on port 3067, run `npx next start --hostname 127.0.0.1 --port 3067` after the build. Production-style operation requires a single Node host with a private persistent volume accessible to both processes. SQLite WAL should use a local filesystem. Provision an alternative shared database before using multiple hosts or ephemeral instances. Create a separate process for the worker and include the database in access-controlled backups under Invictus’s approved retention schedule.

## Enquiry persistence

The API checks the browser origin, content type, request size, rate limit and required fields. Public business URLs are normalised without being fetched by the campaign server. In live mode Turnstile verifies the expected host and action. The write transaction records the submission, request key and assessment job together. A retry reuses its idempotency key and a matching hospital, city and phone submitted within 14 days is coalesced within the same campaign mode. The visitor sees a receipt only after successful storage. A random receipt serves a restricted status endpoint with no contact or research data.

The assessment worker sends approved providers only the organisation name, city and submitted public URLs. It records verified findings and source URLs, timestamps and confidence. Unknown evidence routes to manual review. The score can be tuned by the approved weights and contributes to sales triage. An assessment remains internal. The public receipt reports pending, completed, manual review or a bonus confirmation entered by an authorised operator. If a qualification has been approved, operations can update `bonus_confirmed` in the corresponding record using its internal database tooling.

The worker writes an evidence-based opportunity summary and an outbox job. It can deliver that summary to an approved sales webhook with a stable idempotency key. An unavailable assessment provider yields a manual review summary. A failed sales webhook is retried with backoff. Unconfigured sales jobs remain pending for delivery or internal review. Both the original lead and the assessment survive worker errors.

## Environment and launch

Use `.env.example` as the template. Populate the settings in the web and worker environments as needed. Use a private volume for `CAMPAIGN_DB_PATH`. Set `CAMPAIGN_LIVE=1`, the exact HTTPS `CAMPAIGN_ORIGIN`, both Turnstile keys, a high-entropy `CAMPAIGN_RATE_SECRET`, and `CAMPAIGN_TRUSTED_IP_HEADER`. Your reverse proxy must replace the trusted IP header and block direct access to the app server. An incomplete live configuration returns an unavailable response instead of claiming a lead was saved.

Set `CAMPAIGN_ACCEPTED_PROJECTS` from the accepted project register and update it when a project is accepted. A blank value prompts visitors to confirm availability on enquiry. With a verified count configured, the hero shows the available slots. At ten accepted projects the page and submission endpoint switch to the waiting list. Enquiries never increment accepted projects.

`CAMPAIGN_SCORE_WEIGHTS` accepts a JSON object with integer values that sum to 100. Supported keys are `fit`, `need`, `readiness`, `growth` and `contact`. Defaults are 30, 25, 20, 15 and 10. Unobserved growth evidence lowers the scored maximum and triggers manual review, with no automatic rejection.

The approved assessment gateway accepts an HTTPS POST with a bearer token and an idempotency header. Its response contains `matched` and `findings`. Each finding has a supported `check` from `lib/assessment.mjs`, a `result` of `present`, `gap` or `unknown`, a public `source`, ISO `observedAt`, and `confidence` of `high`, `medium` or `low`. Supply an approved organisation matching and discovery provider for public website, Instagram, Facebook, YouTube and Google Business Profile checks. Preserve platform restrictions and keep inaccessible signals unknown. The campaign does not connect directly to any external business platform.

The sales webhook receives `leadId`, `waitingList` and the internal `summary` over HTTPS with a bearer token. Set up the approved adapter to the Invictus lead receiver or sales channel and apply idempotency on `leadId`. No production CRM or sales receiver is included by default. Confirm access, retention and processing as part of the handover.

Set the verified WhatsApp number as digits only in `CAMPAIGN_WHATSAPP`. Until then visitors see the company’s published phone number. Set the approved GTM container in `CAMPAIGN_GTM_ID` only after mapping and testing the event plan. Search indexing remains disabled unless explicitly enabled alongside live mode with `CAMPAIGN_INDEX=1`.

## Verification commands

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The browser test is `node scripts/browser-qa.mjs`. It uses installed Chrome plus Playwright WebKit. Run `npx playwright install webkit` first. Leave the worker running against the same test database as the primary localhost server. Start a second server on port 3068 with `CAMPAIGN_ACCEPTED_PROJECTS=10` and a separate database path. The test writes synthetic leads to both local databases. Use fresh test database paths for repeat runs. `QA_ORIGIN`, `QA_WAITING_ORIGIN` and `QA_SCREENSHOTS` optionally override the defaults.
