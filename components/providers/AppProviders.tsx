'use client';

import React, { useEffect, useState } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from 'sonner';
import { CommandPalette } from '@/components/palette/CommandPalette';
import { loadSeedsIfNeeded } from '@/lib/db/seed';

export const SeedsReadyContext = React.createContext(false);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [seedsReady, setSeedsReady] = useState(false);

  useEffect(() => {
    loadSeedsIfNeeded()
      .catch(console.error)
      .finally(() => setSeedsReady(true));
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        window.location.href = '/help';
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <SeedsReadyContext.Provider value={seedsReady}>
      <TooltipProvider>
        {children}
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        <Toaster theme="dark" position="bottom-right" />
      </TooltipProvider>
    </SeedsReadyContext.Provider>
  );
}
