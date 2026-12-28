// Smoke test: loads dist/mwp-estimate.js into test/fixture.html (jsdom) and
// walks the flow. Run after `npm run build`:  npm test
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM(`<!doctype html><body>${readFileSync('test/fixture.html', 'utf8')}</body>`, { runScripts: 'outside-only' });
const { window } = dom;
window.matchMedia = () => ({ matches: false });
window.HTMLElement.prototype.scrollIntoView = function () {};
window.scrollTo = function () {};
window.eval(readFileSync(process.argv[2] || 'dist/mwp-estimate.js', 'utf8'));
if (window.document.readyState === 'loading') await new Promise((r) => window.document.addEventListener('DOMContentLoaded', r));

const R = window.document.getElementById('mwp-adv');
const q = (s) => R.querySelector(s);
const fig = () => q('[data-mwp="est-figure"]').getAttribute('data-value');
const pick = (stage, id) => q(`[data-stage="${stage}"] [data-answer-id="${id}"]`).click();
const next = () => q('[data-mwp="next"]').click();
const tick = () => new Promise((r) => setTimeout(r, 0));

// Motion hooks: option positions, step direction, price tick
assert.equal(q('[data-stage="project_type"] [data-answer-id="redesign"]').style.getPropertyValue('--i'), String([...q('[data-stage="project_type"]').querySelectorAll('[data-answer-id]')].indexOf(q('[data-stage="project_type"] [data-answer-id="redesign"]'))), 'options get their position (--i)');
assert.equal(R.getAttribute('data-dir'), 'fwd', 'first step direction is forward');
const label = () => q('[data-mwp="stage-label"]').textContent;
assert.equal(label(), 'Step 1 of 6 — Your project', 'step label on load');
assert.equal(q('[data-mwp="graph-h"]').textContent, 'What’s shaping your estimate', 'side panel heading during questions');
assert.equal(q('[data-mwp="graph-sub"]').textContent, 'Answer the questions, the price updates as you go', 'side panel sub-heading during questions');
assert.equal(fig(), '£0', 'starts at £0');
const top1 = q('[data-stage="project_type"] [data-mwp="next-top"]');
await tick();
assert.equal(top1.getAttribute('aria-disabled'), 'true', 'top Next disabled until answered');
top1.click();
assert.equal(q('[data-stage="project_type"]').getAttribute('data-active'), 'true', 'disabled top Next does nothing');
pick('project_type', 'redesign');
assert.equal(fig(), '£500', 'stage 1 answer shows start figure');
assert.equal(q('[data-mwp="est-figure"]').getAttribute('aria-label'), '£500', 'price is readable by assistive tech');
assert.equal(q('[data-mwp="est-figure"]').textContent, '£500', 'price is written as text');
assert.equal(q('[data-val="website"]').textContent, '£500', 'stage 1 answer shows on the Website bar straight away');
// Price counter: every frame sits between the figure on screen and the new one, never back at zero
{
  let now = 0, queue = new Map(), ids = 0;
  window.requestAnimationFrame = (f) => (queue.set(++ids, f), ids);
  window.cancelAnimationFrame = (id) => queue.delete(id);
  const frame = () => { now += 16; const q0 = [...queue.values()]; queue.clear(); q0.forEach((f) => f(now)); };
  const el = window.document.createElement('div');
  const set = (t) => window.__mwpOdo(el, t);
  const nums = () => el.textContent.match(/[\d,]+/g).map((n) => +n.replace(/,/g, ''));
  const run = () => { const seen = []; while (queue.size) { frame(); seen.push(nums()); } return seen; };
  const inside = (seen, i, a, b, msg) => {
    assert.ok(seen.length > 10, msg + ': animates');
    seen.forEach((v, k) => {
      assert.ok(v[i] >= Math.min(a, b) && v[i] <= Math.max(a, b), `${msg}: ${v[i]} is between ${a} and ${b}`);
      if (k) assert.ok((v[i] - seen[k - 1][i]) * (b - a) >= 0, msg + ': only moves towards the new figure');
    });
  };
  set('£500');
  assert.equal(el.textContent, '£500', 'first figure is written straight away');
  set('£500–£1,500');
  let seen = run();
  inside(seen, 1, 500, 1500, 'range opens from the single figure');
  assert.equal(el.textContent, '£500–£1,500');
  set('£1,000–£3,000');
  seen = run();
  inside(seen, 0, 500, 1000, 'low figure gains a digit');
  inside(seen, 1, 1500, 3000, 'high figure');
  // Moving between options: back to the committed price and on to another in the same moment
  set('£500'); set('£3,000–£5,000');
  seen = run();
  inside(seen, 0, 1000, 3000, 'option to option, low');
  inside(seen, 1, 3000, 5000, 'option to option, high');
  // Interrupted part-way: carries on from what is showing
  set('£1,000–£3,000'); for (let i = 0; i < 8; i++) frame();
  const mid = nums();
  set('£3,000–£5,000');
  seen = run();
  inside(seen, 0, mid[0], 3000, 'interrupted count');
  set('£500');
  seen = run();
  inside(seen, 0, 3000, 500, 'range closes to a single figure');
  assert.equal(el.textContent, '£500', 'ends as a single figure');
  delete window.requestAnimationFrame;
}

pick('project_type', 'redesign');
assert.equal(fig(), '£0', 'deselecting stage 1 returns to £0');
pick('project_type', 'new-site');
await tick();
assert.equal(top1.getAttribute('aria-disabled'), 'false', 'top Next enabled once answered');
top1.click();
assert.equal(q('[data-stage="website_size"]').getAttribute('data-active'), 'true', 'top Next advances');
pick('website_size', 'notsure');
assert.equal(fig(), '£1,000', '"not sure" size = £500 start + £500, shown as a single figure');
pick('website_size', 'small');
assert.equal(fig(), '£500–£1,500', 'stage 2 replaces start figure with the small website base');
pick('website_size', 'medium');
assert.equal(fig(), '£1,000–£3,000', 'medium website base');
pick('website_size', 'small');
const vis = (s) => q(s).style.display !== 'none';
assert.ok(!vis('[data-mwp="contact"]'), 'contact form hidden before the last stage');
next(); pick('brand_state', 'logo-only'); next(); pick('content_state', 'some'); next(); pick('visual_assets', 'some-imagery'); next();
pick('features', 'blog'); pick('features', 'booking');
// Last stage: Next goes, the contact form and phone / email row appear under the total
assert.ok(!vis('[data-mwp="next"]'), 'Next hidden on the last stage');
assert.ok(!vis('[data-stage="features"] [data-mwp="next-top"]'), 'top Next hidden on the last stage');
assert.ok(vis('[data-mwp="back"]'), 'Back stays');
assert.ok(R.querySelectorAll('[data-mwp="contact"]').length === 2 && [...R.querySelectorAll('[data-mwp="contact"]')].every((e) => e.style.display !== 'none' && !e.hasAttribute('hidden')), 'contact group shown on the last stage');
assert.ok(R.classList.contains('mwp-cta-active'));
assert.equal(q('[data-f="project_type"]').value, 'new-site', 'hidden fields carry the answers');
assert.equal(q('[data-f="features"]').value, 'blog, booking', 'features carried');
assert.ok(Number(q('[data-f="estimate_min"]').value) > 0, 'estimate_min filled');
assert.ok(!R.querySelector('[data-f="result_type"]'), 'no result_type field any more');
// Features follow the website size (v4.1.0)
const est = () => [Number(q('[data-f="estimate_min"]').value), Number(q('[data-f="estimate_max"]').value)];
assert.deepEqual(est(), [1300, 3650], 'small: unchanged by the size multiplier (blog + booking)');
pick('website_size', 'large');
assert.deepEqual(est(), [4400, 8550], 'large: blog x1.5 and booking x1.5');
pick('features', 'crm');
assert.deepEqual(est(), [5150, 9300], 'large: CRM is a fixed 750');
pick('features', 'team');
assert.deepEqual(est(), [5150, 9550], 'large: a second collection adds its own price, unscaled');
pick('website_size', 'medium');
assert.deepEqual(est(), [2600, 6450], 'medium: x1.25 on booking and blog, team unscaled, CRM 500');
pick('website_size', 'notsure');
assert.deepEqual(est(), [2150, 3750], '"Not sure": no multiplier and the small CRM tier (350)');
pick('features', 'team'); pick('features', 'crm'); pick('website_size', 'small');
assert.deepEqual(est(), [1300, 3650], 'back to the small baseline');
// Submit: invalid form does not submit, valid form does
let submitted = 0;
q('#cf').addEventListener('submit', (e) => { e.preventDefault(); submitted++; });
q('[data-mwp="submit"]').click();
assert.equal(submitted, 0, 'empty form is not submitted');
q('[data-mwp="book-first"]').value = 'Test';
q('#cf [type=email]').value = 'a@b.co';
q('[data-mwp="submit"]').click();
assert.equal(submitted, 1, 'valid form submits through the tricolour button');
// Going back hides the form again
q('[data-mwp="back"]').click();
assert.ok(!vis('[data-mwp="contact"]'), 'contact hidden again after Back');
await tick();

// Tablet/mobile sticky bar (bar.js): a mirror of figure, step and Next
{
  const { window: w2 } = new JSDOM(`<!doctype html><body>${readFileSync('test/fixture.html', 'utf8')}</body>`, { runScripts: 'outside-only' });
  w2.matchMedia = () => ({ matches: false });
  w2.HTMLElement.prototype.scrollIntoView = function () {};
  w2.scrollTo = function () {};
  w2.eval(readFileSync(process.argv[2] || 'dist/mwp-estimate.js', 'utf8'));
  if (w2.document.readyState === 'loading') await new Promise((r) => w2.document.addEventListener('DOMContentLoaded', r));
  const R4 = w2.document.getElementById('mwp-adv');
  const q4 = (s) => R4.querySelector(s);
  const t4 = () => new Promise((r) => setTimeout(r, 0));
  assert.ok(q4('[data-mwp="bar"]'), 'bar is built');
  assert.equal(R4.querySelectorAll('[data-mwp="bar-pip"]').length, 6, 'six pips');
  await t4();
  assert.equal(q4('[data-mwp="bar-pips"]').getAttribute('aria-valuetext'), 'Step 1 of 6', 'bar shows the step');
  assert.equal(q4('[data-mwp="bar-back"]').getAttribute('aria-disabled'), 'true', 'bar Back disabled on the first stage');
  assert.equal(q4('[data-mwp="bar-next"]').getAttribute('aria-disabled'), 'true', 'bar Next disabled until answered');
  q4('[data-stage="project_type"] [data-answer-id="new-site"]').click();
  await t4();
  assert.equal(q4('[data-mwp="bar-est-figure"]').getAttribute('data-value'), '£500', 'bar mirrors the running figure');
  assert.equal(q4('[data-mwp="bar-next"]').getAttribute('aria-disabled'), 'false', 'bar Next enabled once answered');
  q4('[data-mwp="bar-next"]').click();
  await t4();
  assert.equal(q4('[data-stage="website_size"]').getAttribute('data-active'), 'true', 'bar Next advances');
  assert.equal(q4('[data-mwp="bar-pips"]').getAttribute('aria-valuetext'), 'Step 2 of 6', 'bar step follows');
  assert.equal(q4('[data-mwp="bar-back"]').getAttribute('aria-disabled'), 'false', 'bar Back enabled after the first stage');
  q4('[data-mwp="bar-back"]').click();
  await t4();
  assert.equal(q4('[data-stage="project_type"]').getAttribute('data-active'), 'true', 'bar Back goes back');
  q4('[data-stage="project_type"] [data-answer-id="new-site"]').click(); // going back clears the answer (clearOnBack)
  await t4();
  q4('[data-mwp="bar-next"]').click();
  await t4();
  assert.equal(q4('[data-mwp="bar-pips"]').getAttribute('aria-valuenow'), '2', 'progressbar value follows');
  assert.ok(q4('[data-mwp="bar-pip"]').classList.contains('is-done'), 'first pip done');
  q4('[data-mwp="bar-est"]').click();
  assert.ok(q4('[data-mwp="graph-col"]').classList.contains('is-open'), 'figure opens the breakdown sheet');
  q4('[data-mwp="bar-est"]').click();
  assert.ok(!q4('[data-mwp="graph-col"]').classList.contains('is-open'), 'figure closes it again');
}
// Bar on the last stage: "Get in touch" opens the sheet
{
  const { window: w5 } = new JSDOM(`<!doctype html><body>${readFileSync('test/fixture.html', 'utf8')}</body>`, { runScripts: 'outside-only' });
  w5.matchMedia = () => ({ matches: true });
  w5.HTMLElement.prototype.scrollIntoView = function () {};
  w5.scrollTo = function () {};
  w5.eval(readFileSync(process.argv[2] || 'dist/mwp-estimate.js', 'utf8'));
  if (w5.document.readyState === 'loading') await new Promise((r) => w5.document.addEventListener('DOMContentLoaded', r));
  const R5 = w5.document.getElementById('mwp-adv');
  const q5 = (s) => R5.querySelector(s);
  const t5 = () => new Promise((r) => setTimeout(r, 0));
  const go = async (st, id) => { q5(`[data-stage="${st}"] [data-answer-id="${id}"]`).click(); q5('[data-mwp="next"]').click(); await t5(); };
  await go('project_type', 'new-site'); await go('website_size', 'small'); await go('brand_state', 'logo-only'); await go('content_state', 'some'); await go('visual_assets', 'some-imagery');
  await t5();
  assert.equal(q5('[data-mwp="bar-next"]').textContent, 'Get in touch', 'bar button reads Get in touch on the last stage');
  q5('[data-mwp="bar-next"]').click();
  assert.ok(q5('[data-mwp="graph-col"]').classList.contains('is-open'), 'Get in touch opens the sheet');
}
// Designer-owned bar button ([data-mwp="bar-cta"]) and the phone rules
{
  const html = readFileSync('test/fixture.html', 'utf8').replace('</section>', '<a href="#" data-mwp="bar-cta">Get in touch</a></section>');
  const { window: w6 } = new JSDOM(`<!doctype html><body>${html}</body>`, { runScripts: 'outside-only' });
  w6.matchMedia = () => ({ matches: true });
  w6.HTMLElement.prototype.scrollIntoView = function () {};
  w6.scrollTo = function () {};
  w6.eval(readFileSync(process.argv[2] || 'dist/mwp-estimate.js', 'utf8'));
  if (w6.document.readyState === 'loading') await new Promise((r) => w6.document.addEventListener('DOMContentLoaded', r));
  const R6 = w6.document.getElementById('mwp-adv');
  const q6 = (s) => R6.querySelector(s);
  const t6 = () => new Promise((r) => setTimeout(r, 0));
  const go = async (st, id) => { q6(`[data-stage="${st}"] [data-answer-id="${id}"]`).click(); q6('[data-mwp="next"]').click(); await t6(); };
  const cta = q6('[data-mwp="bar-cta"]');
  assert.equal(cta.parentNode, q6('[data-mwp="bar"]'), 'the Designer button is moved into the bar');
  assert.ok(cta.hidden, 'Designer button hidden during the questions');
  assert.ok(!q6('[data-mwp="bar-next"]').hidden, 'bar Next shown during the questions');
  q6('[data-mwp="bar-est"]').click();
  assert.ok(!q6('[data-mwp="graph-col"]').classList.contains('is-open'), 'phones: the figure opens nothing before the contact stage');
  await go('project_type', 'new-site'); await go('website_size', 'small'); await go('brand_state', 'logo-only'); await go('content_state', 'some'); await go('visual_assets', 'some-imagery');
  await t6();
  assert.ok(!cta.hidden, 'Designer button shown on the contact stage');
  assert.ok(q6('[data-mwp="bar-next"]').hidden, 'bar Next hidden on the contact stage');
  assert.equal(cta.textContent, 'Get in touch', 'label comes from the Designer');
  cta.click();
  await t6();
  assert.ok(q6('[data-mwp="graph-col"]').classList.contains('is-open'), 'Designer button opens the sheet');
  assert.ok(q6('[data-mwp="bar"]').classList.contains('is-sheet-open'), 'bar knows the sheet is open');
  q6('[data-mwp="bar-est"]').click();
  await t6();
  assert.ok(!q6('[data-mwp="graph-col"]').classList.contains('is-open'), 'the figure closes the sheet on the contact stage');
  assert.ok(!q6('[data-mwp="bar"]').classList.contains('is-sheet-open'), 'bar button returns once the sheet closes');
}
// Prices on the answers
{
  const d7 = new JSDOM(`<!doctype html><body>${readFileSync('test/fixture.html', 'utf8')}</body>`, { runScripts: 'outside-only' });
  const w7 = d7.window;
  const link = w7.document.querySelector('[data-answer-id="team"]');
  link.setAttribute('href', '/#testimonials'); link.setAttribute('data-r145', '');
  w7.matchMedia = () => ({ matches: false });
  w7.HTMLElement.prototype.scrollIntoView = function () {};
  w7.scrollTo = function () {};
  w7.eval(readFileSync(process.argv[2] || 'dist/mwp-estimate.js', 'utf8'));
  if (w7.document.readyState === 'loading') await new Promise((r) => w7.document.addEventListener('DOMContentLoaded', r));
  const opt = (id) => w7.document.querySelector(`[data-answer-id="${id}"]`);
  const price = (id) => { const e = opt(id).querySelector('[data-mwp="opt-price"]'); return e && e.textContent; };
  const go = (id) => { opt(id).click(); w7.document.querySelector('[data-mwp="next"]').click(); };
  assert.ok([...w7.document.querySelectorAll('[data-answer-id]')].every((e) => !e.hasAttribute('href') && !e.hasAttribute('data-r145') && e.getAttribute('tabindex') === '0'), 'answers are not links, and stay focusable');
  assert.equal(price('new-site'), null, 'step 1 has no prices');
  assert.equal(price('medium'), '£1,000–£3,000', 'website size shows its range');
  assert.equal(price('notsure'), '£1,000', 'single figure when both ends match');
  assert.equal(price('established'), 'No extra cost');
  assert.equal(price('brand-help'), '+£150–£300');
  assert.equal(price('blog'), 'Up to £250', 'small size until one is chosen');
  go('new-site'); go('medium');
  assert.equal(price('help'), '+£500–£1,000', 'content follows the website size');
  assert.equal(price('everything'), 'No extra cost');
  assert.equal(price('blog'), 'Up to £350', 'scaled collection, rounded up');
  assert.equal(price('team'), 'Up to £250', 'collection that does not scale');
  assert.equal(price('booking'), '+£600–£1,500', 'scaled feature, rounded outwards');
  assert.equal(price('crm'), '+£500', 'per-size price');
  assert.equal(price('ai'), 'Let’s talk');
  // Every pick moves the total by exactly the price on its button, at every size, in any number
  const nums = (t) => { const n = (t.match(/\d[\d,]*/g) || []).map((x) => +x.replace(/,/g, '')); return n.length ? (/^Up to/.test(t) ? [0, n[0]] : [n[0], n[n.length - 1]]) : [0, 0]; };
  const total = () => nums(w7.document.querySelector('[data-mwp="est-figure"]').getAttribute('data-value'));
  const step = (id, why) => { const a = total(); opt(id).click(); const b = total(), p = nums(price(id)); assert.deepEqual([b[0] - a[0], b[1] - a[1]], p, `${why}: ${id} adds ${price(id)}`); };
  for (const size of ['small', 'medium', 'large', 'notsure']) {
    while (w7.document.querySelector('[data-stage="project_type"]').getAttribute('data-active') !== 'true') w7.document.querySelector('[data-mwp="back"]').click();
    go('new-site'); go(size);
    for (const id of ['brand-help', 'help', 'little']) { step(id, size); w7.document.querySelector('[data-mwp="next"]').click(); }
    const ids = [...w7.document.querySelectorAll('[data-stage="features"] [data-answer-id]')].map((e) => e.getAttribute('data-answer-id'));
    ids.forEach((id) => step(id, size));
  }
  assert.equal(w7.document.querySelectorAll('[data-answer-id="blog"] [data-mwp="opt-price"]').length, 1, 'one price per answer');
}
console.log('smoke: all checks passed');
