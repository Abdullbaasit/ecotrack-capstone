
'use client';

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';

interface MobileNavigationContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const MobileNavigationContext =
  createContext<MobileNavigationContextType | null>(null);

export function MobileNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <MobileNavigationContext.Provider value={{ open, setOpen }}>
      {children}
    </MobileNavigationContext.Provider>
  );
}

export function useMobileNavigation() {
  const context = useContext(MobileNavigationContext);

  if (!context) {
    throw new Error(
      'useMobileNavigation must be used within MobileNavigationProvider'
    );
  }

  return context;
}
