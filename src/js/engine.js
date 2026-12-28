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
    /* Features follow the website size: options marked data-size-scale are multiplied by
       P.featureSizeScale[size]; options with data-feature-small/-medium/-large are fixed
       per-size prices instead. No size yet, or "Not sure", uses the small figures. */
    var sizeKey = s.website_size === 'medium' || s.website_size === 'large' ? s.website_size : 'small',
      mult = (P.featureSizeScale && P.featureSizeScale[s.website_size]) || 1,
      cms = 0,
      cmsScaling = 0,
      fMin = 0,
      fMax = 0;
    (s.features || []).forEach(function (fid) {
      var o = optData('features', fid),
        d = o.data || {},
        tier = d[sizeKey === 'small' ? 'tierSmall' : sizeKey === 'medium' ? 'tierMedium' : 'tierLarge'];
      if (d.cmsCount) {
        cms += d.cmsCount;
        if (d.sizeScale) cmsScaling += d.cmsCount;
      }
      if (tier != null) {
        fMin += tier;
        fMax += tier;
      } else {
        var k = d.sizeScale ? mult : 1;
        if (d.featureMin) fMin += d.featureMin * k;
        if (d.featureMax) fMax += d.featureMax * k;
      }
      if (d.complexity === 'consultation') consult = true;
      tags = tags.concat(o.tags || []);
    });
    if (cms > 0) {
      var band = P.cmsBands.filter(function (x) {
        return cms <= x.upTo;
      })[0].range;
      /* the band is picked by all collections; only the share that scales gets the size multiplier */
      var bk = 1 + (mult - 1) * (cmsScaling / cms);
      fMin += band[0] * bk;
      fMax += band[1] * bk;
    }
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
    var sc = {};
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
    sc.func = P.cmsBands[P.cmsBands.length - 1].range[1] * TOPMULT + (sc._feat || 0);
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
     website size chosen. Collections share a price band, so they show "Up to" the
     price of one. Stage 1 has no prices. */
  function priceText(stage, o) {
    var L = P.priceLabels, d = o.data, size = sel.website_size, STEP = 50;
    var down = function (n) { return Math.floor(n / STEP) * STEP; }, up = function (n) { return Math.ceil(n / STEP) * STEP; };
    var add = function (a, b) { return b > 0 ? '+' + range(down(a), up(b)) : L.none; };
    if (stage === 'website_size') return range(d.baseMin || 0, d.baseMax || 0);
    if (stage === 'brand_state') return add(d.brandMin || 0, d.brandMax || 0);
    if (stage === 'visual_assets') return add(d.assetMin || 0, d.assetMax || 0);
    if (stage === 'content_state') {
      var c = (P.contentMatrix[size] || P.contentMatrix.notsure)[o.id] || [0, 0];
      return add(c[0], c[1]);
    }
    if (stage === 'features') {
      if (d.complexity === 'consultation') return L.consult;
      var k = d.sizeScale ? (P.featureSizeScale && P.featureSizeScale[size]) || 1 : 1;
      if (d.cmsCount) return L.upTo + ' ' + money(up(P.cmsBands[0].range[1] * k));
      var tier = d[size === 'medium' ? 'tierMedium' : size === 'large' ? 'tierLarge' : 'tierSmall'];
      if (tier != null) return add(tier, tier);
      return add((d.featureMin || 0) * k, (d.featureMax || 0) * k);
    }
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
