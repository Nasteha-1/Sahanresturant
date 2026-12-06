import { useEffect } from 'react';

export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | Sahan Restaurant` : 'Sahan Restaurant | Taste the Difference';
  }, [title]);
};

export default usePageTitle;
