# Pre-change campaign audit

Chrome renders were inspected from hero to footer at 1440 × 965 and 390 × 844. The campaign was recorded while scrolling, with viewport and full-page captures. The Atomik homepage was also rendered and scrolled in Chrome at both widths. Its strong cues are a single dominant opening visual, compact navigation after scroll, constrained editorial grids, distinct case-study compositions and a dark final brand signature. These principles can transfer to the Invictus page with genuine client website footage, original composition and a primarily white brand direction.

| Area | Observed before changes | Decision |
| --- | --- | --- |
| Hero | The Christmas ornament covers the tilted website and phone. The media sits in a secondary pink art panel, so the screen behaves like a prop. On mobile the persistent CTA covers the lower edge of the frame at some scroll positions. | Put the offer and primary action ahead of a large, unrotated 16:10 browser presentation. Remove the illustrated prop layer. Keep a single muted gold seasonal mark in the offer label. |
| Logo strip | Chrome at desktop and mobile widths shows real movement. Over 800 ms the first logo shifted about 32 px on desktop and 17 px on mobile. Mobile WebKit moved normally and became static when reduced motion was enabled. The previous QA stills explicitly used reduced motion. Hover and focus also pause the previous row. | Use equal seamless groups with predictable edge-to-edge coverage and a distinct pause toggle. Record position samples, actual motion and the loop boundary. Keep the static grid for the user’s reduced-motion setting. |
| Portfolio | Existing normal-motion playback was reproducible on Chrome and mobile WebKit. On the desktop work section all three previews advanced concurrently, and WebKit started two when their intersection boxes both passed the old 26% threshold. Changing to reduced motion paused them. Prior static imagery cannot demonstrate this behaviour. | Use one shared observer and one active preview, start near 50% with hysteresis, pause off-screen/hidden and retain an explicit fallback. Give each case its own large editorial presentation. Prove live playhead movement, return, user pause, a rejected autoplay promise and sequential playback. |
| Comparison | Existing images are authentic and match at 1280 × 800, but the current side-by-side desktop view becomes a long vertical comparison on phones. | Align both full captures in a single frame with a keyboard-operable comparison and links to inspect each original. |
| Offer and delivery | Repetitive package, bonus and closing messages dilute the commercial case. The many tinted tiles and seasonal panels compete with primary copy. | Consolidate the scope into a quiet inventory, reserve emerald for navigation and action, give the delivery plan a distinct dark section, and place maintenance eligibility beside assessment. |
| Footer and mobile | Contact hierarchy is diffused, and the large brand asset reads as a separate afterthought. Mobile CTAs repeat above the cinematic proof. | Integrate the final CTA, verified contact links and large brand lockup into one dark architectural section. Keep the persistent nav compact and reduce overlay height where practical. |

## Hero concept decision

| Rendered concept | Assessment |
| --- | --- |
| A. Editorial film with an inset website | Strong contrast, but combining a full-bleed moving crop and a second overlapping website competed for focus and made the mobile text less legible. |
| B. Large cropped site in a side-by-side composition | Readable offer, but kept the old left-copy/right-device silhouette and cropped meaningful website UI. |
| C. Wide cinematic opening | A distinct text tier makes the offer and action legible immediately, and a dedicated landscape stage shows the full client interface at a useful size. The same hierarchy becomes a single column on phones. Selected. |

## Functional contracts captured before editing

- The form sends JSON to POST `/api/campaign/lead` with an idempotency UUID. The shared Zod schema validates hospital, city, classification, website status, objective, contact information and mandatory contact consent. Campaign attribution and tracking consent are separate and optional.
- The server normalises phone numbers and public URLs, validates origin and live Turnstile configuration, checks rate limits and writes the lead and assessment job in a SQLite transaction. Status 201 is a first save, 200 is a retry or duplicate, and validation/conflict/rate conditions return errors. The capped waiting-list state is applied server-side.
- GET `/api/campaign/lead/{receipt}` exposes only assessment status and maintenance bonus confirmation. The worker claims queued jobs and can produce a local manual-review result without external integrations.
- Existing analytics identifiers and placements follow `ANALYTICS_EVENT_MAP.md`. Consent gates analytics, and the first durable receipt gates the conversion event. Automatic playback stays outside the manual play event.
- Tests will submit synthetic enquiries against separate local QA databases and a local assessment worker. The preview’s existing data remains available.
