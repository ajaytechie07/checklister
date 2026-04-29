'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Download, AlertTriangle } from 'lucide-react';
import { Workspace } from '@/components/layout/Workspace';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { db } from '@/lib/db/schema';
import { saveAs } from 'file-saver';

export default function RecordPage() {
  const router = useRouter();
  const params = useParams();
  const recordId = params.id as string;

  const record = useLiveQuery(() => db.records.get(recordId), [recordId]);

  function downloadMarkdown() {
    if (!record) return;
    const blob = new Blob([record.summaryMd], { type: 'text/markdown' });
    saveAs(blob, `${record.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.md`);
  }

  if (!record) {
    return (
      <Workspace>
        <div className="flex items-center justify-center h-full text-muted-foreground">Loading...</div>
      </Workspace>
    );
  }

  const confidenceVariant: Record<string, string> = { high: 'checked', medium: 'secondary', low: 'blocker' };
  const severityVariant: Record<string, string> = { blocker: 'blocker', important: 'concern', nice: 'secondary' };

  return (
    <Workspace>
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0">
          <Button variant="ghost" size="icon" onClick={() => router.push('/records')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-base truncate">{record.title}</h1>
            <p className="text-xs text-muted-foreground">{new Date(record.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant={(confidenceVariant[record.confidence] as never) ?? 'secondary'}>
              {record.confidence} confidence
            </Badge>
            <Button variant="outline" size="sm" onClick={downloadMarkdown}>
              <Download className="w-4 h-4 mr-1.5" />
              Export .md
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="max-w-3xl mx-auto px-8 py-8">
            {/* Decision */}
            <div className="mb-6">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Decision</p>
              <p className="text-lg font-medium">{record.decision}</p>
            </div>

            {/* Reasoning */}
            {record.reasoning && (
              <div className="mb-6">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Reasoning</p>
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{record.reasoning}</p>
              </div>
            )}

            {/* Concerns */}
            {record.concerns.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
                  Concerns ({record.concerns.length})
                </p>
                <div className="space-y-2">
                  {record.concerns.map((c, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{c.text}</p>
                      </div>
                      <Badge variant={(severityVariant[c.severity] as never) ?? 'secondary'} className="shrink-0 text-xs">
                        {c.severity}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator className="my-6" />

            {/* Tags */}
            <div className="flex items-center gap-2 flex-wrap">
              {record.tags.map((tag) => (
                <span key={tag} className="text-xs px-2 py-1 rounded bg-secondary text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>

            <Separator className="my-6" />

            {/* Raw markdown preview */}
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">Full record (markdown)</p>
              <pre className="text-xs text-muted-foreground bg-secondary/30 rounded-lg p-4 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
                {record.summaryMd}
              </pre>
            </div>
          </div>
        </ScrollArea>
      </div>
    </Workspace>
  );
}
