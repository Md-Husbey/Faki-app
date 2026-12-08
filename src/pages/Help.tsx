import { useState, type ReactNode } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { useData } from '../store/DataContext';
import { LinkButton, PageHeader } from '../components/ui';

const MANUAL_URL = 'https://github.com/Md-Husbey/Faki-app/blob/main/USER_MANUAL.md';

interface Topic {
  emoji: string;
  title: string;
  to?: string;
  body: ReactNode;
}

const TOPICS: Topic[] = [
  {
    emoji: '🚀',
    title: 'Getting started',
    to: '/settings',
    body: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>The app starts with demo data so you can look around.</li>
        <li>
          Go to <b>Settings</b>, type your names and press <b>Save settings</b>.
        </li>
        <li>
          Press <b>Clear all data</b> to start fresh with your own clothes.
        </li>
        <li>Everything saves automatically after each change.</li>
      </ol>
    ),
  },
  {
    emoji: '👫',
    title: 'Wife and Husband views',
    body: (
      <>
        <p>
          Use the <b>👩 Wife | 👨 Husband</b> switch at the top. Both views use the same data.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            <b>Wife:</b> adds clothes, sets prices, updates washing steps, records and confirms payments.
          </li>
          <li>
            <b>Husband:</b> watches progress, reviews delivered clothes, says “I paid”.
          </li>
        </ul>
      </>
    ),
  },
  {
    emoji: '👕',
    title: 'Adding clothes',
    to: '/clothes',
    body: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          <b>Clothes → + Add clothes</b>.
        </li>
        <li>Enter name, category, quantity, price per piece, dirtiness, method, instructions and an optional photo.</li>
        <li>
          Press <b>Add item</b>. Each item has its own <b>Update</b>, status, cancel and delete buttons.
        </li>
        <li>
          <b>Cancel</b> keeps the item in history but stops charging for it. <b>Delete</b> removes it forever.
        </li>
      </ol>
    ),
  },
  {
    emoji: '🫧',
    title: 'Washing steps and progress',
    to: '/activities',
    body: (
      <>
        <p>Added → Waiting → Washing → Completed → Drying → Ironing (optional) → Ready → Delivered.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            Press the <b>› next step</b> button to move on quickly.
          </li>
          <li>
            Press <b>Update</b> to set any step, the cleanliness % (0–100), the method and a note.
          </li>
          <li>
            <b>History</b> shows every change with date and time.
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
      <ul className="list-disc space-y-1 pl-5">
        <li>
          After an item is <b>Delivered</b>, the husband presses <b>Review</b>: stars, cleanliness %, remaining dirt, comment, photo.
        </li>
        <li>
          The wife can <b>Reply</b>, <b>Wash again</b> (sends it back to washing) or <b>Mark handled</b>.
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
          Remaining = Grand Total − confirmed payments
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Cancelled and deleted items are never charged.</li>
          <li>
            Which items count is set in <b>Settings → Billing rule</b>.
          </li>
          <li>The wife can edit quantity and price right in the Billing table.</li>
        </ul>
      </>
    ),
  },
  {
    emoji: '💰',
    title: 'Payments',
    to: '/payments',
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Husband: <b>I paid</b> → shows as <b>Pending confirmation</b> until the wife confirms.
        </li>
        <li>
          Wife: <b>Record payment</b> (confirmed straight away), or <b>Confirm</b> / <b>Reject</b> the husband’s.
        </li>
        <li>Partial payments are fine: pay any amount, any number of times.</li>
        <li>Paying more than owed asks first; the extra is kept as an advance.</li>
      </ul>
    ),
  },
  {
    emoji: '💌',
    title: 'Messages and WhatsApp',
    to: '/messages',
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Pick a style and press <b>Generate message</b>. It always uses the current bill.
        </li>
        <li>
          <b>Copy</b>, <b>WhatsApp</b> (opens WhatsApp; you press Send yourself) or <b>Save</b> to the shared message board.
        </li>
        <li>Add the husband’s number in Settings to open his chat directly.</li>
      </ul>
    ),
  },
  {
    emoji: '😅',
    title: 'The reminder cartoon',
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Nothing owed → happy couple. Owed but not overdue → “Payment Pending” sign.</li>
        <li>Overdue → wife waiting with the bill → husband hiding in the basket → mountain of clothes.</li>
        <li>
          “Overdue” = nothing paid for more than the days set in <b>Settings</b> (default 7).
        </li>
      </ul>
    ),
  },
  {
    emoji: '💾',
    title: 'Your data, backup and other phones',
    to: '/settings',
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Data is saved <b>only in this browser on this device</b>. Clearing browser data deletes it.
        </li>
        <li>
          <b>Settings → Download backup</b> regularly.
        </li>
        <li>
          To use it on another phone, open the app there and <b>Restore backup</b>.
        </li>
      </ul>
    ),
  },
  {
    emoji: '🛟',
    title: 'Problems?',
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Blank or old page → hard refresh: <b>Ctrl/Cmd + Shift + R</b>.
        </li>
        <li>Husband paid but balance unchanged → the wife must press Confirm on Payments.</li>
        <li>“Storage is full” → remove photos from old items, or back up and clear old data.</li>
      </ul>
    ),
  },
];

export default function Help() {
  const { role } = useData();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <>
      <PageHeader
        title="Help"
        emoji="📖"
        subtitle={role === 'wife' ? 'Quick guide for running the laundry and getting paid.' : 'Quick guide for checking clothes and paying the bill.'}
        actions={
          <a
            href={MANUAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-violet-700 ring-1 ring-violet-200 hover:bg-violet-50"
          >
            <ExternalLink className="size-4" /> Full user manual
          </a>
        }
      />

      <div className="space-y-3">
        {TOPICS.map((t, i) => {
          const isOpen = open === i;
          return (
            <section key={t.title} className="card !p-0">
              <h2>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center gap-3 px-5 py-4 text-left"
                >
                  <span className="text-2xl" aria-hidden>
                    {t.emoji}
                  </span>
                  <span className="flex-1 font-display text-base font-semibold text-slate-800">{t.title}</span>
                  <ChevronDown className={`size-5 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </h2>
              {isOpen && (
                <div className="animate-fade-up px-5 pb-5 text-sm text-slate-600">
                  {t.body}
                  {t.to && (
                    <div className="mt-4">
                      <LinkButton to={t.to} variant="secondary" size="sm">
                        Go there →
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
