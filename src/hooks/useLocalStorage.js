import { useState, useEffect } from 'react';

/**
 * Custom hook that syncs React state with browser localStorage.
 */
export function useLocalStorage(key, init) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return typeof init === 'function' ? init() : init;
      return JSON.parse(stored);
    } catch {
      return typeof init === 'function' ? init() : init;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or serialization errors in restricted contexts
    }
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;
