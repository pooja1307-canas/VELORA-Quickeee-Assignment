import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import AddressSection from '../components/AddressSection.jsx';
import PaymentSection from '../components/PaymentSection.jsx';
import PriceSummary from '../components/PriceSummary.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { COD_LIMIT, UPI_APPS } from '../data/payment.js';
import { useStore } from '../hooks/useStore.jsx';
import { detectCardBrand, validateAddress, validateCard, validateUpiId } from '../utils/validation.js';
import { estimateDelivery, formatINR, generateOrderId } from '../utils/format.js';

const METHOD_LABEL = { upi: 'UPI', card: 'Card', netbanking: 'Net Banking', cod: 'Cash on Delivery' };

export default function Checkout({ navigate }) {
  const { items, summary, address, setAddress, placeOrder, notify } = useStore();

  const [editingAddress, setEditingAddress] = useState(false);
  const [method, setMethod] = useState('upi');
  const [upi, setUpi] = useState({ choice: null, id: '' });
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', holder: '' });
  const [bank, setBank] = useState('');
  const [touched, setTouched] = useState({});
  const [processing, setProcessing] = useState(false);
  const submitLock = useRef(false);

  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));

  const errors = useMemo(() => {
    const c = validateCard(card);
    return { ...c, upiId: validateUpiId(upi.id) };
  }, [card, upi.id]);

  const addressValid = Object.keys(validateAddress(address)).length === 0;
  const codAllowed = summary.payable < COD_LIMIT;

  const paymentValid = (() => {
    switch (method) {
      case 'upi':
        if (!upi.choice) return false;
        return upi.choice === 'id' ? !errors.upiId : true;
      case 'card':
        return !errors.number && !errors.expiry && !errors.cvv && !errors.holder;
      case 'netbanking':
        return Boolean(bank);
      case 'cod':
        return codAllowed;
      default:
        return false;
    }
  })();

  const canPay = addressValid && !editingAddress && paymentValid && !processing && items.length > 0;

  const paymentLabel = () => {
    if (method === 'upi') {
      return upi.choice === 'id' ? 'UPI' : `UPI (${UPI_APPS.find((a) => a.id === upi.choice)?.name})`;
    }
    if (method === 'card') return `Card${detectCardBrand(card.number) ? ` (${detectCardBrand(card.number)})` : ''}`;
    if (method === 'netbanking') return `Net Banking (${bank})`;
    return METHOD_LABEL[method];
  };

  const pay = () => {
    if (!canPay || submitLock.current) return; // ref lock blocks a second click in the same tick
    submitLock.current = true;
    setProcessing(true);

    // Mocked gateway: nothing is transmitted. Card details never leave this component's memory.
    setTimeout(() => {
      const now = new Date();
      placeOrder({
        id: generateOrderId(),
        placedAt: now.toISOString(),
        deliveryBy: estimateDelivery(now),
        paymentMethod: paymentLabel(),
        paid: summary.payable,
        cod: method === 'cod',
        address,
        summary: {
          totalMRP: summary.totalMRP,
          productDiscount: summary.productDiscount,
          couponDiscount: summary.couponDiscount,
          couponCode: summary.couponApplied?.code || null,
          delivery: summary.delivery,
          payable: summary.payable,
        },
        items: items.map((i) => ({
          key: i.key,
          name: i.product.name,
          brand: i.product.brand,
          image: i.product.image,
          variantType: i.product.variantType,
          variant: i.variant,
          qty: i.qty,
          price: i.product.price,
        })),
      });
      submitLock.current = false;
      setProcessing(false);
      notify('Payment successful – your order is confirmed');
      navigate('/success');
    }, 2000);
  };

  const hint = !addressValid || editingAddress
    ? 'Save your delivery address to continue.'
    : !paymentValid
      ? 'Complete your payment details to enable payment.'
      : null;

  return (
    <section className="container">
      <button type="button" className="back-link" onClick={() => navigate('/bag')}>
        <ArrowLeft size={18} /> Back to bag
      </button>
      <h1 className="page-title">Checkout</h1>

      <div className="layout">
        <div className="layout__main stack stack--lg">
          <AddressSection address={address} onSave={setAddress} editing={editingAddress || !addressValid} setEditing={setEditingAddress} />
          <PaymentSection
            method={method} setMethod={setMethod}
            upi={upi} setUpi={setUpi}
            card={card} setCard={setCard}
            bank={bank} setBank={setBank}
            payable={summary.payable}
            errors={errors} touched={touched} touch={touch}
          />
        </div>

        <aside className="layout__side">
          <section className="panel" aria-label="Order items">
            <h2 className="panel__title">Order summary ({items.length} {items.length === 1 ? 'item' : 'items'})</h2>
            <ul className="mini-list">
              {items.map((i) => (
                <li key={i.key}>
                  <ProductImage product={i.product} className="mini-list__img" />
                  <div>
                    <p className="mini-list__name">{i.product.name}</p>
                    <p className="muted">{i.variant} · Qty {i.qty}</p>
                  </div>
                  <span>{formatINR(i.product.price * i.qty)}</span>
                </li>
              ))}
            </ul>
          </section>

          <PriceSummary summary={summary} title="Amount payable" />

          <button
            type="button"
            className="btn btn--primary btn--block btn--lg"
            disabled={!canPay}
            aria-busy={processing}
            onClick={pay}
          >
            {processing ? (
              <><Loader2 size={20} className="spin" /> Processing payment…</>
            ) : (
              <><Lock size={18} /> {method === 'cod' ? 'Place order' : 'Pay'} {formatINR(summary.payable)}</>
            )}
          </button>
          {hint && !processing && <p className="muted center" role="status">{hint}</p>}
          <p className="secure-note"><Lock size={14} aria-hidden="true" /> Simulated secure checkout – no real money moves.</p>
        </aside>
      </div>
    </section>
  );
}
