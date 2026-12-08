import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Coins,
  HandCoins,
  PackageCheck,
  Plus,
  Shirt,
  Star,
  Wallet,
  WashingMachine,
  type LucideIcon,
} from 'lucide-react';
import { useData } from '../store/DataContext';
import { PAY_STATE_LABEL, PAY_STATE_STYLE } from '../lib/billing';
import { STATUS_LABEL, STATUS_ORDER } from '../lib/constants';
import { formatBDT, formatDateTime, todayISO } from '../lib/format';
import { Badge, Button, LinkButton, PageHeader } from '../components/ui';
import { ColumnChart, HBarChart } from '../components/Charts';
import { ReminderCard } from '../components/ReminderCard';
import { ItemThumb, StatusBadge } from '../components/ItemBits';
import { ItemForm } from '../components/ItemForm';
import { ReviewForm } from '../components/ReviewForm';
import type { ClothItem } from '../types';

function StatCard({
  label,
  value,
  icon: Icon,
  tint,
  to,
  delay,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tint: string;
  to: string;
  delay: number;
}) {
  return (
    <Link
      to={to}
      className="card group flex animate-fade-up flex-col gap-3 !p-4 transition hover:-translate-y-0.5 hover:shadow-lg"
      style={{ animationDelay: `${delay * 40}ms` }}
    >
      <div className={`grid size-10 place-items-center rounded-2xl ${tint}`}>
        <Icon className="size-5" />
      </div>
      <div>
        <div className="font-display text-xl font-bold text-slate-800 tabular-nums sm:text-2xl">{value}</div>
        <div className="text-xs font-bold text-slate-500">{label}</div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { data, bill, role } = useData();
  const { items, reviews, settings } = data;
  const [adding, setAdding] = useState(false);
  const [reviewing, setReviewing] = useState<ClothItem | null>(null);

  const active = items.filter((i) => !i.cancelled);
  const pieces = (list: ClothItem[]) => list.reduce((s, i) => s + i.quantity, 0);
  const pending = active.filter((i) => i.status === 'added' || i.status === 'waiting');
  const inProgress = active.filter((i) => ['washing', 'drying', 'ironing'].includes(i.status));
  const completed = active.filter((i) => i.status === 'washed' || i.status === 'ready');
  const delivered = active.filter((i) => i.status === 'delivered');

  const reviewedIds = new Set(reviews.map((r) => r.itemId));
  const toReview = delivered.filter((i) => !reviewedIds.has(i.id));
  const openFeedback = reviews.filter((r) => !r.resolved);

  const stats = [
    { label: 'Total Clothes', value: pieces(active), icon: Shirt, tint: 'bg-sky-100 text-sky-600', to: '/clothes' },
    { label: 'Pending Laundry', value: pieces(pending), icon: Clock, tint: 'bg-amber-100 text-amber-600', to: '/activities' },
    { label: 'Washing in Progress', value: pieces(inProgress), icon: WashingMachine, tint: 'bg-violet-100 text-violet-600', to: '/activities' },
    { label: 'Completed Clothes', value: pieces(completed), icon: CheckCircle2, tint: 'bg-teal-100 text-teal-600', to: '/activities' },
    { label: 'Delivered Clothes', value: pieces(delivered), icon: PackageCheck, tint: 'bg-emerald-100 text-emerald-600', to: '/reviews' },
    {
      label: role === 'wife' ? 'Total Earnings' : 'Total Bill',
      value: formatBDT(bill.grandTotal),
      icon: Coins,
      tint: 'bg-pink-100 text-pink-600',
      to: '/billing',
    },
    { label: 'Total Paid', value: formatBDT(bill.totalPaid), icon: HandCoins, tint: 'bg-lime-100 text-lime-700', to: '/payments' },
    {
      label: bill.balance < 0 ? 'Advance (credit)' : 'Remaining Balance',
      value: formatBDT(Math.abs(bill.balance)),
      icon: Wallet,
      tint: bill.balance > 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600',
      to: '/payments',
    },
  ];

  const statusData = STATUS_ORDER.map((s) => ({
    label: STATUS_LABEL[s],
    value: pieces(active.filter((i) => i.status === s)),
  }));

  // Charges for clothes added on each of the last 7 days.
  const week = useMemo(() => {
    const days: { label: string; value: number; display: string }[] = [];
    for (let n = 6; n >= 0; n--) {
      const d = new Date();
      d.setDate(d.getDate() - n);
      const key = todayISO(d);
      const v = bill.lines.filter((l) => l.item.createdAt === key).reduce((s, l) => s + l.total, 0);
      days.push({ label: d.toLocaleDateString('en-GB', { weekday: 'short' }), value: v, display: formatBDT(v) });
    }
    return days;
  }, [bill.lines]);

  const recent = useMemo(
    () =>
      items
        .flatMap((i) => i.history.map((h) => ({ ...h, item: i })))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 6),
    [items],
  );

  const name = role === 'wife' ? settings.wifeName : settings.husbandName;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHeader
        title={`${greet}, ${name}!`}
        emoji={role === 'wife' ? '👩' : '👨'}
        subtitle={
          role === 'wife'
            ? 'Here is how your laundry business is doing today.'
            : 'Here is the status of your clothes and your laundry bill.'
        }
        actions={
          role === 'wife' ? (
            <Button onClick={() => setAdding(true)}>
              <Plus className="size-4" /> Add clothes
            </Button>
          ) : (
            <LinkButton to="/payments">
              <Wallet className="size-4" /> Pay bill
            </LinkButton>
          )
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} delay={i} />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-slate-500">Bill status:</span>
        <Badge className={PAY_STATE_STYLE[bill.state]}>{PAY_STATE_LABEL[bill.state]}</Badge>
        {bill.pendingPayments > 0 && (
          <Badge className="bg-amber-100 text-amber-800">{formatBDT(bill.pendingPayments)} waiting for confirmation</Badge>
        )}
      </div>

      <div className="mt-5">
        <ReminderCard />
      </div>

      {/* Role specific to-do */}
      {role === 'husband' && toReview.length > 0 && (
        <section className="card mt-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Star className="size-5 text-amber-400" /> Delivered clothes waiting for your review
          </h2>
          <ul className="divide-y divide-violet-50">
            {toReview.slice(0, 4).map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-2.5">
                <ItemThumb item={i} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{i.name}</div>
                  <div className="text-xs text-slate-500">
                    {i.quantity} pcs · {i.progress}% cleaned
                  </div>
                </div>
                <Button size="sm" onClick={() => setReviewing(i)}>
                  Review
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {role === 'wife' && openFeedback.length > 0 && (
        <section className="card mt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">💬 {settings.husbandName} left feedback</h2>
            <p className="text-sm text-slate-500">
              {openFeedback.length} review{openFeedback.length > 1 ? 's' : ''} not marked as handled yet.
            </p>
          </div>
          <LinkButton to="/reviews" variant="secondary">
            See feedback
          </LinkButton>
        </section>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 text-lg font-semibold">Clothes by status</h2>
          <HBarChart data={statusData} empty="No clothes yet" />
        </section>
        <section className="card">
          <h2 className="mb-1 text-lg font-semibold">Washing charges, last 7 days</h2>
          <p className="mb-3 text-xs text-slate-400">By date added (billable items)</p>
          <ColumnChart data={week} />
        </section>
      </div>

      <section className="card mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent activity</h2>
          <Link to="/activities" className="text-sm font-bold text-violet-600 hover:underline">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-400">No activity yet. Add some clothes to start!</p>
        ) : (
          <ul className="divide-y divide-violet-50">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-2.5">
                <ItemThumb item={r.item} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{r.item.name}</div>
                  <div className="text-xs text-slate-500">
                    {STATUS_LABEL[r.status]} · {r.progress}% · {formatDateTime(r.at)}
                    {todayISO(new Date(r.at)) === todayISO() && <span className="ml-1 font-bold text-pink-500">today</span>}
                  </div>
                </div>
                <span className="max-sm:hidden">
                  <StatusBadge item={r.item} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ItemForm open={adding} onClose={() => setAdding(false)} />
      <ReviewForm item={reviewing} onClose={() => setReviewing(null)} />
    </>
  );
}
