# Campaign asset manifest

Asset paths are relative to the project. The hospital and partner assets are sourced for local review. Approval for reuse in this paid campaign still needs to be recorded with Invictus.

| Client or asset | Source | Project files | Usage status | Optimisation |
| --- | --- | --- | --- | --- |
| Invictus Global Tech wordmark | [Official wordmark for light backgrounds](https://www.invictusglobaltech.com/assets/logo_6.png) · [Official wordmark for dark backgrounds](https://www.invictusglobaltech.com/assets/logo_dark.png) | `public/media/igt.webp`, `igt-wide.webp`, `igt-on-dark.webp`, `app/favicon.ico` | Official company marks. The header and footer now use the official dark-background artwork (`igt-on-dark.webp`), with no filter or recolouring | Resized only: 1,200 px WebP from the 9,843 px original. Checked on `#0a0f0d` and `#f3f6f4`. |
| The Birthwave | [Live site](https://www.thebirthwave.in/) · [Invictus development repository](https://github.com/sushilathithiyaa-igt/birthwave-interim-v1) · [Public wordmark](https://www.thebirthwave.in/brand/wordmark-shade.webp) | `public/media/birthwave.webp`, `birthwave-mobile.webp`, `birthwave-logo.webp`, `birthwave.mp4`, `birthwave.webm`, `birthwave-hero.mp4` | Website development source verified. Paid placement permission pending | Full-frame hero and portfolio media at the original aspect ratio. Silent MP4 and WebM, plus a 640 px MP4 for narrow hero viewports. |
| Namokar Eye & Oculoplasty Centre | [Live site](https://www.namokareyecare.com/) · [Invictus development repository](https://github.com/sushilathithiyaa-igt/namokar-new-website) · [Official colour mark](https://www.namokareyecare.com/images/namokar-logo.webp) · August frontend source in the provided `NAMOKAR EYE CARE.zip` archive | `public/media/namokar.webp`, `namokar.mp4`, `namokar.webm`, `namokar-color.webp`, `namokar-mobile.webp`, `namokar-august.webp` | Website development source verified. Paid placement permission pending, including the August capture | Two 1280 × 800 homepage captures, a current 390 × 820 mobile capture, full-colour WebP logo, and 10-second silent MP4 and WebM |
| Rio Children’s Hospital | [Live site](https://www.riochildrenshospital.com/) · [Invictus client portfolio](https://www.invictusglobaltech.com/clients) · local `CODEBASE/RIO/rio-hospital/rio-childrens-hospital` source · [Official colour mark](https://www.riochildrenshospital.com/assets/shared/riologov2.png) | `public/media/rio.webp`, `rio-color.webp`, `rio.mp4`, `rio.webm` | Client relationship and website project materials verified. Confirm paid use of the logo, current production capture and walkthrough before advertising | Desktop and logo WebP, 10-second 960 × 600 silent MP4 and WebM |
| Pixel Eye Hospital | [Official website](https://www.pixeleyehospitals.com/) · [Original full-colour artwork](https://pub-58b98978121d44a7b7f6c7998d57ea10.r2.dev/pixel-eye-website/v1/header/brandlogo.webp) · [Invictus client portfolio](https://www.invictusglobaltech.com/clients) | `public/media/pixel-color.webp` | Publicly identified client. Paid placement permission pending | Transparent full-colour WebP |
| Campaign share image | Local campaign render with Birthwave website preview | `public/media/og.webp` | Subject to the same Birthwave approval as the hero | 1200 × 630 WebP |
| Heading and body typography | [Manrope](https://fontsource.org/fonts/manrope) and [Inter](https://fontsource.org/fonts/inter) | Fontsource packages in the lockfile | Open font licences | Self-hosted variable WOFF2 |
| Interface icons | [Lucide](https://lucide.dev/) | `app/hospital-website-christmas/` | Open-source icons | SVG icon components |
| Holiday ornament | Built-in image generation | `public/media/holiday-ornament.webp` | Retained source asset from the previous design. The overhaul does not render it. | Transparent WebP |

Walkthroughs were recorded from public pages in fresh, signed-out browser contexts with common tracking requests blocked. They show real page content and scrolling, with no appointment submitted, patient record accessed, or browser chrome recorded. Project relationships were checked against development sources and official pages. Invictus published the credibility-row relationships on its client page. No testimonials or client outcome claims were added.


The before image is a Chrome capture of the earlier Namokar frontend reproduced from archived project source with homepage files dated August 10, 2026. The label identifies the build date. The after image is a matching 1280 × 800 desktop capture of the current site. The comparison aligns both original frames without recropping either image.

The logo and playback demonstration MP4s are local browser QA recordings. The portfolio recording has a test overlay that displays the actual playhead. Obtain the same client approvals before repurposing these recordings in advertising.


## Final refinement, 18 December 2026

### Treatment landing-page reels (`public/media/reels/`)

Each reel is a different client and treatment. No page repeats. New recordings were made with `scripts/capture-walkthrough.mjs … mobile` (390 × 844, signed out, trackers blocked, smooth scroll), trimmed to 6.5 s, encoded to 540 × 1168 H.264 with `+faststart`, plus a WebP poster.

| Reel | Client | Live page | Source | Status |
| --- | --- | --- | --- | --- |
| `pixel-lasik` | Pixel Eye Hospital | https://www.pixeleyehospitals.com/service/lasik | Recorded live, 18 Dec 2026 | Paid placement permission pending |
| `shanti-cataract` | Shanti EyeTech, Indore | https://www.shantieyetech.com/services/cataract | Recorded live, 18 Dec 2026 | Client folder holds Invictus UI drafts and a redevelopment proposal. **Confirm the live site is the Invictus build** before advertising. Permission pending |
| `envision` | Envision Eye Clinic, Pune | LASIK page on envisioneyeclinic.com (exact URL not recorded in the V4 source) | Existing V4 motion-ad footage, recorded from the live page | Confirm the page URL and Invictus authorship. Permission pending |
| `namokar-eyelid` | Namokar Eye & Oculoplasty Centre | https://www.namokareyecare.com/eyelid-surgery-blepharoplasty | Recorded live, 18 Dec 2026 | Paid placement permission pending |
| `vbac-consultation` | The Birthwave | Birthwave landing page (birthwave-v2-lps) | Existing V4 footage | Kept as the one maternity example. Permission pending |

`natural-birth`, `pregnancy-antenatal-care` and `normal-vaginal-delivery` stay on disk but are no longer shown, because they repeated the same client.

### Portfolio walkthroughs (`public/media/work/`)

Pixel, Birthwave and Rio clips come from the V4 motion-ad source. The Namokar clips were recorded live on 18 Dec 2026. Each has a desktop clip (1440 × 900 and 960 × 600) and a mobile clip (390 × 844). All are pending paid-placement approval.

### Search evidence (`public/media/proof/`)

These are genuine Google Search captures, cropped only to the query bar and the client's result. See `review/evidence/SEARCH_EVIDENCE.md` for full capture details and the unedited screenshots.

### Removed from the page

- **Namokar before and after comparison:** `comparison.tsx` and `namokar-august.webp` are kept internally.
- **Package cards:** the generic package cards and their copy are gone.
- **Recoloured logo:** the earlier `igt-light.webp`, recoloured locally, was deleted and replaced with the official dark-background artwork.
- **Footer filter:** the `brightness(0) invert(1)` filter on the footer logo was removed.

### Logo approvals still to confirm

The marquee uses each client's original colour artwork, with no filters. Invictus lists Antardrashti Netralaya, Naitrika Eye Care and Ophthall on its own clients page, but approval to use those logos in paid advertising is not on file.
