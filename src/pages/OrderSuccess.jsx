import { CalendarCheck, CreditCard, MapPin } from 'lucide-react';
import ProductImage from '../components/ProductImage.jsx';
import { useStore } from '../hooks/useStore.jsx';
import { formatDateTime, formatDeliveryDate, formatINR } from '../utils/format.js';

export default function OrderSuccess({ navigate }) {
  const { order, finishOrder } = useStore();
  if (!order) return null; // App's route guard redirects home

  const continueShopping = () => {
    finishOrder(); // clears bag, coupon and the finished order
    navigate('/');
  };

  const s = order.summary;

  return (
    <section className="container container--narrow">
      <div className="success">
        <svg className="check" viewBox="0 0 52 52" role="img" aria-label="Order confirmed">
          <circle className="check__circle" cx="26" cy="26" r="24" fill="none" />
          <path className="check__tick" fill="none" d="M14 27l8 8 16-17" />
        </svg>
        <h1>Thank you, {order.address.name.split(' ')[0]}!</h1>
        <p className="muted lead">
          {order.cod ? 'Your order is placed. Pay on delivery.' : 'Your payment was successful and your order is confirmed.'}
        </p>
        <p className="order-id">Order ID <strong>{order.id}</strong></p>
      </div>

      <div className="panel facts">
        <div><span className="facts__label">{order.cod ? 'Amount due on delivery' : 'Total paid'}</span><strong>{formatINR(order.paid)}</strong></div>
        <div><span className="facts__label"><CreditCard size={14} aria-hidden="true" /> Payment method</span><strong>{order.paymentMethod}</strong></div>
        <div><span className="facts__label">Order placed</span><strong>{formatDateTime(order.placedAt)}</strong></div>
        <div><span className="facts__label"><CalendarCheck size={14} aria-hidden="true" /> Estimated delivery</span><strong>{formatDeliveryDate(order.deliveryBy)}</strong></div>
      </div>

      <section className="panel" aria-labelledby="ordered-title">
        <h2 id="ordered-title" className="panel__title">Items in your order</h2>
        <ul className="mini-list mini-list--lg">
          {order.items.map((i) => (
            <li key={i.key}>
              <ProductImage product={i} className="mini-list__img" />
              <div>
                <p className="card__brand">{i.brand}</p>
                <p className="mini-list__name">{i.name}</p>
                <p className="muted">{i.variantType}: {i.variant} · Qty {i.qty}</p>
              </div>
              <span>{formatINR(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="summary__rows summary__rows--flush">
          <div><dt>Total MRP</dt><dd>{formatINR(s.totalMRP)}</dd></div>
          <div className="is-green"><dt>Total discount</dt><dd>− {formatINR(s.productDiscount)}</dd></div>
          {s.couponDiscount > 0 && (
            <div className="is-green"><dt>Coupon ({s.couponCode})</dt><dd>− {formatINR(s.couponDiscount)}</dd></div>
          )}
          <div><dt>Delivery</dt><dd>{s.delivery === 0 ? 'FREE' : formatINR(s.delivery)}</dd></div>
          <div className="summary__total"><dt>{order.cod ? 'To pay' : 'Paid'}</dt><dd>{formatINR(s.payable)}</dd></div>
        </dl>
      </section>

      <section className="panel" aria-labelledby="ship-title">
        <h2 id="ship-title" className="panel__title"><MapPin size={20} aria-hidden="true" /> Shipping to</h2>
        <address className="address">
          <strong>{order.address.name}</strong>
          <span>{order.address.address}</span>
          <span>{order.address.city}, {order.address.state} – {order.address.pin}</span>
        </address>
      </section>

      <button type="button" className="btn btn--primary btn--block btn--lg" onClick={continueShopping}>
        Continue shopping
      </button>
    </section>
  );
}
