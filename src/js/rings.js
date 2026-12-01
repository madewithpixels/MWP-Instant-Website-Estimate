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
