export type StorageGuard<T> = (value: unknown) => value is T;

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Read and parse a JSON value from localStorage.
 * Returns null if the key is missing, the JSON is corrupt, the parsed value is
 * not a plain object, or the guard rejects it.
 */
export function readJson<T>(key: string, guard: StorageGuard<T>): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return null;
    return guard(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Serialize a value to JSON and write it to localStorage.
 * Returns false instead of throwing when storage is full or unavailable.
 */
export function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
