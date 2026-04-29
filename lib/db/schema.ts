import Dexie, { type EntityTable } from 'dexie';
import type { Template, Session, DecisionRecord, Reflection, Settings, AIInteraction } from '@/types';

export class ChecklisterDB extends Dexie {
  templates!: EntityTable<Template, 'id'>;
  sessions!: EntityTable<Session, 'id'>;
  records!: EntityTable<DecisionRecord, 'id'>;
  reflections!: EntityTable<Reflection, 'id'>;
  settings!: EntityTable<Settings, 'id'>;
  aiInteractions!: EntityTable<AIInteraction, 'id'>;

  constructor() {
    super('checklister');
    // v1 — initial schema (name not indexed, causes orderBy error)
    this.version(1).stores({
      templates: 'id, slug, category, parentId, isSeed, createdAt, updatedAt, *tags',
      sessions: 'id, status, startedAt, closedAt, *templateIds',
      records: 'id, sessionId, confidence, createdAt, category, *tags',
      reflections: 'id, decisionRecordId, scheduledAt, completedAt, outcomeRating',
      settings: 'id',
      aiInteractions: 'id, sessionId, purpose, at',
    });
    // v2 — add name index to templates for orderBy('name')
    this.version(2).stores({
      templates: 'id, name, slug, category, parentId, isSeed, createdAt, updatedAt, *tags',
    });
  }
}

export const db = new ChecklisterDB();
