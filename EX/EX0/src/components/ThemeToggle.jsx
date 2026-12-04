import { memo, useContext } from 'react';
import { AppDispatchContext } from '../context/AppProvider.jsx';

export const ThemeToggle = memo(function ThemeToggle() {
  const dispatch = useContext(AppDispatchContext);

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      Toggle theme
    </button>
  );
});
