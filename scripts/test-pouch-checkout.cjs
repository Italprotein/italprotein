// Run with node --test scripts/test-pouch-checkout.cjs. No requests are sent.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/pouch-checkout.js'), 'utf8');
const links = [1, 2, 3, 4].map(n => 'https://buy.stripe.com/' + 'fixture'.repeat(3) + n);

function load(values) {
  const script = source.replace(/([1-4]): '[^']*'/g, (_, key) => key + ": '" + values[key - 1] + "'");
  const context = {};
  vm.runInNewContext(script, context);
  return context.proaminaPouchCheckout;
}

test('Stripe requires four distinct production links', () => {
  for (const bad of ['', links[1], 'https://example.com/', links[0] + '?quantity=4',
    links[0].replace('com/', 'com/test_'), links[0].replace('com/', 'com.example/'),
    links[0].replace('https:', 'http:')]) {
    assert.equal(load([bad, ...links.slice(1)]), null);
  }
});

test('one to three pouches incur exactly one flat shipping fee', () => {
  const checkout = load(links);
  for (const qty of [1, 2, 3]) {
    const order = checkout.quote(qty);
    assert.equal(order.total, qty * 20 + 20);
    assert.equal(order.shipping, 20);
    assert.equal(order.adjustable, false);
    assert.equal(order.url, links[qty - 1]);
  }
});

test('the 4+ link starts at four and allows adjustment only on Stripe', () => {
  const checkout = load(links);
  for (let qty = 4; qty <= 99; ++qty) {
    const order = checkout.quote(qty);
    assert.equal(order.total, 80);
    assert.equal(order.shipping, 0);
    assert.equal(order.quantity, 4);
    assert.equal(order.adjustable, true);
    assert.equal(order.url, links[3]);
  }
});

test('no URL is returned for invalid quantities', () => {
  const checkout = load(links);
  for (const qty of [-1, 0, 0.1, null, undefined, '4', 100, Infinity]) assert.equal(checkout.quote(qty), null);
});
