const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const root = join(__dirname, '..');
const source = readFileSync(join(root, 'assets/pricing.js'), 'utf8');

function pricingAt(iso) {
  let now = Date.parse(iso);
  const offer = {hidden: true};
  const regular = {hidden: false};
  const events = {};
  let tick;
  class Clock extends Date { static now() { return now; } }
  vm.runInNewContext(source, {
    Date: Clock,
    document: {
      querySelectorAll: selector => selector === '[data-newyear-offer]' ? [offer] : [regular],
      addEventListener: (name, handler) => { events[name] = handler; }
    },
    window: {
      setInterval: (handler, ms) => { assert.equal(ms, 60000); tick = handler; },
      addEventListener: (name, handler) => { events[name] = handler; }
    }
  });
  return {offer, regular, events, tick, setDate: iso => { now = Date.parse(iso); }};
}

test('offers begin December 27 and include January 31 Eastern time', () => {
  for (const date of ['2026-12-27T00:00:00-05:00', '2027-01-31T23:59:59-05:00']) {
    const state = pricingAt(date);
    assert.equal(state.offer.hidden, false);
    assert.equal(state.regular.hidden, true);
  }
});

test('regular pricing before the campaign and at the February 1 boundary', () => {
  for (const date of ['2026-12-26T23:59:59-05:00', '2027-02-01T00:00:00-05:00']) {
    const state = pricingAt(date);
    assert.equal(state.offer.hidden, true);
    assert.equal(state.regular.hidden, false);
  }
});

test('an open, backgrounded, or restored tab stops advertising an expired offer', () => {
  for (const event of ['tick', 'pageshow', 'visibilitychange']) {
    const state = pricingAt('2027-01-31T23:59:59-05:00');
    state.setDate('2027-02-01T00:00:00-05:00');
    (event === 'tick' ? state.tick : state.events[event])();
    assert.equal(state.offer.hidden, true);
    assert.equal(state.regular.hidden, false);
  }
});

test('every full offer card includes introductory periods, renewals, eligibility and lifetime-only code', () => {
  const paths = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith('.html')) paths.push(path);
    }
  }
  walk(root);
  let count = 0;
  for (const path of paths) {
    const html = readFileSync(path, 'utf8');
    if (!html.includes('data-newyear-offer')) continue;
    count++;
    assert.equal((html.match(/src="\/assets\/pricing.js\?v=20261227"/g) || []).length, 1, path);
    assert.match(html, /data-newyear-offer="" hidden=""/, path);
    for (const card of html.split('<div class="newyear-pricing"').slice(1)) {
      const body = card.split('</dl>')[0];
      assert.match(body, /\$4\.99\/month/, path);
      assert.match(body, /first 12 months, then \$5\.99\/month unless canceled/, path);
      assert.match(body, /\$44\.99 for the first year/, path);
      assert.match(body, /Then \$59\.99\/year unless canceled/, path);
      assert.match(body, /\$79\.99 once/, path);
      assert.match(body, /Regularly \$104\.99/, path);
      assert.match(body, /NEWYEAR25<\/code> for lifetime access\. No renewal/, path);
      assert.match(card, /eligible new subscribers; no code needed/, path);
    }
  }
  assert.equal(count, 16);
});
