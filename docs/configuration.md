# Configuration (`window.MWP_PREFS`)

Defaults ship in the bundle (`src/js/prefs.js`). A page can override any **top-level key** by defining `window.MWP_PREFS` **before** the bundle loads:

```html
<script>
  window.MWP_PREFS = {
    startFigure: 500,
  };
</script>
```

The merge is **shallow**: `Object.assign(defaults, yourPrefs)`. If you override a key that holds an object or array (`contentMatrix`, `collectionPrice` and so on), pass the **whole** value, because it replaces the default completely.

Use page overrides for quick tweaks and testing. When a change should stick, update `prefs.js` and cut a release.

## Keys

| Key | Default | What it does |
| --- | --- | --- |
| `behaviour.requireNext` | `true` | `false` moves on automatically after a single-choice answer (after `autoAdvanceMs`). |
| `behaviour.autoAdvanceMs` | `550` | Delay before auto-advancing. |
| `behaviour.previewOnHover` / `previewOnFocus` | `true` | Preview bars and figure on hover or keyboard focus. |
| `behaviour.clearOnBack` | `true` | Going Back clears answers from that stage onward. |
| `behaviour.respectReducedMotion` | `true` | Reserved. Reduced motion is handled in CSS. |
| `rounding.minDownTo` / `maxUpTo` | `50` / `50` | Rounding for the total range. |
| `startFigure` | `500` | Figure shown after a stage 1 answer, before a size is chosen. |
| `showPrices` | `true` | Shows what each answer costs at the right of its row, on desktop (992px and up). |
| `priceLabels` | `{ none: 'No extra cost', upTo: 'Up to', consult: 'Let’s talk' }` | Wording for those prices. Pass all three. |
| `scrollOnNext` | `'(max-width: 991px), (max-height: 800px)'` | Media query. When it matches (tablet, mobile, short screens), moving to the next stage scrolls the progress bar to the top of the viewport, below the navbar. Set `'none'` to turn it off. |
| `hideBackOnLast` | `false` | `true` hides the page's Back button on the last stage. The bar's Back (tablet and mobile) still works. |
| `graphScale` | `null` | `null` = each bar's 100% is that category's highest possible max. Or pass `{ website: 8000, … }`. |
| `currency.symbol` / `locale` | `'£'` / `'en-GB'` | Money formatting. |
| `categories` | 5 entries | Keys and labels for the bars and drivers. The keys must stay `website`, `brand`, `content`, `assets`, `func`. |
| `contentMatrix` | see [pricing](pricing-model.md) | Content cost by size × content state. |
| `collectionPrice` | `[0, 250]` | What each collection feature costs, before the size multiplier. |
| `bespokeNote` | copy | Note shown under the running figure when a consultation feature is selected. |
| `stageLabels` | 6 labels | "Step n of 6 — label". |
| `stageGraph.heading` / `.sub` | copy | Graph heading and sub while the questions are being answered. |

## Copy that isn't in prefs (yet)

These strings are hard-coded. Change them in the source and cut a release:

- Dock "Breakdown" / "Less detail" and the mobile bar's "Get in touch". The form, its button and the phone / email links are Webflow content.

Moving these into prefs would make a full copy pass possible without releases. It's a good candidate for 1.1.
