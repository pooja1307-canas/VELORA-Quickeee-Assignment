import { ArrowRight, ShoppingBag, Tag, Truck, X } from 'lucide-react';
import BagItem from '../components/BagItem.jsx';
import PriceSummary from '../components/PriceSummary.jsx';
import { useStore } from '../hooks/useStore.jsx';
import { FREE_DELIVERY_ABOVE } from '../utils/cart.js';
import { formatINR } from '../utils/format.js';

export default function Bag({ navigate }) {
  const { items, count, summary, couponCode, removeCoupon, notify } = useStore();

  if (items.length === 0) {
    return (
      <section className="container">
        <div className="empty empty--page">
          <ShoppingBag size={52} aria-hidden="true" />
          <h1>Your bag is empty</h1>
          <p>Looks like you haven’t added anything yet. Let’s find something you’ll love.</p>
          <button type="button" className="btn btn--primary" onClick={() => navigate('/')}>Continue shopping</button>
        </div>
      </section>
    );
  }

  const progress = Math.min(100, (summary.bagValue / (FREE_DELIVERY_ABOVE + 1)) * 100);

  return (
    <section className="container">
      <h1 className="page-title">Shopping bag <span>{count} {count === 1 ? 'item' : 'items'}</span></h1>

      <div className="layout">
        <div className="layout__main">
          <div className={`ship-bar ${summary.freeDelivery ? 'is-free' : ''}`}>
            <Truck size={20} aria-hidden="true" />
            <div>
              {summary.freeDelivery ? (
                <p><strong>Yay! You’ve unlocked FREE delivery.</strong></p>
              ) : (
                <p>
                  Add <strong>{formatINR(summary.awayFromFree)}</strong> more to get <strong>FREE delivery</strong>
                  <span className="muted"> (orders above {formatINR(FREE_DELIVERY_ABOVE)})</span>
                </p>
              )}
              <div className="progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free delivery">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          <ul className="bag-list">
            {items.map((item) => <BagItem key={item.key} item={item} />)}
          </ul>
        </div>

        <aside className="layout__side">
          <section className="panel coupon-box" aria-label="Coupon">
            {summary.couponApplied ? (
              <div className="coupon-applied">
                <Tag size={20} aria-hidden="true" />
                <div>
                  <p><strong>{summary.couponApplied.code}</strong> applied</p>
                  <p className="muted">You saved {formatINR(summary.couponDiscount)}</p>
                </div>
                <button
                  type="button"
                  className="link-btn link-btn--danger"
                  onClick={() => { removeCoupon(); notify(`${couponCode} removed`, 'success'); }}
                  aria-label={`Remove coupon ${couponCode}`}
                >
                  <X size={16} /> Remove
                </button>
              </div>
            ) : (
              <button type="button" className="coupon-link" onClick={() => navigate('/coupons')}>
                <Tag size={20} aria-hidden="true" />
                <span>Apply coupon</span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            )}
            {summary.couponApplied && (
              <button type="button" className="link-btn" onClick={() => navigate('/coupons')}>Change coupon</button>
            )}
          </section>

          <PriceSummary summary={summary} />

          <div className="stack">
            <button type="button" className="btn btn--primary btn--block btn--lg" onClick={() => navigate('/checkout')}>
              Proceed to checkout <ArrowRight size={18} />
            </button>
            <button type="button" className="btn btn--ghost btn--block" onClick={() => navigate('/')}>
              Continue shopping
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
