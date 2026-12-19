import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { load, save } from '../utils/storage.js';
import { cartCount, computeSummary, evaluateCoupon, findCoupon, hydrateLines, lineKey } from '../utils/cart.js';
import { DEFAULT_ADDRESS } from '../data/payment.js';

const StoreContext = createContext(null);

const MAX_QTY = 10;

export function StoreProvider({ children }) {
  const [lines, setLines] = useState(() => load('cart', []));
  const [couponCode, setCouponCode] = useState(() => load('coupon', null));
  const [address, setAddressState] = useState(() => load('address', DEFAULT_ADDRESS));
  const [order, setOrder] = useState(() => load('order', null));
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => save('cart', lines), [lines]);
  useEffect(() => save('coupon', couponCode), [couponCode]);
  useEffect(() => save('address', address), [address]);
  useEffect(() => save('order', order), [order]);

  const notify = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const items = useMemo(() => hydrateLines(lines), [lines]);
  const summary = useMemo(() => computeSummary(items, couponCode), [items, couponCode]);
  const count = useMemo(() => cartCount(lines), [lines]);

  // If the bag changes so the applied coupon no longer qualifies, drop it and tell the shopper.
  useEffect(() => {
    if (couponCode && summary.couponProblem) {
      notify(`${couponCode} was removed: ${summary.couponProblem}`, 'error');
      setCouponCode(null);
    }
  }, [couponCode, summary.couponProblem, notify]);

  const addToBag = useCallback((productId, variant, qty = 1) => {
    setLines((prev) => {
      const key = lineKey(productId, variant);
      const existing = prev.find((l) => lineKey(l.productId, l.variant) === key);
      if (existing) {
        return prev.map((l) =>
          lineKey(l.productId, l.variant) === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l);
      }
      return [...prev, { productId, variant, qty }];
    });
  }, []);

  const setQty = useCallback((key, qty) => {
    setLines((prev) =>
      prev.map((l) => (lineKey(l.productId, l.variant) === key ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : l)));
  }, []);

  const removeLine = useCallback((key) => {
    setLines((prev) => prev.filter((l) => lineKey(l.productId, l.variant) !== key));
  }, []);

  /** Change the variant of a line; merges quantities if that variant is already in the bag. */
  const changeVariant = useCallback((key, newVariant) => {
    setLines((prev) => {
      const line = prev.find((l) => lineKey(l.productId, l.variant) === key);
      if (!line || line.variant === newVariant) return prev;
      const targetKey = lineKey(line.productId, newVariant);
      const target = prev.find((l) => lineKey(l.productId, l.variant) === targetKey);
      if (target) {
        return prev
          .filter((l) => lineKey(l.productId, l.variant) !== key)
          .map((l) => (lineKey(l.productId, l.variant) === targetKey ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l));
      }
      return prev.map((l) => (lineKey(l.productId, l.variant) === key ? { ...l, variant: newVariant } : l));
    });
  }, []);

  /** Apply a coupon by code. Returns { ok, message }. Only one coupon is ever active. */
  const applyCoupon = useCallback((code) => {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) return { ok: false, message: 'Enter a coupon code.' };
    const coupon = findCoupon(clean);
    if (!coupon) return { ok: false, message: `“${clean}” is not a valid coupon code.` };
    const result = evaluateCoupon(coupon, summary.bagValue);
    if (!result.ok) return { ok: false, message: result.reason };
    setCouponCode(coupon.code);
    return { ok: true, message: `${coupon.code} applied – you saved ₹${result.discount.toLocaleString('en-IN')}.` };
  }, [summary.bagValue]);

  const removeCoupon = useCallback(() => setCouponCode(null), []);

  const setAddress = useCallback((a) => setAddressState(a), []);

  const placeOrder = useCallback((o) => setOrder(o), []);

  /** After the success screen: clear bag, coupon and the finished order. */
  const finishOrder = useCallback(() => {
    setLines([]);
    setCouponCode(null);
    setOrder(null);
  }, []);

  const value = {
    items, count, summary, couponCode, address, order, toast,
    addToBag, setQty, removeLine, changeVariant, applyCoupon, removeCoupon,
    setAddress, placeOrder, finishOrder, notify, MAX_QTY,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
};
