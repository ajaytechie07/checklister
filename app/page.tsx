import React from 'react';
import Link from 'next/link';
import { SEED_TEMPLATES } from '@/lib/seeds';

const CATEGORY_LABELS: Record<string, string> = {
  review: 'Code & Design Review',
  design: 'Architecture',
  'tech-choice': 'Technology Decisions',
  estimation: 'Estimation',
  reliability: 'Reliability',
  process: 'Process',
  debugging: 'Debugging',
  deployment: 'Deployment & Release',
  security: 'Security & Data',
  'staff-eng': 'Staff Eng Decisions',
};

const CATEGORY_ORDER = ['review', 'design', 'tech-choice', 'estimation', 'reliability', 'process', 'debugging', 'deployment', 'security', 'staff-eng'];

const CATEGORY_ACCENT: Record<string, string> = {
  review: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  design: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  'tech-choice': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  estimation: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  reliability: 'bg-red-500/10 text-red-400 border-red-500/20',
  process: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
  debugging: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  deployment: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  security: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  'staff-eng': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
};

export default function HomePage() {
  const grouped = CATEGORY_ORDER.reduce<Record<string, typeof SEED_TEMPLATES>>((acc, cat) => {
    const items = SEED_TEMPLATES.filter((t) => t.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-5xl mx-auto px-10 py-14">

        {/* Header */}
        <div className="mb-12">
          <h1 className="text-2xl font-mono font-semibold tracking-tight mb-2">Checklister</h1>
          <p className="text-base text-muted-foreground">
            {SEED_TEMPLATES.length} decision checklists for engineers. Click any card to see all items.
          </p>
        </div>

        {/* Groups */}
        <div className="space-y-12">
          {Object.entries(grouped).map(([category, templates]) => (
            <section key={category}>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-5">
                {CATEGORY_LABELS[category] ?? category}
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {templates.map((template) => {
                  const itemCount = template.sections.reduce((n, s) => n + s.items.length, 0);
                  const blockerCount = template.sections.reduce(
                    (n, s) => n + s.items.filter((i) => i.severity === 'blocker').length,
                    0
                  );
                  const sectionNames = template.sections.map((s) => s.name);

                  return (
                    <Link key={template.id} href={`/checklist/${template.slug}`}>
                      <div className="group h-full p-6 rounded-xl border border-border bg-card hover:border-border/80 hover:bg-accent/30 transition-all cursor-pointer">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <h3 className="text-base font-semibold leading-snug">{template.name}</h3>
                          <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded border ${CATEGORY_ACCENT[category]}`}>
                            {itemCount} items
                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                          {template.description}
                        </p>

                        {/* Section pills */}
                        <div className="flex flex-wrap gap-2 mb-5">
                          {sectionNames.map((name) => (
                            <span key={name} className="text-xs px-2.5 py-1 rounded-md bg-secondary text-muted-foreground">
                              {name}
                            </span>
                          ))}
                        </div>

                        {/* Stats row */}
                        <div className="flex items-center gap-5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                            {blockerCount} blockers
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
                            {itemCount - blockerCount} other checks
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Footer legend */}
        <div className="mt-14 pt-6 border-t border-border flex items-center gap-8 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500" /> blocker — must address</span>
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-yellow-400" /> important</span>
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-zinc-500" /> optional</span>
        </div>

      </div>
    </div>
  );
}
