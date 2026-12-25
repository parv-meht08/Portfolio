import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { getMeta } from '../../lib/meta.js';

/** Keeps the tab title in step with the page after the first load. */
export default function PageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = getMeta(pathname.replace(/(.)\/+$/, '$1')).title;
  }, [pathname]);
  return null;
}
