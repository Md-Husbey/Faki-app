import { MessageCircleHeart, Wallet } from 'lucide-react';
import { useData } from '../store/DataContext';
import { formatBDT } from '../lib/format';
import { LinkButton } from './ui';
import { Cartoon, pickScene, type Scene } from './Cartoon';
import { num, t } from '../i18n';

export function ReminderCard() {
  const { bill, overdue, data, role } = useData();
  const { wifeName, husbandName, dueDays } = data.settings;
  const scene = pickScene(bill.balance, overdue.overdue, overdue.days, dueDays);
  const amount = formatBDT(Math.max(0, bill.balance));

  const days = num(overdue.days);
  const caption: Record<Scene, { title: string; text: string }> = {
    happy: {
      title: t('All clear! 💕', 'সব পরিষ্কার! 💕'),
      text:
        bill.balance < 0
          ? t(
              `${husbandName} paid ${formatBDT(-bill.balance)} in advance. Happy wife, happy life!`,
              `${husbandName} আগেই ${formatBDT(-bill.balance)} দিয়ে রেখেছে। বউ খুশি তো সংসার খুশি!`,
            )
          : t('No outstanding balance. Clean clothes and a happy home!', 'কোনো বাকি নেই। পরিষ্কার কাপড়, সুখী সংসার!'),
    },
    pending: {
      title: t('Payment pending', 'টাকা বাকি আছে'),
      text: t(
        `${amount} is waiting. Still within the ${dueDays}-day grace period 😊`,
        `${amount} অপেক্ষা করছে। এখনো ${num(dueDays)} দিনের সময় আছে 😊`,
      ),
    },
    receipt: {
      title: t(`${wifeName} is waiting with the bill…`, `${wifeName} বিল হাতে অপেক্ষা করছে…`),
      text: t(
        `${amount} unpaid for ${overdue.days} days. She is patient, but she is counting! ⏰`,
        `${days} দিন ধরে ${amount} বাকি। ধৈর্য আছে, কিন্তু সে গুনছে! ⏰`,
      ),
    },
    hiding: {
      title: t(`Is ${husbandName} hiding from the bill? 👀`, `${husbandName} কি বিল থেকে লুকাচ্ছে? 👀`),
      text: t(
        `${amount} overdue for ${overdue.days} days. The laundry basket is not a good hiding spot!`,
        `${days} দিন ধরে ${amount} বাকি। লন্ড্রির ঝুড়ি লুকানোর ভালো জায়গা না!`,
      ),
    },
    mountain: {
      title: t('The laundry mountain grows! 🏔️', 'কাপড়ের পাহাড় বড় হচ্ছে! 🏔️'),
      text: t(
        `${amount} overdue for ${overdue.days} days. Time to pay before the clothes take over the house 😅`,
        `${days} দিন ধরে ${amount} বাকি। কাপড় পুরো বাসা দখল করার আগে টাকা দিয়ে দাও 😅`,
      ),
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
          <span className="mb-2 inline-block rounded-full bg-pink-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
            {t('Overdue reminder', 'বাকির রিমাইন্ডার')}
          </span>
        )}
        <h2 className="text-lg font-semibold text-slate-800">{c.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{c.text}</p>
        {bill.balance > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            <LinkButton to="/payments">
              <Wallet className="size-4" /> {role === 'husband' ? t('Pay now', 'এখনই দিন') : t('Record payment', 'টাকা জমা করুন')}
            </LinkButton>
            <LinkButton to="/messages" variant="secondary">
              <MessageCircleHeart className="size-4" /> {role === 'wife' ? t('Send a reminder', 'মনে করিয়ে দিন') : t('Reply to wife', 'বউকে উত্তর দিন')}
            </LinkButton>
          </div>
        )}
      </div>
    </section>
  );
}
