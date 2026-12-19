import { Banknote, CreditCard, Landmark, Smartphone, ShieldCheck } from 'lucide-react';
import { ALL_BANKS, COD_LIMIT, POPULAR_BANKS, UPI_APPS } from '../data/payment.js';
import { detectCardBrand, formatCardNumber, formatExpiry, digitsOnly } from '../utils/validation.js';
import { formatINR } from '../utils/format.js';
import Field from './Field.jsx';

const METHODS = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'netbanking', label: 'Net Banking', icon: Landmark },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
];

/**
 * Pure controlled component: all payment state lives in the Checkout page so it is never
 * persisted. Card details exist only in memory while this screen is open.
 */
export default function PaymentSection({ method, setMethod, upi, setUpi, card, setCard, bank, setBank, payable, errors, touched, touch }) {
  const codAllowed = payable < COD_LIMIT;
  const brand = detectCardBrand(card.number);

  return (
    <section className="panel" aria-labelledby="pay-title">
      <h2 id="pay-title" className="panel__title"><ShieldCheck size={20} aria-hidden="true" /> Payment method</h2>
      <p className="demo-note">Demo checkout – payments are simulated. Don’t enter real card details.</p>

      <div className="method-tabs" role="radiogroup" aria-label="Payment method">
        {METHODS.map(({ id, label, icon: Icon }) => (
          <label key={id} className={`method ${method === id ? 'is-selected' : ''}`}>
            <input type="radio" name="method" value={id} checked={method === id} onChange={() => setMethod(id)} />
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </label>
        ))}
      </div>

      {method === 'upi' && (
        <div className="pay-pane">
          <div className="upi-apps" role="radiogroup" aria-label="UPI app">
            {UPI_APPS.map((a) => (
              <label key={a.id} className={`upi-app ${upi.choice === a.id ? 'is-selected' : ''}`}>
                <input type="radio" name="upi" checked={upi.choice === a.id} onChange={() => setUpi({ ...upi, choice: a.id })} />
                <span className={`upi-app__logo upi-app__logo--${a.id}`} aria-hidden="true">{a.name.charAt(0)}</span>
                <span>{a.name}</span>
              </label>
            ))}
            <label className={`upi-app ${upi.choice === 'id' ? 'is-selected' : ''}`}>
              <input type="radio" name="upi" checked={upi.choice === 'id'} onChange={() => setUpi({ ...upi, choice: 'id' })} />
              <span className="upi-app__logo upi-app__logo--id" aria-hidden="true">@</span>
              <span>Enter UPI ID</span>
            </label>
          </div>
          {upi.choice && upi.choice !== 'id' && (
            <p className="muted">You’ll get a collect request on {UPI_APPS.find((a) => a.id === upi.choice).name} (simulated).</p>
          )}
          {upi.choice === 'id' && (
            <Field id="upi-id" label="UPI ID" error={touched.upiId && errors.upiId} hint="e.g. yourname@okhdfcbank">
              <input
                id="upi-id"
                value={upi.id}
                onChange={(e) => setUpi({ ...upi, id: e.target.value.trim() })}
                onBlur={() => touch('upiId')}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </Field>
          )}
        </div>
      )}

      {method === 'card' && (
        <div className="pay-pane form-grid">
          <Field
            id="c-num"
            label="Card number"
            error={touched.number && errors.number}
            className="span-2"
            hint="Test card: 4111 1111 1111 1111"
            adornment={brand && <span className={`brand-badge brand-badge--${brand.toLowerCase()}`}>{brand}</span>}
          >
            <input
              id="c-num"
              inputMode="numeric"
              autoComplete="off"
              placeholder="1234 5678 9012 3456"
              value={card.number}
              onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
              onBlur={() => touch('number')}
              maxLength={19}
            />
          </Field>
          <Field id="c-exp" label="Expiry (MM/YY)" error={touched.expiry && errors.expiry}>
            <input
              id="c-exp"
              inputMode="numeric"
              autoComplete="off"
              placeholder="MM/YY"
              value={card.expiry}
              onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
              onBlur={() => touch('expiry')}
              maxLength={5}
            />
          </Field>
          <Field id="c-cvv" label="CVV" error={touched.cvv && errors.cvv}>
            <input
              id="c-cvv"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              placeholder="•••"
              value={card.cvv}
              onChange={(e) => setCard({ ...card, cvv: digitsOnly(e.target.value).slice(0, 3) })}
              onBlur={() => touch('cvv')}
              maxLength={3}
            />
          </Field>
          <Field id="c-name" label="Cardholder name" error={touched.holder && errors.holder} className="span-2">
            <input
              id="c-name"
              autoComplete="off"
              placeholder="As printed on card"
              value={card.holder}
              onChange={(e) => setCard({ ...card, holder: e.target.value })}
              onBlur={() => touch('holder')}
            />
          </Field>
        </div>
      )}

      {method === 'netbanking' && (
        <div className="pay-pane">
          <p className="pane-label">Popular banks</p>
          <div className="bank-grid" role="radiogroup" aria-label="Popular banks">
            {POPULAR_BANKS.map((b) => (
              <label key={b} className={`bank ${bank === b ? 'is-selected' : ''}`}>
                <input type="radio" name="bank" checked={bank === b} onChange={() => setBank(b)} />
                <Landmark size={18} aria-hidden="true" />
                <span>{b}</span>
              </label>
            ))}
          </div>
          <Field id="bank-select" label="Or choose from all banks" className="mt">
            <select id="bank-select" value={bank} onChange={(e) => setBank(e.target.value)}>
              <option value="">Select your bank</option>
              {ALL_BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </Field>
        </div>
      )}

      {method === 'cod' && (
        <div className="pay-pane">
          {codAllowed ? (
            <p className="notice notice--ok">
              Pay in cash or UPI to our delivery partner when your order arrives. Please keep {formatINR(payable)} ready.
            </p>
          ) : (
            <p className="notice notice--warn" role="alert">
              Cash on Delivery isn’t available for orders of {formatINR(COD_LIMIT)} or more. Your order is {formatINR(payable)} –
              please choose UPI, Card or Net Banking.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
