import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * Shared booking state:
 *  - `selection`: the space + occasion currently chosen in the Space Explorer
 *  - `drawerOpen`: whether the walkthrough drawer is visible
 * Any CTA on the page can call `openDrawer()` and the drawer will be
 * pre-filled with whatever the guest last explored.
 */
const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [selection, setSelection] = useState({ zone: 'lawn', occasion: 'Birthday' });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = useCallback((override) => {
    if (override) setSelection((prev) => ({ ...prev, ...override }));
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo(
    () => ({ selection, setSelection, drawerOpen, openDrawer, closeDrawer }),
    [selection, drawerOpen, openDrawer, closeDrawer]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>');
  return ctx;
}
