import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('theme') || 'light',
  );
  const [colorblind, setColorblind] = useState(
    () => localStorage.getItem('colorblind') === 'true',
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-colorblind', colorblind ? 'true' : 'false');
    localStorage.setItem('colorblind', colorblind);
  }, [colorblind]);

  const toggle          = () => setTheme(t => (t === 'light' ? 'dark' : 'light'));
  const toggleColorblind = () => setColorblind(v => !v);

  return (
    <ThemeContext.Provider value={{ theme, toggle, colorblind, toggleColorblind }}>
      {children}
    </ThemeContext.Provider>
  );
}
