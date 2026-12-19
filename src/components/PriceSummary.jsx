import { formatINR } from '../utils/format.js';

/** Shared by the Bag and Checkout screens so the two can never disagree. */
export default function PriceSummary({ summary, title = 'Price details' }) {
  const { totalMRP, productDiscount, couponDiscount, couponApplied, delivery, freeDelivery, payable } = summary;
  return (
    <section className="panel summary" aria-label={title}>
      <h2 className="panel__title">{title}</h2>
      <dl className="summary__rows">
        <div><dt>Total MRP</dt><dd>{formatINR(totalMRP)}</dd></div>
        <div className="is-green"><dt>Total discount</dt><dd>− {formatINR(productDiscount)}</dd></div>
        <div className={couponDiscount > 0 ? 'is-green' : ''}>
          <dt>Coupon discount{couponApplied ? ` (${couponApplied.code})` : ''}</dt>
          <dd>{couponDiscount > 0 ? `− ${formatINR(couponDiscount)}` : formatINR(0)}</dd>
        </div>
        <div>
          <dt>Delivery fee</dt>
          <dd className={freeDelivery ? 'is-green' : ''}>{delivery === 0 ? 'FREE' : formatINR(delivery)}</dd>
        </div>
        <div className="summary__total">
          <dt>Final payable</dt>
          <dd data-testid="payable">{formatINR(payable)}</dd>
        </div>
      </dl>
      {summary.totalSavings > 0 && (
        <p className="summary__saved">You’re saving {formatINR(summary.totalSavings)} on this order 🎉</p>
      )}
    </section>
  );
}
