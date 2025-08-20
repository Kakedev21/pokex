import { useState, useEffect } from 'react';

export function useTheme() {
  const [isDark, setIsDark] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('theme-preference');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      if (stored === 'dark' || (!stored && prefersDark)) {
        setIsDark(true);
        document.documentElement.classList.add('dark');
      } else {
        setIsDark(false);
        document.documentElement.classList.remove('dark');
      }
    } catch (error) {
      console.error('Failed to load theme preference:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    
    try {
      if (newIsDark) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme-preference', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme-preference', 'light');
      }
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  };

  return { isDark, toggleTheme, loading };
}