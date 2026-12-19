import { useEffect } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';
import ProductListing from './pages/ProductListing.jsx';
import Bag from './pages/Bag.jsx';
import Coupons from './pages/Coupons.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import { useHashRoute } from './hooks/useHashRoute.js';
import { useStore } from './hooks/useStore.jsx';

export default function App() {
  const [route, navigate] = useHashRoute();
  const { items, order } = useStore();

  // Route guards: no checkout with an empty bag, no success page without an order.
  useEffect(() => {
    if (route === '/checkout' && items.length === 0) navigate('/bag');
    if (route === '/success' && !order) navigate('/');
  }, [route, items.length, order, navigate]);

  const pages = {
    '/': <ProductListing navigate={navigate} />,
    '/bag': <Bag navigate={navigate} />,
    '/coupons': <Coupons navigate={navigate} />,
    '/checkout': <Checkout navigate={navigate} />,
    '/success': <OrderSuccess navigate={navigate} />,
  };

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header route={route} navigate={navigate} />
      <main id="main" className="main" tabIndex={-1}>
        {pages[route]}
      </main>
      <Footer />
      <Toast />
    </div>
  );
}
