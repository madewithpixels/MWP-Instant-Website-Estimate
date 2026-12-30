# Changelog

## v4.8.2 — 30 December 2026

Get in touch screen on phones and tablets.

- **Phones:** the sheet fills the screen above the bar and no longer repeats the price.
- **Upright tablets:** the sheet sits 2rem under the nav and covers the page heading. The bar moves to the top of the sheet: steps along the edge, Back beside the price.
- **Phones on their side:** the sheet fills the screen, with Back and the price between the menu buttons and the form in two columns, so the form and its button fit. The question steps get a slimmer bar.
- **Get in touch button:** the proportions of the open menu's button, a dark arrow, and corners and edge weight that match the fields.
- **Back button:** square on every layout (44px, 64px in the tablet sheet), with an even 16px around it in the bar.
- Back from the form closes the sheet. Before, it stayed open over the question.
- Goes with a Webflow change: the "Prefer telephone or email?" heading (`MWP Graph Heading` + `Book`) is shown at Mobile landscape and below.

## v4.8.1 — 28 December 2026

Picking "Testimonials" in step 6 no longer sends the visitor to the Home page. The site's menu script treated that answer as a menu link; answers now lose their `href` when the tool starts (they keep their role and stay focusable).

## v4.8.0 — 28 December 2026

Each answer moves the total by the price on its button. **Changes what the tool quotes.**

- The total is rounded to £50 at both ends (was £250 down, £500 up). Page override: `rounding`.
- Collections (blog, portfolio, services, downloads, events, testimonials, team) each cost £0–£250 before the website size multiplier. Before, they shared a band picked by count that stopped at four, so later picks added nothing. `cmsBands` is replaced by `collectionPrice`.
- Each feature is rounded outwards to £50 before it is added, so the total uses the figure shown.
- The Functionality ring's full scale follows the new collection prices.

## v4.7.0 — 28 December 2026

Each answer shows what it costs, at the right of its row. Desktop only (992px and up).

- Website sizes show their full range, later steps show what they add (+£150–£300), and free answers say "No extra cost". Step 1 has no prices.
- Content and features follow the website size chosen. Add-ons are rounded outwards to £50 (low end down, high end up).
- Collections (blog, portfolio, team and so on) show "Up to" the price of one, because their real price depends on how many are picked. Bespoke says "Let’s talk".
- New prefs: `showPrices` (`false` turns it off) and `priceLabels`. New `prices.css`. Nothing changes in the pricing or the Webflow markup.

## v4.6.4 — 28 December 2026

The price counts from the figure on screen to the new one.

- Replaces the digit-by-digit roll. Digits rolled independently, so £500 to £1,000 passed through "£0,500", and moving between options rebuilt the high figure from "£0,500" each time. Now the low and high figures each count straight from old to new in £10 steps.
- A range opens out from the single figure before it and closes back onto it. A change part-way through carries on from what is showing.
- "Estimate Odometer Roll ms" still sets the time (450 ms default), as does `--mwp-odo-dur`. "Estimate Odometer Digit Stagger ms" and `--mwp-odo-ease` no longer do anything.

## v4.6.3 — 7 December 2026

Odometer: quicker, and it rolls from the price on screen.

- Each number in the price now keeps its own columns. Before, digits were matched from the right across the whole "£500–£1,500" text, so when the price changed shape (a single figure becoming a range, or the low figure gaining a digit) many columns were replaced with new ones that rolled up from 0. Now the low and high figures are matched separately, and digits within each figure from the right.
- When a high figure first appears after a single figure, it starts from the digits already on screen. A column that is genuinely new (a leading 1) rolls up from 0, one step.
- Faster defaults: roll 900 ms → 450 ms, digit stagger 45 ms → 25 ms (the fallbacks for the Webflow Tuning variables "Estimate Odometer Roll ms" and "Estimate Odometer Digit Stagger ms"; a value set in Webflow still wins).

## v4.6.2 — 2 December 2026

Removed the `[data-dot]` colour-dot rules. The dots were dropped from the Designer markup when the bars became rings; nothing else changes.

## v4.6.1 — 1 December 2026

Motion numbers move into the Webflow Tuning collection.

- 14 new number variables named "Estimate …" (step slide ms / shift px, option rise ms / px / stagger ms / delay ms / stagger limit, form drop ms / delay / stagger, summary glide ms, odometer roll ms / digit stagger ms / digit height em). The tool reads them as `--_tuning---estimate-…`, with today's values as fallbacks, so nothing changes if a variable is missing.
- The `--mwp-*` variables on the widget still override them. Easing curves stay in code.

## v4.6.0 — 1 December 2026

Odometer price.

- The price (and the sticky bar's copy) rolls digit by digit: each digit is a window onto a 0-9 strip, matched from the right and staggered, so £900 to £1,200 rolls the shared columns and the new digit in. New `odometer.js`; roll CSS in `motion.css`.
- Replaces the v4.5.0 price tick (`.is-tick`). The text is now in `data-value` (and `aria-label`) on the element, not its `textContent`.
- Reduced motion: digits change with no roll. Tune with `--mwp-odo-dur`, `--mwp-odo-ease`, `--mwp-odo-h`.

## v4.5.0 — 1 December 2026

Motion.

- Steps slide in (from the right going forward, from the left going back: `data-dir` on the widget). Options rise in one after another (`--i` on each option, capped at 8 steps of delay), and a selected option settles.
- The price ticks when it changes (`.is-tick` on `[data-mwp="est-figure"]`).
- At the end the form and the phone / email row drop in, and the summary glides down to its new place under them (a FLIP glide in `engine.js`).
- Everything respects reduced motion (CSS media query, and `behaviour.respectReducedMotion` for the glide). Tune on the widget with `--mwp-dur`, `--mwp-ease`, `--mwp-shift`, `--mwp-rise`. New `motion.css`.

## v4.4.0 — 1 December 2026

The breakdown bars become rings.

- Each category is a ring: a solid arc up to the low figure and a lighter arc on to the high one, as a % of the category's scale (`--mwp-min` / `--mwp-max` set on `[data-fill]`). The old fill width is gone.
- Layout, ring size (`IWA Track` width), labels and the figure are Webflow classes; `IWA Bars` is a three-column grid.
- The visitor's answer (`[data-choice]`) is a bubble over the ring, shown on hover, keyboard focus, or tap / Enter / Space (new `rings.js`). Rows get `tabindex="0"`.
- The sheet no longer forces `display: block` on the breakdown, so the Webflow grid applies there too.

## v4.3.0 — 1 December 2026

Slim bar, and the Estimate page's custom code folded into the tool.

- Bar: slimmer Back (36px), left-aligned price in bold with the `KernTight - XXS` tracking, larger at tablet; the "Estimated investment" eyebrow shows at tablet (768-991px) only.
- New pref `hideBackOnLast` (default false): hides the page's Back button on the last stage. The bar's Back still works.
- New `touch.js`: one tap always counts on Back / Next (single finger, under 10px movement, double taps within 450ms dropped).
- CSS: `touch-action: manipulation` and no stuck hover on touch for `.iwa-btn`; no scale on hover/focus for the Instant Advice Button inside the estimate.

## v4.2.0 — 1 December 2026

Phone bar and sheet clean-up.

- The bar's "Get in touch" can be a Designer element: any `[data-mwp="bar-cta"]` inside the widget is moved into the bar and shown from the contact stage on, in place of Next. Its look is the Webflow class (`IWA Bar CTA`). With none, the bar's own button still changes its label, as before.
- While the sheet is open on the contact stage the bar's button is hidden (the form has its own), and the figure closes the sheet.
- At 767px and below the breakdown is gone (bars, tiles and the caveat are hidden in the sheet), the figure's chevron only shows on the contact stage, and before then the figure opens nothing. The sheet is taller (to the top of the screen less the bar).

## v4.1.1 — 1 December 2026

The phone and email icons are now real elements in the Designer (inline SVG embeds, class `Contact CTA Icon`, inside each link, coloured by the link text), so the tool no longer draws them. Its CSS mask icons (`::before`, `--mwp-ico`) are removed; the row layout rules stay.

## v4.1.0 — 1 December 2026

Feature prices now follow the website size chosen at stage 2.

- `featureSizeScale` in the prefs: small 1, medium 1.25, large 1.5, "Not sure" 1 (and no size yet = 1).
- An option with `data-size-scale="true"` has its `data-feature-min/max` multiplied by that figure. CMS options with it scale their share of the CMS band: the band is still picked by the count of all collections, and only the scaling share of it is multiplied (blog + team on a large site = band 2 x 1.25).
- An option with `data-feature-small`, `data-feature-medium` and `data-feature-large` is a fixed price per size instead (min = max). "Not sure" and no size use the small figure.
- Graph ceilings for the Functionality bar allow for the large multiplier and the tier prices.
- Smoke test covers small, medium, large and "Not sure" with scaling, tiered and flat features.

## v4.0.3 — 30 November 2026

Fix (found by inspecting the live page): the Webflow form is a 3-column grid, so the button's `width: 100%` only filled its one column. It now spans all three columns (`grid-column: span 3`), as does the form heading, and the arrow block keeps its 76px width so it doesn't stretch with the button.

## v4.0.2 — 30 November 2026

Contact box polish. The Book a free chat button now stretches to the full width (its inner wrapper too), and its label is one line with a clamped, width-scaled font size so it never wraps. The phone and email links get off-white icons (CSS masks on `book-tel` / `book-email`; colour is `--offwhite`, falling back to #ece9e2).

## v4.0.1 — 30 November 2026

Fix: the tricolour submit button sat on top of the phone and email links, because the Instant Advice Button component is absolutely positioned. Inside `#mwp-adv form` it now flows with the fields at full width. Webflow: `IWA CTA Row` is now a full-width column, so the phone and email links stack under the button.

## v4.0.0 — 30 November 2026

The assessment screen is gone. The tool now ends in the estimate box itself: the running price is the headline and a contact form sits under it.

**Webflow changes needed with this release (markup contract changed):**
- Price (`IWA Est`) sits directly under the "What's shaping your estimate" heading and is larger (`IWA Est Figure`).
- The estimate box ends with a contact group tagged `data-mwp="contact"`: the Name / Email / Comment form (with hidden `data-f` fields and the Instant Advice Button as the submit) and a phone / email row. Hidden until the last stage.
- Remove the assessment panel, booking panel, `sum-cta` with its two buttons, tips, and star rating from the page. The engine no longer looks for them.

### Removed
- Result screen, booking panel and the "See assessment" / "Book a consultation" buttons (`result`, `book-panel`, `sum-cta`, `cta-see`, `cta-book`, `shaping`, `recos`, `drivers`, `big-est`).
- `tips.js` and `rating.js`, the email-the-assessment flow (`cta-send`, `send`, `send-go`), and the `mwp-result-active` / `mwp-book-active` classes.
- Prefs: `links`, `bookLabel`, `resultTypePriority`, `driverCopy`, `summary`, `blocks`, `improvementNote`, `finalGraph`, the "Your results" stage label.
- Hidden fields `result_type` and `recommendation`.

### Added
- From the last stage, `[data-mwp="contact"]` elements are shown and the form's hidden fields are kept in sync on every stage change and answer.
- The tricolour Instant Advice Button (or any `[data-mwp="submit"]`) validates and submits the form via `requestSubmit()`.
- The mobile bar button reads "Get in touch" on the last stage and opens the sheet containing the form.

### Changed
- Graph heading is now "What's shaping your estimate" throughout.

## v3.3.0 — 30 November 2026

**Webflow change needed with this release:** the "Get started" launcher is gone, because the whole widget now sits higher up the page. Set the Webflow class `IWA Progress Wrapper` to `position: relative` (left, right and bottom auto), so the step bar sits in the flow at the top of the widget instead of fixed at the bottom of the screen.

### Removed
- `start.js` / `start.css`: the fixed "Get started" bar, the scroll-to-widget on start, the reserved slot height, and the `.mwp-started` class. The `startLabel` pref is gone (harmless if a page still sets it).
- The mobile rule that hid the estimate panel until the visitor started.

### Changed
- `bar.css` and `dock.css` no longer depend on `.mwp-started`; the tablet/mobile bar and estimate sheet work from the first screen.
- `#mwp-adv { scroll-margin-top: 6rem }` moved to `next-top.css` (Next still uses it).

## v3.2.2 — 30 November 2026

No markup change. Removed the "Get started" to steps-box morph: starting now swaps instantly (no glide from the bottom, no rise-in, no colour fade, no pips growing in). The scroll to the widget, the reserved slot height and the start triggers (click, scroll to the widget, answering) are unchanged.

## v3.2.1 — 19 November 2026

### Changed — tablet and mobile bar layout (991px and below)
- **Back arrow on the left, estimated investment in the middle, Next on the right.** Back is a square arrow-only button (`IWA Btn` + `IWA Btn Ghost`) that clicks the real Back and is dimmed on the first stage. Next is pinned to the right edge. The figure is centred between them. The step marker stays as the six-segment strip along the top edge; the "Step n of 6" text is gone (it is on the strip's accessible value instead).
- The in-flow Back/Next row (`nav`) is hidden at 991px and below once started, because the bar now holds Back too. On the assessment and booking screens the bar is still just the one button.

## v3.2.0 — 19 November 2026

### Added — tablet and mobile sticky bar (991px and below)
- **One bar at the bottom of the screen** (`bar.js`, `bar.css`) holding the **estimated investment**, the **step marker (1–6)** and **Next**. It appears once the visitor has started, and is fixed to the bottom with the iOS safe-area inset. The step marker is a six-segment strip along the bar's top edge (done, current, to come), with "Step n of 6" beside the figure from 441px up.
- It is built by script and mirrors the real elements, so the engine is untouched: the figure copies `est-figure`, the strip copies the `pstep` states, and the button clicks the real Next (same disabled state, same scroll on Next). On the last stage the button becomes **See assessment**, then **Book a free chat** on the assessment screen and **See assessment** on the booking screen. Only that button shows on those two screens.
- Tapping the figure opens the breakdown as a **sheet resting on the bar** (bars, total, scope caveat) and closes it again.
- No new Webflow class or element needed. The button uses `IWA Btn` + `IWA Btn Primary`, so it matches the other buttons.

### Changed
- At 991px and below, once started, the original Next buttons (`next`, every `next-top`), the top progress bar (`progress-wrap`) and the summary buttons (`sum-cta`) are hidden, because the bar replaces them. Back stays in the flow. Desktop is unchanged.
- The estimate column (`graph-col`) is now closed by default up to 991px (was: fixed dock under 768px, a stacked panel from 768 to 991px) and opens as the sheet. `dock.js` breakpoint 767px → 991px; `dock.css` rewritten for the sheet.
- Scroll-on-Next aims at the question panel when the progress bar is hidden (`next-top.js`).

## v3.1.0 — 4 November 2026

No markup change. "Your functionality" gains a second paragraph when the visitor picks any of advanced forms, a booking system, CRM or email integration, ecommerce, AI or bespoke functionality: the estimate allows for a full custom build, and off-the-shelf tools can often cover it for much less. It names the features they picked. Features built into Webflow (blog, portfolio, services, downloads, events, testimonials, team) and the social media campaign don't trigger it. Copy and the feature list are `blocks.func.offTheShelf` in prefs.

## v3.0.1 — 4 November 2026

Same code as v3.0.0. jsDelivr cached the `@3.0.0` URL while the tag briefly pointed at the wrong commit, so it kept serving v2.0.0 files. Use `@3.0.1`. Do not move or re-create a published tag.

## v3.0.0

**Breaking (markup contract):** new answer ids, a new result screen. The Webflow page must be updated with this release. See `docs/webflow-setup.md`. Specified by Michael Auty on 4 November 2026 (scoping notes: `claude/estimate-v3-scoping-notes.md` in the Claude project).

### Changed — questions and prices
- **Step 1** has four answers: new site, redesign, improvements, "Help building integrated business tools" (a route to a call, no price). "I'm not sure" is gone.
- **Step 2**: small (1–5 pages) £500–£1,500, medium (5–15) £1,000–£3,000, large (15–30+) £3,000–£5,000, not sure £1,000. No single-page answer.
- **Step 3** (brand), three answers: logo and guidelines £0, logo £0, need help £150–£300. Ids `established`, `logo-only`, `brand-help`; `logo-assets` removed.
- **Step 4** (content), three answers: written and approved £0; exists, needs refining (`some`) £150–£350 / £350–£500 / £500–£1,000 by size; need help writing (`help`) £350–£700 / £500–£1,000 / £750–£1,500. `most` removed. "Not sure" size uses the small figures.
- **Step 5** (images): "mostly phone photos" and "not sure" removed; "little or none" is £250–£500.
- **Step 6** (features): new `social` (social media campaign, £500–£1,000).
- **Side panel** sub-heading while answering: "Answer the questions, the price updates as you go".

### Changed — result screen
- One **summary paragraph** (`data-mwp="shaping"`) built from the answers (`summary` in prefs), then five blocks in `data-mwp="recos"`: Your website, brand, content (three versions), images, functionality (two routes). Copy in `blocks` in prefs. `is-website` is styled by the tool's CSS; the other four use the existing Webflow combos.
- The badge and lead line (`result-type`, `result-sub`) no longer get written; `resultTypes` and `recommendations` are gone from prefs. `result_type` is still sent in the hidden form.
- The price no longer needs to appear in the left card (`big-est`, `big-est-caveat` are optional).
- `recommendation` in the form is now the summary paragraph.
- Tips (`tips.js`) stay. The "phone photos" tip rule now only fires for "little or none".

### Removed
- `advice.js` and the optional `advice` / `advice-list` markup (the per-answer advice lines from v2.0.0).

## v2.0.0 — 2026-11-04

### Changed — assessment screen copy and advice lines (R-051, R-050; wording approved by Michael 2–3 Nov 2026)
- **Tighter copy** in `prefs.js`: result lead line ("A focused project with a clear way forward: good news for both budget and timing."), progress label "Your results", result graph heading "What makes up the cost" / "Each part of your project adds to the range.", booking progress label "Book a free chat". New prefs key `stageGraph` ("Your estimate so far" / "Each answer updates the range as you go.") replaces the hard-coded heading during the questions and also sets the sub-line. The content-led, brand-led, asset-led and "more involved" lead lines are rewritten in the same friendly, advice-first voice (drafted by Claude, 4 Nov 2026: Michael to approve).
- **Shaping paragraph** (`engine.js`): "From your answers, a {size} looks like the right fit…", and "Not sure" no longer reads as a project size.
- **Tips** (`tips.js`): the two shared tips are shortened as approved.

### Added
- **Per-answer advice lines** (`advice.js`, new optional `data-mwp="advice"` / `advice-list` markup): one short line for each answer on questions 1–5, plus up to three for the features picked, capped at six in total ("not sure" lines go first). Copy as approved by Michael on 3 Nov 2026.

### Changed — end of the journey (markup contract change)
- **Step 6 moves on from the summary box.** On the last stage the Next buttons are hidden (Back stays) and the summary box shows **Book a consultation** and **See assessment** (`data-mwp="sum-cta"`, class `IWA Sum CTA`). On desktop the row is sticky to the bottom of the screen, so the buttons stay visible even when the summary box is taller than the window. On mobile they sit side by side in the dock under the total.
- **See assessment** shows the result panel in the left column; the summary box then keeps only Book. **Book a consultation** shows the new booking panel (`data-mwp="book-panel"`) in the left column; the summary box then offers See assessment. Both screens share one computed result, so switching is instant.
- **Result screen** ends with **Get this assessment by email** (`cta-send`, relabelled). The Book button moved out of the result panel into the summary box.
- **Booking panel**: heading, intro, phone and email links (`book-tel`, `book-email`), the "No pressure" note, then the existing booking form, now always visible inside the panel. Name is focused when it opens, except on touch screens.
- **Mobile dock** stays on the result and booking screens, shrunk to the one remaining button (it used to disappear on the result screen). The engine now sets `.mwp-cta-active`, `.mwp-result-active` and `.mwp-book-active` on `#mwp-adv`; `dock.js` no longer watches the result panel.
- Switching screens scrolls the left column into view on tablet, mobile and short screens, or whenever it's off screen (`next-top.js`, `mwp:view` event from the engine).
- New prefs key `bookLabel` ('Book a consultation') for the progress label on the booking screen.

### Removed
- `book-reveal.js` and its embed. The engine now handles the booking view.

### Added
- **Next beside each question** (`next-top.js`, `next-top.css`): each stage's heading sits in a `data-mwp="q-row"` row with a second Next button on the right, lined up with the options. It clicks the main Next, so the engine's rules still apply. Both Next buttons now get `aria-disabled="true"` (dimmed, `not-allowed` cursor) until a single-choice stage is answered.
- **Scroll to the progress bar on Next** (`next-top.js`): on tablet, mobile and short screens (`scrollOnNext`, default `(max-width: 991px), (max-height: 800px)`), moving to the next stage or the result smooth-scrolls the progress bar to the top, below the navbar. It uses the same Lenis-safe scroll as the launcher and stops if the visitor scrolls.
- **"Get started" launcher** (`start.js`, `start.css`): before starting, the progress wrapper (`data-mwp="progress-wrap"`) is fixed at the bottom of the screen and reads "Get started" (`startLabel`). Clicking it, or pressing Enter/Space, adds `.mwp-started` to `#mwp-adv`, which puts the wrapper back at the top of the widget, restores the step label and smooth-scrolls the widget into view (`scroll-margin-top: 6rem` clears the navbar). Scrolling down to the questions, or clicking an answer, starts it without scrolling. On mobile the estimate dock stays hidden until started. Before starting, the bar is styled as a solid `var(--raspberry)` button (`start.css`): progress pips hidden, label centred at 1.25rem/700 with an arrow, and a hover lift. The switch is animated. Started by scrolling, the button glides from the bottom of the screen into its slot (FLIP), fades to the panel colours, and the progress pips grow in from the left one by one. Started by clicking, it rises into place while the page scrolls. Placeholder padding on `#mwp-adv` reserves the slot, so nothing below jumps. Reduced-motion users get the instant switch.

### Changed
- **Website size prices** (Webflow option attributes): single page £500–£850, small £850–£1,500, medium £1,500–£3,000, larger £3,000–£5,000. "Not sure" is now a flat £1,000 (the £500 from stage 1 plus £500), instead of £2,500–£5,000.
- **Stage 1 shows in the breakdown**: a stage 1 answer puts the £500 start figure on the Website bar, labelled with the answer (e.g. "A brand new website"), so the bars react before Next. Before, stage 1 had no bar, so the breakdown looked a step behind. A website size replaces it.
- **Single-figure ranges**: when both ends match, the engine shows one figure ("£1,000", not "£1,000–£1,000") in the running estimate, bars, drivers and final estimate.

### Webflow-side changes shipped alongside
- 22 Sep (journey change): new `IWA Sum CTA` class (flex, 12px gaps, sticky bottom with the panel background; static from Tablet down, no top padding and no wrap at Mobile Landscape). `sum-cta` row added to the summary box, holding the moved `cta-book` ("Book a consultation") and a new `cta-see` (`IWA Btn` + `IWA Btn Ghost`). New `book-panel` after the result panel (`IWA Panel` + `MWP Result Panel`) with `IWA Result H2`, `IWA Result Sub`, an `IWA CTA Row` of phone/email links, the moved "No pressure" note and the booking form (its `hidden` attribute removed). `cta-send` relabelled "Get this assessment by email". `mwp-adv-book-reveal` embed deleted; prefs, engine, dock and next-top embeds updated from `src/`.
- Removed the "What's driving your estimate" heading and `data-mwp="drivers"` list from the result panel, because they repeated the summary box. No code change: the engine skips the list when the element is missing.
- New class `IWA Question Row` (flex, space-between, centred, 1.5rem gap, 2rem bottom margin). `IWA Question` bottom margin moved to the row (now 0). Six rows added, one per stage, each holding the heading and an `IWA Btn` + `IWA Btn Primary` link with `data-mwp="next-top"`. New embed `mwp-adv-next-top`.
- New caveat lines, "Final price depends on scope and design revisions." (class `IWA Est Note`): `data-mwp="est-caveat"` under the running figure and `data-mwp="big-est-caveat"` under the final estimate. `dock.css` hides `est-caveat` in the collapsed mobile dock.
- Collapsed mobile dock: the dotted `IWA Est` top border is hidden (`dock.css`) and comes back when the dock is expanded, above the total.
- `Estimate Intro`: `min-height: 100svh`. `IWA Progress Wrapper`: fixed at the bottom (Michael's design).
- `IWA Progress Wrapper` element: new attribute `data-mwp="progress-wrap"`.
- New embed `mwp-adv-start`, until the page moves to the CDN.

## v1.0.0 — 2026-09-21

First release as a standalone repo. The code moved out of the Webflow page's inline embeds.

### Added
- **Build & distribution**: `src/` → `dist/mwp-estimate(.min).js|css` via esbuild, served through jsDelivr. The bundle runs on DOM ready and guards against loading twice.
- **Prefs overrides**: `window.MWP_PREFS` set on the page now shallow-merges over the bundled defaults.
- **Lower-end tips** (`tips.js`): tips on the result screen for keeping costs down, chosen from the visitor's answers.
- **Smoke test**: jsdom test against a minimal copy of the markup.

### Changed
- **Running figure** starts at £0 and shows £500 (`startFigure`) after any stage 1 answer. It's replaced by the real range once a website size is chosen. Totals from stage 2 onward are unchanged.
- **Mobile dock**: compact tiles hidden in the collapsed dock (`mwp-dock-tiles` → `display: none` at Mobile), so it's just the total and Breakdown toggle. The question panel clears the dock with `margin-bottom: 110px` (was `padding-bottom: 170px`).
- **Mobile Back/Next**: `IWA Nav` no longer translates down 100% at Mobile, so the buttons sit inside the panel instead of on top of the dock.

### Webflow-side changes shipped alongside
- `mwp-dock-tiles` class: `display: none` at Mobile.
- `IWA Nav` class: `transform: translate(0px, 0px)` at Mobile.
- New elements: `data-mwp="tips"` block containing `tips-h` (IWA Eyebrow) and `tips-list`.
