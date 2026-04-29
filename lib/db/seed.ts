import { getAllTemplates, upsertTemplate } from './queries/templates';
import { SEED_TEMPLATES } from '../seeds';

const SEED_VERSION_KEY = 'checklister-seed-version';
const CURRENT_SEED_VERSION = 6;

export async function loadSeedsIfNeeded(): Promise<void> {
  const storedVersion = parseInt(localStorage.getItem(SEED_VERSION_KEY) ?? '0', 10);
  if (storedVersion >= CURRENT_SEED_VERSION) return;

  const existing = await getAllTemplates();
  const existingSlugs = new Set(existing.filter((t) => t.isSeed).map((t) => t.slug));

  for (const seed of SEED_TEMPLATES) {
    if (!existingSlugs.has(seed.slug)) {
      await upsertTemplate(seed);
    }
  }

  localStorage.setItem(SEED_VERSION_KEY, String(CURRENT_SEED_VERSION));
}
