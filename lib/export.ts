import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { db } from './db/schema';

export async function exportBundle(): Promise<void> {
  const [templates, sessions, records, reflections] = await Promise.all([
    db.templates.toArray(),
    db.sessions.toArray(),
    db.records.toArray(),
    db.reflections.toArray(),
  ]);

  const zip = new JSZip();
  zip.file('templates.json', JSON.stringify(templates, null, 2));
  zip.file('sessions.json', JSON.stringify(sessions, null, 2));
  zip.file('decisions.json', JSON.stringify(records, null, 2));
  zip.file('reflections.json', JSON.stringify(reflections, null, 2));

  const md = zip.folder('markdown');
  for (const record of records) {
    const filename = `${record.createdAt}-${record.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.md`;
    md?.file(filename, record.summaryMd);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `checklister-export-${new Date().toISOString().split('T')[0]}.zip`);
}

export async function importBundle(file: File): Promise<void> {
  const zip = await JSZip.loadAsync(file);

  async function loadJSON<T>(name: string): Promise<T[]> {
    const f = zip.file(name);
    if (!f) return [];
    const text = await f.async('text');
    return JSON.parse(text) as T[];
  }

  const [templates, sessions, records, reflections] = await Promise.all([
    loadJSON('templates.json'),
    loadJSON('sessions.json'),
    loadJSON('decisions.json'),
    loadJSON('reflections.json'),
  ]);

  await db.transaction('rw', [db.templates, db.sessions, db.records, db.reflections], async () => {
    if (templates.length) await db.templates.bulkPut(templates as never[]);
    if (sessions.length) await db.sessions.bulkPut(sessions as never[]);
    if (records.length) await db.records.bulkPut(records as never[]);
    if (reflections.length) await db.reflections.bulkPut(reflections as never[]);
  });
}
