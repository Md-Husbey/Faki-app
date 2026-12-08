import { useState, type ReactNode } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { useData } from '../store/DataContext';
import { LinkButton, PageHeader } from '../components/ui';
import { getLang, t } from '../i18n';

const MANUAL_URL = 'https://github.com/Md-Husbey/Faki-app/blob/main/USER_MANUAL.md';

interface Topic {
  emoji: string;
  title: string;
  to?: string;
  body: ReactNode;
}

const ol = 'list-decimal space-y-1 pl-5';
const ul = 'list-disc space-y-1 pl-5';

const TOPICS_EN: Topic[] = [
  {
    emoji: '🚀',
    title: 'Getting started',
    to: '/settings',
    body: (
      <ol className={ol}>
        <li>The app starts with demo data so you can look around.</li>
        <li>
          Go to <b>Settings</b>: add your photos, type your names and press <b>Save settings</b>.
        </li>
        <li>
          Press <b>Clear all data</b> to start fresh with your own clothes.
        </li>
        <li>Everything saves automatically after each change.</li>
      </ol>
    ),
  },
  {
    emoji: '🌐',
    title: 'বাংলা or English',
    body: (
      <ul className={ul}>
        <li>
          Tap <b>বাংলা | EN</b> at the top to switch language at any time.
        </li>
        <li>Each phone remembers its own choice, so the wife and husband can each use their favourite language.</li>
      </ul>
    ),
  },
  {
    emoji: '👫',
    title: 'Wife and Husband views',
    body: (
      <>
        <p>Use the switch with your photos at the top. Both views use the same data.</p>
        <ul className={`mt-2 ${ul}`}>
          <li>
            <b>Wife:</b> adds clothes, moves them through the washing steps, records and confirms payments.
          </li>
          <li>
            <b>Husband:</b> watches progress, gives stars to clean clothes, says “I paid”.
          </li>
        </ul>
      </>
    ),
  },
  {
    emoji: '📸',
    title: 'Profile photos',
    to: '/settings',
    body: (
      <ul className={ul}>
        <li>
          <b>Settings → Profile photos → Upload</b>. Anyone can add or change a photo for the wife or the husband.
        </li>
        <li>Photos show in the top switch, on Home and on the bill. They stay on this phone only.</li>
      </ul>
    ),
  },
  {
    emoji: '🏠',
    title: 'Home: “What now?” and Washy',
    to: '/',
    body: (
      <ul className={ul}>
        <li>
          <b>What now?</b> shows the one next thing to do. Press <b>Done</b> and it moves that item to the next step, with a little celebration.
        </li>
        <li>Washy, the washing-machine mascot, cheers you on and teases the husband about the bill.</li>
      </ul>
    ),
  },
  {
    emoji: '👕',
    title: 'Adding clothes (2 taps)',
    to: '/clothes',
    body: (
      <ol className={ol}>
        <li>
          Press <b>+ Add clothes</b>.
        </li>
        <li>
          Tap what it is (shirt, saree…) and how dirty it is. The price fills in by itself. Change <b>How many?</b> with + and −.
        </li>
        <li>
          Name, price, method, date, photo and notes are under <b>More details</b> if you need them.
        </li>
        <li>
          <b>Cancel</b> keeps the item in history but stops charging for it. <b>Delete</b> removes it forever.
        </li>
      </ol>
    ),
  },
  {
    emoji: '🫧',
    title: 'Washing steps',
    to: '/activities',
    body: (
      <>
        <p>Added → Waiting → Washing → Washed → Drying → Ironing (optional) → Ready → Delivered.</p>
        <ul className={`mt-2 ${ul}`}>
          <li>
            Press the green <b>next step</b> button to move on quickly.
          </li>
          <li>
            <b>More</b> lets you pick any step, the cleanliness % and add a note. <b>History</b> shows every change.
          </li>
        </ul>
      </>
    ),
  },
  {
    emoji: '⭐',
    title: 'Reviews',
    to: '/reviews',
    body: (
      <ul className={ul}>
        <li>
          After an item is <b>Delivered</b>, the husband presses <b>Rate</b> and taps the stars. Everything else is optional.
        </li>
        <li>
          The wife can <b>Reply</b>, <b>Wash again</b> or mark it <b>handled</b>.
        </li>
      </ul>
    ),
  },
  {
    emoji: '🧾',
    title: 'How the bill is calculated',
    to: '/billing',
    body: (
      <>
        <p className="rounded-xl bg-violet-50 p-3 font-mono text-xs leading-relaxed">
          Item total = quantity × price
          <br />
          Grand Total = all item totals + charges − discounts
          <br />
          Still to pay = Grand Total − confirmed payments
        </p>
        <ul className={`mt-2 ${ul}`}>
          <li>Cancelled and deleted items are never charged.</li>
          <li>
            Which items count is set in <b>Settings → Billing rule</b>.
          </li>
        </ul>
      </>
    ),
  },
  {
    emoji: '💰',
    title: 'Money',
    to: '/payments',
    body: (
      <ul className={ul}>
        <li>
          Husband: <b>I paid</b>, tap bKash, Nagad or Cash. It waits as <b>Pending confirmation</b> until the wife confirms.
        </li>
        <li>
          Wife: <b>Record payment</b>, or <b>Confirm</b> / <b>Reject</b> the husband’s.
        </li>
        <li>Partial payments are fine. Paying more than owed asks first; the extra is kept as an advance.</li>
      </ul>
    ),
  },
  {
    emoji: '💌',
    title: 'Messages and WhatsApp',
    to: '/messages',
    body: (
      <ul className={ul}>
        <li>
          Pick a style and press <b>Make a message</b>. Messages come in the language you are using.
        </li>
        <li>
          <b>Copy</b>, <b>WhatsApp</b> (you press Send yourself) or <b>Save</b> to the shared message board.
        </li>
      </ul>
    ),
  },
  {
    emoji: '💾',
    title: 'Your data, backup and other phones',
    to: '/settings',
    body: (
      <ul className={ul}>
        <li>
          Data is saved <b>only in this browser on this device</b>. Clearing browser data deletes it.
        </li>
        <li>
          <b>Settings → Download backup</b> regularly. On another phone, open the app and <b>Restore backup</b>.
        </li>
      </ul>
    ),
  },
  {
    emoji: '🛟',
    title: 'Problems?',
    body: (
      <ul className={ul}>
        <li>
          Blank or old page → hard refresh: <b>Ctrl/Cmd + Shift + R</b>.
        </li>
        <li>Husband paid but the balance did not change → the wife must press Confirm on Money.</li>
        <li>“Storage is full” → remove photos from old items, or back up and clear old data.</li>
      </ul>
    ),
  },
];

const TOPICS_BN: Topic[] = [
  {
    emoji: '🚀',
    title: 'শুরু করবেন যেভাবে',
    to: '/settings',
    body: (
      <ol className={ol}>
        <li>প্রথমে ডেমো তথ্য থাকে, যাতে ঘুরে দেখতে পারেন।</li>
        <li>
          <b>সেটিংসে</b> যান: ছবি দিন, নাম লিখুন, তারপর <b>সেটিংস সেভ করুন</b> চাপুন।
        </li>
        <li>
          নিজের কাপড় দিয়ে নতুন করে শুরু করতে <b>সব তথ্য মুছুন</b> চাপুন।
        </li>
        <li>প্রতিটা বদল নিজে থেকেই সেভ হয়।</li>
      </ol>
    ),
  },
  {
    emoji: '🌐',
    title: 'বাংলা না English',
    body: (
      <ul className={ul}>
        <li>
          উপরে <b>বাংলা | EN</b> চেপে যেকোনো সময় ভাষা বদলান।
        </li>
        <li>প্রতিটা ফোন নিজের ভাষা মনে রাখে, তাই বউ আর জামাই যার যার পছন্দের ভাষায় চালাতে পারবে।</li>
      </ul>
    ),
  },
  {
    emoji: '👫',
    title: 'বউ আর জামাই মোড',
    body: (
      <>
        <p>উপরে ছবিওয়ালা বোতাম দিয়ে মোড বদলান। দুই মোডেই একই তথ্য।</p>
        <ul className={`mt-2 ${ul}`}>
          <li>
            <b>বউ:</b> কাপড় যোগ করে, ধোয়ার ধাপ এগিয়ে নেয়, টাকা জমা আর কনফার্ম করে।
          </li>
          <li>
            <b>জামাই:</b> কাপড় কোথায় দেখে, পরিষ্কার কাপড়ে তারা দেয়, “টাকা দিয়েছি” জানায়।
          </li>
        </ul>
      </>
    ),
  },
  {
    emoji: '📸',
    title: 'প্রোফাইল ছবি',
    to: '/settings',
    body: (
      <ul className={ul}>
        <li>
          <b>সেটিংস → প্রোফাইল ছবি → ছবি দিন</b>। যে কেউ বউ বা জামাইয়ের ছবি দিতে বা বদলাতে পারবে।
        </li>
        <li>ছবি দেখাবে উপরের বোতামে, হোমে আর বিলে। ছবি শুধু এই ফোনেই থাকে।</li>
      </ul>
    ),
  },
  {
    emoji: '🏠',
    title: 'হোম: “এখন কী করবেন?” আর ধোপা-বট',
    to: '/',
    body: (
      <ul className={ul}>
        <li>
          <b>এখন কী করবেন?</b> শুধু পরের একটা কাজ দেখায়। <b>হয়ে গেছে</b> চাপলে কাপড়টা পরের ধাপে যায়, সাথে একটু উৎসব!
        </li>
        <li>ধোপা-বট, ওয়াশিং মেশিন বন্ধু, আপনাকে উৎসাহ দেয় আর জামাইকে বিল নিয়ে খোঁচা দেয়।</li>
      </ul>
    ),
  },
  {
    emoji: '👕',
    title: 'কাপড় যোগ করা (২ ট্যাপ)',
    to: '/clothes',
    body: (
      <ol className={ol}>
        <li>
          <b>+ কাপড় যোগ করুন</b> চাপুন।
        </li>
        <li>
          কী কাপড় (শার্ট, শাড়ি…) আর কত ময়লা, ট্যাপ করুন। দাম নিজে থেকেই বসে যাবে। <b>কয়টা?</b> + আর − দিয়ে বদলান।
        </li>
        <li>
          নাম, দাম, পদ্ধতি, তারিখ, ছবি আর নোট দরকার হলে <b>আরও তথ্য</b>-তে আছে।
        </li>
        <li>
          <b>বাতিল</b> করলে ইতিহাসে থাকে কিন্তু বিল হয় না। <b>মুছে ফেলুন</b> চাপলে চিরতরে মুছে যায়।
        </li>
      </ol>
    ),
  },
  {
    emoji: '🫧',
    title: 'ধোয়ার ধাপ',
    to: '/activities',
    body: (
      <>
        <p>যোগ হয়েছে → অপেক্ষায় → ধোয়া হচ্ছে → ধোয়া শেষ → শুকানো → ইস্ত্রি (ঐচ্ছিক) → রেডি → দেওয়া হয়েছে।</p>
        <ul className={`mt-2 ${ul}`}>
          <li>
            সবুজ <b>পরের ধাপ</b> বোতাম চেপে তাড়াতাড়ি এগিয়ে নিন।
          </li>
          <li>
            <b>আরও</b> চাপলে যেকোনো ধাপ, কতটা পরিষ্কার আর নোট দিতে পারবেন। <b>ইতিহাস</b>-এ সব বদল দেখা যায়।
          </li>
        </ul>
      </>
    ),
  },
  {
    emoji: '⭐',
    title: 'রিভিউ',
    to: '/reviews',
    body: (
      <ul className={ul}>
        <li>
          কাপড় <b>দেওয়া হয়েছে</b> হলে জামাই <b>রেটিং দিন</b> চেপে তারা দেয়। বাকি সব ঐচ্ছিক।
        </li>
        <li>
          বউ <b>উত্তর</b> দিতে পারে, <b>আবার ধুই</b> চাপতে পারে, বা <b>দেখা হয়েছে</b> করতে পারে।
        </li>
      </ul>
    ),
  },
  {
    emoji: '🧾',
    title: 'বিল কীভাবে হিসাব হয়',
    to: '/billing',
    body: (
      <>
        <p className="rounded-xl bg-violet-50 p-3 text-xs leading-relaxed">
          কাপড়ের দাম = সংখ্যা × প্রতি পিস দাম
          <br />
          সর্বমোট = সব কাপড়ের দাম + চার্জ − ছাড়
          <br />
          বাকি = সর্বমোট − কনফার্ম হওয়া টাকা
        </p>
        <ul className={`mt-2 ${ul}`}>
          <li>বাতিল বা মুছে ফেলা কাপড়ের কখনো বিল হয় না।</li>
          <li>
            কোন কাপড়ের বিল হবে, তা <b>সেটিংস → বিলের নিয়ম</b>-এ ঠিক করুন।
          </li>
        </ul>
      </>
    ),
  },
  {
    emoji: '💰',
    title: 'টাকা-পয়সা',
    to: '/payments',
    body: (
      <ul className={ul}>
        <li>
          জামাই: <b>টাকা দিয়েছি</b> চাপুন, বিকাশ, নগদ বা নগদ টাকা বাছুন। বউ কনফার্ম না করা পর্যন্ত <b>কনফার্মের অপেক্ষায়</b> থাকে।
        </li>
        <li>
          বউ: <b>টাকা জমা করুন</b>, অথবা জামাইয়েরটা <b>কনফার্ম</b> / <b>বাতিল</b> করুন।
        </li>
        <li>অল্প অল্প করে দেওয়া চলবে। বাকির চেয়ে বেশি দিলে আগে জিজ্ঞেস করবে; বাড়তি টাকা আগাম জমা থাকবে।</li>
      </ul>
    ),
  },
  {
    emoji: '💌',
    title: 'মেসেজ আর হোয়াটসঅ্যাপ',
    to: '/messages',
    body: (
      <ul className={ul}>
        <li>
          একটা ধরন বাছুন, <b>মেসেজ বানান</b> চাপুন। যে ভাষায় অ্যাপ চালাচ্ছেন, মেসেজ সেই ভাষায় হবে।
        </li>
        <li>
          <b>কপি</b>, <b>হোয়াটসঅ্যাপ</b> (পাঠান আপনি নিজে চাপবেন) বা মেসেজ বোর্ডে <b>সেভ</b>।
        </li>
      </ul>
    ),
  },
  {
    emoji: '💾',
    title: 'তথ্য, ব্যাকআপ আর অন্য ফোন',
    to: '/settings',
    body: (
      <ul className={ul}>
        <li>
          তথ্য সেভ থাকে <b>শুধু এই ডিভাইসের এই ব্রাউজারে</b>। ব্রাউজারের তথ্য মুছলে এটাও মুছে যাবে।
        </li>
        <li>
          নিয়মিত <b>সেটিংস → ব্যাকআপ ডাউনলোড</b> করুন। অন্য ফোনে অ্যাপ খুলে <b>ব্যাকআপ ফিরিয়ে আনুন</b>।
        </li>
      </ul>
    ),
  },
  {
    emoji: '🛟',
    title: 'সমস্যা?',
    body: (
      <ul className={ul}>
        <li>
          ফাঁকা বা পুরনো পেজ → জোর করে রিফ্রেশ: <b>Ctrl/Cmd + Shift + R</b>।
        </li>
        <li>জামাই টাকা দিয়েছে কিন্তু বাকি বদলায়নি → বউকে টাকা-পয়সা পেজে কনফার্ম চাপতে হবে।</li>
        <li>“জায়গা শেষ” → পুরনো কাপড়ের ছবি সরান, বা ব্যাকআপ নিয়ে পুরনো তথ্য মুছুন।</li>
      </ul>
    ),
  },
];

export default function Help() {
  const { role } = useData();
  const [open, setOpen] = useState<number | null>(0);
  const topics = getLang() === 'bn' ? TOPICS_BN : TOPICS_EN;

  return (
    <>
      <PageHeader
        title={t('Help', 'সাহায্য')}
        emoji="📖"
        subtitle={
          role === 'wife'
            ? t('Quick guide for running the laundry and getting paid.', 'লন্ড্রি চালানো আর টাকা পাওয়ার ছোট্ট গাইড।')
            : t('Quick guide for checking clothes and paying the bill.', 'কাপড় দেখা আর বিল দেওয়ার ছোট্ট গাইড।')
        }
        actions={
          <a
            href={MANUAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-violet-700 ring-1 ring-violet-200 hover:bg-violet-50"
          >
            <ExternalLink className="size-4" /> {t('Full user manual', 'পুরো ম্যানুয়াল')}
          </a>
        }
      />

      <div className="space-y-3">
        {topics.map((topic, i) => {
          const isOpen = open === i;
          return (
            <section key={topic.title} className="card !p-0">
              <h2>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center gap-3 px-5 py-4 text-left"
                >
                  <span className="text-2xl" aria-hidden>
                    {topic.emoji}
                  </span>
                  <span className="flex-1 font-display text-base font-semibold text-slate-800">{topic.title}</span>
                  <ChevronDown className={`size-5 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </h2>
              {isOpen && (
                <div className="animate-fade-up px-5 pb-5 text-sm text-slate-600">
                  {topic.body}
                  {topic.to && (
                    <div className="mt-4">
                      <LinkButton to={topic.to} variant="secondary" size="sm">
                        {t('Go there →', 'সেখানে যান →')}
                      </LinkButton>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
