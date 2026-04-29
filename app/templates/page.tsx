'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { LayoutTemplate, ChevronRight } from 'lucide-react';
import { Workspace } from '@/components/layout/Workspace';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { db } from '@/lib/db/schema';
import { cn } from '@/lib/utils';

const CATEGORIES = ['all', 'review', 'design', 'tech-choice', 'estimation', 'reliability', 'process'];

export default function TemplatesPage() {
  const router = useRouter();
  const [category, setCategory] = useState('all');

  const templates = useLiveQuery(async () => {
    const all = await db.templates.toArray();
    if (category === 'all') return all;
    return all.filter((t) => t.category === category);
  }, [category]);

  return (
    <Workspace>
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-4 px-6 py-4 border-b border-border shrink-0">
          <h1 className="text-base font-semibold">Templates</h1>
        </div>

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
          <div className="p-6 grid grid-cols-2 gap-3 max-w-4xl">
            {templates?.map((template) => (
              <button
                key={template.id}
                onClick={() => router.push(`/templates/${template.id}`)}
                className="text-left p-4 rounded-lg border border-border hover:bg-accent/30 transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <LayoutTemplate className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{template.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{template.description}</p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <Badge variant="secondary" className="text-[11px]">{template.category}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {template.sections.reduce((n, s) => n + s.items.length, 0)} items
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>
    </Workspace>
  );
}
