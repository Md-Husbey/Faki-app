import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  BookText,
  Hand,
  Heart,
  House,
  ListChecks,
  Menu,
  MessageCircle,
  PartyPopper,
  Receipt,
  Settings,
  Shirt,
  Star,
  Wallet,
  WashingMachine,
  X,
  type LucideIcon,
} from 'lucide-react';
import { t } from '../i18n';
import { Avatar } from './Avatar';
import { LangSwitch } from './LanguagePicker';
import { useData } from '../store/DataContext';
import type { Role } from '../types';

const item = (to: string, icon: LucideIcon, en: string, bn: string, shortEn?: string, shortBn?: string) => ({
  to,
  icon,
  get label() {
    return t(en, bn);
  },
  get short() {
    return t(shortEn ?? en, shortBn ?? bn);
  },
});

export const NAV = [
  item('/', House, 'Home', 'হোম'),
  item('/add', Shirt, 'Add clothes', 'কাপড় যোগ', 'Clothes', 'কাপড়'),
  item('/wash', WashingMachine, 'Washing progress', 'ধোয়ার অগ্রগতি', 'Wash', 'ধোয়া'),
  item('/accounts', BookText, 'Accounts book', 'হিসাবের খাতা', 'Accounts', 'হিসাব'),
  item('/messages', MessageCircle, 'Chat', 'চ্যাট'),
  item('/work', Hand, 'Work deal', 'কাজের চুক্তি'),
  item('/fun', PartyPopper, 'Fun corner', 'মজার কোণ'),
  item('/clothes', ListChecks, 'All clothes', 'সব কাপড়'),
  item('/activities', WashingMachine, 'Washing steps', 'ধোয়ার খবর'),
  item('/reviews', Star, 'Husband Reviews', 'জামাইয়ের রিভিউ', 'Reviews', 'রিভিউ'),
  item('/billing', Receipt, 'Bill', 'বিল'),
  item('/payments', Wallet, 'Money', 'টাকা-পয়সা', 'Money', 'টাকা'),
  item('/reports', BarChart3, 'Reports', 'রিপোর্ট'),
  item('/settings', Settings, 'Settings & photos', 'সেটিংস ও ছবি', 'Settings', 'সেটিংস'),
  item('/help', BookOpen, 'Help', 'সাহায্য'),
];

function RoleSwitch() {
  const { role, setRole, data } = useData();
  const opts: { value: Role; label: string }[] = [
    { value: 'wife', label: data.settings.wifeName },
    { value: 'husband', label: data.settings.husbandName },
  ];
  return (
    <div className="flex rounded-2xl bg-violet-50 p-1" role="group" aria-label={t('Viewing as', 'কে দেখছেন')}>
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={role === o.value}
          onClick={() => setRole(o.value)}
          className={`flex max-w-[8.5rem] items-center gap-1.5 rounded-xl py-1 pr-3 pl-1 text-xs font-bold transition ${
            role === o.value
              ? o.value === 'wife'
                ? 'bg-pink-600 text-white shadow'
                : 'bg-sky-600 text-white shadow'
              : 'text-slate-500 hover:text-violet-700'
          }`}
        >
          <Avatar role={o.value} size="xs" />
          <span className="truncate max-[430px]:sr-only">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-10 place-items-center rounded-2xl bg-bou text-white shadow-md">
        <Heart className="size-5 fill-white" />
      </div>
      <div className="leading-tight">
        <div className="font-display text-lg font-extrabold text-ink">{t("Bou's Laundry", "বউ'স লন্ড্রি")}</div>
        <div className="text-[11px] font-semibold text-muted">{t('Clean clothes, clear accounts', 'কাপড় পরিষ্কার, হিসাব পরিষ্কার')}</div>
      </div>
    </div>
  );
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const { reviews, items, payments } = useData().data;
  const { role } = useData();
  // Small counters so each role sees what needs attention.
  const reviewedIds = new Set(reviews.map((r) => r.itemId));
  const toReview = items.filter((i) => i.status === 'delivered' && !i.cancelled && !reviewedIds.has(i.id)).length;
  const openFeedback = reviews.filter((r) => !r.resolved).length;
  const pendingPay = payments.filter((p) => p.status === 'pending').length;
  const { workDeals } = useData().data;
  const workWaiting = workDeals.filter((w) =>
    role === 'wife' ? w.status === 'accepted' || w.status === 'reported' : w.status === 'proposed' || w.status === 'agreed',
  ).length;
  const badge: Record<string, number> = {
    '/reviews': role === 'husband' ? toReview : openFeedback,
    '/payments': role === 'wife' ? pendingPay : 0,
    '/work': workWaiting,
  };
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
              isActive
                ? 'bg-pink-100 text-bou-dark'
                : 'text-muted hover:bg-pink-50 hover:text-bou-dark'
            }`
          }
        >
          <Icon className="size-[18px]" />
          <span className="flex-1">{label}</span>
          {badge[to] > 0 && (
            <span className="grid min-w-5 place-items-center rounded-full bg-pink-400 px-1.5 text-[10px] text-white">{badge[to]}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const location = useLocation();
  const { role } = useData();

  useEffect(() => {
    setDrawer(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const bottom = NAV.slice(0, 5);

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r border-pink-100 bg-white p-5 lg:flex">
        <Brand />
        <div className="overflow-y-auto">
          <NavItems />
        </div>
        <p className="mt-auto text-center text-[11px] text-slate-400">{t('Made with ❤️ for a happy home', 'সুখী সংসারের জন্য ❤️ দিয়ে বানানো')}</p>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Top bar */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-pink-100 bg-cream/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-violet-50"
              onClick={() => setDrawer(true)}
              aria-label={t('Open menu', 'মেনু খুলুন')}
            >
              <Menu className="size-5" />
            </button>
            <span className="font-display text-lg font-extrabold text-ink max-[520px]:hidden">{t("Bou's Laundry", "বউ'স লন্ড্রি")}</span>
          </div>
          <div className="hidden text-sm font-semibold text-slate-500 lg:block">
            {role === 'wife' ? t('Wife mode: manage clothes, prices and payments', 'বউ মোড: কাপড়, দাম আর টাকার হিসাব') : t('Husband mode: review clothes and pay bills', 'জামাই মোড: কাপড় দেখুন, বিল দিন')}
          </div>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <RoleSwitch />
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:pb-12">{children}</main>
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t('Menu', 'মেনু')}>
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 animate-fade-up flex-col gap-5 overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <Brand />
              <button
                type="button"
                className="grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-violet-50"
                onClick={() => setDrawer(false)}
                aria-label={t('Close menu', 'মেনু বন্ধ করুন')}
              >
                <X className="size-5" />
              </button>
            </div>
            <NavItems onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      {/* Mobile bottom nav: the five tabs from the design */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t border-violet-100 bg-white px-2 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(59_47_74/0.06)] lg:hidden"
        aria-label={t('Main', 'প্রধান মেনু')}
      >
        {bottom.map(({ to, short, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-semibold ${
                isActive ? 'bg-pink-100 text-bou-dark' : 'text-muted'
              }`
            }
          >
            <Icon className="size-6" strokeWidth={2} />
            <span className="max-w-full truncate px-0.5">{short}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
