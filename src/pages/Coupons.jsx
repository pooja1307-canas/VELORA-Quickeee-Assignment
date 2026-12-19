import { useState } from 'react';
import { ArrowLeft, CheckCircle2, AlertCircle, Clock, TicketPercent } from 'lucide-react';
import { COUPONS } from '../data/coupons.js';
import { evaluateCoupon } from '../utils/cart.js';
import { formatDate, formatINR } from '../utils/format.js';
import { useStore } from '../hooks/useStore.jsx';

const describeOffer = (c) =>
  c.type === 'flat'
    ? `Flat ${formatINR(c.value)} off`
    : `${c.value}% off · up to ${formatINR(c.maxDiscount)}`;

export default function Coupons({ navigate }) {
  const { summary, couponCode, applyCoupon, removeCoupon, notify } = useStore();
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState(null); // { ok, message }

  const rated = COUPONS.map((c) => ({ coupon: c, result: evaluateCoupon(c, summary.bagValue) }));
  const available = rated.filter((r) => r.result.ok);
  const unavailable = rated.filter((r) => !r.result.ok);

  const apply = (c) => {
    const res = applyCoupon(c);
    if (res.ok) {
      notify(res.message);
      navigate('/bag');
    } else {
      setFeedback(res);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    apply(code);
  };

  const renderCard = ({ coupon: c, result }) => {
    const isApplied = couponCode === c.code;
    return (
      <li key={c.code} className={`coupon ${result.ok ? '' : 'is-disabled'} ${isApplied ? 'is-applied' : ''}`}>
        <div className="coupon__stub" aria-hidden="true">
          <TicketPercent size={22} />
          <span>{c.type === 'flat' ? `₹${c.value}` : `${c.value}%`}</span>
        </div>
        <div className="coupon__body">
          <div className="coupon__top">
            <code className="coupon__code">{c.code}</code>
            {isApplied && <span className="pill pill--ok"><CheckCircle2 size={14} /> Applied</span>}
          </div>
          <h3>{c.title}</h3>
          <p className="coupon__offer">{describeOffer(c)}</p>
          <p className="muted">{c.description}</p>
          <ul className="coupon__meta">
            <li>Min order {formatINR(c.minOrder)}</li>
            <li><Clock size={14} aria-hidden="true" /> Expires {formatDate(c.expiry)}</li>
            <li>{c.type === 'flat' ? 'Flat discount' : 'Percentage discount'}</li>
          </ul>
          {!result.ok && (
            <p className="coupon__reason" role="note">
              <AlertCircle size={16} aria-hidden="true" /> {result.reason}
            </p>
          )}
        </div>
        <div className="coupon__cta">
          {isApplied ? (
            <button type="button" className="btn btn--outline" onClick={() => { removeCoupon(); notify(`${c.code} removed`); }}>
              Remove
            </button>
          ) : (
            <button type="button" className="btn btn--primary" disabled={!result.ok} onClick={() => apply(c.code)}>
              Apply
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <section className="container container--narrow">
      <button type="button" className="back-link" onClick={() => navigate('/bag')}>
        <ArrowLeft size={18} /> Back to bag
      </button>
      <h1 className="page-title">Coupons &amp; offers</h1>
      <p className="muted lead">
        Your bag value: <strong>{formatINR(summary.bagValue)}</strong>. Only one coupon can be used per order.
      </p>

      <form className="panel coupon-form" onSubmit={onSubmit} noValidate>
        <label htmlFor="coupon-input">Have a coupon code?</label>
        <div className="coupon-form__row">
          <input
            id="coupon-input"
            value={code}
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setFeedback(null); }}
            placeholder="Enter code, e.g. WELCOME150"
            autoComplete="off"
            aria-describedby="coupon-feedback"
            aria-invalid={feedback && !feedback.ok ? 'true' : 'false'}
          />
          <button type="submit" className="btn btn--primary">Apply</button>
        </div>
        <p id="coupon-feedback" className={`form-feedback ${feedback ? (feedback.ok ? 'is-ok' : 'is-error') : ''}`} role="alert">
          {feedback?.message}
        </p>
      </form>

      <h2 className="section-title">Available for you ({available.length})</h2>
      {available.length ? (
        <ul className="coupon-list">{available.map(renderCard)}</ul>
      ) : (
        <p className="muted">No coupons are available for your current bag. Add more items to unlock offers.</p>
      )}

      <h2 className="section-title">Not available right now ({unavailable.length})</h2>
      {unavailable.length ? (
        <ul className="coupon-list">{unavailable.map(renderCard)}</ul>
      ) : (
        <p className="muted">Great – every coupon is available for your bag.</p>
      )}
    </section>
  );
}
