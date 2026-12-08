import type { AppData } from '../types';

/**
 * Storage abstraction. The UI never touches localStorage directly; it talks to a
 * DataRepository. To move to a cloud database (Supabase, Firebase, your own
 * API...), implement this interface and pass it to <DataProvider repository={...}>.
 */
export interface DataRepository {
  /** Load the saved document, or null when nothing is stored yet. */
  load(): Promise<AppData | null>;
  /** Persist the full document. Rejects with a readable Error on failure. */
  save(data: AppData): Promise<void>;
  /** Called when the data changes elsewhere (another tab, another device). Returns unsubscribe. */
  subscribe(onChange: (data: AppData) => void): () => void;
  /** Remove everything this repository stored. */
  clear(): Promise<void>;
}

export class StorageFullError extends Error {
  constructor() {
    super(
      'Browser storage is full. Remove some photos or old items, or download a backup and clear data.',
    );
    this.name = 'StorageFullError';
  }
}
