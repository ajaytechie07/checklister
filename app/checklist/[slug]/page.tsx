import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SEED_TEMPLATES } from '@/lib/seeds';

const SEVERITY_DOT: Record<string, string> = {
  blocker: 'bg-red-500',
  important: 'bg-yellow-400',
  'nice-to-have': 'bg-zinc-500',
};

const SEVERITY_LABEL: Record<string, string> = {
  blocker: 'blocker',
  important: 'important',
  'nice-to-have': 'optional',
};

export function generateStaticParams() {
  return SEED_TEMPLATES.map((t) => ({ slug: t.slug }));
}

export default async function ChecklistDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const template = SEED_TEMPLATES.find((t) => t.slug === slug);
  if (!template) notFound();

  const itemCount = template.sections.reduce((n, s) => n + s.items.length, 0);
  const blockerCount = template.sections.reduce(
    (n, s) => n + s.items.filter((i) => i.severity === 'blocker').length,
    0
  );
  const requiredCount = template.sections.reduce(
    (n, s) => n + s.items.filter((i) => i.required).length,
    0
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-10 py-12">

        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-10"
        >
          ← All checklists
        </Link>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-2xl font-semibold mb-3">{template.name}</h1>
          <p className="text-base text-muted-foreground mb-6 leading-relaxed">{template.description}</p>

          {/* Stats */}
          <div className="flex items-center gap-8 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-foreground/40" />
              {itemCount} total items
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              {blockerCount} blockers
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              {requiredCount} required
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-muted-foreground/30" />
              {template.sections.length} sections
            </span>
          </div>
        </div>

        <div className="w-full h-px bg-border mb-10" />

        {/* Sections */}
        <div className="space-y-12">
          {template.sections.map((section, si) => (
            <div key={section.id}>
              {/* Section header */}
              <div className="flex items-baseline gap-3 mb-5">
                <span className="text-sm font-mono text-muted-foreground/40 w-6 shrink-0">{si + 1}</span>
                <h2 className="text-base font-semibold">{section.name}</h2>
                {section.description && (
                  <span className="text-sm text-muted-foreground">{section.description}</span>
                )}
                <span className="ml-auto text-sm text-muted-foreground shrink-0">
                  {section.items.length} items
                </span>
              </div>

              {/* Items */}
              <div className="space-y-3 pl-9">
                {section.items.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <span
                      className={`mt-2 w-2 h-2 rounded-full shrink-0 ${SEVERITY_DOT[item.severity]}`}
                      title={SEVERITY_LABEL[item.severity]}
                    />
                    <div>
                      <p className={`text-base leading-relaxed ${item.severity === 'nice-to-have' ? 'text-muted-foreground' : 'text-foreground'}`}>
                        {item.text}
                        {item.required && (
                          <span className="ml-2 text-xs font-medium px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 align-middle">
                            required
                          </span>
                        )}
                      </p>
                      {item.hint && (
                        <p className="text-sm text-muted-foreground/60 italic mt-1">{item.hint}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {si < template.sections.length - 1 && (
                <div className="mt-10 w-full h-px bg-border/50" />
              )}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-14 pt-6 border-t border-border flex items-center gap-8 text-sm text-muted-foreground">
          {Object.entries(SEVERITY_DOT).map(([sev, dot]) => (
            <span key={sev} className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              {SEVERITY_LABEL[sev]}
            </span>
          ))}
        </div>

      </div>
    </div>
  );
}
