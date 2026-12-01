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
