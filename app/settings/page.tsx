'use client';

import React, { useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Upload } from 'lucide-react';
import { Workspace } from '@/components/layout/Workspace';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { db } from '@/lib/db/schema';
import { exportBundle, importBundle } from '@/lib/export';
import { toast } from 'sonner';

export default function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const templateCount = useLiveQuery(() => db.templates.count(), []);
  const recordCount = useLiveQuery(() => db.records.count(), []);
  const sessionCount = useLiveQuery(() => db.sessions.count(), []);

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importBundle(file);
      toast.success('Import successful');
    } catch {
      toast.error('Import failed — invalid bundle');
    }
    e.target.value = '';
  }

  async function clearAll() {
    if (!confirm('Delete all local data? This cannot be undone.')) return;
    await db.transaction('rw', [db.sessions, db.records, db.reflections], async () => {
      await db.sessions.clear();
      await db.records.clear();
      await db.reflections.clear();
    });
    localStorage.removeItem('checklister-seed-version');
    toast.success('Local data cleared — reload to re-seed templates');
  }

  return (
    <Workspace>
      <div className="flex flex-col h-full">
        <div className="flex items-center px-6 py-4 border-b border-border shrink-0">
          <h1 className="text-base font-semibold">Settings</h1>
        </div>
        <ScrollArea className="flex-1">
          <div className="max-w-lg mx-auto px-8 py-8 space-y-8">
            {/* Data */}
            <section>
              <h2 className="text-sm font-semibold mb-1">Local data</h2>
              <p className="text-xs text-muted-foreground mb-4">All data is stored in your browser (IndexedDB). Nothing is sent to any server.</p>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {([['Templates', templateCount], ['Sessions', sessionCount], ['Records', recordCount]] as [string, number | undefined][]).map(([label, count]) => (
                  <div key={label} className="p-3 rounded-lg bg-secondary/30 text-center">
                    <p className="text-lg font-mono font-semibold">{count ?? '—'}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={exportBundle}>
                  <Download className="w-4 h-4 mr-1.5" />
                  Export bundle
                </Button>
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-4 h-4 mr-1.5" />
                  Import bundle
                </Button>
                <input ref={fileInputRef} type="file" accept=".zip" className="hidden" onChange={handleImport} />
              </div>
            </section>

            <Separator />

            {/* Danger zone */}
            <section>
              <h2 className="text-sm font-semibold text-destructive mb-1">Danger zone</h2>
              <p className="text-xs text-muted-foreground mb-4">These actions are irreversible. Export a bundle first.</p>
              <Button variant="destructive" size="sm" onClick={clearAll}>
                Clear all local data
              </Button>
            </section>

            <Separator />

            {/* Keyboard shortcuts */}
            <section>
              <h2 className="text-sm font-semibold mb-3">Keyboard shortcuts</h2>
              <div className="space-y-2 text-sm">
                {([
                  ['⌘K', 'Open command palette'],
                  ['⌘N', 'New session'],
                  ['⌘↵', 'Close session (in session view)'],
                  ['J / K', 'Navigate items'],
                  ['1', 'Mark checked'],
                  ['2', 'Mark partial'],
                  ['3', 'Mark concern'],
                  ['4', 'Mark N/A'],
                  ['N', 'Add note to focused item'],
                  ['?', 'Open this help page'],
                ] as [string, string][]).map(([key, desc]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{desc}</span>
                    <kbd className="px-2 py-0.5 rounded bg-secondary text-xs font-mono">{key}</kbd>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </ScrollArea>
      </div>
    </Workspace>
  );
}
