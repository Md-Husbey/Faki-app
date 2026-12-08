import { Link } from 'react-router-dom';
import { Bell, ChevronRight, CircleHelp, Clock, Hand, MessageCircle, Plus, Receipt, ShoppingBasket, Star, Wallet } from 'lucide-react';
import { useData } from '../store/DataContext';
import { CharacterBadge, wifeMoodFor, type Mood } from '../components/Character';
import { WorkDealCard, currentDeal } from '../components/WorkDealCard';
import { Pill } from '../components/Screen';
import { formatBDT, formatDate } from '../lib/format';
import { PAYMENT_METHOD_LABEL } from '../lib/constants';
import { num, t } from '../i18n';
import type { PaymentMethod } from '../types';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return t('Good morning', 'শুভ সকাল');
  if (h < 17) return t('Good afternoon', 'শুভ দুপুর');
  return t('Good evening', 'শুভ সন্ধ্যা');
}

const METHOD_TINT: Record<PaymentMethod, string> = {
  cash: 'bg-amber-100 text-amber-800',
  bkash: 'bg-pink-100 text-bou-dark',
  nagad: 'bg-orange-100 text-orange-800',
  bank: 'bg-blue-100 text-blue-700',
  other: 'bg-violet-100 text-violet-800',
};

function useNumbers() {
  const { data, bill } = useData();
  const live = data.items.filter((i) => !i.cancelled);
  const pieces = live.reduce((s, i) => s + i.quantity, 0);
  const waiting = live.filter((i) => i.status === 'added' || i.status === 'waiting').length;
  const paid = bill.totalPaid + bill.workPaid;
  const pct = bill.grandTotal > 0 ? Math.min(100, Math.round((paid / bill.grandTotal) * 100)) : 100;
  return { pieces, waiting, paid, pct };
}

function StatTile({ icon: Icon, tint, label, value }: { icon: typeof Receipt; tint: string; label: string; value: string }) {
  return (
    <div className="rounded-[22px] bg-white p-3.5 shadow-[0_4px_14px_rgb(59_47_74/0.06)]">
      <div className={`grid size-9 place-items-center rounded-xl ${tint}`}>
        <Icon className="size-5" />
      </div>
      <p className="mt-2 text-xs text-muted">{label}</p>
      <p className="font-display text-[26px] leading-tight font-extrabold">{value}</p>
    </div>
  );
}

function WifeHome() {
  const { data, bill, overdue, setPaymentStatus } = useData();
  const { pieces, waiting, paid, pct } = useNumbers();
  const pending = data.payments.filter((p) => p.status === 'pending');
  const mood = wifeMoodFor(bill.balance, overdue.days, pending.length);
  const recent = [...data.payments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);

  const quip =
    bill.balance <= 0
      ? t('Thank you, love! All paid. Tea is on me tonight.', 'ধন্যবাদ জান! সব শোধ। আজ চা আমি বানাব।')
      : pending.length
        ? t('Money arrived? Check it and confirm!', 'টাকা এসেছে? দেখে নিশ্চিত করুন!')
        : t('Clothes are clean, but his payment is still dirty!', 'কাপড় পরিষ্কার, কিন্তু তোমার পেমেন্ট এখনো নোংরা!');

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <CharacterBadge who="wife" mood={mood} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted">{greeting()}</p>
          <h1 className="truncate font-display text-2xl leading-tight font-extrabold">{data.settings.wifeName}</h1>
        </div>
        <Link
          to="/payments"
          aria-label={pending.length ? t(`${pending.length} payments to confirm`, `${num(pending.length)}টি পেমেন্ট নিশ্চিত করতে হবে`) : t('Payments', 'পেমেন্ট')}
          className="relative grid size-11 place-items-center rounded-2xl bg-white shadow-[0_4px_12px_rgb(59_47_74/0.08)]"
        >
          <Bell className="size-[22px]" />
          {pending.length > 0 && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-rose-600" />}
        </Link>
      </div>

      <div className="relative overflow-hidden rounded-[28px] bg-violet-100 p-[18px]">
        <div className="absolute -top-6 -right-6 size-[120px] rounded-full bg-violet-200" aria-hidden />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-violet-800">{t('Total due', 'মোট বকেয়া')}</p>
            <p className="mt-0.5 font-display text-[46px] leading-none font-extrabold">{formatBDT(Math.max(0, bill.balance))}</p>
          </div>
          <div className="max-w-[150px] rounded-[16px_16px_4px_16px] bg-white px-2.5 py-2 text-xs leading-snug font-medium">{quip}</div>
        </div>
        <div className="relative mt-3.5 h-3 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('Paid so far', 'এখন পর্যন্ত পরিশোধ')}>
          <div className="h-full rounded-full bg-violet-400 transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
        <p className="relative mt-2 text-[13px] text-violet-900">
          {t(`${formatBDT(paid)} of the ${formatBDT(bill.grandTotal)} bill paid (${pct}%)`, `বিল ${formatBDT(bill.grandTotal)} এর মধ্যে ${formatBDT(paid)} পরিশোধিত (${num(pct)}%)`)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatTile icon={ShoppingBasket} tint="bg-pink-100 text-bou-dark" label={t('Clothes washed', 'কাপড় ধোয়া')} value={t(`${pieces}`, `${num(pieces)}টি`)} />
        <StatTile icon={Receipt} tint="bg-blue-100 text-blue-700" label={t('Total bill', 'মোট বিল')} value={formatBDT(bill.grandTotal)} />
        <StatTile icon={Wallet} tint="bg-green-100 text-green-700" label={t('Paid', 'পরিশোধিত')} value={formatBDT(paid)} />
        <StatTile icon={Clock} tint="bg-amber-100 text-amber-700" label={t('Clothes waiting', 'অপেক্ষমাণ কাপড়')} value={t(`${waiting}`, `${num(waiting)}টি`)} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Link to="/add" className="flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-[20px] bg-bou text-center text-[13px] font-semibold text-white">
          <Plus className="size-[22px]" strokeWidth={2.4} />
          {t('Add clothes', 'কাপড় যোগ')}
        </Link>
        <Link to="/messages" className="flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-[20px] bg-white text-center text-[13px] font-semibold shadow-[0_4px_14px_rgb(59_47_74/0.06)]">
          <Bell className="size-[22px] text-bou" />
          {t('Reminder', 'রিমাইন্ডার')}
        </Link>
        <Link to="/work?new=1" className="flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-[20px] bg-white text-center text-[13px] font-semibold shadow-[0_4px_14px_rgb(59_47_74/0.06)]">
          <Hand className="size-[22px] text-violet-600" />
          {t('Work offer', 'কাজের প্রস্তাব')}
        </Link>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{t('Fun corner', 'মজার কোণ')}</h2>
          <Link to="/fun" className="text-[13px] font-semibold text-violet-700">
            {t('See all 6', 'সব ৬টা দেখুন')}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Link to="/fun/wheel" className="flex flex-col gap-1.5 rounded-[22px] bg-pink-200 p-3.5">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#9D174D" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M12 3 A9 9 0 1 1 11.99 3 M12 3 V21 M3 12 H21 M5.6 5.6 L18.4 18.4 M18.4 5.6 L5.6 18.4" />
            </svg>
            <span className="font-display text-[17px] leading-tight font-extrabold">{t('Wheel of fortune', 'ভাগ্যের চাকা')}</span>
            <span className="text-xs leading-snug">{t("Spin to pick the husband's punishment today", 'ঘুরিয়ে স্বামীর আজকের শাস্তি ঠিক করো')}</span>
          </Link>
          <Link to="/fun/report" className="flex flex-col gap-1.5 rounded-[22px] bg-violet-200 p-3.5">
            <Star className="size-[30px] text-violet-800" />
            <span className="font-display text-[17px] leading-tight font-extrabold">{t('Monthly report', 'মাসের রিপোর্ট')}</span>
            <span className="text-xs leading-snug">{t('Everything revealed, with badges', 'মাসের সব ফাঁস — ব্যাজসহ')}</span>
          </Link>
        </div>
      </div>

      <section className="card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{t('Recent payments', 'সাম্প্রতিক পেমেন্ট')}</h2>
          <Link to="/payments" className="text-[13px] font-semibold text-violet-700">
            {t('See all', 'সব দেখুন')}
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{t('No payments yet.', 'এখনো কোনো পেমেন্ট নেই।')}</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2.5">
            {recent.map((p) => (
              <li key={p.id} className={`flex items-center gap-2.5 rounded-2xl p-2.5 ${p.status === 'pending' ? 'bg-pink-50' : ''}`}>
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-[11px] font-bold ${METHOD_TINT[p.method]}`}>
                  {PAYMENT_METHOD_LABEL[p.method].split(' ')[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold">{formatBDT(p.amount)}</p>
                  <p className="truncate text-xs text-muted">
                    {formatDate(p.date)}
                    {p.reference && ` · TrxID ${p.reference}`}
                  </p>
                </div>
                {p.status === 'pending' ? (
                  <button type="button" onClick={() => setPaymentStatus(p.id, 'confirmed')} className="min-h-10 rounded-xl bg-violet-600 px-3.5 text-[13px] font-semibold text-white">
                    {t('Confirm', 'নিশ্চিত করুন')}
                  </button>
                ) : p.status === 'confirmed' ? (
                  <Pill className="animate-pop bg-green-100 text-green-800">{t('Confirmed', 'নিশ্চিত')}</Pill>
                ) : (
                  <Pill className="bg-rose-100 text-rose-800">{t('Rejected', 'বাতিল')}</Pill>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">{t('Only confirmed payments reduce the due.', 'শুধু নিশ্চিত করা পেমেন্টই বকেয়া কমায়।')}</p>
      </section>
    </div>
  );
}

function HusbandHome() {
  const { data, bill } = useData();
  const deal = currentDeal(data.workDeals);
  const unread = data.messages.length > 0 && data.messages.at(-1)!.from === 'wife';
  const mood: Mood =
    bill.balance <= 0 || deal?.status === 'verified' ? 'dancing' : deal && deal.status !== 'proposed' && deal.status !== 'declined' ? 'begging' : 'worried';

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <CharacterBadge who="husband" mood={mood} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted">{t('Hello', 'হ্যালো')}</p>
          <h1 className="truncate font-display text-2xl leading-tight font-extrabold">{data.settings.husbandName}</h1>
        </div>
        <Link to="/messages" aria-label={t("Wife's messages", 'বউয়ের মেসেজ')} className="relative grid size-11 place-items-center rounded-2xl bg-white shadow-[0_4px_12px_rgb(59_47_74/0.08)]">
          <MessageCircle className="size-[22px]" />
          {unread && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-rose-600" />}
        </Link>
      </div>

      <div className="rounded-[28px] bg-blue-100 p-[18px]">
        <p className="text-sm font-semibold text-blue-800">{t('You owe', 'তোমার বকেয়া')}</p>
        <p className="mt-0.5 font-display text-[46px] leading-none font-extrabold">{formatBDT(Math.max(0, bill.balance))}</p>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[
            [t('Total bill', 'মোট বিল'), bill.grandTotal],
            [t('Paid in money', 'টাকায় পরিশোধ'), bill.totalPaid],
            [t('Paid with work', 'কাজে পরিশোধ'), bill.workPaid],
          ].map(([label, v]) => (
            <div key={label as string} className="rounded-2xl bg-white p-2">
              <p className="text-[11px] text-muted">{label}</p>
              <p className="text-[15px] font-bold">{formatBDT(v as number)}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Link to="/payments" className="grid min-h-12 flex-1 place-items-center rounded-2xl bg-blue-700 text-[15px] font-semibold text-white">
            {t('Pay money', 'টাকা দিন')}
          </Link>
          <Link to="/wash" className="grid min-h-12 flex-1 place-items-center rounded-2xl bg-white text-[15px] font-semibold text-blue-800">
            {t('See laundry', 'লন্ড্রি দেখুন')}
          </Link>
        </div>
      </div>

      <Link to="/fun/excuses" className="flex items-center gap-3 rounded-[22px] bg-amber-200 px-3.5 py-3">
        <CircleHelp className="size-8 shrink-0 text-amber-800" />
        <span className="flex-1">
          <span className="block font-display text-[17px] leading-tight font-extrabold">{t('Excuse machine', 'অজুহাত মেশিন')}</span>
          <span className="block text-[12.5px]">{t("No money? Take an excuse (she won't believe it)", 'টাকা নেই? একটা অজুহাত নাও (বউ বিশ্বাস করবে না)')}</span>
        </span>
        <ChevronRight className="size-5" strokeWidth={2.4} />
      </Link>

      <Link to="/fun" className="flex min-h-11 items-center justify-between rounded-2xl bg-violet-100 px-3.5 text-sm font-semibold text-violet-900">
        {t('More fun: level, game, anger meter', 'আরও মজা: লেভেল, খেলা, রাগ মিটার')}
        <ChevronRight className="size-[18px]" strokeWidth={2.4} />
      </Link>

      {deal ? (
        <WorkDealCard deal={deal} />
      ) : (
        <p className="rounded-2xl bg-white p-4 text-center text-sm text-muted">{t('No work deal right now.', 'এখন কোনো কাজের চুক্তি নেই।')}</p>
      )}
    </div>
  );
}

export default function Home() {
  const { role } = useData();
  return <div className="mx-auto max-w-xl lg:max-w-3xl">{role === 'wife' ? <WifeHome /> : <HusbandHome />}</div>;
}
