import { createContext, useContext, useMemo, useState } from 'react';

/**
 * Lets any element request the custom cursor pill (e.g. "View Moment").
 * Usage: const { bind } = useCursor(); <figure {...bind('View Moment')} />
 */
const CursorContext = createContext(null);

export function CursorProvider({ children }) {
  const [label, setLabel] = useState(null);

  const value = useMemo(
    () => ({
      label,
      setLabel,
      bind: (text) => ({
        onMouseEnter: () => setLabel(text),
        onMouseLeave: () => setLabel(null),
      }),
    }),
    [label]
  );

  return <CursorContext.Provider value={value}>{children}</CursorContext.Provider>;
}

export function useCursor() {
  const ctx = useContext(CursorContext);
  if (!ctx) throw new Error('useCursor must be used inside <CursorProvider>');
  return ctx;
}
