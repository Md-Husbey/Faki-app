import type { AppData, Settings } from '../types';
import { t } from '../i18n';

export const SCHEMA_VERSION = 2;

export const DEFAULT_SETTINGS: Settings = {
  wifeName: 'Wife',
  husbandName: 'Husband',
  husbandPhone: '',
  billingRule: 'all',
  dueDays: 7,
};

export function emptyData(): AppData {
  return {
    version: SCHEMA_VERSION,
    items: [],
    reviews: [],
    adjustments: [],
    payments: [],
    messages: [],
    workDeals: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Validates an unknown document (from storage or an imported backup) and brings
 * it up to the current schema. Throws a readable Error if it is not our data.
 */
export function migrate(input: unknown): AppData {
  if (!isObj(input)) throw new Error(t('This file is not a Laundry Love backup.', 'এটা লন্ড্রি লাভের ব্যাকআপ ফাইল না।'));
  const arrays = ['items', 'reviews', 'adjustments', 'payments', 'messages', 'workDeals'] as const;
  for (const k of arrays) {
    if (input[k] !== undefined && !Array.isArray(input[k])) {
      throw new Error(t(`Backup is damaged: "${k}" should be a list.`, `ব্যাকআপ ফাইলটা নষ্ট: "${k}" ঠিক নেই।`));
    }
  }
  if (!Array.isArray(input.items)) throw new Error(t('This file is not a Laundry Love backup.', 'এটা লন্ড্রি লাভের ব্যাকআপ ফাইল না।'));
  const version = typeof input.version === 'number' ? input.version : 0;
  if (version > SCHEMA_VERSION) {
    throw new Error(t('This backup was made by a newer version of the app.', 'এই ব্যাকআপ অ্যাপের নতুন ভার্সনে বানানো।'));
  }
  const base = emptyData();
  return {
    version: SCHEMA_VERSION,
    items: (input.items as AppData['items']).map((i) => ({
      ...i,
      history: Array.isArray(i.history) ? i.history : [],
      cancelled: Boolean(i.cancelled),
    })),
    reviews: (input.reviews as AppData['reviews']) ?? base.reviews,
    adjustments: (input.adjustments as AppData['adjustments']) ?? base.adjustments,
    payments: (input.payments as AppData['payments']) ?? base.payments,
    messages: (input.messages as AppData['messages']) ?? base.messages,
    workDeals: (input.workDeals as AppData['workDeals']) ?? base.workDeals,
    settings: { ...base.settings, ...(isObj(input.settings) ? (input.settings as Partial<Settings>) : {}) },
  };
}
