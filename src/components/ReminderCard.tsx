import { MessageCircleHeart, Wallet } from 'lucide-react';
import { useData } from '../store/DataContext';
import { formatBDT } from '../lib/format';
import { LinkButton } from './ui';
import { Cartoon, pickScene, type Scene } from './Cartoon';

export function ReminderCard() {
  const { bill, overdue, data, role } = useData();
  const { wifeName, husbandName, dueDays } = data.settings;
  const scene = pickScene(bill.balance, overdue.overdue, overdue.days, dueDays);
  const amount = formatBDT(Math.max(0, bill.balance));

  const caption: Record<Scene, { title: string; text: string }> = {
    happy: {
      title: 'All clear! 💕',
      text:
        bill.balance < 0
          ? `${husbandName} paid ${formatBDT(-bill.balance)} in advance. Happy wife, happy life!`
          : 'No outstanding balance. Clean clothes and a happy home!',
    },
    pending: {
      title: 'Payment pending',
      text: `${amount} is waiting. Still within the ${dueDays}-day grace period 😊`,
    },
    receipt: {
      title: `${wifeName} is waiting with the bill…`,
      text: `${amount} unpaid for ${overdue.days} days. She is patient, but she is counting! ⏰`,
    },
    hiding: {
      title: `Is ${husbandName} hiding from the bill? 👀`,
      text: `${amount} overdue for ${overdue.days} days. The laundry basket is not a good hiding spot!`,
    },
    mountain: {
      title: 'The laundry mountain grows! 🏔️',
      text: `${amount} overdue for ${overdue.days} days. Time to pay before the clothes take over the house 😅`,
    },
  };
  const c = caption[scene];
  const alert = overdue.overdue;

  return (
    <section
      className={`card flex flex-col items-center gap-4 overflow-hidden sm:flex-row ${
        alert ? 'bg-gradient-to-br from-pink-50 to-violet-50 ring-pink-200' : ''
      }`}
      aria-live="polite"
    >
      <Cartoon scene={scene} amount={amount} className="h-40 w-full max-w-[240px] shrink-0" />
      <div className="flex-1 text-center sm:text-left">
        {alert && (
          <span className="mb-2 inline-block rounded-full bg-pink-500 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-white uppercase">
            Overdue reminder
          </span>
        )}
        <h2 className="text-lg font-semibold text-slate-800">{c.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{c.text}</p>
        {bill.balance > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            <LinkButton to="/payments">
              <Wallet className="size-4" /> {role === 'husband' ? 'Pay now' : 'Record payment'}
            </LinkButton>
            <LinkButton to="/messages" variant="secondary">
              <MessageCircleHeart className="size-4" /> {role === 'wife' ? 'Send a reminder' : 'Reply to wife'}
            </LinkButton>
          </div>
        )}
      </div>
    </section>
  );
}
