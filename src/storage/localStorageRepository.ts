import type { AppData } from '../types';
import { migrate } from './schema';
import { StorageFullError, type DataRepository } from './repository';

export const STORAGE_KEY = 'laundry-love:v1';

function isQuotaError(e: unknown): boolean {
  return (
    e instanceof DOMException &&
    (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22)
  );
}

/** Keeps the whole AppData document in one localStorage key, synced across tabs. */
export class LocalStorageRepository implements DataRepository {
  constructor(private key: string = STORAGE_KEY) {}

  async load(): Promise<AppData | null> {
    const raw = localStorage.getItem(this.key);
    if (!raw) return null;
    try {
      return migrate(JSON.parse(raw));
    } catch {
      // Corrupt data: keep a copy so nothing is silently lost, then start fresh.
      localStorage.setItem(`${this.key}:corrupt-${Date.now()}`, raw);
      return null;
    }
  }

  async save(data: AppData): Promise<void> {
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
    } catch (e) {
      if (isQuotaError(e)) throw new StorageFullError();
      throw e instanceof Error ? e : new Error('Could not save data.');
    }
  }

  subscribe(onChange: (data: AppData) => void): () => void {
    const handler = (e: StorageEvent) => {
      if (e.key !== this.key || !e.newValue) return;
      try {
        onChange(migrate(JSON.parse(e.newValue)));
      } catch {
        /* ignore malformed writes from other tabs */
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }

  async clear(): Promise<void> {
    localStorage.removeItem(this.key);
  }
}
