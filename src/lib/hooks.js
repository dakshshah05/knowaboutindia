import { useEffect, useState } from 'react';

export function useMedia(query) {
  const [on, setOn] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const f = () => setOn(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [query]);
  return on;
}

// The theme lives on <html>, so every component that asks sees the same value.
export function useTheme() {
  const [theme, set] = useState(() => document.documentElement.dataset.theme || 'day');
  useEffect(() => {
    const el = document.documentElement;
    const watch = new MutationObserver(() => set(el.dataset.theme));
    watch.observe(el, { attributes: true, attributeFilter: ['data-theme'] });
    return () => watch.disconnect();
  }, []);
  const toggle = () => {
    const next = theme === 'day' ? 'night' : 'day';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Private browsing: the choice just won't be remembered.
    }
  };
  return [theme, toggle];
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Know About India` : 'Know About India';
  }, [title]);
}

// Fetches JSON and reports loading, error and data. `retry` runs it again.
export function useJson(url) {
  const [state, set] = useState({ loading: true });
  const [n, bump] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    set({ loading: true });
    fetch(url, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => set({ data }))
      .catch((error) => stop.signal.aborted || set({ error }));
    return () => stop.abort();
  }, [url, n]);
  return { ...state, retry: () => bump((x) => x + 1) };
}
