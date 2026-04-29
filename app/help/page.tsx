'use client';

import React from 'react';
import { Workspace } from '@/components/layout/Workspace';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export default function HelpPage() {
  const shortcuts = [
    { key: '⌘K', desc: 'Open command palette — navigate anywhere by typing' },
    { key: '⌘N', desc: 'Start a new decision session' },
    { key: '⌘↵', desc: 'Close the active session and create a Decision Record' },
    { key: 'J / ↓', desc: 'Focus next checklist item' },
    { key: 'K / ↑', desc: 'Focus previous checklist item' },
    { key: '1', desc: 'Mark focused item as Checked — fully addressed' },
    { key: '2', desc: 'Mark focused item as Partial — partially addressed' },
    { key: '3', desc: 'Mark focused item as Concern — flagged for follow-up' },
    { key: '4', desc: 'Mark focused item as N/A — not applicable' },
    { key: 'N', desc: 'Open note editor for the focused item' },
    { key: '?', desc: 'Open this help page' },
    { key: '/', desc: 'Focus search (in records and templates views)' },
  ];

  return (
    <Workspace>
      <ScrollArea className="h-full">
        <div className="max-w-2xl mx-auto px-8 py-8">
          <h1 className="text-xl font-semibold font-mono mb-2">Keyboard shortcuts</h1>
          <p className="text-sm text-muted-foreground mb-8">
            Checklister is designed to be used without a mouse. Every action has a keyboard shortcut.
          </p>
          <div className="space-y-2">
            {shortcuts.map(({ key, desc }) => (
              <div key={key} className="flex items-center gap-4 py-2">
                <kbd className="w-20 shrink-0 text-center px-2 py-1 rounded bg-secondary text-xs font-mono">{key}</kbd>
                <span className="text-sm text-muted-foreground">{desc}</span>
              </div>
            ))}
          </div>
          <Separator className="my-8" />
          <h2 className="text-base font-semibold mb-4">Item states</h2>
          <div className="space-y-3">
            {[
              { state: '✓ Checked', desc: 'This item was reviewed and is in good shape.' },
              { state: '◑ Partial', desc: 'This item was partially addressed — some gaps remain but not a blocker.' },
              { state: '⚠ Concern', desc: 'This item raised a concern. It will appear in the Decision Record and affects confidence.' },
              { state: '— N/A', desc: 'This item does not apply to this decision.' },
            ].map(({ state, desc }) => (
              <div key={state} className="flex gap-3">
                <span className="w-20 shrink-0 font-mono text-sm">{state}</span>
                <span className="text-sm text-muted-foreground">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </ScrollArea>
    </Workspace>
  );
}
