/*! MWP Instant Website Estimate v4.8.2 | madewithpixels.co.uk | github.com/madewithpixels/MWP-Instant-Website-Estimate */
(function () {
  'use strict';
  if (window.__MWP_ESTIMATE_LOADED__) return;
  window.__MWP_ESTIMATE_LOADED__ = '4.8.2';
  function run() {
/* ---- prefs.js ---- */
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
    rounding: { minDownTo: 50, maxUpTo: 50 },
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
    /* Each collection feature (blog, portfolio, team …) costs this, before featureSizeScale. */
    collectionPrice: [0, 250],
    bespokeNote: 'Your project includes bespoke functionality, so part of the estimate needs a short discovery conversation before it can be priced accurately.',
    stageLabels: ['Your project', 'Your website', 'Your brand', 'Your content', 'Your visual assets', 'Your features'],
    /* Side panel while the questions are being answered. */
    stageGraph: { heading: 'What’s shaping your estimate', sub: 'Answer the questions, the price updates as you go' },
  };
  window.MWP_PREFS = Object.assign(DEFAULTS, window.MWP_PREFS || {});
})();

/* ---- odometer.js ---- */
/* MWP Estimate — price counter.
 * Counts a price from the figure on screen to the new one: £500 -> £1,000 passes
 * through the values in between, never back through zero. Low and high figures
 * count separately. A range appearing after a single figure opens out from that
 * figure, and closes back onto it. A new price arriving mid-count carries on from
 * whatever is showing. The final text is kept in data-value (the engine and the
 * bar read it there) and on the element's aria-label.
 */
(function () {
  'use strict';
  var STEP = 10; /* pounds: keeps the last digit still while counting */
  var NUM = /\d[\d,]*/g;
  function numbers(txt) {
    return (txt.match(NUM) || []).map(function (n) { return +n.replace(/,/g, ''); });
  }
  function fill(tpl, vals) {
    var i = 0;
    return tpl.replace(NUM, function () {
      return String(Math.round(vals[i++] / STEP) * STEP).replace(/\B(?=(\d{3})+$)/g, ',');
    });
  }
  /* --mwp-odo-dur (a css time) wins, then the Webflow Tuning variable (ms), then 450 */
  function duration(el) {
    if (!window.requestAnimationFrame) return 0;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    var cs = window.getComputedStyle(el), own = cs.getPropertyValue('--mwp-odo-dur').trim(), n = parseFloat(own);
    if (!isNaN(n)) return /ms$/.test(own) ? n : n * 1000;
    n = parseFloat(cs.getPropertyValue('--_tuning---estimate-odometer-roll-ms'));
    return isNaN(n) ? 450 : n;
  }
  window.__mwpOdo = function (el, txt) {
    if (!el || el.getAttribute('data-value') === txt) return;
    var st = el.__mwpOdo;
    el.setAttribute('data-value', txt);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', txt);
    if (!st) {
      el.textContent = '';
      st = el.__mwpOdo = { node: document.createElement('span'), vals: [], tpl: '', raf: 0 };
      st.node.setAttribute('data-odo', 'text');
      st.node.setAttribute('aria-hidden', 'true');
      el.appendChild(st.node);
    }
    function show(t) { if (st.node.textContent !== t) st.node.textContent = t; }
    if (st.raf) window.cancelAnimationFrame(st.raf);
    st.raf = 0;
    var to = numbers(txt), from = st.vals.slice(), dur = from.length && to.length ? duration(el) : 0;
    function finish() { st.raf = 0; st.vals = numbers(txt); st.tpl = txt; show(txt); }
    if (!(dur > 0)) return finish();
    /* Same count of figures on both sides: the missing one sits on its neighbour */
    var tpl = to.length >= from.length ? txt : st.tpl;
    while (from.length < to.length) from.push(from[from.length - 1]);
    while (to.length < from.length) to.push(to[to.length - 1]);
    var t0 = null;
    st.raf = window.requestAnimationFrame(function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      if (p >= 1) return finish();
      st.vals = from.map(function (v, i) { return v + (to[i] - v) * e; });
      st.tpl = tpl;
      show(fill(tpl, st.vals));
      st.raf = window.requestAnimationFrame(step);
    });
  };
})();

/* ---- engine.js ---- */
/* MWP Assessment — engine.
 * Reads the stage/option markup inside #mwp-adv, tracks answers, computes the
 * estimate, paints the live graph and, from the last question on, reveals the contact form.
 * Settings come from window.MWP_PREFS (see prefs.js).
 */
(function () {
  'use strict';
  var P = window.MWP_PREFS,
    root = document.getElementById('mwp-adv');
  if (!P || !root) return;
  var $ = function (s, r) {
    return (r || root).querySelector(s);
  };
  var $$ = function (s, r) {
    return [].slice.call((r || root).querySelectorAll(s));
  };
  var T = function (sel, txt) {
    var e = $(sel);
    if (e) e.textContent = txt;
  };
  var NUM = [
    ['data-base-min', 'baseMin'],
    ['data-base-max', 'baseMax'],
    ['data-brand-min', 'brandMin'],
    ['data-brand-max', 'brandMax'],
    ['data-asset-min', 'assetMin'],
    ['data-asset-max', 'assetMax'],
    ['data-content-multiplier', 'contentMultiplier'],
    ['data-cms-count', 'cmsCount'],
    ['data-feature-min', 'featureMin'],
    ['data-feature-max', 'featureMax'],
    ['data-feature-small', 'tierSmall'],
    ['data-feature-medium', 'tierMedium'],
    ['data-feature-large', 'tierLarge'],
  ];
  var STAGES = $$('[data-stage]').map(function (el, i) {
    return {
      step: i + 1,
      id: el.getAttribute('data-stage'),
      el: el,
      select: el.getAttribute('data-select') || 'single',
      cat: el.getAttribute('data-cat') || null,
      options: $$('[data-answer-id]', el).map(function (o) {
        var d = {};
        NUM.forEach(function (p) {
          if (o.hasAttribute(p[0])) d[p[1]] = parseFloat(o.getAttribute(p[0]));
        });
        if (o.hasAttribute('data-size-scale')) d.sizeScale = o.getAttribute('data-size-scale') !== 'false';
        if (o.hasAttribute('data-complexity')) d.complexity = o.getAttribute('data-complexity');
        return { id: o.getAttribute('data-answer-id'), label: o.getAttribute('data-label') || (o.textContent || '').trim(), tags: (o.getAttribute('data-result-tags') || '').split(/\s+/).filter(Boolean), data: d, el: o };
      }),
    };
  });
  /* Answers are buttons, not links. In Webflow they are <a href="#">, and the site's menu
     script (menu-links-off-home.js) turned the one reading "Testimonials" into a link to
     the Home page. With no href nothing can treat an answer as a link. */
  STAGES.forEach(function (st) {
    st.options.forEach(function (o) {
      o.el.removeAttribute('href');
      o.el.removeAttribute('data-r145');
      if (!o.el.hasAttribute('tabindex')) o.el.setAttribute('tabindex', '0');
    });
  });
  function stageById(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
    return null;
  }
  function optData(sid, oid) {
    var st = stageById(sid);
    if (!st) return { data: {}, label: '', tags: [] };
    for (var i = 0; i < st.options.length; i++) if (st.options[i].id === oid) return st.options[i];
    return { data: {}, label: '', tags: [] };
  }
  var LAST = STAGES.length - 1;
  var sel = {};
  STAGES.forEach(function (s) {
    sel[s.id] = s.select === 'multi' ? [] : null;
  });
  var stageIndex = 0;
  function selUpTo(n) {
    var out = {};
    STAGES.forEach(function (s) {
      out[s.id] = s.select === 'multi' ? [] : null;
    });
    for (var i = 0; i <= n && i < STAGES.length; i++) {
      var id = STAGES[i].id;
      out[id] = Array.isArray(sel[id]) ? sel[id].slice() : sel[id];
    }
    return out;
  }
  var money = function (n) {
    return P.currency.symbol + Math.round(n).toLocaleString(P.currency.locale);
  };
  /* "£a–£b", or a single figure when both ends match (e.g. "Not sure" website size) */
  var range = function (a, b) {
    return Math.round(a) === Math.round(b) ? money(a) : money(a) + '–' + money(b);
  };
  var roundMin = function (n) {
    return Math.floor(n / P.rounding.minDownTo) * P.rounding.minDownTo;
  };
  var roundMax = function (n) {
    return Math.ceil(n / P.rounding.maxUpTo) * P.rounding.maxUpTo;
  };
  /* Running figure starts at £0; any stage-1 answer puts P.startFigure (default £500)
     on the Website bar until stage 2 prices the build. Totals from stage 2 on are unaffected. */
  var START = P.startFigure != null ? P.startFigure : 500;
  /* What one feature costs at a website size, rounded outwards to £50. Collections
     (data-cms-count) use P.collectionPrice each; options marked data-size-scale are
     multiplied by P.featureSizeScale[size]; options with data-feature-small/-medium/-large
     are fixed per-size prices. No size yet, or "Not sure", uses the small figures. */
  function featurePrice(d, size) {
    var STEP = 50, tier = d[size === 'medium' ? 'tierMedium' : size === 'large' ? 'tierLarge' : 'tierSmall'];
    if (tier != null) return [tier, tier];
    var k = d.sizeScale ? (P.featureSizeScale && P.featureSizeScale[size]) || 1 : 1,
      n = d.cmsCount || 0,
      lo = n * P.collectionPrice[0] + (d.featureMin || 0),
      hi = n * P.collectionPrice[1] + (d.featureMax || 0);
    return [Math.floor((lo * k) / STEP) * STEP, Math.ceil((hi * k) / STEP) * STEP];
  }
  function compute(s) {
    var cat = { website: [0, 0], brand: [0, 0], content: [0, 0], assets: [0, 0], func: [0, 0] },
      tags = [],
      consult = false;
    if (s.website_size) {
      var b = optData('website_size', s.website_size).data;
      cat.website = [b.baseMin || 0, b.baseMax || 0];
    } else if (s.project_type) {
      cat.website = [START, START];
    }
    if (s.brand_state) {
      var br = optData('brand_state', s.brand_state);
      cat.brand = [br.data.brandMin || 0, br.data.brandMax || 0];
      tags = tags.concat(br.tags || []);
    }
    if (s.website_size && s.content_state) {
      var row = P.contentMatrix[s.website_size] || P.contentMatrix.notsure;
      var c = row[s.content_state] || [0, 0];
      cat.content = [c[0], c[1]];
    }
    if (s.visual_assets) {
      var a = optData('visual_assets', s.visual_assets).data;
      cat.assets = [a.assetMin || 0, a.assetMax || 0];
    }
    /* Every feature adds the price on its button (featurePrice), so the total always
       moves by the figure shown. */
    var fMin = 0,
      fMax = 0;
    (s.features || []).forEach(function (fid) {
      var o = optData('features', fid),
        fp = featurePrice(o.data || {}, s.website_size);
      fMin += fp[0];
      fMax += fp[1];
      if ((o.data || {}).complexity === 'consultation') consult = true;
      tags = tags.concat(o.tags || []);
    });
    cat.func = [fMin, fMax];
    var tMin = 0,
      tMax = 0;
    Object.keys(cat).forEach(function (k) {
      tMin += cat[k][0];
      tMax += cat[k][1];
    });
    return { cat: cat, totalMin: tMin, totalMax: tMax, roundedMin: roundMin(tMin), roundedMax: roundMax(tMax), tags: tags, consult: consult, started: !!s.project_type };
  }
  function autoScale() {
    var TOPMULT = Math.max.apply(null, [1].concat(Object.keys(P.featureSizeScale || {}).map(function (k) { return P.featureSizeScale[k]; })));
    var sc = {}, coll = 0;
    P.categories.forEach(function (c) {
      sc[c.key] = 0;
    });
    STAGES.forEach(function (st) {
      st.options.forEach(function (o) {
        var d = o.data || {};
        if ('baseMax' in d) sc.website = Math.max(sc.website, d.baseMax);
        if ('brandMax' in d) sc.brand = Math.max(sc.brand, d.brandMax);
        if ('assetMax' in d) sc.assets = Math.max(sc.assets, d.assetMax);
        if ('featureMax' in d) sc._feat = Math.max(sc._feat || 0, d.featureMax * (d.sizeScale ? TOPMULT : 1));
        if (d.cmsCount) coll += featurePrice(d, 'large')[1];
        ['tierSmall', 'tierMedium', 'tierLarge'].forEach(function (t) {
          if (t in d) sc._feat = Math.max(sc._feat || 0, d[t]);
        });
      });
    });
    Object.keys(P.contentMatrix).forEach(function (z) {
      Object.keys(P.contentMatrix[z]).forEach(function (k) {
        sc.content = Math.max(sc.content, P.contentMatrix[z][k][1]);
      });
    });
    sc.func = coll + (sc._feat || 0);
    delete sc._feat;
    return sc;
  }
  var SCALE = Object.assign(autoScale(), P.graphScale || {});
  var committed = compute(sel);
  function paint(r, pv) {
    P.categories.forEach(function (c) {
      var lo = r.cat[c.key][0],
        hi = r.cat[c.key][1],
        scv = SCALE[c.key] || 1;
      /* The ring: a solid arc up to the low figure, a lighter arc on to the high one,
         both as a % of the category's scale. Any spend shows at least a sliver. */
      var maxPct = hi > 0 ? Math.max(3, Math.min(100, (hi / scv) * 100)) : 0,
        minPct = Math.min(maxPct, Math.max(0, (lo / scv) * 100));
      var fill = $('[data-fill="' + c.key + '"]'),
        val = $('[data-val="' + c.key + '"]');
      if (fill) {
        fill.style.setProperty('--mwp-min', minPct.toFixed(2));
        fill.style.setProperty('--mwp-max', maxPct.toFixed(2));
        fill.classList.toggle('is-preview', !!pv);
      }
      if (val) val.textContent = r.cat[c.key][1] ? range(r.cat[c.key][0], r.cat[c.key][1]) : '—';
    });
    var pf = $('[data-mwp="preview-flag"]');
    if (pf) pf.hidden = !pv;
    var fig = $('[data-mwp="est-figure"]'),
      note = $('[data-mwp="est-note"]');
    if (r.totalMax <= 0) {
      if (fig) window.__mwpOdo(fig, money(r.started ? START : 0));
      if (note) note.textContent = '';
      return;
    }
    if (fig) {
      var txt = range(r.roundedMin, r.roundedMax);
      window.__mwpOdo(fig, txt);
    }
    if (note) note.textContent = r.consult ? P.bespokeNote : '';
  }
  var CAT_STAGE = { website: 'website_size', brand: 'brand_state', content: 'content_state', assets: 'visual_assets' };
  function updateChoices(s) {
    P.categories.forEach(function (c) {
      var el = $('[data-choice="' + c.key + '"]');
      if (!el) return;
      if (c.key === 'func') {
        el.textContent = (s.features || [])
          .map(function (id) {
            return optData('features', id).label;
          })
          .filter(Boolean)
          .join(', ');
      } else {
        var id = s[CAT_STAGE[c.key]];
        var txt = id ? optData(CAT_STAGE[c.key], id).label || '' : '';
        /* Before a size is chosen, the Website row shows the stage-1 answer */
        if (!txt && c.key === 'website' && s.project_type) txt = optData('project_type', s.project_type).label || '';
        el.textContent = txt;
      }
    });
  }
  /* What each answer costs, at the right of its row (desktop only, see prices.css). Follows the
     website size chosen. A price that can be nothing shows as "Up to". Stage 1 has no prices. */
  function priceText(stage, o) {
    var L = P.priceLabels, d = o.data, size = sel.website_size;
    var add = function (p) { return p[1] <= 0 ? L.none : p[0] <= 0 ? L.upTo + ' ' + money(p[1]) : '+' + range(p[0], p[1]); };
    if (stage === 'website_size') return range(d.baseMin || 0, d.baseMax || 0);
    if (stage === 'brand_state') return add([d.brandMin || 0, d.brandMax || 0]);
    if (stage === 'visual_assets') return add([d.assetMin || 0, d.assetMax || 0]);
    if (stage === 'content_state') {
      return add((P.contentMatrix[size] || P.contentMatrix.notsure)[o.id] || [0, 0]);
    }
    if (stage === 'features') return d.complexity === 'consultation' ? L.consult : add(featurePrice(d, size));
    return '';
  }
  function paintPrices() {
    if (!P.showPrices) return;
    STAGES.forEach(function (st) {
      st.options.forEach(function (o) {
        var txt = priceText(st.id, o), el = o.priceEl;
        if (!txt) return;
        if (!el) {
          el = o.priceEl = document.createElement('span');
          el.setAttribute('data-mwp', 'opt-price');
          o.el.appendChild(el);
        }
        if (el.textContent !== txt) el.textContent = txt;
        el.classList.toggle('is-none', txt === P.priceLabels.none);
      });
    });
  }
  function refreshOptStates() {
    paintPrices();
    $$('[data-answer-id]').forEach(function (btn) {
      var stEl = btn.closest('[data-stage]');
      if (!stEl) return;
      var st = stageById(stEl.getAttribute('data-stage')),
        id = btn.getAttribute('data-answer-id');
      var on = st.select === 'multi' ? sel[st.id].indexOf(id) > -1 : sel[st.id] === id;
      if (st.select === 'multi') btn.setAttribute('aria-checked', on ? 'true' : 'false');
      else btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('is-selected', on);
    });
  }
  function commit() {
    committed = compute(selUpTo(stageIndex));
    paint(committed, false);
    updateChoices(selUpTo(stageIndex));
    syncForm();
    updateNav();
  }
  function activate(btn) {
    var stEl = btn.closest('[data-stage]');
    var st = stageById(stEl.getAttribute('data-stage')),
      id = btn.getAttribute('data-answer-id');
    if (st.select === 'multi') {
      var arr = sel[st.id],
        k = arr.indexOf(id);
      if (k > -1) arr.splice(k, 1);
      else arr.push(id);
    } else {
      sel[st.id] = sel[st.id] === id ? null : id;
    }
    refreshOptStates();
    commit();
    if (st.select === 'single' && !P.behaviour.requireNext && sel[st.id]) setTimeout(next, P.behaviour.autoAdvanceMs);
  }
  function preview(btn) {
    if (!(P.behaviour.previewOnHover || P.behaviour.previewOnFocus)) return;
    var stEl = btn.closest('[data-stage]');
    var st = stageById(stEl.getAttribute('data-stage')),
      id = btn.getAttribute('data-answer-id');
    var trial = selUpTo(stageIndex);
    if (st.select === 'multi') {
      var arr = trial[st.id],
        k = arr.indexOf(id);
      if (k > -1) arr.splice(k, 1);
      else arr.push(id);
    } else {
      trial[st.id] = id;
    }
    paint(compute(trial), true);
    updateChoices(trial);
  }
  function unpreview() {
    paint(committed, false);
    updateChoices(selUpTo(stageIndex));
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-answer-id]');
    if (b) {
      e.preventDefault();
      activate(b);
    }
  });
  root.addEventListener('mouseover', function (e) {
    var b = e.target.closest('[data-answer-id]');
    if (b) preview(b);
  });
  root.addEventListener('mouseout', function (e) {
    var b = e.target.closest('[data-answer-id]');
    if (b) unpreview();
  });
  root.addEventListener('focusin', function (e) {
    var b = e.target.closest('[data-answer-id]');
    if (b && P.behaviour.previewOnFocus) preview(b);
  });
  root.addEventListener('focusout', function (e) {
    var b = e.target.closest('[data-answer-id]');
    if (b) unpreview();
  });
  root.addEventListener('keydown', function (e) {
    var b = e.target.closest('[data-answer-id]');
    if (!b) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      activate(b);
    }
  });
  var backBtn = $('[data-mwp="back"]'),
    nextBtn = $('[data-mwp="next"]'),
    navEl = $('[data-mwp="nav"]');
  var psteps = $$('[data-mwp="pstep"]'),
    progEl = $('[data-mwp="progress"]');
  /* End of the journey. From the last question on, every [data-mwp="contact"] element
     (the in-box form, the phone / email row) is shown under the running total. The
     form's own submit goes through [data-mwp="submit"] (or the Instant Advice Button). */
  var contactEls = $$('[data-mwp="contact"]'),
    form = $('form', contactEls[0] || root) || $('form');
  var submitBtn = $('[data-mwp="submit"]') || (form && $('.instant-quote-btn', form));
  var dockEl = $('[data-mwp="graph-col"]');
  function show(el, on) {
    if (!el) return;
    el.style.display = on ? '' : 'none';
  }
  /* Motion: respects the visitor's reduced-motion setting (and the pref that follows it). */
  function calm() {
    return !!(P.behaviour.respectReducedMotion && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  /* Each option gets its position in its stage, so CSS can stagger them in (--i). */
  STAGES.forEach(function (st) {
    $$('[data-answer-id]', st.el).forEach(function (o, i) {
      o.style.setProperty('--i', i);
    });
  });
  /* FLIP: after the layout above an element changes, glide it from where it was. */
  function tuned(name, dflt) {
    var v = parseFloat(window.getComputedStyle(root).getPropertyValue(name));
    return isNaN(v) ? dflt : v;
  }
  function glide(el, y0) {
    if (!el || y0 == null || !el.animate || calm()) return;
    var y1 = el.getBoundingClientRect().top - dockEl.getBoundingClientRect().top;
    var d = y0 - y1;
    if (Math.abs(d) < 2) return;
    el.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: tuned('--_tuning---estimate-summary-glide-ms', 600), easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' });
  }
  function setContact(on) {
    root.classList.toggle('mwp-cta-active', on);
    contactEls.forEach(function (el) {
      if (on) el.removeAttribute('hidden');
      show(el, on);
    });
  }
  /* "Get in touch": open the sheet on small screens and focus the first field. */
  function getInTouch() {
    if (dockEl && window.matchMedia && window.matchMedia('(max-width: 991px)').matches) dockEl.classList.add('is-open');
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
    var i = form && (form.querySelector('[data-mwp="book-first"]') || form.querySelector('input:not([type=hidden]),textarea'));
    if (!i) return;
    try {
      i.focus({ preventScroll: true });
    } catch (e) {
      i.focus();
    }
  }
  if (submitBtn && form)
    submitBtn.addEventListener('click', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      syncForm();
      if (!form.checkValidity()) {
        if (form.reportValidity) form.reportValidity();
        return;
      }
      if (form.requestSubmit) form.requestSubmit();
      else form.submit();
    });
  /* The last stage moves on through the summary box, so its Next buttons go */
  if (STAGES[LAST])
    $$('[data-mwp="next-top"]', STAGES[LAST].el).forEach(function (b) {
      show(b, false);
    });
  function stageComplete(n) {
    var s = STAGES[n];
    if (!s) return true;
    if (s.select === 'multi') return true;
    return !!sel[s.id];
  }
  function updateNav() {
    if (backBtn) {
      backBtn.disabled = stageIndex === 0;
      if (P.hideBackOnLast) show(backBtn, stageIndex !== LAST);
    }
    if (nextBtn) {
      show(nextBtn, stageIndex !== LAST);
      nextBtn.disabled = !stageComplete(stageIndex);
    }
  }
  function showStage(n) {
    var barsEl = $('[data-mwp="bars"]');
    var y0 = barsEl && dockEl && dockEl.offsetParent ? barsEl.getBoundingClientRect().top - dockEl.getBoundingClientRect().top : null;
    root.setAttribute('data-dir', typeof stageIndex === 'number' && n < stageIndex ? 'back' : 'fwd');
    stageIndex = n;
    STAGES.forEach(function (s, i) {
      var on = i === n;
      s.el.setAttribute('data-active', on ? 'true' : 'false');
      s.el.style.display = on ? '' : 'none';
    });
    setContact(n === LAST);
    if (navEl) navEl.style.display = 'flex';
    psteps.forEach(function (d, i) {
      d.classList.toggle('is-done', i < n);
      d.classList.toggle('is-current', i === n);
    });
    if (progEl) progEl.setAttribute('aria-valuenow', n + 1);
    T('[data-mwp="stage-label"]', 'Step ' + (n + 1) + ' of ' + STAGES.length + ' — ' + P.stageLabels[n]);
    committed = compute(selUpTo(n));
    paint(committed, false);
    updateChoices(selUpTo(n));
    syncForm();
    updateNav();
    T('[data-mwp="graph-h"]', P.stageGraph.heading);
    T('[data-mwp="graph-sub"]', P.stageGraph.sub);
    glide(barsEl, y0);
  }
  function next() {
    if (!stageComplete(stageIndex)) return;
    if (stageIndex < LAST) showStage(stageIndex + 1);
    else getInTouch();
  }
  function back() {
    if (stageIndex <= 0) return;
    var n = stageIndex - 1;
    if (P.behaviour.clearOnBack) {
      for (var i = n; i < STAGES.length; i++) {
        var s = STAGES[i];
        sel[s.id] = s.select === 'multi' ? [] : null;
      }
      refreshOptStates();
    }
    showStage(n);
  }
  if (nextBtn)
    nextBtn.addEventListener('click', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      next();
    });
  if (backBtn)
    backBtn.addEventListener('click', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      back();
    });
  function syncForm() {
    var r = compute(sel);
    var set = function (k, v) {
      var el = $('[data-f="' + k + '"]');
      if (el) el.value = v;
    };
    set('project_type', sel.project_type || '');
    set('brand_state', sel.brand_state || '');
    set('website_size', sel.website_size || '');
    set('content_state', sel.content_state || '');
    set('visual_assets', sel.visual_assets || '');
    set('features', (sel.features || []).join(', '));
    set('estimate_min', r.roundedMin);
    set('estimate_max', r.roundedMax);
    set('complexity_tags', r.tags.join(', '));
  }
  refreshOptStates();
  paint(committed, false);
  updateChoices(sel);
  showStage(0);
})();

/* ---- dock.js ---- */
/* MWP Assessment — estimate breakdown sheet behaviour.
 * At 991px and below the graph column is a sheet above the bottom bar (bar.js).
 * Tapping the total ([data-mwp="est"]) inside the open sheet closes it; the
 * bar's figure opens it. Both toggle .is-open (bars shown). Also mirrors category
 * values into the compact [data-short] tiles. The engine flags #mwp-adv with
 * .mwp-cta-active from the last question on.
 */
(function () {
  'use strict';
  var root = document.getElementById('mwp-adv');
  if (!root) return;
  var dock = root.querySelector('[data-mwp="graph-col"]');
  var est = root.querySelector('[data-mwp="est"]');
  if (!dock || !est) return;
  var hint = root.querySelector('[data-mwp="dock-hint"]');
  var chev = root.querySelector('[data-mwp="dock-chev"]');
  var isMobile = function () {
    return window.matchMedia('(max-width: 991px)').matches;
  };

  function setOpen(open) {
    dock.classList.toggle('is-open', open);
    if (hint) hint.textContent = open ? 'Less detail' : 'Breakdown';
    if (chev) chev.style.transform = open ? 'rotate(180deg)' : 'none';
  }
  setOpen(false);

  est.addEventListener('click', function (e) {
    if (!isMobile()) return;
    if (e && e.preventDefault) e.preventDefault();
    setOpen(!dock.classList.contains('is-open'));
  });

  /* Mirror the full category values into the compact tile values */
  var KEYS = ['website', 'brand', 'content', 'assets', 'func'];
  var num = function (n) {
    return n >= 1000 ? Math.round(n / 100) / 10 : Math.round(n);
  };
  var suf = function (n) {
    return n >= 1000 ? 'k' : '';
  };
  function shorten(txt) {
    if (!txt) return '—';
    var m = txt.replace(/[,\s]/g, '').match(/\d+(?:\.\d+)?/g);
    if (!m || !m.length) return '—';
    var a = parseFloat(m[0]);
    if (m.length === 1) return '£' + num(a) + suf(a);
    var b = parseFloat(m[1]);
    if (a >= 1000 && b >= 1000) return '£' + num(a) + '–' + num(b) + 'k';
    return '£' + num(a) + suf(a) + '–' + num(b) + suf(b);
  }
  function sync() {
    KEYS.forEach(function (k) {
      var src = root.querySelector('[data-val="' + k + '"]');
      var dst = root.querySelector('[data-short="' + k + '"]');
      if (src && dst) dst.textContent = shorten(src.textContent);
    });
  }
  sync();
  if (window.MutationObserver) {
    var mo = new MutationObserver(sync);
    KEYS.forEach(function (k) {
      var src = root.querySelector('[data-val="' + k + '"]');
      if (src) mo.observe(src, { childList: true, characterData: true, subtree: true });
    });
  }
})();

/* ---- next-top.js ---- */
/* MWP Assessment — extra Next buttons beside each question.
 * Every [data-mwp="next-top"] (one per stage, inside [data-mwp="q-row"]) acts
 * as the main Next button. It clicks [data-mwp="next"], so the engine's rules
 * still apply. Both kinds of Next button get aria-disabled="true" while the
 * active single-choice stage has no answer. On tablet, mobile and short screens
 * moving on scrolls the progress bar to the top of the viewport.
 */
(function () {
  'use strict';
  var root = document.getElementById('mwp-adv');
  if (!root) return;
  var main = root.querySelector('[data-mwp="next"]');
  var tops = [].slice.call(root.querySelectorAll('[data-mwp="next-top"]'));
  if (!main || !tops.length) return;

  tops.forEach(function (b) {
    b.setAttribute('role', 'button');
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (b.getAttribute('aria-disabled') === 'true') return;
      main.click();
    });
  });

  function update() {
    var st = root.querySelector('[data-stage][data-active="true"]');
    var blocked = !!st && (st.getAttribute('data-select') || 'single') === 'single' && !st.querySelector('[data-answer-id].is-selected');
    [main].concat(tops).forEach(function (b) {
      b.setAttribute('aria-disabled', blocked ? 'true' : 'false');
    });
  }
  update();
  if (window.MutationObserver) {
    new MutationObserver(update).observe(root, { subtree: true, attributes: true, attributeFilter: ['data-active', 'aria-pressed'] });
  }

  /* On tablet, mobile and short screens, moving to the next stage scrolls the
     progress bar back to the top of the viewport (below the navbar, using
     #mwp-adv's scroll-margin-top). Media query is MWP_PREFS.scrollOnNext. */
  var P = window.MWP_PREFS || {};
  var MQ = P.scrollOnNext || '(max-width: 991px), (max-height: 800px)';
  var progWrap = root.querySelector('[data-mwp="progress-wrap"]') || root;
  var qcolEl = root.querySelector('[data-mwp="q-col"]');
  /* At 991px and below the progress bar moves into the bottom bar (bar.css)
     once started, so scroll to the question panel instead */
  var target = progWrap;
  function aim() { target = progWrap.offsetParent !== null || !qcolEl ? progWrap : qcolEl; }
  var activeKey = function () {
    var st = root.querySelector('[data-stage][data-active="true"]');
    return st ? st.getAttribute('data-stage') : 'result';
  };
  var before = null;
  main.addEventListener('click', function () { before = activeKey(); aim(); }, true);
  main.addEventListener('click', function () {
    var moved = before !== null && activeKey() !== before;
    before = null;
    if (!moved || !(window.matchMedia && window.matchMedia(MQ).matches)) return;
    var off = parseFloat(getComputedStyle(root).scrollMarginTop) || 0;
    var to = Math.max(0, window.pageYOffset + target.getBoundingClientRect().top - off);
    if (Math.abs(to - window.pageYOffset) > 8) smoothTo(to);
  });


  /* Lenis-safe smooth scroll (instant steps) */
  function jump(y) {
    try {
      window.scrollTo({ top: y, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, y);
    }
  }
  function smoothTo(to) {
    var from = window.pageYOffset;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return jump(to);
    var d = Math.min(700, Math.max(350, Math.abs(to - from) * 0.5)),
      t0 = null,
      done = false;
    function stop() {
      done = true;
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
    }
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    function step(t) {
      if (done) return;
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / d),
        e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      jump(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
      else stop();
    }
    requestAnimationFrame(step);
    setTimeout(function () {
      if (!done) {
        stop();
        jump(to);
      }
    }, d + 300);
  }
})();

/* ---- bar.js ---- */
/* MWP Assessment — tablet and mobile sticky bottom bar (991px and below).
 * Builds one fixed bar from three things the visitor otherwise has to hunt for:
 *   [Back arrow]  [estimated investment]  [Next]
 * with the step 1–6 marker as a segmented strip along the bar's top edge.
 * Everything in it is a mirror of the real elements, so the engine keeps full
 * control: the figure copies [data-mwp="est-figure"], the pips copy the
 * [data-mwp="pstep"] states, and the button clicks the real Next (or, from the
 * last stage on, "Get in touch", which opens the sheet holding the contact form).
 * "Get in touch" can be a Designer element, [data-mwp="bar-cta"] (any element
 * inside the widget): it is moved into the bar for the last stage so its look
 * is edited in Webflow. Without one the bar's own button changes its label.
 * Tapping the figure opens or closes the breakdown sheet (.is-open on the
 * graph column). At 767px and below the breakdown is gone, so the figure only
 * works as the sheet's close control on the contact stage. Styling is in bar.css; the button carries the shared
 * IWA Btn classes, so it matches the Webflow buttons.
 */
(function () {
  'use strict';
  var root = document.getElementById('mwp-adv');
  if (!root) return;
  var main = root.querySelector('[data-mwp="next"]');
  var back = root.querySelector('[data-mwp="back"]');
  var fig = root.querySelector('[data-mwp="est-figure"]');
  var dock = root.querySelector('[data-mwp="graph-col"]');
  if (!main || !fig) return;
  var psteps = [].slice.call(root.querySelectorAll('[data-mwp="pstep"]'));

  var bar = document.createElement('div');
  bar.setAttribute('data-mwp', 'bar');
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Your estimate and progress');
  var pips = psteps.map(function () { return '<span data-mwp="bar-pip"></span>'; }).join('');
  bar.innerHTML =
    '<a href="#" role="button" aria-label="Back" class="iwa-btn iwa-btn-ghost" data-mwp="bar-back">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' +
    '</a>' +
    '<button type="button" data-mwp="bar-est" aria-expanded="false">' +
      '<span data-mwp="bar-est-label">Estimated investment</span>' +
      '<span data-mwp="bar-est-figure"></span>' +
    '</button>' +
    '<span data-mwp="bar-pips" role="progressbar" aria-valuemin="1" aria-valuemax="' + psteps.length + '" aria-label="Progress">' + pips + '</span>' +
    '<a href="#" role="button" class="iwa-btn iwa-btn-primary" data-mwp="bar-next">Next</a>';
  root.appendChild(bar);

  /* Designer-owned "Get in touch": adopt it into the bar next to Next */
  var cta = root.querySelector('[data-mwp="bar-cta"]');
  if (cta) {
    cta.removeAttribute('hidden');
    bar.appendChild(cta);
    cta.hidden = true;
  }
  var phone = function () { return window.matchMedia('(max-width: 767px)').matches; };

  var q = function (s) { return bar.querySelector(s); };
  var barEst = q('[data-mwp="bar-est"]'),
    barFig = q('[data-mwp="bar-est-figure"]'),
    barBack = q('[data-mwp="bar-back"]'),
    barPips = [].slice.call(bar.querySelectorAll('[data-mwp="bar-pip"]')),
    barPipsEl = q('[data-mwp="bar-pips"]'),
    barNext = q('[data-mwp="bar-next"]');

  /* The button's job depends on where the visitor is: Next during the
     questions, then "Get in touch" (engine adds .mwp-cta-active) which opens the
     sheet with the contact form. */
  function contact() { return root.classList.contains('mwp-cta-active'); }

  /* Upright tablets: the sheet starts under the nav, so the page goes to the top
     to put its heading behind the sheet, and back where it was on closing. */
  var pageY = null;
  function jump(y) {
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }
  function pageUnderSheet(on) {
    if (on && window.matchMedia('(min-width: 768px) and (max-width: 991px) and (orientation: portrait)').matches) {
      pageY = window.scrollY;
      jump(0);
    } else if (!on && pageY !== null) {
      jump(pageY);
      pageY = null;
    }
  }

  /* Only write when something changed: the observer below watches the whole
     widget, bar included, so an unconditional write would retrigger sync(). */
  function setText(el, v) { if (el.textContent !== v) el.textContent = v; }
  function setAttr(el, k, v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
  function sync() {
    window.__mwpOdo(barFig, fig.getAttribute('data-value') || fig.textContent);
    var n = -1;
    psteps.forEach(function (p, i) {
      var done = p.classList.contains('is-done'), cur = p.classList.contains('is-current');
      var c = done ? 'is-done' : cur ? 'is-current' : '';
      if (barPips[i].className !== c) barPips[i].className = c;
      if (cur) n = i + 1;
    });
    setAttr(barPipsEl, 'aria-valuenow', String(Math.max(n, 1)));
    setAttr(barPipsEl, 'aria-valuetext', 'Step ' + Math.max(n, 1) + ' of ' + psteps.length);
    setAttr(barBack, 'aria-disabled', back && !back.disabled && back.getAttribute('aria-disabled') !== 'true' ? 'false' : 'true');
    var open = !!dock && dock.classList.contains('is-open');
    if (cta) {
      /* Next during the questions, the Designer button from the last stage on */
      if (barNext.hidden !== contact()) barNext.hidden = contact();
      if (cta.hidden !== !contact()) cta.hidden = !contact();
    } else {
      setText(barNext, contact() ? 'Get in touch' : 'Next');
    }
    setAttr(barNext, 'aria-disabled', !contact() && main.getAttribute('aria-disabled') === 'true' ? 'true' : 'false');
    setAttr(barEst, 'aria-expanded', open ? 'true' : 'false');
    /* The form button is in the open sheet, so the bar doesn't offer it twice */
    var full = open && contact();
    if (bar.classList.contains('is-sheet-open') !== full) {
      bar.classList.toggle('is-sheet-open', full);
      pageUnderSheet(full);
    }
  }

  function openSheet(e) {
    e.preventDefault();
    if (dock) dock.classList.add('is-open');
    sync();
  }
  if (cta) cta.addEventListener('click', openSheet);
  barNext.addEventListener('click', function (e) {
    e.preventDefault();
    if (barNext.getAttribute('aria-disabled') === 'true') return;
    if (contact()) return openSheet(e);
    main.click();
  });
  barBack.addEventListener('click', function (e) {
    e.preventDefault();
    /* Leaving the contact form closes its sheet, so the question is in view */
    if (contact() && dock) dock.classList.remove('is-open');
    if (back && !back.disabled) back.click();
  });
  barEst.addEventListener('click', function () {
    if (!dock) return;
    if (phone() && !contact()) return;
    dock.classList.toggle('is-open');
    sync();
  });

  sync();
  if (window.MutationObserver) {
    var mo = new MutationObserver(sync);
    mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['class', 'style', 'aria-disabled', 'disabled'] });
    mo.observe(fig, { childList: true, characterData: true, subtree: true });
  }
})();

/* ---- touch.js ---- */
/* MWP Assessment — one tap always counts on Back / Next (and the bar's buttons).
 * On touch screens a tap with a little finger drift, or a quick double tap,
 * can be swallowed or doubled by the browser. A single-finger tap that moves
 * under 10px is turned into one click, and a second one inside 450ms is dropped.
 */
(function () {
  'use strict';
  var MOVE = 10,
    GAP = 450,
    sx = 0,
    sy = 0,
    moved = false,
    last = 0;
  function btn(e) {
    return e.target.closest && e.target.closest('[data-mwp="next"],[data-mwp="back"]');
  }
  document.addEventListener('touchstart', function (e) {
    if (!btn(e) || e.touches.length !== 1) return;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    moved = false;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!btn(e) || !e.touches.length) return;
    if (Math.abs(e.touches[0].clientX - sx) > MOVE || Math.abs(e.touches[0].clientY - sy) > MOVE) moved = true;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    var b = btn(e);
    if (!b || moved || !e.cancelable || e.changedTouches.length !== 1) return;
    if (b.getAttribute('aria-disabled') === 'true' || b.disabled) return;
    var now = Date.now();
    if (now - last < GAP) return e.preventDefault();
    last = now;
    e.preventDefault();
    b.click();
  }, { passive: false });
})();

/* ---- rings.js ---- */
/* MWP Assessment — the breakdown rings' choice bubble.
 * Each [data-mwp="bar-row"] holds a ring, its label and figure, and a
 * [data-choice] element with the visitor's answer. The Designer styles that
 * as a bubble (hidden until asked for). It shows on hover and keyboard focus
 * (CSS), and on tap or Enter / Space here: one row open at a time, closed by
 * a tap elsewhere or Escape.
 */
(function () {
  'use strict';
  var root = document.getElementById('mwp-adv');
  if (!root) return;
  var rows = [].slice.call(root.querySelectorAll('[data-mwp="bar-row"]'));
  if (!rows.length) return;
  rows.forEach(function (r) {
    if (!r.hasAttribute('tabindex')) r.setAttribute('tabindex', '0');
  });
  function closeAll(except) {
    rows.forEach(function (r) {
      if (r !== except) r.classList.remove('is-open');
    });
  }
  function rowOf(e) {
    return e.target.closest && e.target.closest('[data-mwp="bar-row"]');
  }
  document.addEventListener('click', function (e) {
    var r = rowOf(e);
    if (!r || rows.indexOf(r) < 0) return closeAll();
    closeAll(r);
    r.classList.toggle('is-open');
  });
  root.addEventListener('keydown', function (e) {
    var r = rowOf(e);
    if (e.key === 'Escape') return closeAll();
    if (!r || e.target !== r || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    closeAll(r);
    r.classList.toggle('is-open');
  });
})();

  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
