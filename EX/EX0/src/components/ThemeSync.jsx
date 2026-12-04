import { useContext, useEffect } from 'react';
import { AppStateContext } from '../context/AppProvider.jsx';

export function ThemeSync() {
  const { theme } = useContext(AppStateContext);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return null;
}
