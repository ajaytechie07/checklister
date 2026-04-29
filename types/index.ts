export type ItemSeverity = 'blocker' | 'important' | 'nice-to-have';
export type CategoryTag = 'security' | 'performance' | 'reliability' | 'cost' | 'maintainability' | 'ops' | 'ux';
export type TemplateCategory = 'review' | 'design' | 'tech-choice' | 'estimation' | 'reliability' | 'process' | 'debugging' | 'deployment' | 'security' | 'staff-eng';
export type ItemState = 'unseen' | 'checked' | 'partial' | 'concern' | 'na';
export type ConfidenceLevel = 'low' | 'medium' | 'high';
export type OutcomeRating = 'good-call' | 'mixed' | 'wrong-call';

export interface TemplateItem {
  id: string;
  text: string;
  severity: ItemSeverity;
  categoryTags: CategoryTag[];
  hint?: string;
  examples?: string[];
  required: boolean;
  order: number;
}

export interface TemplateSection {
  id: string;
  name: string;
  description?: string;
  order: number;
  items: TemplateItem[];
}

export interface Template {
  id: string;
  slug: string;
  name: string;
  version: number;
  parentId?: string;
  category: TemplateCategory;
  description: string;
  tags: string[];
  sections: TemplateSection[];
  createdAt: number;
  updatedAt: number;
  isSeed: boolean;
}

export interface SessionItemState {
  state: ItemState;
  note?: string;
  aiProbes?: { question: string; answer?: string; at: number }[];
  updatedAt: number;
}

export interface SessionLink {
  label: string;
  url: string;
}

export interface Session {
  id: string;
  intent: string;
  templateIds: string[];
  status: 'active' | 'closed';
  itemStates: Record<string, SessionItemState>;
  startedAt: number;
  closedAt?: number;
  links: SessionLink[];
}

export interface RecordConcern {
  text: string;
  severity: 'blocker' | 'important' | 'nice';
  sourceItemId?: string;
}

export interface DecisionRecord {
  id: string;
  sessionId: string;
  title: string;
  decision: string;
  reasoning: string;
  confidence: ConfidenceLevel;
  concerns: RecordConcern[];
  summaryMd: string;
  createdAt: number;
  category: string;
  tags: string[];
}

export interface TemplateEditProposal {
  templateId: string;
  itemId?: string;
  change: string;
}

export interface Reflection {
  id: string;
  decisionRecordId: string;
  scheduledAt: number;
  completedAt?: number;
  outcomeSummary?: string;
  learnings?: string;
  proposedTemplateEdits?: TemplateEditProposal[];
  outcomeRating?: OutcomeRating;
}

export interface Settings {
  id: 'singleton';
  theme: 'dark' | 'light' | 'system';
  density: 'compact' | 'comfy';
  reflectionDays: number;
  aiEnabled: boolean;
  aiModel: { probing: string; classify: string; summarize: string };
  lastBackupAt?: number;
}

export interface AIInteraction {
  id: string;
  sessionId?: string;
  purpose: 'classify' | 'probe' | 'summarize' | 'reflect' | 'pattern';
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  latencyMs: number;
  at: number;
}

// Computed / derived helpers

export interface SessionProgress {
  totalRequired: number;
  addressedRequired: number;
  totalItems: number;
  addressedItems: number;
  concerns: number;
  blockerConcerns: number;
  confidence: ConfidenceLevel;
  percent: number;
}
