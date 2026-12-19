import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import ProductImage from './ProductImage.jsx';
import VariantPicker from './VariantPicker.jsx';
import { discountPercent } from '../utils/cart.js';
import { formatINR } from '../utils/format.js';
import { useStore } from '../hooks/useStore.jsx';

export default function ProductCard({ product }) {
  const { addToBag, notify } = useStore();
  const [variant, setVariant] = useState(null);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);
  const timer = useRef(null);
  const pct = discountPercent(product.price, product.mrp);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleAdd = () => {
    if (!variant) {
      setError(true);
      return;
    }
    addToBag(product.id, variant);
    notify(`${product.name} (${variant}) added to your bag`);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="card">
      <div className="card__media">
        <ProductImage product={product} className="card__img" />
        {pct > 0 && <span className="card__off">{pct}% OFF</span>}
      </div>
      <div className="card__body">
        <p className="card__brand">{product.brand}</p>
        <h3 className="card__name">{product.name}</h3>
        <p className="price">
          <strong>{formatINR(product.price)}</strong>
          <s>{formatINR(product.mrp)}</s>
          <span className="price__pct">{pct}% off</span>
        </p>

        <VariantPicker
          name={`variant-${product.id}`}
          label={`Select ${product.variantType.toLowerCase()}`}
          options={product.variants}
          value={variant}
          onChange={(v) => { setVariant(v); setError(false); }}
        />
        {error && (
          <p className="field-error" role="alert">
            Please choose a {product.variantType.toLowerCase()} first.
          </p>
        )}

        <button
          type="button"
          className={`btn btn--primary btn--block ${added ? 'is-added' : ''}`}
          onClick={handleAdd}
        >
          {added ? <><Check size={18} /> Added</> : <><ShoppingBag size={18} /> Add to Bag</>}
        </button>
      </div>
    </article>
  );
}
