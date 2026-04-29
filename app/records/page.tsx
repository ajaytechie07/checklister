'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { Search, FileText, Download } from 'lucide-react';
import { Workspace } from '@/components/layout/Workspace';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { db } from '@/lib/db/schema';
import { searchRecords } from '@/lib/db/queries/records';
import { exportBundle } from '@/lib/export';
import { cn } from '@/lib/utils';

const CATEGORIES = ['all', 'review', 'design', 'tech-choice', 'estimation', 'reliability', 'process'];

export default function RecordsPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const records = useLiveQuery(async () => {
    const results = await searchRecords(query);
    if (category === 'all') return results;
    return results.filter((r) => r.category === category);
  }, [query, category]);

  const confidenceVariant: Record<string, string> = {
    high: 'checked',
    medium: 'secondary',
    low: 'blocker',
  };

  return (
    <Workspace>
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-4 px-6 py-4 border-b border-border shrink-0">
          <h1 className="text-base font-semibold">Decision Records</h1>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search decisions, tags, reasoning..."
              className="pl-9"
            />
          </div>
          <Button variant="outline" size="sm" onClick={exportBundle}>
            <Download className="w-4 h-4 mr-1.5" />
            Export all
          </Button>
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-1 px-6 py-2 border-b border-border overflow-x-auto shrink-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                'px-3 py-1 rounded text-xs capitalize whitespace-nowrap transition-colors',
                category === cat ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6">
            {records && records.length > 0 ? (
              <div className="space-y-2">
                {records.map((record) => (
                  <button
                    key={record.id}
                    onClick={() => router.push(`/records/${record.id}`)}
                    className="w-full text-left p-4 rounded-lg border border-border hover:bg-accent/30 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                          <span className="font-medium text-sm truncate">{record.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{record.decision}</p>
                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                          {record.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="text-[11px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <Badge variant={(confidenceVariant[record.confidence] as never) ?? 'secondary'}>
                          {record.confidence}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(record.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <FileText className="w-10 h-10 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground text-sm">
                  {query ? 'No records match your search' : 'No decision records yet'}
                </p>
                {!query && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Start a session to create your first record
                  </p>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </Workspace>
  );
}
