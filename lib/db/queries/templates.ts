import { db } from '../schema';
import type { Template } from '@/types';

export async function getAllTemplates(): Promise<Template[]> {
  const all = await db.templates.toArray();
  return all.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getTemplateById(id: string): Promise<Template | undefined> {
  return db.templates.get(id);
}

export async function getTemplateBySlug(slug: string): Promise<Template | undefined> {
  return db.templates.where('slug').equals(slug).first();
}

export async function getSeedTemplates(): Promise<Template[]> {
  const all = await db.templates.toArray();
  return all.filter((t) => t.isSeed);
}

export async function upsertTemplate(template: Template): Promise<void> {
  await db.templates.put(template);
}

export async function suggestTemplates(intent: string): Promise<Template[]> {
  const templates = await getAllTemplates();
  const lower = intent.toLowerCase();
  const scored = templates.map((t) => {
    let score = 0;
    if (t.name.toLowerCase().includes(lower)) score += 10;
    if (t.description.toLowerCase().includes(lower)) score += 5;
    for (const tag of t.tags) {
      if (lower.includes(tag.toLowerCase())) score += 3;
    }
    const keywords = lower.split(/\s+/);
    for (const kw of keywords) {
      if (kw.length < 3) continue;
      if (t.name.toLowerCase().includes(kw)) score += 4;
      if (t.description.toLowerCase().includes(kw)) score += 2;
      for (const tag of t.tags) {
        if (tag.toLowerCase().includes(kw)) score += 2;
      }
    }
    return { template: t, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.template);
}
