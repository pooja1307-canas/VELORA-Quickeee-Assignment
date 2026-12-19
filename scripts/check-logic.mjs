// Run with: npm test  – exercises pricing, coupon and validation logic (no browser needed).
import assert from 'node:assert/strict';
import { computeSummary, hydrateLines, evaluateCoupon, findCoupon, discountPercent } from '../src/utils/cart.js';
import {
  validateUpiId, validateCard, validateAddress, detectCardBrand, formatCardNumber, formatExpiry, luhnValid,
} from '../src/utils/validation.js';

let passed = 0;
const test = (name, fn) => { fn(); passed += 1; console.log(`  ✓ ${name}`); };
const bag = (...l) => hydrateLines(l.map(([productId, variant, qty]) => ({ productId, variant, qty })));
const NOW = new Date('2026-12-19T12:00:00');

console.log('Cart & delivery');
test('discount percent', () => assert.equal(discountPercent(1499, 2499), 40));
test('empty bag has no delivery fee and zero payable', () => {
  const s = computeSummary([], null, NOW);
  assert.equal(s.payable, 0); assert.equal(s.delivery, 0);
});
test('under ₹999 charges ₹49 and shows gap to free delivery', () => {
  const s = computeSummary(bag(['p6', '150g', 1]), null, NOW); // 499
  assert.equal(s.bagValue, 499); assert.equal(s.delivery, 49);
  assert.equal(s.awayFromFree, 501); assert.equal(s.payable, 548);
});
test('bag value above ₹999 gets free delivery', () => {
  const s = computeSummary(bag(['p12', 'Trio', 1], ['p4', 'Clay', 1]), null, NOW); // 349+749 = 1098
  assert.equal(s.bagValue, 1098); assert.equal(s.freeDelivery, true); assert.equal(s.delivery, 0);
});
test('MRP / discount totals', () => {
  const s = computeSummary(bag(['p1', 'M', 2]), null, NOW);
  assert.equal(s.totalMRP, 4998); assert.equal(s.bagValue, 2998); assert.equal(s.productDiscount, 2000);
  assert.equal(s.payable, 2998);
});

console.log('Coupons');
test('flat coupon', () => {
  const s = computeSummary(bag(['p1', 'M', 1]), 'WELCOME150', NOW); // 1499
  assert.equal(s.couponDiscount, 150); assert.equal(s.payable, 1349);
});
test('percent coupon with cap', () => {
  const s = computeSummary(bag(['p1', 'M', 3]), 'VELORA10', NOW); // 4497 → 10% = 449 → cap 250
  assert.equal(s.couponDiscount, 250); assert.equal(s.payable, 4247);
});
test('percent coupon below cap', () => {
  const s = computeSummary(bag(['p4', 'Clay', 1], ['p12', 'Trio', 1]), 'VELORA10', NOW); // 1098 → 109
  assert.equal(s.couponDiscount, 109);
});
test('minimum order enforced', () => {
  const r = evaluateCoupon(findCoupon('FESTIVE20'), 1499, NOW);
  assert.equal(r.ok, false); assert.equal(r.shortBy, 1500);
});
test('expired coupon rejected', () => assert.equal(evaluateCoupon(findCoupon('diwali25'), 5000, NOW).ok, false));
test('invalid code', () => assert.equal(findCoupon('NOPE'), undefined));
test('coupon never exceeds bag value', () => {
  assert.ok(evaluateCoupon({ ...findCoupon('HOME300'), minOrder: 0 }, 100, NOW).discount <= 100);
});
test('stale coupon yields zero discount + problem message', () => {
  const s = computeSummary(bag(['p12', 'Trio', 1]), 'VELORA10', NOW); // 349 < 999
  assert.equal(s.couponDiscount, 0); assert.ok(s.couponProblem);
});

console.log('Validation');
test('UPI', () => {
  assert.equal(validateUpiId('pooja@okhdfcbank'), null);
  assert.ok(validateUpiId('pooja@'));
  assert.ok(validateUpiId('no-at-sign'));
});
test('card formatting & brand', () => {
  assert.equal(formatCardNumber('4111111111111111'), '4111 1111 1111 1111');
  assert.equal(formatExpiry('1228'), '12/28');
  assert.equal(detectCardBrand('4111'), 'Visa');
  assert.equal(detectCardBrand('5555 5555'), 'Mastercard');
  assert.equal(detectCardBrand('6521'), 'RuPay');
});
test('luhn', () => { assert.ok(luhnValid('4111111111111111')); assert.ok(!luhnValid('4111111111111112')); });
test('card validation', () => {
  const ok = { number: '4111 1111 1111 1111', expiry: '12/30', cvv: '123', holder: 'Pooja Bhagwat' };
  assert.deepEqual(validateCard(ok, NOW), {});
  assert.ok(validateCard({ ...ok, expiry: '01/20' }, NOW).expiry);
  assert.ok(validateCard({ ...ok, expiry: '13/30' }, NOW).expiry);
  assert.ok(validateCard({ ...ok, cvv: '12' }, NOW).cvv);
  assert.ok(validateCard({ ...ok, number: '1234 5678 9012 3456' }, NOW).number);
});
test('address', () => {
  const a = { name: 'Pooja', phone: '9876543210', address: '12 Main Road', city: 'Pune', state: 'Maharashtra', pin: '411001' };
  assert.deepEqual(validateAddress(a), {});
  assert.ok(validateAddress({ ...a, phone: '12345' }).phone);
  assert.ok(validateAddress({ ...a, pin: '0123' }).pin);
});

console.log(`\n${passed} checks passed`);
