import { getProduct } from '../data/products.js';
import { COUPONS } from '../data/coupons.js';

export const FREE_DELIVERY_ABOVE = 999; // free when order value is strictly above this
export const DELIVERY_FEE = 49;

export const discountPercent = (price, mrp) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

export const lineKey = (productId, variant) => `${productId}__${variant}`;

/** Join stored cart lines ({productId, variant, qty}) with product data. Unknown products are dropped. */
export const hydrateLines = (lines) =>
  lines
    .map((l) => {
      const product = getProduct(l.productId);
      return product ? { ...l, key: lineKey(l.productId, l.variant), product } : null;
    })
    .filter(Boolean);

export const cartCount = (lines) => lines.reduce((n, l) => n + l.qty, 0);

/** Evaluate a coupon against a bag value. Returns { ok, reason?, discount }. */
export const evaluateCoupon = (coupon, bagValue, now = new Date()) => {
  if (!coupon) return { ok: false, reason: 'Invalid coupon code.', discount: 0 };

  const expiresAt = new Date(`${coupon.expiry}T23:59:59`);
  if (now > expiresAt) {
    return { ok: false, reason: 'This coupon has expired.', discount: 0 };
  }
  if (bagValue < coupon.minOrder) {
    const need = coupon.minOrder - bagValue;
    return {
      ok: false,
      reason: `Add items worth ₹${need.toLocaleString('en-IN')} more to use this coupon (min order ₹${coupon.minOrder.toLocaleString('en-IN')}).`,
      shortBy: need,
      discount: 0,
    };
  }

  let discount = coupon.type === 'flat' ? coupon.value : Math.floor((bagValue * coupon.value) / 100);
  if (coupon.type === 'percent' && coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, bagValue); // never exceed the bag value
  return { ok: true, discount };
};

export const findCoupon = (code) =>
  COUPONS.find((c) => c.code === String(code || '').trim().toUpperCase());

/**
 * Full price breakdown.
 *  totalMRP        = Σ mrp × qty
 *  bagValue        = Σ price × qty            (selling price, after product discounts)
 *  productDiscount = totalMRP − bagValue
 *  couponDiscount  = from evaluateCoupon(bagValue)
 *  delivery        = 0 if bagValue > 999 else ₹49 (0 for an empty bag)
 *  payable         = bagValue − couponDiscount + delivery
 *
 * Free delivery is judged on bagValue (before coupon) so applying a coupon can never
 * push an order back under the threshold and add a delivery fee.
 */
export const computeSummary = (lines, couponCode, now = new Date()) => {
  const totalMRP = lines.reduce((s, l) => s + l.product.mrp * l.qty, 0);
  const bagValue = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const productDiscount = totalMRP - bagValue;

  const coupon = couponCode ? findCoupon(couponCode) : null;
  const result = coupon ? evaluateCoupon(coupon, bagValue, now) : { ok: false, discount: 0 };
  const couponDiscount = result.ok ? result.discount : 0;

  const hasItems = lines.length > 0;
  const freeDelivery = bagValue > FREE_DELIVERY_ABOVE;
  const delivery = !hasItems || freeDelivery ? 0 : DELIVERY_FEE;
  const awayFromFree = hasItems && !freeDelivery ? FREE_DELIVERY_ABOVE + 1 - bagValue : 0;

  return {
    totalMRP,
    bagValue,
    productDiscount,
    couponDiscount,
    couponApplied: result.ok ? coupon : null,
    couponProblem: coupon && !result.ok ? result.reason : null,
    delivery,
    freeDelivery: hasItems && freeDelivery,
    awayFromFree,
    totalSavings: productDiscount + couponDiscount,
    payable: Math.max(0, bagValue - couponDiscount + delivery),
  };
};
