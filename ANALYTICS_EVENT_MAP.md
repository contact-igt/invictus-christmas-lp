# Christmas campaign analytics

Campaign identifier is `christmas_hospital_2026`. Events go to the browser data layer after opt-in. A reviewed GTM container can be enabled with `CAMPAIGN_GTM_ID`. The public company page contains an existing Meta integration, but the destination account, container ownership, conversion mapping and browser/server deduplication still need account-side verification.

| Event | Trigger | Parameters |
| --- | --- | --- |
| `campaign_view` | First campaign view after consent in the current page session | `campaign` |
| `hero_cta_click` | Hero button opens eligibility flow | `campaign`, `placement` |
| `portfolio_view` | Work section enters the viewport with consent | `campaign` |
| `portfolio_video_play` | Visitor starts or resumes an inline preview, or starts a video in the full walkthrough dialog | `campaign`, `project` |
| `eligibility_form_start` | Qualification form opens | `campaign`, `placement` |
| `eligibility_step_complete` | Visitor passes validation and continues or submits | `campaign`, `step`, `placement` |
| `lead_submit_attempt` | Validated lead request is sent | `campaign`, `event_id`, `placement` |
| `generate_lead` | Browser receives confirmation of the first durable lead write | `campaign`, `event_id`, `waiting_list` |
| `whatsapp_click` | Visitor selects the verified WhatsApp link after submission, when configured | `campaign`, `placement` |
| `callback_request` | A persisted lead contains an explicit preferred callback time | `campaign`, `event_id` |
| `offer_assessment_completed` | The open confirmation view observes a completed assessment | `campaign`, `event_id` |

The browser creates a random idempotency key per form instance and reuses it on retries. The lead event uses that same ID and only fires for the original persisted response. Existing submissions and matching recent leads receive acknowledgement without a second conversion. Map `waiting_list` according to the marketing team’s decision on whether to count waiting-list enquiries as paid conversions.

The campaign accepts consented `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `fbclid` and `msclkid`. These identifiers are allowlisted, length-limited and stored with the lead. Public events carry no hospital names, contact details, website URLs, profile URLs or assessment evidence. GTM is loaded after consent. Review page-location handling and every container tag before enabling the container. Configure production billing and conversion destinations on the approved account, using the same event ID if server conversion delivery is later added.

Muted, visibility-triggered preview playback does not send a play interaction. Manual preview playback and expanded walkthrough playback retain the existing event and project identifier.
