'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { Workspace } from '@/components/layout/Workspace';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { db } from '@/lib/db/schema';

export default function TemplateDetailPage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.id as string;

  const template = useLiveQuery(() => db.templates.get(templateId), [templateId]);

  if (!template) {
    return (
      <Workspace>
        <div className="flex items-center justify-center h-full text-muted-foreground">Loading...</div>
      </Workspace>
    );
  }

  const totalItems = template.sections.reduce((n, s) => n + s.items.length, 0);
  const blockers = template.sections.flatMap((s) => s.items).filter((i) => i.severity === 'blocker').length;

  const severityIcon: Record<string, React.ReactNode> = {
    blocker: <AlertCircle className="w-3.5 h-3.5 text-red-400" />,
    important: <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />,
    'nice-to-have': <Info className="w-3.5 h-3.5 text-muted-foreground" />,
  };

  return (
    <Workspace>
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0">
          <Button variant="ghost" size="icon" onClick={() => router.push('/templates')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-base truncate">{template.name}</h1>
            <p className="text-xs text-muted-foreground">{template.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary">{template.category}</Badge>
            <span className="text-xs text-muted-foreground">{totalItems} items · {blockers} blockers</span>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="max-w-2xl mx-auto px-8 py-6">
            {template.sections.map((section, si) => (
              <div key={section.id} className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs font-mono text-muted-foreground">{si + 1}</span>
                  <h2 className="font-semibold text-sm uppercase tracking-wide">{section.name}</h2>
                  {section.description && (
                    <p className="text-xs text-muted-foreground ml-1">{section.description}</p>
                  )}
                </div>
                <div className="space-y-2">
                  {section.items.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/20">
                      <div className="shrink-0 mt-0.5">
                        {severityIcon[item.severity]}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{item.text}</p>
                        {item.hint && <p className="text-xs text-muted-foreground mt-1 italic">{item.hint}</p>}
                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                          {item.categoryTags.map((tag) => (
                            <span key={tag} className="text-[11px] px-1.5 py-0.5 rounded bg-secondary/50 text-muted-foreground capitalize">{tag}</span>
                          ))}
                          {item.required && <span className="text-[11px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">required</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {si < template.sections.length - 1 && <Separator className="mt-8" />}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </Workspace>
  );
}
