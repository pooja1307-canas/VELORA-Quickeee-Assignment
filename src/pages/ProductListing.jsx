import { useEffect, useMemo, useState } from 'react';
import { PackageSearch, Search, X } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
import { discountPercent } from '../utils/cart.js';

const SORTS = {
  featured: { label: 'Featured', fn: () => 0 },
  'price-asc': { label: 'Price: Low to High', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: High to Low', fn: (a, b) => b.price - a.price },
  discount: {
    label: 'Biggest Discount',
    fn: (a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp),
  },
};

export default function ProductListing() {
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');

  // Simulated network latency so the loading state is real and visible.
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS
      .filter((p) => category === 'All' || p.category === category)
      .filter((p) => !q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [category, query, sort]);

  const reset = () => { setCategory('All'); setQuery(''); setSort('featured'); };

  return (
    <>
      <section className="hero">
        <p className="eyebrow">The Winter Edit · 2026</p>
        <h1>Everyday, <em>considered.</em></h1>
        <p className="hero__sub">
          Handcrafted textiles, ceramics and essentials from India’s finest small makers – chosen to be used, loved and kept.
        </p>
      </section>

      <section className="container" aria-labelledby="shop-heading">
        <h2 id="shop-heading" className="sr-only">Shop all products</h2>

        <div className="toolbar">
          <div className="search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search kurtas, candles, wallets…"
              aria-label="Search products"
            />
            {query && (
              <button type="button" className="search__clear" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>
          <label className="select">
            <span className="sr-only">Sort products</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </label>
        </div>

        <div className="tabs" role="tablist" aria-label="Categories">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              className={`tab ${category === c ? 'is-active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {!loading && (
          <p className="result-count" aria-live="polite">
            {results.length} {results.length === 1 ? 'product' : 'products'}
          </p>
        )}

        {loading ? (
          <div className="grid" aria-busy="true" aria-label="Loading products">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card card--skeleton" aria-hidden="true">
                <div className="skeleton skeleton--img" />
                <div className="card__body">
                  <div className="skeleton skeleton--line" style={{ width: '40%' }} />
                  <div className="skeleton skeleton--line" style={{ width: '85%' }} />
                  <div className="skeleton skeleton--line" style={{ width: '55%' }} />
                  <div className="skeleton skeleton--btn" />
                </div>
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="empty">
            <PackageSearch size={44} aria-hidden="true" />
            <h3>Nothing matches your search</h3>
            <p>Try a different keyword or clear your filters to see everything.</p>
            <button type="button" className="btn btn--outline" onClick={reset}>Clear filters</button>
          </div>
        ) : (
          <div className="grid">
            {results.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </>
  );
}
