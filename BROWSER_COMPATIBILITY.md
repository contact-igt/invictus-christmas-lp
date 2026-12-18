# Browser compatibility

| Browser | Test coverage | Result |
| --- | --- | --- |
| Chrome desktop | Layout at 768, 1024, 1280, 1440 and 1920 px. Native keyboard and mouse interaction, reduced motion, all walkthroughs, the comparison slider and the enquiry flow | Passed |
| Chrome mobile emulation | Layout at 320, 360, 390 and 430 px. No horizontal overflow. Sticky CTA visibility, actual marquee motion, single-preview playback, and a deliberately rejected autoplay request | Passed |
| Playwright WebKit | Layout at all nine tested widths. Mobile navigation, waiting-list enquiry, reduced motion, inline autoplay and manual expanded walkthrough | Passed |

The marquee check measured browser element positions over time, checked the repeated groups at the loop boundary, and verified hover, keyboard-focus and explicit pause/resume behaviour where applicable. The exported recording uses natural playback speed and starts shortly before the seam. The frame sheet samples the same loop at multiple timestamps.

Playback tests sampled `currentTime` and `paused`. Each eligible video advanced on entry, stopped when scrolled away and resumed on return. At most one inline player was active. User pause survived leaving and revisiting. Chrome also passed a simulated hidden-document event and a rejected autoplay promise followed by a manual play gesture. WebKit results came from Playwright mobile emulation.
