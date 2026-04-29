'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCircle2, Circle, AlertTriangle, Minus, ChevronRight, ChevronLeft, MessageSquare, ArrowLeft } from 'lucide-react';
import { Workspace } from '@/components/layout/Workspace';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { db } from '@/lib/db/schema';
import { updateSession, closeSession } from '@/lib/db/queries/sessions';
import { getTemplateById } from '@/lib/db/queries/templates';
import { saveRecord } from '@/lib/db/queries/records';
import { computeSessionProgress } from '@/lib/session/progress';
import { buildDecisionRecord } from '@/lib/markdown/record';
import type { Template, Session, ItemState, TemplateSection, SessionItemState } from '@/types';
import { cn } from '@/lib/utils';

const STATE_ICONS: Record<ItemState, React.ReactNode> = {
  unseen: <Circle className="w-4 h-4 text-muted-foreground" />,
  checked: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
  partial: <CheckCircle2 className="w-4 h-4 text-yellow-400" />,
  concern: <AlertTriangle className="w-4 h-4 text-amber-400" />,
  na: <Minus className="w-4 h-4 text-muted-foreground/50" />,
};

const STATE_LABELS: Record<ItemState, string> = {
  unseen: 'Not addressed',
  checked: 'Checked',
  partial: 'Partial',
  concern: 'Concern',
  na: 'N/A',
};

const SEVERITY_COLORS: Record<string, string> = {
  blocker: 'text-red-400',
  important: 'text-yellow-400',
  'nice-to-have': 'text-muted-foreground',
};

export default function SessionPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;

  const session = useLiveQuery(() => db.sessions.get(sessionId), [sessionId]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
  const [noteItemId, setNoteItemId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [closingTitle, setClosingTitle] = useState('');
  const [closingDecision, setClosingDecision] = useState('');
  const [closingReasoning, setClosingReasoning] = useState('');

  const confidenceColors: Record<string, string> = { low: 'blocker', medium: 'concern', high: 'checked' };

  useEffect(() => {
    if (!session) return;
    Promise.all(session.templateIds.map((id) => getTemplateById(id))).then((ts) =>
      setTemplates(ts.filter(Boolean) as Template[])
    );
    if (!closingTitle && session.intent) setClosingTitle(session.intent);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id, session?.templateIds.join(',')]);

  const allSections: (TemplateSection & { templateName: string })[] = templates.flatMap((t) =>
    t.sections.map((s) => ({ ...s, templateName: t.name }))
  );

  const currentSection = allSections[sectionIndex];

  const setItemState = useCallback(
    async (itemId: string, state: ItemState) => {
      if (!session) return;
      const existing = session.itemStates[itemId];
      const updated: SessionItemState = {
        state,
        note: existing?.note,
        aiProbes: existing?.aiProbes,
        updatedAt: Date.now(),
      };
      const newSession: Session = {
        ...session,
        itemStates: { ...session.itemStates, [itemId]: updated },
      };
      await updateSession(newSession);
    },
    [session]
  );

  const saveNote = useCallback(
    async (itemId: string, note: string) => {
      if (!session) return;
      const existing = session.itemStates[itemId] ?? { state: 'unseen' as ItemState, updatedAt: Date.now() };
      const updated: SessionItemState = { ...existing, note, updatedAt: Date.now() };
      const newSession: Session = {
        ...session,
        itemStates: { ...session.itemStates, [itemId]: updated },
      };
      await updateSession(newSession);
    },
    [session]
  );

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      if (e.key === 'j' || e.key === 'ArrowDown') {
        if (!currentSection) return;
        const items = currentSection.items;
        const idx = focusedItemId ? items.findIndex((i) => i.id === focusedItemId) : -1;
        if (idx < items.length - 1) setFocusedItemId(items[idx + 1].id);
      }
      if (e.key === 'k' || e.key === 'ArrowUp') {
        if (!currentSection) return;
        const items = currentSection.items;
        const idx = focusedItemId ? items.findIndex((i) => i.id === focusedItemId) : items.length;
        if (idx > 0) setFocusedItemId(items[idx - 1].id);
      }
      if (focusedItemId) {
        if (e.key === '1') setItemState(focusedItemId, 'checked');
        if (e.key === '2') setItemState(focusedItemId, 'partial');
        if (e.key === '3') setItemState(focusedItemId, 'concern');
        if (e.key === '4') setItemState(focusedItemId, 'na');
        if (e.key === 'n') {
          const existing = session?.itemStates[focusedItemId];
          setNoteText(existing?.note ?? '');
          setNoteItemId(focusedItemId);
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') setCloseDialogOpen(true);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedItemId, currentSection, session, setItemState]);

  const progress = session && templates.length > 0 ? computeSessionProgress(session, templates) : null;

  const concerns = session
    ? Object.entries(session.itemStates)
        .filter(([, s]) => s.state === 'concern')
        .map(([itemId, s]) => {
          const item = templates.flatMap((t) => t.sections.flatMap((sec) => sec.items)).find((i) => i.id === itemId);
          return { item, note: s.note };
        })
        .filter((c) => c.item)
    : [];

  async function handleCloseSession() {
    if (!session || !closingTitle.trim() || !closingDecision.trim()) return;
    const record = buildDecisionRecord(session, templates, closingTitle.trim(), closingDecision.trim(), closingReasoning.trim());
    await saveRecord(record);
    await closeSession(session.id);
    router.push(`/records/${record.id}`);
  }

  if (!session) {
    return (
      <Workspace>
        <div className="flex items-center justify-center h-full text-muted-foreground">Loading session...</div>
      </Workspace>
    );
  }

  if (session.templateIds.length === 0 || (templates.length === 0 && session.templateIds.length > 0 && session.status === 'active')) {
    const isLoadingTemplates = session.templateIds.length > 0 && templates.length === 0;
    return (
      <Workspace>
        <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
          {isLoadingTemplates ? (
            <p className="text-muted-foreground">Loading templates...</p>
          ) : (
            <>
              <p className="text-muted-foreground font-medium">This session has no templates attached.</p>
              <p className="text-sm text-muted-foreground max-w-sm">
                This happens if the app was started before templates finished loading. Go back and start a new session.
              </p>
              <Button onClick={() => router.push('/')}>Back to home</Button>
            </>
          )}
        </div>
      </Workspace>
    );
  }

  const inspector = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">Progress</p>
        {progress && (
          <>
            <Progress value={progress.percent} className="mb-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{progress.addressedItems}/{progress.totalItems} items</span>
              <Badge variant={(confidenceColors[progress.confidence] as never) ?? 'secondary'}>
                {progress.confidence} confidence
              </Badge>
            </div>
            {progress.totalRequired > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                {progress.addressedRequired}/{progress.totalRequired} required
              </p>
            )}
          </>
        )}
      </div>
      {concerns.length > 0 && (
        <div className="p-4 border-b border-border">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
            Concerns ({concerns.length})
          </p>
          <ScrollArea className="max-h-48">
            <div className="space-y-2">
              {concerns.map((c, i) => (
                <div key={i} className="flex gap-2 text-xs">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-foreground">{c.item!.text}</p>
                    {c.note && <p className="text-muted-foreground mt-0.5">{c.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}
      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Shortcuts</p>
        <div className="space-y-1 text-xs text-muted-foreground font-mono">
          <div className="flex justify-between"><span>J/K</span><span>navigate items</span></div>
          <div className="flex justify-between"><span>1</span><span>checked</span></div>
          <div className="flex justify-between"><span>2</span><span>partial</span></div>
          <div className="flex justify-between"><span>3</span><span>concern</span></div>
          <div className="flex justify-between"><span>4</span><span>n/a</span></div>
          <div className="flex justify-between"><span>N</span><span>add note</span></div>
          <div className="flex justify-between"><span>⌘↵</span><span>close session</span></div>
        </div>
      </div>
      <div className="mt-auto p-4 border-t border-border">
        <Button className="w-full" onClick={() => setCloseDialogOpen(true)}>
          Close &amp; Create Record
        </Button>
      </div>
    </div>
  );

  return (
    <Workspace inspector={inspector} showInspector>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0">
          <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{session.intent}</p>
            <p className="text-xs text-muted-foreground">{templates.map((t) => t.name).join(' + ')}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground">
            <span>{sectionIndex + 1} / {allSections.length}</span>
          </div>
        </div>

        {/* Section progress tabs */}
        <div className="flex items-center gap-1 px-6 py-2 border-b border-border overflow-x-auto shrink-0">
          {allSections.map((section, i) => {
            const sectionItems = section.items;
            const addressed = sectionItems.filter((item) => {
              const s = session.itemStates[item.id];
              return s && s.state !== 'unseen';
            }).length;
            const hasConcern = sectionItems.some((item) => session.itemStates[item.id]?.state === 'concern');
            return (
              <button
                key={section.id}
                onClick={() => setSectionIndex(i)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded text-xs whitespace-nowrap transition-colors',
                  i === sectionIndex ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent/50',
                  hasConcern && 'text-amber-400'
                )}
              >
                {addressed === sectionItems.length && addressed > 0 ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ) : hasConcern ? (
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                ) : addressed > 0 ? (
                  <div className="w-3 h-3 rounded-full bg-primary/50" />
                ) : (
                  <div className="w-3 h-3 rounded-full border border-border" />
                )}
                {section.name}
              </button>
            );
          })}
        </div>

        {/* Items */}
        <ScrollArea className="flex-1">
          <div className="px-6 py-6 max-w-2xl">
            {currentSection && (
              <>
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-1">{currentSection.name}</h2>
                  {currentSection.description && (
                    <p className="text-sm text-muted-foreground">{currentSection.description}</p>
                  )}
                </div>
                <div className="space-y-2">
                  {currentSection.items.map((item) => {
                    const itemState = session.itemStates[item.id];
                    const state: ItemState = itemState?.state ?? 'unseen';
                    const isFocused = focusedItemId === item.id;

                    return (
                      <div
                        key={item.id}
                        onClick={() => setFocusedItemId(item.id)}
                        className={cn(
                          'group flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                          isFocused ? 'border-primary/50 bg-primary/5' : 'border-transparent hover:border-border hover:bg-accent/30',
                          state === 'concern' && 'border-amber-500/30 bg-amber-500/5'
                        )}
                      >
                        <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0">
                          {STATE_ICONS[state]}
                          <span className={cn('text-[10px]', SEVERITY_COLORS[item.severity])}>
                            {item.severity === 'blocker' ? '!!' : item.severity === 'important' ? '!' : ''}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn('text-sm', state === 'na' && 'line-through text-muted-foreground')}>
                            {item.text}
                          </p>
                          {item.hint && (
                            <p className="text-xs text-muted-foreground mt-1 italic">{item.hint}</p>
                          )}
                          {itemState?.note && (
                            <p className="text-xs text-muted-foreground mt-1 bg-secondary/50 px-2 py-1 rounded">
                              {itemState.note}
                            </p>
                          )}
                          {isFocused && (
                            <div className="flex items-center gap-1 mt-2">
                              {(['checked', 'partial', 'concern', 'na'] as ItemState[]).map((s, i) => (
                                <button
                                  key={s}
                                  onClick={(e) => { e.stopPropagation(); setItemState(item.id, s); }}
                                  className={cn(
                                    'flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors',
                                    state === s ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-accent'
                                  )}
                                >
                                  <span className="text-muted-foreground font-mono">{i + 1}</span>
                                  {STATE_LABELS[s]}
                                </button>
                              ))}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNoteText(itemState?.note ?? '');
                                  setNoteItemId(item.id);
                                }}
                                className="flex items-center gap-1 px-2 py-1 rounded text-xs border border-border hover:bg-accent"
                              >
                                <MessageSquare className="w-3 h-3" />
                                Note
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </ScrollArea>

        {/* Section nav */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border shrink-0">
          <Button
            variant="ghost"
            onClick={() => setSectionIndex((i) => Math.max(0, i - 1))}
            disabled={sectionIndex === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>
          {sectionIndex < allSections.length - 1 ? (
            <Button onClick={() => setSectionIndex((i) => i + 1)}>
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={() => setCloseDialogOpen(true)}>
              Close session &amp; create record
            </Button>
          )}
        </div>
      </div>

      {/* Note dialog */}
      <Dialog open={!!noteItemId} onOpenChange={(o) => !o && setNoteItemId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add note</DialogTitle>
            <DialogDescription>
              {noteItemId && currentSection?.items.find((i) => i.id === noteItemId)?.text}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Your observation, concern, or context..."
            rows={4}
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNoteItemId(null)}>Cancel</Button>
            <Button onClick={async () => {
              if (noteItemId) {
                await saveNote(noteItemId, noteText);
              }
              setNoteItemId(null);
            }}>Save note</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Close session dialog */}
      <Dialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Close session &amp; create Decision Record</DialogTitle>
            <DialogDescription>
              Summarize your decision. This becomes a searchable artifact.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Title</label>
              <Input
                value={closingTitle}
                onChange={(e) => setClosingTitle(e.target.value)}
                placeholder="e.g. HLD Review — Payments Service v2"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Decision</label>
              <Input
                value={closingDecision}
                onChange={(e) => setClosingDecision(e.target.value)}
                placeholder="e.g. Approved with 2 concerns to address before launch"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Reasoning (optional)</label>
              <Textarea
                value={closingReasoning}
                onChange={(e) => setClosingReasoning(e.target.value)}
                placeholder="Key factors behind this decision..."
                rows={3}
              />
            </div>
            {progress && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 text-sm">
                <Badge variant={(confidenceColors[progress.confidence] as never) ?? 'secondary'}>
                  {progress.confidence} confidence
                </Badge>
                <span className="text-muted-foreground">
                  {progress.addressedItems}/{progress.totalItems} items · {concerns.length} concerns
                </span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleCloseSession}
              disabled={!closingTitle.trim() || !closingDecision.trim()}
            >
              Create Decision Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Workspace>
  );
}
