export type SavedKey = string; // use article.id (url)

const STORAGE_KEY = 'saved_articles_v1';

export function getSaved(): Set<SavedKey> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr: string[] = JSON.parse(raw);
    return new Set(arr);
  } catch {
    return new Set();
  }
}

export function setSaved(set: Set<SavedKey>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore
  }
}

export function toggleSaved(id: SavedKey): Set<SavedKey> {
  const saved = getSaved();
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  setSaved(saved);
  return saved;
}

export function isSaved(id: SavedKey): boolean {
  return getSaved().has(id);
}
