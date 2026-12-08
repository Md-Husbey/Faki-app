import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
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
import { STATUS_DEFAULT_PROGRESS, STATUS_LABEL, STATUS_ORDER, nextStatus, nextStepAction } from '../lib/constants';
import { dayOf, formatBDT, formatDateTime, todayISO } from '../lib/format';
import { dateLocale, num, t } from '../i18n';
import { Badge, Button, LinkButton, PageHeader, ProgressBar } from '../components/ui';
import { ColumnChart, HBarChart } from '../components/Charts';
import { ReminderCard } from '../components/ReminderCard';
import { ItemThumb, StatusBadge } from '../components/ItemBits';
import { ItemForm } from '../components/ItemForm';
import { ReviewForm } from '../components/ReviewForm';
import { Avatar } from '../components/Avatar';
import { Confetti, Mascot } from '../components/Mascot';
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

/** A random-but-stable funny line from Washy, chosen per page visit. */
function pickLine(lines: [string, string][], seed: number): string {
  const [en, bn] = lines[seed % lines.length];
  return t(en, bn);
}

export default function Dashboard() {
  const { data, bill, role, updateActivity } = useData();
  const { items, reviews, settings } = data;
  const [adding, setAdding] = useState(false);
  const [reviewing, setReviewing] = useState<ClothItem | null>(null);
  const [party, setParty] = useState(0);
  const [seed] = useState(() => Math.floor(Math.random() * 1000));

  const active = items.filter((i) => !i.cancelled);
  const pieces = (list: ClothItem[]) => list.reduce((s, i) => s + i.quantity, 0);
  const pending = active.filter((i) => i.status === 'added' || i.status === 'waiting');
  const inProgress = active.filter((i) => ['washing', 'drying', 'ironing'].includes(i.status));
  const completed = active.filter((i) => i.status === 'washed' || i.status === 'ready');
  const delivered = active.filter((i) => i.status === 'delivered');
  const notDone = active.filter((i) => i.status !== 'delivered');

  const reviewedIds = new Set(reviews.map((r) => r.itemId));
  const toReview = delivered.filter((i) => !reviewedIds.has(i.id));
  const openFeedback = reviews.filter((r) => !r.resolved);

  // The one thing to do next: the item that has waited longest.
  const nextItem = [...notDone].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))[0];
  const nextStep = nextItem ? nextStatus(nextItem.status) : null;

  async function doNext() {
    if (!nextItem || !nextStep) return;
    const ok = await updateActivity(nextItem.id, {
      status: nextStep,
      progress: Math.max(nextItem.progress, STATUS_DEFAULT_PROGRESS[nextStep]),
      method: nextItem.method,
    });
    if (ok) setParty((n) => n + 1);
  }

  const stats = [
    { label: t('Total Clothes', 'মোট কাপড়'), value: num(pieces(active)), icon: Shirt, tint: 'bg-sky-100 text-sky-600', to: '/clothes' },
    { label: t('Waiting', 'অপেক্ষায়'), value: num(pieces(pending)), icon: Clock, tint: 'bg-amber-100 text-amber-600', to: '/activities' },
    { label: t('Washing now', 'ধোয়া হচ্ছে'), value: num(pieces(inProgress)), icon: WashingMachine, tint: 'bg-violet-100 text-violet-600', to: '/activities' },
    { label: t('Clean & ready', 'পরিষ্কার ও রেডি'), value: num(pieces(completed)), icon: CheckCircle2, tint: 'bg-teal-100 text-teal-600', to: '/activities' },
    { label: t('Delivered', 'দেওয়া হয়েছে'), value: num(pieces(delivered)), icon: PackageCheck, tint: 'bg-emerald-100 text-emerald-600', to: '/reviews' },
    {
      label: role === 'wife' ? t('Total Earnings', 'মোট আয়') : t('Total Bill', 'মোট বিল'),
      value: formatBDT(bill.grandTotal),
      icon: Coins,
      tint: 'bg-pink-100 text-pink-600',
      to: '/billing',
    },
    { label: t('Total Paid', 'মোট পেয়েছি'), value: formatBDT(bill.totalPaid), icon: HandCoins, tint: 'bg-lime-100 text-lime-700', to: '/payments' },
    {
      label: bill.balance < 0 ? t('Advance (credit)', 'আগাম জমা') : t('Still to pay', 'এখনো বাকি'),
      value: formatBDT(Math.abs(bill.balance)),
      icon: Wallet,
      tint: bill.balance > 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600',
      to: '/payments',
    },
  ];
  if (role === 'husband') {
    stats[6].label = t('Total Paid', 'মোট দিয়েছি');
  }

  const statusData = STATUS_ORDER.map((s) => ({
    label: STATUS_LABEL[s],
    value: pieces(active.filter((i) => i.status === s)),
    display: num(pieces(active.filter((i) => i.status === s))),
  }));

  // Charges for clothes added on each of the last 7 days.
  const week = useMemo(() => {
    const days: { label: string; value: number; display: string }[] = [];
    for (let n = 6; n >= 0; n--) {
      const d = new Date();
      d.setDate(d.getDate() - n);
      const key = todayISO(d);
      const v = bill.lines.filter((l) => l.item.createdAt === key).reduce((s, l) => s + l.total, 0);
      days.push({ label: d.toLocaleDateString(dateLocale(), { weekday: 'short' }), value: v, display: formatBDT(v) });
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

  const doneToday = items.filter((i) => i.history.some((h) => dayOf(h.at) === todayISO() && h.status !== 'added')).length;

  const name = role === 'wife' ? settings.wifeName : settings.husbandName;
  const hour = new Date().getHours();
  const greet =
    hour < 12 ? t('Good morning', 'শুভ সকাল') : hour < 17 ? t('Good afternoon', 'শুভ দুপুর') : t('Good evening', 'শুভ সন্ধ্যা');

  // What Washy says, depending on the situation.
  const washyLine =
    role === 'wife'
      ? notDone.length === 0
        ? pickLine(
            [
              ['Everything is clean! Time for a cup of tea ☕', 'সব কাপড় পরিষ্কার! এবার এক কাপ চা ☕'],
              ['No laundry left. You are a superstar today! ⭐', 'কোনো কাপড় বাকি নেই। আজ আপনি সুপারস্টার! ⭐'],
            ],
            seed,
          )
        : party > 0
          ? pickLine(
              [
                ['Nice one! Keep going 💪', 'দারুণ! চালিয়ে যান 💪'],
                ['Sparkling! The clothes say thank you ✨', 'ঝকঝকে! কাপড়রা ধন্যবাদ বলছে ✨'],
                ['Woohoo! One step closer to payday 💰', 'ইয়েহ! টাকার দিন আরেকটু কাছে 💰'],
              ],
              party + seed,
            )
          : t(
              `${num(pieces(notDone))} clothes are waiting for you. Let’s go!`,
              `${num(pieces(notDone))}টা কাপড় আপনার অপেক্ষায়। চলেন শুরু করি!`,
            )
      : toReview.length > 0
        ? t(
            `${num(toReview.length)} clean clothes are waiting for your stars ⭐`,
            `${num(toReview.length)}টা পরিষ্কার কাপড় আপনার তারার অপেক্ষায় ⭐`,
          )
        : bill.balance > 0
          ? pickLine(
              [
                ['Hiding behind the laundry won’t make the bill disappear! 🙈', 'কাপড়ের পেছনে লুকালে বিল উধাও হবে না! 🙈'],
                ['Pay the bill, get a free smile 😄', 'বিল দিন, ফ্রি হাসি নিন 😄'],
                ['Your shirts are clean. Is your bill clean too? 😜', 'শার্ট তো পরিষ্কার। বিলটাও কি পরিষ্কার? 😜'],
              ],
              seed,
            )
          : t('All paid! You are an On-time Hero 🏆', 'সব শোধ! আপনি সময়মতো-হিরো 🏆');

  return (
    <>
      <PageHeader
        title={`${greet}, ${name}!`}
        subtitle={
          role === 'wife'
            ? t('Here is your laundry today. One step at a time.', 'আজকের লন্ড্রি। একবারে একটা কাজ।')
            : t('Here are your clothes and your laundry bill.', 'আপনার কাপড় আর লন্ড্রির বিল।')
        }
        actions={
          role === 'wife' ? (
            <Button onClick={() => setAdding(true)} className="min-h-11">
              <Plus className="size-4" /> {t('Add clothes', 'কাপড় যোগ করুন')}
            </Button>
          ) : (
            <LinkButton to="/payments">
              <Wallet className="size-4" /> {t('Pay bill', 'বিল দিন')}
            </LinkButton>
          )
        }
      />

      {/* Washy + the one next thing to do */}
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <section className="relative flex items-center gap-4 overflow-hidden rounded-3xl bg-violet-600 p-5 text-white shadow-lg shadow-violet-200">
          <Mascot className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" mood={party > 0 || notDone.length === 0 ? 'party' : 'happy'} />
          <div className="min-w-0" aria-live="polite">
            <div className="text-xs font-bold text-violet-200">{t('Washy says', 'ধোপা-বট বলছে')}</div>
            <p className="font-display text-lg leading-snug font-semibold sm:text-xl">{washyLine}</p>
            {role === 'wife' && doneToday > 0 && (
              <p className="mt-1 text-xs font-semibold text-violet-200">
                {t(`${doneToday} item${doneToday > 1 ? 's' : ''} moved forward today`, `আজ ${num(doneToday)}টা কাপড় এগিয়েছে`)}
              </p>
            )}
          </div>
          <Confetti burst={party} />
        </section>

        {role === 'wife' ? (
          <section className="card flex flex-col justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-violet-600">{t('What now?', 'এখন কী করবেন?')}</div>
              {nextItem && nextStep ? (
                <div className="mt-1 flex items-center gap-3">
                  <ItemThumb item={nextItem} size="sm" />
                  <div className="min-w-0">
                    <div className="font-display text-lg leading-snug font-semibold text-slate-800">{nextStepAction(nextStep, nextItem.name)}</div>
                    <div className="text-xs text-slate-500">
                      {t('Now', 'এখন')}: {STATUS_LABEL[nextItem.status]} → {STATUS_LABEL[nextStep]}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-1 font-display text-lg font-semibold text-slate-800">
                  {t('Nothing to do. Add clothes when you get some!', 'কোনো কাজ নেই। কাপড় এলে যোগ করুন!')}
                </div>
              )}
              {notDone.length > 0 && (
                <ProgressBar value={active.length ? ((active.length - notDone.length) / active.length) * 100 : 0} className="mt-3" />
              )}
            </div>
            {nextItem && nextStep ? (
              <Button onClick={doNext} className="min-h-12 w-full !text-base">
                <Check className="size-5" /> {t('Done', 'হয়ে গেছে')}
              </Button>
            ) : (
              <Button onClick={() => setAdding(true)} className="min-h-12 w-full !text-base">
                <Plus className="size-5" /> {t('Add clothes', 'কাপড় যোগ করুন')}
              </Button>
            )}
          </section>
        ) : (
          <section className="card flex flex-col justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar role="wife" size="md" />
              <div>
                <div className="text-xs font-bold text-slate-500">
                  {bill.balance > 0 ? t(`You owe ${settings.wifeName}`, `${settings.wifeName}-কে দিতে হবে`) : t('Bill status', 'বিলের অবস্থা')}
                </div>
                <div className="font-display text-3xl font-bold text-slate-800 tabular-nums">{formatBDT(Math.max(0, bill.balance))}</div>
              </div>
            </div>
            <LinkButton to="/payments">
              <Wallet className="size-4" /> {bill.balance > 0 ? t('I paid', 'টাকা দিয়েছি') : t('See payments', 'পেমেন্ট দেখুন')}
            </LinkButton>
          </section>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <StatCard key={s.to + i} {...s} delay={i} />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-slate-500">{t('Bill status:', 'বিলের অবস্থা:')}</span>
        <Badge className={PAY_STATE_STYLE[bill.state]}>{PAY_STATE_LABEL[bill.state]}</Badge>
        {bill.pendingPayments > 0 && (
          <Badge className="bg-amber-100 text-amber-800">
            {t(`${formatBDT(bill.pendingPayments)} waiting for confirmation`, `${formatBDT(bill.pendingPayments)} কনফার্মের অপেক্ষায়`)}
          </Badge>
        )}
      </div>

      <div className="mt-5">
        <ReminderCard />
      </div>

      {/* Role specific to-do */}
      {role === 'husband' && toReview.length > 0 && (
        <section className="card mt-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Star className="size-5 text-amber-400" /> {t('Clean clothes waiting for your stars', 'পরিষ্কার কাপড় আপনার রিভিউর অপেক্ষায়')}
          </h2>
          <ul className="divide-y divide-violet-50">
            {toReview.slice(0, 4).map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-2.5">
                <ItemThumb item={i} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{i.name}</div>
                  <div className="text-xs text-slate-500">
                    {t(`${i.quantity} pcs · ${i.progress}% cleaned`, `${num(i.quantity)} পিস · ${num(i.progress)}% পরিষ্কার`)}
                  </div>
                </div>
                <Button size="sm" onClick={() => setReviewing(i)} className="min-h-10">
                  <Star className="size-3.5" /> {t('Rate', 'রেটিং দিন')}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {role === 'wife' && openFeedback.length > 0 && (
        <section className="card mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar role="husband" size="md" />
            <div>
              <h2 className="text-lg font-semibold">{t(`${settings.husbandName} left feedback`, `${settings.husbandName} মতামত দিয়েছে`)}</h2>
              <p className="text-sm text-slate-500">
                {t(
                  `${openFeedback.length} review${openFeedback.length > 1 ? 's' : ''} not marked as handled yet.`,
                  `${num(openFeedback.length)}টা রিভিউ এখনো দেখা হয়নি।`,
                )}
              </p>
            </div>
          </div>
          <LinkButton to="/reviews" variant="secondary">
            {t('See feedback', 'মতামত দেখুন')}
          </LinkButton>
        </section>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 text-lg font-semibold">{t('Clothes by status', 'কোন অবস্থায় কত কাপড়')}</h2>
          <HBarChart data={statusData} empty={t('No clothes yet', 'এখনো কোনো কাপড় নেই')} />
        </section>
        <section className="card">
          <h2 className="mb-1 text-lg font-semibold">{t('Washing charges, last 7 days', 'গত ৭ দিনের ধোয়ার চার্জ')}</h2>
          <p className="mb-3 text-xs text-slate-500">{t('By date added (billable items)', 'যোগ করার তারিখ অনুযায়ী (বিলযোগ্য কাপড়)')}</p>
          <ColumnChart data={week} />
        </section>
      </div>

      <section className="card mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('Recent activity', 'সাম্প্রতিক কাজ')}</h2>
          <Link to="/activities" className="text-sm font-bold text-violet-600 hover:underline">
            {t('View all', 'সব দেখুন')}
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">{t('No activity yet. Add some clothes to start!', 'এখনো কিছু হয়নি। কাপড় যোগ করে শুরু করুন!')}</p>
        ) : (
          <ul className="divide-y divide-violet-50">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-2.5">
                <ItemThumb item={r.item} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{r.item.name}</div>
                  <div className="text-xs text-slate-500">
                    {STATUS_LABEL[r.status]} · {num(r.progress)}% · {formatDateTime(r.at)}
                    {todayISO(new Date(r.at)) === todayISO() && <span className="ml-1 font-bold text-pink-600">{t('today', 'আজ')}</span>}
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
