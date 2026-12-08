import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  Adjustment,
  AppData,
  ClothItem,
  ItemStatus,
  Message,
  Payment,
  PaymentStatus,
  Review,
  Role,
  Settings,
  WashMethod,
} from '../types';
import { demoData } from '../data/demo';
import { computeBill, overdueInfo, type BillSummary, type OverdueInfo } from '../lib/billing';
import { uid } from '../lib/format';
import type { DataRepository } from '../storage/repository';
import { LocalStorageRepository } from '../storage/localStorageRepository';
import { emptyData, migrate } from '../storage/schema';
import { useToast } from './ToastContext';

export type ItemInput = Pick<
  ClothItem,
  'name' | 'category' | 'quantity' | 'dirtiness' | 'price' | 'method' | 'instructions' | 'photo' | 'createdAt'
>;

export interface ActivityInput {
  status: ItemStatus;
  progress: number;
  method: WashMethod;
  note?: string;
}

export type ReviewInput = Pick<Review, 'rating' | 'cleanliness' | 'remainingDirt' | 'comment' | 'photo'>;
export type PaymentInput = Pick<Payment, 'amount' | 'date' | 'method' | 'reference' | 'note' | 'status'>;

interface DataContextValue {
  data: AppData;
  bill: BillSummary;
  overdue: OverdueInfo;
  role: Role;
  setRole: (r: Role) => void;
  // items
  addItem: (input: ItemInput) => Promise<boolean>;
  updateItem: (id: string, input: ItemInput) => Promise<boolean>;
  deleteItem: (id: string) => Promise<boolean>;
  setCancelled: (id: string, cancelled: boolean) => Promise<boolean>;
  updateActivity: (id: string, input: ActivityInput) => Promise<boolean>;
  // reviews
  saveReview: (itemId: string, input: ReviewInput, reviewId?: string) => Promise<boolean>;
  deleteReview: (id: string) => Promise<boolean>;
  replyReview: (id: string, reply: string, resolved: boolean) => Promise<boolean>;
  // billing
  addAdjustment: (a: Omit<Adjustment, 'id'>) => Promise<boolean>;
  deleteAdjustment: (id: string) => Promise<boolean>;
  // payments
  savePayment: (input: PaymentInput, id?: string) => Promise<boolean>;
  setPaymentStatus: (id: string, status: PaymentStatus) => Promise<boolean>;
  deletePayment: (id: string) => Promise<boolean>;
  // messages
  addMessage: (text: string, tone?: string) => Promise<boolean>;
  deleteMessage: (id: string) => Promise<boolean>;
  // settings & data
  updateSettings: (s: Partial<Settings>) => Promise<boolean>;
  importData: (raw: unknown) => Promise<boolean>;
  loadDemo: () => Promise<boolean>;
  clearAll: () => Promise<boolean>;
}

const DataContext = createContext<DataContextValue | null>(null);
const ROLE_KEY = 'laundry-love:role';

export function DataProvider({
  children,
  repository,
}: {
  children: ReactNode;
  repository?: DataRepository;
}) {
  const repo = useMemo(() => repository ?? new LocalStorageRepository(), [repository]);
  const toast = useToast();
  const [data, setData] = useState<AppData | null>(null);
  const [role, setRoleState] = useState<Role>(() =>
    localStorage.getItem(ROLE_KEY) === 'husband' ? 'husband' : 'wife',
  );
  const dataRef = useRef<AppData | null>(null);
  dataRef.current = data;

  // Initial load: first visit gets demo data so every screen has something to show.
  useEffect(() => {
    let alive = true;
    repo.load().then(async (stored) => {
      if (!alive) return;
      if (stored) setData(stored);
      else {
        const demo = demoData();
        setData(demo);
        await repo.save(demo).catch(() => undefined);
      }
    });
    const unsub = repo.subscribe((d) => setData(d));
    return () => {
      alive = false;
      unsub();
    };
  }, [repo]);

  const setRole = useCallback((r: Role) => {
    setRoleState(r);
    localStorage.setItem(ROLE_KEY, r);
  }, []);

  /** Apply a change, persist it, roll back and report if saving fails. */
  const commit = useCallback(
    async (change: (d: AppData) => AppData, success?: string): Promise<boolean> => {
      const prev = dataRef.current;
      if (!prev) return false;
      const next = change(prev);
      dataRef.current = next;
      setData(next);
      try {
        await repo.save(next);
        if (success) toast.success(success);
        return true;
      } catch (e) {
        dataRef.current = prev;
        setData(prev);
        toast.error(e instanceof Error ? e.message : 'Could not save. Please try again.');
        return false;
      }
    },
    [repo, toast],
  );

  const value = useMemo<DataContextValue | null>(() => {
    if (!data) return null;
    const bill = computeBill(data);
    const now = () => new Date().toISOString();

    return {
      data,
      bill,
      overdue: overdueInfo(data, bill),
      role,
      setRole,

      addItem: (input) =>
        commit((d) => {
          const at = now();
          const item: ClothItem = {
            ...input,
            id: uid(),
            updatedAt: at,
            status: 'added',
            progress: 0,
            cancelled: false,
            history: [{ id: uid(), at, status: 'added', progress: 0, method: input.method }],
          };
          return { ...d, items: [item, ...d.items] };
        }, `“${input.name}” added`),

      updateItem: (id, input) =>
        commit(
          (d) => ({
            ...d,
            items: d.items.map((i) => (i.id === id ? { ...i, ...input, updatedAt: now() } : i)),
          }),
          `“${input.name}” updated`,
        ),

      deleteItem: (id) =>
        commit(
          (d) => ({
            ...d,
            items: d.items.filter((i) => i.id !== id),
            reviews: d.reviews.filter((r) => r.itemId !== id),
          }),
          'Item deleted',
        ),

      setCancelled: (id, cancelled) =>
        commit(
          (d) => ({
            ...d,
            items: d.items.map((i) => (i.id === id ? { ...i, cancelled, updatedAt: now() } : i)),
          }),
          cancelled ? 'Item cancelled – it is no longer billed' : 'Item restored',
        ),

      updateActivity: (id, input) =>
        commit((d) => {
          const at = now();
          return {
            ...d,
            items: d.items.map((i) => {
              if (i.id !== id) return i;
              const changed =
                i.status !== input.status || i.progress !== input.progress || i.method !== input.method || input.note;
              if (!changed) return i;
              return {
                ...i,
                status: input.status,
                progress: input.progress,
                method: input.method,
                updatedAt: at,
                deliveredAt:
                  input.status === 'delivered' ? (i.status === 'delivered' ? i.deliveredAt : at) : undefined,
                history: [
                  ...i.history,
                  { id: uid(), at, ...input, note: input.note?.trim() || undefined },
                ],
              };
            }),
          };
        }, 'Laundry status updated'),

      saveReview: (itemId, input, reviewId) =>
        commit(
          (d) => {
            if (reviewId) {
              return {
                ...d,
                reviews: d.reviews.map((r) => (r.id === reviewId ? { ...r, ...input, resolved: false } : r)),
              };
            }
            const review: Review = { ...input, id: uid(), itemId, createdAt: now(), resolved: false };
            return { ...d, reviews: [review, ...d.reviews] };
          },
          reviewId ? 'Review updated' : 'Thanks! Review submitted ⭐',
        ),

      deleteReview: (id) =>
        commit((d) => ({ ...d, reviews: d.reviews.filter((r) => r.id !== id) }), 'Review deleted'),

      replyReview: (id, reply, resolved) =>
        commit(
          (d) => ({
            ...d,
            reviews: d.reviews.map((r) =>
              r.id === id ? { ...r, wifeReply: reply.trim() || undefined, resolved } : r,
            ),
          }),
          'Reply saved',
        ),

      addAdjustment: (a) =>
        commit(
          (d) => ({ ...d, adjustments: [...d.adjustments, { ...a, id: uid() }] }),
          a.type === 'charge' ? 'Charge added' : 'Discount added',
        ),

      deleteAdjustment: (id) =>
        commit((d) => ({ ...d, adjustments: d.adjustments.filter((a) => a.id !== id) }), 'Removed'),

      savePayment: (input, id) =>
        commit(
          (d) => {
            if (id) {
              return { ...d, payments: d.payments.map((p) => (p.id === id ? { ...p, ...input } : p)) };
            }
            const p: Payment = { ...input, id: uid(), recordedBy: role, createdAt: now() };
            return { ...d, payments: [p, ...d.payments] };
          },
          id ? 'Payment updated' : input.status === 'pending' ? 'Payment sent for confirmation' : 'Payment recorded 💰',
        ),

      setPaymentStatus: (id, status) =>
        commit(
          (d) => ({ ...d, payments: d.payments.map((p) => (p.id === id ? { ...p, status } : p)) }),
          status === 'confirmed' ? 'Payment confirmed 💰' : 'Payment status updated',
        ),

      deletePayment: (id) =>
        commit((d) => ({ ...d, payments: d.payments.filter((p) => p.id !== id) }), 'Payment deleted'),

      addMessage: (text, tone) =>
        commit((d) => {
          const m: Message = { id: uid(), from: role, text: text.trim(), tone, createdAt: now() };
          return { ...d, messages: [...d.messages, m] };
        }, 'Saved to the message board'),

      deleteMessage: (id) =>
        commit((d) => ({ ...d, messages: d.messages.filter((m) => m.id !== id) }), 'Message deleted'),

      updateSettings: (s) =>
        commit((d) => ({ ...d, settings: { ...d.settings, ...s } }), 'Settings saved'),

      importData: async (raw) => {
        let next: AppData;
        try {
          next = migrate(raw);
        } catch (e) {
          toast.error(e instanceof Error ? e.message : 'Invalid backup file.');
          return false;
        }
        return commit(() => next, 'Backup restored');
      },

      loadDemo: () => commit(() => demoData(), 'Demo data loaded'),

      clearAll: () => commit(() => emptyData(), 'All data cleared'),
    };
  }, [data, role, setRole, commit, toast]);

  if (!value) {
    return (
      <div className="grid min-h-screen place-items-center text-violet-500">
        <span className="animate-pulse font-display text-xl">Loading Laundry Love…</span>
      </div>
    );
  }
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}
