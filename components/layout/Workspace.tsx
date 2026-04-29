'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { LeftRail } from './LeftRail';

interface WorkspaceProps {
  children: React.ReactNode;
  inspector?: React.ReactNode;
  showInspector?: boolean;
}

export function Workspace({ children, inspector, showInspector = false }: WorkspaceProps) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      <LeftRail />
      <main className="flex-1 min-w-0 overflow-hidden flex flex-col">
        {children}
      </main>
      {showInspector && inspector && (
        <aside className="w-80 shrink-0 border-l border-border overflow-hidden flex flex-col">
          {inspector}
        </aside>
      )}
    </div>
  );
}
