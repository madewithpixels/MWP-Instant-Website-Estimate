# Markup contract

The scripts find everything through `data-*` attributes inside **one root element**:

```html
<section id="mwp-adv"> … </section>
```

Webflow class names (`IWA Panel`, `IWA Option`, `mwp-dock-tiles` and so on) are **only for styling**. You can rename them without touching this repo. The attributes below are the contract. If you rename or remove one, the matching feature stops working and nothing reports an error.

"Required" means the core flow breaks without it. "Optional" features skip themselves when their element is missing.

## Stages and options

| Attribute | On | Required | Notes |
| --- | --- | --- | --- |
| `data-stage="<id>"` | stage wrapper | ✔ | Order in the DOM = step order. The engine expects these ids: `project_type`, `website_size`, `brand_state`, `content_state`, `visual_assets`, `features`. |
| `data-select="single\|multi"` | stage wrapper | ✔ | Single stages must be answered before Next; multi stages can be skipped. |
| `data-cat="website\|brand\|content\|assets\|func"` | stage wrapper | – | Descriptive only. |
| `data-active="true\|false"` | stage wrapper | – | Set by the engine. Stages are shown and hidden with inline `display`, so all of them stay visible in the Designer. |
| `data-answer-id="<id>"` | option (link / button) | ✔ | Clickable, and responds to Space and Enter. The engine sets `aria-pressed` (single) or `aria-checked` (multi) and the `.is-selected` class. |
| Answer ids | – | ✔ | These ids drive prices, so keep them. `project_type`: `new-site`, `redesign`, `improvement`, `wider-support`. `website_size`: `small`, `medium`, `large`, `notsure`. `brand_state`: `established`, `logo-only`, `brand-help`. `content_state`: `everything`, `some`, `help`. `visual_assets`: `pro`, `some-imagery`, `little`. `features`: `blog`, `portfolio`, `services`, `downloads`, `events`, `testimonials`, `team`, `adv-forms`, `booking`, `crm`, `ecom`, `ai`, `bespoke`, `social`. Labels and descriptions are Webflow text and can change freely. |
| `data-label` | option | ✔ | Text used in the summary paragraph when a feature has no entry in `summary.features`. Falls back to the option's text. |
| `data-result-tags` | option | – | Space-separated tags written to `complexity_tags`. |
| Price attributes | option | – | See [pricing-model.md](pricing-model.md). |

## Navigation & progress

| Attribute | Purpose |
| --- | --- |
| `data-mwp="nav"` | Back/Next row. |
| `data-mwp="back"`, `data-mwp="next"` | Buttons. Next is hidden on the last stage, where the contact form takes over. Next gets `aria-disabled="true"` while the active single-choice stage is unanswered. |
| `data-mwp="q-row"` → `data-mwp="q"` + `data-mwp="next-top"` | Heading row in each stage (class `IWA Question Row`): the question plus an extra Next button lined up with the right edge of the options. `next-top` clicks the main Next and gets the same `aria-disabled` state. Any `next-top` in the last stage is hidden. |
| `data-mwp="progress"` | Gets `aria-valuenow`. |
| `data-mwp="pstep"` | One per stage. Gets `.is-done` / `.is-current`. |
| `data-mwp="stage-label"` | Text is set to "Step n of 6 — …". |
| `data-mwp="progress-wrap"` | Wrapper around the stage label and progress. Sits in the flow at the top of the widget (set its Webflow class, `IWA Progress Wrapper`, to `position: relative`, not fixed). Hidden on tablet and mobile, where the bottom bar replaces it. |

## Tablet and mobile bar (991px and below)

`bar.js` builds `data-mwp="bar"` itself and appends it to `#mwp-adv`; there is nothing to add in Webflow. It needs `next`, `back`, `est-figure` and the `pstep` elements, Once started, at 991px and below, `bar.css` hides `nav` (Back/Next), every `next-top` and `progress-wrap`, and the bar's buttons do their jobs. On the last stage the bar's button reads "Get in touch" and opens the sheet holding the contact form. Optional: a `data-mwp="bar-cta"` link anywhere in the widget is moved into the bar and replaces the bar's Next from the last stage on, so "Get in touch" is styled in Webflow (class `IWA Bar CTA`). Generated hooks: `bar-back`, `bar-est` (opens the breakdown sheet), `bar-est-figure`, `bar-pips` / `bar-pip`, `bar-next`. It also needs `back` for the arrow.

## Live graph (graph column / breakdown sheet)

| Attribute | Purpose |
| --- | --- |
| `data-mwp="graph-col"` | Graph column. Closed by default at 991px and below; opens as a sheet above the bar. Gets `.is-open`. |
| `data-mwp="graph-h"`, `data-mwp="graph-sub"` | Heading and sub. Heading text is set from `stageGraph` in prefs. |
| `data-mwp="bars"` | Bar rows wrapper. Hidden in the collapsed mobile dock. |
| `data-mwp="bar-row"` | One breakdown row (ring, label, figure, choice). Gets `tabindex="0"`; tap or Enter / Space opens its choice bubble, hover and keyboard focus show it too. `.is-open` when tapped. |
| `data-mwp="track"` | Wraps the ring. Its width (Webflow class `IWA Track`) sets the ring's size. |
| `data-fill="<cat>"` | The ring. The engine sets `--mwp-min` and `--mwp-max` (0-100) on it, as a % of the category's scale: a solid arc to the low figure, a lighter arc on to the high one. Ring thickness and track colour: `--mwp-ring-width`, `--mwp-ring-track`. |
| `data-choice="<cat>"` | The visitor's answer for that row. Style it in Webflow as a bubble (absolute, `opacity: 0`); the tool shows it on hover, focus or tap. Empty = not shown. |
| `data-val="<cat>"` | "£a–£b" or "—". |
| `data-mwp="est"` | Total row. Tapping it toggles the dock on mobile. |
| `data-mwp="est-figure"` | Running estimate (£0 → £500 → range). |
| `data-mwp="est-note"` | Bespoke-functionality note. |
| `data-mwp="est-caveat"` | Static line under the running figure ("Final price depends on scope and design revisions."). Edit the copy in Webflow. Hidden in the collapsed mobile dock and shown when it's expanded. |
| `data-mwp="preview-flag"` | Shown while previewing on hover or focus. |
| `data-mwp="dock-hint"`, `data-mwp="dock-chev"` | "Breakdown" / "Less detail" text and chevron. |
| `data-mwp="dock-tiles"`, `data-short="<cat>"` | Compact tiles. Hidden at Mobile since 1.0.0 but still kept up to date. |
| `data-choice="<cat>"` | *Optional.* Shows the chosen answer label per category. |

## Contact (last stage onwards)

There is no assessment screen. From the last question on, everything tagged `data-mwp="contact"` is shown in the graph column under the running total (hidden with `hidden` + inline `display:none` before that).

| Attribute | Purpose |
| --- | --- |
| `data-mwp="contact"` | Put on each block that appears at the end: the form wrapper (Webflow form with Name / Email / Comment and the hidden fields below), and the row holding the phone and email links. Any number of elements may carry it. |
| `data-mwp="contact-h"` | *Optional.* Heading inside the form. |
| `data-mwp="submit"` | The submit trigger inside the form. If the attribute can't be set (a component instance can't take attributes in the Designer), the engine falls back to the first `.instant-quote-btn` in the form, i.e. the Instant Advice Button component. Clicking it validates the form and calls `form.requestSubmit()`, so Webflow handles the submission and redirect as normal. |
| `data-mwp="book-first"` | Field focused when "Get in touch" is used (not on touch screens). |
| Phone / email links | Plain Webflow links (`tel:` / `mailto:`), no script. |

## Hidden form fields

Hidden `<input data-f="…">` fields inside the contact form carry the answers into the Webflow submission. The engine keeps them in sync on every stage change and answer:

`project_type`, `website_size`, `brand_state`, `content_state`, `visual_assets`, `features` (comma-separated), `estimate_min`, `estimate_max`, `complexity_tags`.

(`result_type` and `recommendation` were dropped in v4.0.0.)

## Classes the scripts add

`.mwp-cta-active` (on `#mwp-adv` from the last stage), `.is-selected`, `.is-done`, `.is-current`, `.is-preview`, `.is-open`.

## Elements the scripts add to options

`[data-mwp="opt-price"]` inside each `[data-answer-id]` from step 2 on: what that answer costs (desktop only). `.is-none` when it costs nothing. The option must be a grid with the radio in column 1 and the text in column 2.

## Motion hooks

`motion.css` and `engine.js` set: `data-dir` (`fwd` / `back`) on the widget, `--i` on each `[data-answer-id]`, `est-figure` (and the bar's copy) counts from the old price to the new one: `data-value` holds the text, `aria-label` too. Nothing is needed in Webflow. Variables on the widget: `--mwp-dur`, `--mwp-ease`, `--mwp-shift`, `--mwp-rise`, (each defaults to a Webflow Tuning variable called "Estimate …", css name `--_tuning---estimate-…`), and for the price `--mwp-odo-dur`, `--mwp-odo-h` (digit window height, default 1.15em).
