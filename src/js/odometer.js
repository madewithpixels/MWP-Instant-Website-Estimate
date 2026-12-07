/* MWP Estimate — odometer.
 * Writes a price into an element as rolling digits: each digit sits on a 0-9
 * strip that slides to its new value (the roll is CSS, in motion.css). Digits
 * are matched from the right, so £900 -> £1,200 rolls the shared columns and
 * the new one rolls in. The text itself is kept in data-value (the engine and
 * the bar read it there) and on the element's aria-label.
 */
(function () {
  'use strict';
  var STRIP = '0123456789'.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('');
  function isDigit(c) { return c >= '0' && c <= '9'; }
  function digitCol(d) {
    var col = document.createElement('span');
    col.setAttribute('data-odo', 'digit');
    col.setAttribute('aria-hidden', 'true');
    col.innerHTML = '<span data-odo="strip">' + STRIP + '</span>';
    col.style.setProperty('--d', d);
    return col;
  }
  function charNode(c) {
    var n = document.createElement('span');
    n.setAttribute('data-odo', 'char');
    n.setAttribute('aria-hidden', 'true');
    n.textContent = c;
    return n;
  }
  /* Numbers in the old text, read back from the DOM: runs of digit columns and
     commas, left to right. Everything else (£, the dash, spaces) separates them. */
  function oldNumbers(kids) {
    var runs = [], run = null;
    kids.forEach(function (n) {
      var t = n.getAttribute('data-odo');
      if (t === 'digit' || (t === 'char' && n.textContent === ',')) {
        if (!run) runs.push(run = []);
        if (t === 'digit') run.push(n);
      } else run = null;
    });
    return runs;
  }
  /* Pairs the numbers left to right: the first number in the new text rolls from
     the first number already on screen, the second from the second. A number with
     no partner (a range appearing after a single figure) starts from the digits of
     the last number on screen instead of from zero. Digits are matched from the
     right inside each number, so a longer or shorter number keeps its columns. */
  window.__mwpOdo = function (el, txt) {
    if (!el || el.getAttribute('data-value') === txt) return;
    var first = !el.hasAttribute('data-value');
    el.setAttribute('data-value', txt);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', txt);
    var kids = first ? [] : [].slice.call(el.children);
    if (first) while (el.firstChild) el.removeChild(el.firstChild);
    var olds = oldNumbers(kids), chars = txt.split(''), next = [], fresh = [];
    var lastVals = (olds.length ? olds[olds.length - 1] : []).map(function (n) { return n.style.getPropertyValue('--d'); });
    var ni = -1, i, j, c, run, node;
    /* The new text as runs: a number is a stretch of digits and commas. */
    for (i = 0; i < chars.length;) {
      c = chars[i];
      if (!(isDigit(c) || c === ',')) { next.push(charNode(c)); i++; continue; }
      for (j = i; j < chars.length && (isDigit(chars[j]) || chars[j] === ','); j++);
      run = chars.slice(i, j);
      ni++;
      var reuse = ni < olds.length, pos = (reuse ? olds[ni].length : lastVals.length) - 1, built = [];
      for (var m = run.length - 1; m >= 0; m--) {
        if (run[m] === ',') { built.unshift(charNode(',')); continue; }
        var donor = reuse && pos >= 0 ? olds[ni][pos] : null, from = !reuse && pos >= 0 ? lastVals[pos] : 0;
        pos--;
        if (donor) {
          donor.style.setProperty('--d', run[m]);
          built.unshift(donor);
        } else {
          node = digitCol(first ? run[m] : from);
          if (!first) fresh.push([node, run[m]]);
          built.unshift(node);
        }
      }
      next = next.concat(built);
      i = j;
    }
    /* Keep the reused columns where they are (moving one would cancel its roll):
       drop what is no longer needed, then slot the rest in from the right. */
    kids.forEach(function (n) { if (next.indexOf(n) < 0 && n.parentNode === el) el.removeChild(n); });
    var ref = null;
    for (i = next.length - 1; i >= 0; i--) {
      node = next[i];
      if (node.parentNode !== el || node.nextSibling !== ref) el.insertBefore(node, ref);
      node.style.setProperty('--k', chars.length - 1 - i);
      ref = node;
    }
    if (fresh.length) {
      void el.offsetWidth;
      fresh.forEach(function (f) { f[0].style.setProperty('--d', f[1]); });
    }
  };
})();
