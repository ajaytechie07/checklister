import type { Session, Template, SessionProgress, ConfidenceLevel } from '@/types';

export function computeSessionProgress(session: Session, templates: Template[]): SessionProgress {
  const allItems = templates.flatMap((t) => t.sections.flatMap((s) => s.items));
  const required = allItems.filter((i) => i.required);
  const blockers = allItems.filter((i) => i.severity === 'blocker');

  let addressedRequired = 0;
  let addressedItems = 0;
  let concerns = 0;
  let blockerConcerns = 0;

  for (const item of allItems) {
    const state = session.itemStates[item.id];
    if (!state || state.state === 'unseen') continue;
    addressedItems++;
    if (item.required) addressedRequired++;
    if (state.state === 'concern') {
      concerns++;
      if (item.severity === 'blocker') blockerConcerns++;
    }
  }

  let confidence: ConfidenceLevel = 'low';
  if (blockerConcerns > 0) {
    confidence = 'low';
  } else if (required.length === 0 || addressedRequired / required.length >= 0.9) {
    confidence = 'high';
  } else if (addressedRequired / required.length >= 0.6) {
    confidence = 'medium';
  }

  const percent = allItems.length === 0 ? 0 : Math.round((addressedItems / allItems.length) * 100);

  return {
    totalRequired: required.length,
    addressedRequired,
    totalItems: allItems.length,
    addressedItems,
    concerns,
    blockerConcerns,
    confidence,
    percent,
  };
}
