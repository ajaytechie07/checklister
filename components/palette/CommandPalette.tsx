'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import { Search, Plus, FileText, LayoutTemplate, Settings, HelpCircle } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';
import { cn } from '@/lib/utils';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const recentRecords = useLiveQuery(
    () => db.records.orderBy('createdAt').reverse().limit(5).toArray(),
    []
  );

  function runAction(action: () => void) {
    action();
    onOpenChange(false);
    setSearch('');
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-xl overflow-hidden">
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Command.Input
              placeholder="What are you looking for?"
              value={search}
              onValueChange={setSearch}
              className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 border-0 focus:ring-0"
            />
          </div>
          <Command.List className="max-h-[400px] overflow-y-auto overflow-x-hidden">
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
              No results found.
            </Command.Empty>
            <Command.Group heading="Actions">
              <Command.Item
                value="new session"
                onSelect={() => runAction(() => router.push('/sessions/new'))}
                className="flex items-center gap-2 cursor-pointer rounded-md aria-selected:bg-accent"
              >
                <Plus className="w-4 h-4" />
                <span>Start new decision session</span>
                <span className="ml-auto text-xs text-muted-foreground">⌘N</span>
              </Command.Item>
              <Command.Item
                value="records decisions"
                onSelect={() => runAction(() => router.push('/records'))}
                className="flex items-center gap-2 cursor-pointer rounded-md aria-selected:bg-accent"
              >
                <FileText className="w-4 h-4" />
                <span>View decision records</span>
              </Command.Item>
              <Command.Item
                value="templates checklist"
                onSelect={() => runAction(() => router.push('/templates'))}
                className="flex items-center gap-2 cursor-pointer rounded-md aria-selected:bg-accent"
              >
                <LayoutTemplate className="w-4 h-4" />
                <span>Browse templates</span>
              </Command.Item>
              <Command.Item
                value="settings"
                onSelect={() => runAction(() => router.push('/settings'))}
                className="flex items-center gap-2 cursor-pointer rounded-md aria-selected:bg-accent"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Command.Item>
              <Command.Item
                value="help keyboard shortcuts"
                onSelect={() => runAction(() => router.push('/help'))}
                className="flex items-center gap-2 cursor-pointer rounded-md aria-selected:bg-accent"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Keyboard shortcuts</span>
                <span className="ml-auto text-xs text-muted-foreground">?</span>
              </Command.Item>
            </Command.Group>
            {recentRecords && recentRecords.length > 0 && (
              <Command.Group heading="Recent Records">
                {recentRecords.map((record) => (
                  <Command.Item
                    key={record.id}
                    value={`record ${record.title} ${record.tags.join(' ')}`}
                    onSelect={() => runAction(() => router.push(`/records/${record.id}`))}
                    className="flex items-center gap-2 cursor-pointer rounded-md aria-selected:bg-accent"
                  >
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span>{record.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground capitalize">{record.confidence}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
