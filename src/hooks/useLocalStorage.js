import { useState, useEffect } from "react";

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) return JSON.parse(item);
      if (key === "atit-theme") {
        const legacy = window.localStorage.getItem("isDark");
        if (legacy === "true") return "dark";
        if (legacy === "false") return "light";
      }
      return initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // ignore storage errors
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
