import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import ProductImage from './ProductImage.jsx';
import VariantPicker from './VariantPicker.jsx';
import { discountPercent } from '../utils/cart.js';
import { formatINR } from '../utils/format.js';
import { useStore } from '../hooks/useStore.jsx';

export default function BagItem({ item }) {
  const { setQty, removeLine, changeVariant, MAX_QTY } = useStore();
  const [editing, setEditing] = useState(false);
  const { product, variant, qty, key } = item;
  const pct = discountPercent(product.price, product.mrp);

  return (
    <li className="bag-item">
      <ProductImage product={product} className="bag-item__img" />
      <div className="bag-item__main">
        <p className="card__brand">{product.brand}</p>
        <h3 className="bag-item__name">{product.name}</h3>
        <p className="bag-item__variant">
          {product.variantType}: <strong>{variant}</strong>
          <button
            type="button"
            className="link-btn"
            onClick={() => setEditing((v) => !v)}
            aria-expanded={editing}
          >
            {editing ? 'Done' : `Change ${product.variantType.toLowerCase()}`}
          </button>
        </p>

        {editing && (
          <VariantPicker
            name={`bag-variant-${key}`}
            label={`Choose ${product.variantType.toLowerCase()}`}
            options={product.variants}
            value={variant}
            onChange={(v) => { changeVariant(key, v); setEditing(false); }}
          />
        )}

        <p className="price">
          <strong>{formatINR(product.price)}</strong>
          <s>{formatINR(product.mrp)}</s>
          <span className="price__pct">{pct}% off</span>
        </p>

        <div className="bag-item__actions">
          <div className="qty" role="group" aria-label={`Quantity for ${product.name}`}>
            <button type="button" onClick={() => setQty(key, qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity">
              <Minus size={16} />
            </button>
            <output aria-live="polite">{qty}</output>
            <button type="button" onClick={() => setQty(key, qty + 1)} disabled={qty >= MAX_QTY} aria-label="Increase quantity">
              <Plus size={16} />
            </button>
          </div>
          <button type="button" className="link-btn link-btn--danger" onClick={() => removeLine(key)}>
            <Trash2 size={16} /> Remove
          </button>
        </div>
      </div>
      <p className="bag-item__total" aria-label="Line total">{formatINR(product.price * qty)}</p>
    </li>
  );
}
