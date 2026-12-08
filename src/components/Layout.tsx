import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Heart,
  LayoutDashboard,
  Menu,
  MessageCircleHeart,
  Receipt,
  Settings,
  Shirt,
  Star,
  Wallet,
  WashingMachine,
  X,
} from 'lucide-react';
import { useData } from '../store/DataContext';
import type { Role } from '../types';

export const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/clothes', label: 'Clothes', icon: Shirt },
  { to: '/activities', label: 'Laundry Activities', short: 'Activities', icon: WashingMachine },
  { to: '/reviews', label: 'Husband Reviews', short: 'Reviews', icon: Star },
  { to: '/billing', label: 'Billing', icon: Receipt },
  { to: '/payments', label: 'Payments', icon: Wallet },
  { to: '/messages', label: 'Messages', icon: MessageCircleHeart },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/help', label: 'Help', icon: BookOpen },
];

function RoleSwitch() {
  const { role, setRole, data } = useData();
  const opts: { value: Role; label: string; emoji: string }[] = [
    { value: 'wife', label: data.settings.wifeName, emoji: '👩' },
    { value: 'husband', label: data.settings.husbandName, emoji: '👨' },
  ];
  return (
    <div className="flex rounded-2xl bg-violet-50 p-1" role="group" aria-label="Viewing as">
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={role === o.value}
          onClick={() => setRole(o.value)}
          className={`flex max-w-[8.5rem] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
            role === o.value
              ? o.value === 'wife'
                ? 'bg-pink-400 text-white shadow'
                : 'bg-sky-400 text-white shadow'
              : 'text-slate-500 hover:text-violet-700'
          }`}
        >
          <span aria-hidden>{o.emoji}</span>
          <span className="truncate">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-sky-300 via-violet-300 to-pink-300 text-white shadow-md">
        <Heart className="size-5 fill-white" />
      </div>
      <div className="leading-tight">
        <div className="font-display text-lg font-bold text-slate-800">Laundry Love</div>
        <div className="text-[11px] font-semibold text-slate-400">Our laundry & payment tracker</div>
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
  const badge: Record<string, number> = {
    '/reviews': role === 'husband' ? toReview : openFeedback,
    '/payments': role === 'wife' ? pendingPay : 0,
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
                ? 'bg-gradient-to-r from-violet-100 to-pink-50 text-violet-700'
                : 'text-slate-500 hover:bg-violet-50 hover:text-violet-700'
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

  const bottom = [NAV[0], NAV[1], NAV[2], NAV[5]];

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r border-violet-100 bg-white/70 p-5 backdrop-blur lg:flex">
        <Brand />
        <div className="overflow-y-auto">
          <NavItems />
        </div>
        <p className="mt-auto text-center text-[11px] text-slate-400">Made with ❤️ for a happy home</p>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Top bar */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-violet-100 bg-white/80 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-violet-50"
              onClick={() => setDrawer(true)}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <span className="font-display text-lg font-bold text-slate-800 max-[380px]:hidden">Laundry Love</span>
          </div>
          <div className="hidden text-sm font-semibold text-slate-500 lg:block">
            {role === 'wife' ? 'Wife mode: manage clothes, prices and payments' : 'Husband mode: review clothes and pay bills'}
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-bold text-slate-400 sm:inline">Viewing as</span>
            <RoleSwitch />
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:pb-12">{children}</main>
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 animate-fade-up flex-col gap-5 overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <Brand />
              <button
                type="button"
                className="grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-violet-50"
                onClick={() => setDrawer(false)}
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <NavItems onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-violet-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Quick navigation"
      >
        {bottom.map(({ to, label, short, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold ${isActive ? 'text-violet-600' : 'text-slate-400'}`
            }
          >
            <Icon className="size-5" />
            {short ?? label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setDrawer(true)}
          className="flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold text-slate-400"
        >
          <Menu className="size-5" />
          More
        </button>
      </nav>
    </div>
  );
}
