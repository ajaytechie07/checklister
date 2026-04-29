import { db } from '../schema';
import type { Session, SessionItemState } from '@/types';

export async function createSession(session: Session): Promise<void> {
  await db.sessions.add(session);
}

export async function getSession(id: string): Promise<Session | undefined> {
  return db.sessions.get(id);
}

export async function getActiveSessions(): Promise<Session[]> {
  return db.sessions.where('status').equals('active').sortBy('startedAt');
}

export async function getRecentSessions(limit = 10): Promise<Session[]> {
  return db.sessions.orderBy('startedAt').reverse().limit(limit).toArray();
}

export async function updateSessionItemState(
  sessionId: string,
  itemId: string,
  state: SessionItemState
): Promise<void> {
  const session = await db.sessions.get(sessionId);
  if (!session) return;
  session.itemStates[itemId] = state;
  await db.sessions.put(session);
}

export async function closeSession(sessionId: string): Promise<void> {
  await db.sessions.update(sessionId, { status: 'closed', closedAt: Date.now() });
}

export async function updateSession(session: Session): Promise<void> {
  await db.sessions.put(session);
}
