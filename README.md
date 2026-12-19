# VELORA – Everyday, Considered.

A premium, mobile-first e-commerce front-end for an Indian lifestyle brand, built for the Quickeee Software Development Internship engineering assignment. Five fully working screens – **Product Listing → Shopping Bag → Coupons → Checkout → Order Success** – with persistent state, validation and a completely mocked payment flow. No backend, no API keys.

> Made with ❤️ by Pooja Bhagwat

## Features

| Screen | Highlights |
| --- | --- |
| **1. Product listing** | 14 products, search, category filter, sort (price ↑/↓, biggest discount), loading skeletons, empty state, variant required before add, add-to-bag toast + live header count |
| **2. Shopping bag** | Quantity controls (1–10), remove, change variant (merges into an existing line), free-delivery progress bar, applied-coupon chip, empty state, persists across refresh |
| **3. Coupons** | 6 coupons (flat, percentage, capped), available vs unavailable with the reason, manual code entry, one coupon at a time, applies and returns to bag |
| **4. Checkout** | Editable validated address; UPI (GPay / PhonePe / Paytm / UPI ID), Card (auto-grouping, Visa/Mastercard/RuPay detection, Luhn + expiry + CVV), Net Banking (popular + full list), COD (< ₹5,000); Pay button disabled until valid, shows exact amount, processing state, double-click safe |
| **5. Order success** | Animated checkmark, order ID, total paid, method, date/time, items, estimated delivery, **Continue shopping** clears bag + coupon |

Also: accessible labels, keyboard-friendly radios/chips, skip link, reduced-motion support, route guards (no checkout with an empty bag, no success page without an order), and a footer on every screen.

## Tech stack

React 18 · Vite 5 · JavaScript (ES modules) · plain CSS3 · lucide-react icons · `localStorage`. Mock product, coupon and payment data. Hash-based routing implemented in ~25 lines (`useHashRoute`) so there are no extra dependencies and Vercel needs no rewrite rules.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
npm test           # 18 checks on pricing, coupons and validators
```

Requires Node 18+.

## Folder structure

```
src/
  components/   Header, Footer, Toast, ProductCard, BagItem, PriceSummary,
                AddressSection, PaymentSection, Field, VariantPicker, ProductImage
  pages/        ProductListing, Bag, Coupons, Checkout, OrderSuccess
  data/         products.js, coupons.js, payment.js (banks, UPI apps, states, defaults)
  hooks/        useStore.jsx (cart/coupon/address/order state + persistence), useHashRoute.js
  utils/        cart.js (all money maths), validation.js, format.js, storage.js
  styles/       global.css, components.css, pages.css
  App.jsx  main.jsx
scripts/check-logic.mjs   Node assertions for the calculation/validation layer
```

Business logic lives in `utils/` as pure functions, separate from the UI. Bag and Checkout both render the same `PriceSummary` from the same `computeSummary()` result, so the checkout amount can never differ from the bag amount.

## Application flow

`/` listing → add item (choose variant) → `/bag` → *Apply coupon* → `/coupons` → apply → back to `/bag` → `/checkout` → Pay (mock) → `/success` → *Continue shopping* → `/`.

## Pricing, coupon and delivery logic

```
totalMRP        = Σ mrp   × qty
bagValue        = Σ price × qty                    (selling price)
productDiscount = totalMRP − bagValue
couponDiscount  = flat: value
                  percent: floor(bagValue × value / 100), capped at maxDiscount
                  (never more than bagValue)
delivery        = 0 if bagValue > ₹999, else ₹49   (0 for an empty bag)
payable         = bagValue − couponDiscount + delivery
```

- A coupon is valid only if it is **not expired** (valid through the end of its expiry date) and `bagValue ≥ minOrder`. Otherwise the coupon card shows why it is unavailable (e.g. "Add items worth ₹1,500 more…").
- Only one coupon is active at a time; applying another replaces it.
- If the bag changes so the applied coupon no longer qualifies, it is removed automatically with a toast explaining why – totals are never silently wrong.
- "Free delivery on orders **above** ₹999": exactly ₹999 still pays ₹49. The threshold is judged on `bagValue` (before the coupon) so applying a coupon can never push an order back under the threshold and add a fee. The bag shows how much more to spend (`₹1,000 − bagValue`).

## Mock payment

Payment is entirely simulated. `Pay` waits two seconds, builds an order object and stores it in `localStorage`. Nothing is transmitted anywhere. Card number, expiry, CVV and name live only in React state on the checkout screen: they are never written to `localStorage`, logged or sent; the order record keeps just the method label (e.g. "Card (Visa)"). A ref-based lock prevents double submission. Test card: `4111 1111 1111 1111`, any future expiry, any 3-digit CVV.

## Assumptions and design decisions

- Product photos are loaded from Unsplash URLs in `src/data/products.js`; each image falls back to an on-brand tile if it fails to load, so layout never breaks. Swap any URL there if a photo isn't to your taste.
- COD availability is based on the final payable amount (< ₹5,000).
- Estimated delivery = 4 working days (Sundays skipped) from the order time.
- The completed order is stored so the success page survives a refresh; it is cleared by *Continue shopping*, which also empties the bag and coupon.
- Hash routing was chosen over React Router for zero-config static hosting.
- Max quantity per line is 10.

## Deployment

**GitHub:** `git init && git add . && git commit -m "VELORA" && git branch -M main && git remote add origin <your-repo-url> && git push -u origin main` (make the repo public).

**Vercel:** import the repo – framework preset *Vite* is detected automatically (`vercel.json` is included): build `npm run build`, output `dist`.

**Screenshots:** `screenshots/` contains captures of all five screens plus mobile views.
