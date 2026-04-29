import { db } from '../schema';
import type { DecisionRecord } from '@/types';

export async function saveRecord(record: DecisionRecord): Promise<void> {
  await db.records.add(record);
}

export async function getRecord(id: string): Promise<DecisionRecord | undefined> {
  return db.records.get(id);
}

export async function getAllRecords(): Promise<DecisionRecord[]> {
  return db.records.orderBy('createdAt').reverse().toArray();
}

export async function searchRecords(query: string): Promise<DecisionRecord[]> {
  if (!query.trim()) return getAllRecords();
  const lower = query.toLowerCase();
  const all = await getAllRecords();
  return all.filter(
    (r) =>
      r.title.toLowerCase().includes(lower) ||
      r.decision.toLowerCase().includes(lower) ||
      r.reasoning.toLowerCase().includes(lower) ||
      r.summaryMd.toLowerCase().includes(lower) ||
      r.tags.some((t) => t.toLowerCase().includes(lower))
  );
}

export async function getRecordsByCategory(category: string): Promise<DecisionRecord[]> {
  return db.records.where('category').equals(category).reverse().sortBy('createdAt');
}
