import { ShoppingBag, Tag } from 'lucide-react';
import { useStore } from '../hooks/useStore.jsx';

const STEPS = [
  { path: '/bag', label: 'Bag' },
  { path: '/checkout', label: 'Checkout' },
  { path: '/success', label: 'Done' },
];

export default function Header({ route, navigate }) {
  const { count } = useStore();
  const inFlow = ['/bag', '/coupons', '/checkout', '/success'].includes(route);
  const activeStep = route === '/coupons' ? '/bag' : route;

  return (
    <header className="header">
      <div className="header__inner">
        <a className="brand" href="#/" aria-label="VELORA home">
          <span className="brand__mark" aria-hidden="true">V</span>
          <span className="brand__text">
            <span className="brand__name">VELORA</span>
            <span className="brand__tag">Everyday, Considered.</span>
          </span>
        </a>

        {inFlow && (
          <ol className="steps" aria-label="Checkout progress">
            {STEPS.map((s, i) => (
              <li key={s.path} className={`steps__item ${activeStep === s.path ? 'is-active' : ''}`}>
                <span className="steps__dot">{i + 1}</span>
                <span className="steps__label">{s.label}</span>
              </li>
            ))}
          </ol>
        )}

        <nav className="header__actions" aria-label="Primary">
          <button type="button" className="icon-btn" onClick={() => navigate('/coupons')} aria-label="View coupons">
            <Tag size={20} />
            <span className="icon-btn__text">Offers</span>
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--bag"
            onClick={() => navigate('/bag')}
            aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <ShoppingBag size={22} />
            <span className="icon-btn__text">Bag</span>
            {count > 0 && <span key={count} className="badge" aria-hidden="true">{count}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
