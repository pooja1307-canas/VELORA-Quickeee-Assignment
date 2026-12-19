import { useEffect, useRef, useState } from 'react';

/**
 * Product photo that can never end up invisible:
 *  - fades in on load,
 *  - handles images that finished loading (or failed) before React attached listeners,
 *  - falls back to an on-brand tile if the photo can't be loaded.
 * Works for both catalogue products and saved order lines (needs brand, name, image).
 */
export default function ProductImage({ product, className = '' }) {
  const ref = useRef(null);
  const [state, setState] = useState('loading'); // loading | loaded | failed

  useEffect(() => {
    setState('loading');
    const img = ref.current;
    if (img && img.complete) setState(img.naturalWidth > 0 ? 'loaded' : 'failed');
  }, [product.image]);

  if (state === 'failed') {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={product.name}>
        <span>{product.brand.charAt(0)}</span>
        <small>{product.brand}</small>
      </div>
    );
  }
  return (
    <img
      ref={ref}
      className={`${className} img-fade ${state === 'loaded' ? 'is-loaded' : ''}`}
      src={product.image}
      alt={product.name}
      loading="lazy"
      decoding="async"
      onLoad={() => setState('loaded')}
      onError={() => setState('failed')}
    />
  );
}
