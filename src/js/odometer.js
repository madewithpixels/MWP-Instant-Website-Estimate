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
  window.__mwpOdo = function (el, txt) {
    if (!el || el.getAttribute('data-value') === txt) return;
    var first = !el.hasAttribute('data-value');
    el.setAttribute('data-value', txt);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', txt);
    var chars = txt.split(''), kids = [].slice.call(el.children);
    if (first) while (el.firstChild) el.removeChild(el.firstChild);
    if (first) kids = [];
    var k = kids.length - 1, i, node, cur, c, fresh = [];
    for (i = chars.length - 1; i >= 0; i--, k--) {
      c = chars[i];
      cur = k >= 0 ? kids[k] : null;
      if (isDigit(c)) {
        if (cur && cur.getAttribute('data-odo') === 'digit') {
          cur.style.setProperty('--d', c);
          node = cur;
        } else {
          node = digitCol(first ? c : 0);
          if (cur) el.replaceChild(node, cur); else el.insertBefore(node, el.firstChild);
          if (!first) fresh.push([node, c]);
        }
      } else if (cur && cur.getAttribute('data-odo') === 'char') {
        if (cur.textContent !== c) cur.textContent = c;
        node = cur;
      } else {
        node = charNode(c);
        if (cur) el.replaceChild(node, cur); else el.insertBefore(node, el.firstChild);
      }
      node.style.setProperty('--k', chars.length - 1 - i);
    }
    while (k >= 0) el.removeChild(kids[k--]);
    if (fresh.length) {
      void el.offsetWidth;
      fresh.forEach(function (f) { f[0].style.setProperty('--d', f[1]); });
    }
  };
})();
