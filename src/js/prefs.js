/* MWP Assessment — default SETTINGS.
 *
 * These are the defaults shipped in the bundle. A page can override any
 * top-level key by defining window.MWP_PREFS in an inline embed that runs
 * before the bundle, e.g.
 *
 *   <script>window.MWP_PREFS = { startFigure: 750, links: { bookingUrl: '/book', sendAssessmentMode: 'form' } };</script>
 *
 * Overrides are shallow: a key you supply replaces the default for that key
 * entirely (so pass the whole `links` object, not just one property of it).
 */
(function () {
  'use strict';
  var DEFAULTS = {
    behaviour: { requireNext: true, autoAdvanceMs: 550, respectReducedMotion: true, previewOnHover: true, previewOnFocus: true, clearOnBack: true },
    rounding: { minDownTo: 250, maxUpTo: 500 },
    /* Running figure shown once a stage-1 answer is picked, before stage 2 prices the build. */
    startFigure: 500,
    /* What each answer costs, shown at the right of its row on desktop (992px and up). */
    showPrices: true,
    priceLabels: { none: 'No extra cost', upTo: 'Up to', consult: 'Let’s talk' },
    /* true = hide the page's Back button on the last stage (the bar's Back still works). */
    hideBackOnLast: false,
    /* Screens where Next scrolls the progress bar to the top (next-top.js). */
    scrollOnNext: '(max-width: 991px), (max-height: 800px)',
    graphScale: null /* null = auto per-category ceiling; or {website:8000,brand:900,content:1800,assets:1200,func:3750} */,
    currency: { symbol: '£', locale: 'en-GB' },
    categories: [
      { key: 'website', label: 'Website' },
      { key: 'brand', label: 'Brand' },
      { key: 'content', label: 'Content' },
      { key: 'assets', label: 'Visual Assets' },
      { key: 'func', label: 'Functionality' },
    ],
    /* Content cost by site size. "some" = content exists, we need help refining it;
       "help" = we need help writing it. "everything" costs nothing. */
    contentMatrix: {
      small: { everything: [0, 0], some: [150, 350], help: [350, 700] },
      medium: { everything: [0, 0], some: [350, 500], help: [500, 1000] },
      large: { everything: [0, 0], some: [500, 1000], help: [750, 1500] },
      notsure: { everything: [0, 0], some: [150, 350], help: [350, 700] },
    },
    /* Features marked data-size-scale are multiplied by the website size chosen at stage 2.
       "Not sure" and no size use 1. Forms and CRM use fixed per-size prices (data-feature-small/-medium/-large) instead. */
    featureSizeScale: { small: 1, medium: 1.25, large: 1.5, notsure: 1 },
    cmsBands: [
      { upTo: 1, range: [0, 250] },
      { upTo: 2, range: [250, 500] },
      { upTo: 3, range: [500, 750] },
      { upTo: 99, range: [750, 1250] },
    ],
    bespokeNote: 'Your project includes bespoke functionality, so part of the estimate needs a short discovery conversation before it can be priced accurately.',
    stageLabels: ['Your project', 'Your website', 'Your brand', 'Your content', 'Your visual assets', 'Your features'],
    /* Side panel while the questions are being answered. */
    stageGraph: { heading: 'What’s shaping your estimate', sub: 'Answer the questions, the price updates as you go' },
  };
  window.MWP_PREFS = Object.assign(DEFAULTS, window.MWP_PREFS || {});
})();
