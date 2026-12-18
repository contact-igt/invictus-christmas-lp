# Functional regression

The redesigned campaign was tested against a local production bundle. The browser suite used separate temporary SQLite files for ordinary enquiries and the exhausted waiting list. A separate assessment worker used the ordinary-enquiry QA database. All submissions used synthetic business data.

| Check | Result |
| --- | --- |
| Lint, TypeScript and production build | Passed |
| Server and worker tests | Five passed. Covered validation and normalisation, analytics consent, pending assessment creation, request conflicts and duplicates, waiting-list capacity and provider failure |
| Enquiry flow | Required fields, inline feedback, returning to an earlier step, contact permission, optional analytics consent, and keyboard focus all passed |
| Persistence and errors | Verified a successful HTTP 201, simulated 503 with retry, duplicate retry acknowledged with the same receipt, and malformed submission rejected with HTTP 422 |
| Assessment worker | The persisted local enquiry advanced to the expected manual-review state. The public receipt returned only status and bonus confirmation |
| Waiting list | With all ten synthetic slots accepted, the CTA switched to waiting-list copy and the stored receipt was flagged as a waiting-list enquiry |
| Analytics | Consent gate verified, and exactly one lead conversion followed the durable response. Callback request event was present. Automatic media playback uses no manual-play event |
| Comparison and viewer | Both authentic comparison images decoded at 1280 × 800. The slider responded to keyboard input. Original captures opened independently. All three expanded walkthroughs played |

The existing lead API, shared schema, durable SQLite write, receipt contract, assessment job and consent logic remain the integration points. See [the analytics event map](ANALYTICS_EVENT_MAP.md) for event names and parameters.
