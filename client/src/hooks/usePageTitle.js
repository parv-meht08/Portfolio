import { useEffect } from 'react';
import { profile } from '../data/portfolio.js';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${profile.name}`
      : `${profile.name} | ${profile.roleDetail}`;
  }, [title]);
}
