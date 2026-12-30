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
