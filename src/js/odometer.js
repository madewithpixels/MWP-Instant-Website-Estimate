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
