import { useCallback, useEffect, useState } from 'react';

const ROUTES = ['/', '/bag', '/coupons', '/checkout', '/success'];

const read = () => {
  const path = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES.includes(path) ? path : '/';
};

export function useHashRoute() {
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const onChange = () => {
      setRoute(read());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((path) => {
    window.location.hash = path;
  }, []);

  return [route, navigate];
}
