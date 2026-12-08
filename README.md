# 🧺 Bou's Laundry ❤️ – বউ'স লন্ড্রি

*Clean clothes, clear accounts, happy couple!* (formerly Laundry Love)

### 🌐 Live app: **https://md-husbey.github.io/Faki-app/**

📖 **New here? Read the [User Manual](USER_MANUAL.md)** (step-by-step guide for wife and husband). There is also a short **Help** page inside the app.

[![Deploy to GitHub Pages](https://github.com/Md-Husbey/Faki-app/actions/workflows/deploy.yml/badge.svg)](https://github.com/Md-Husbey/Faki-app/actions/workflows/deploy.yml)

A friendly laundry and payment tracker for a husband and wife.

- 👩 **Wife**: adds each piece of clothing, sets its washing price, moves it through the washing steps, records payments and sends funny reminders.
- 👨 **Husband**: follows the washing progress, reviews every delivered item (stars, cleanliness %, comment, photo), and pays the bill.

Both views share the same data. Switch between them with the **Wife / Husband** toggle at the top.

Built with **React + Vite + TypeScript + Tailwind CSS + Lucide icons**. No backend, no paid services.

---

## ✨ Features

### New in the Bou's Laundry design

| Screen | What it does |
|---|---|
| **Welcome** | Pick বাংলা / English and "I'm the wife" or "I'm the husband". |
| **Wife home** | Total due with a progress bar, 4 quick numbers, add clothes / reminder / work offer, fun corner, and recent payments with a one-tap **Confirm**. |
| **Add clothes** | Catalog tiles with a + button. A sheet asks how dirty, machine or hand, **keep as due or got cash** (cash makes a confirmed payment right away), date, status and a note. |
| **Washing progress** | Three lanes: waiting → washing → done. A card only moves after the save works. |
| **Husband home + work deal** | Due split into total / paid in money / paid with work. The wife offers "wash these clothes to pay part of the due"; the husband accepts, asks for a change, pays instead or declines; picks machine or hand (different rates); ticks each piece; the wife verifies. **Only verified work lowers the due.** |
| **Chat** | Bubbles, emoji reactions, joke templates; the other person's cartoon face reacts. Payments and work deals appear as system lines. |
| **Accounts book** | Donut of money vs work vs due, chart of accounts per payment method, filterable transactions, CSV download. |
| **Fun corner** | Wheel of fortune, excuse machine, monthly report, anger meter, stain-buster game, husband level and stickers, daily laundry horoscope and sock challenge. All just for fun — they never change the bill. |

Balance = Grand Total − confirmed payments − verified work.

### Everything else

| Page | What you can do |
|---|---|
| **Dashboard** | Total clothes, pending, in progress, completed, delivered, earnings, paid, remaining balance. Status chart, last-7-days chart, recent activity, and a cartoon reminder based on the real balance. |
| **Clothes** | Add, update, cancel, restore or delete each item: photo, name, category, quantity, dirtiness, price (৳), washing method, instructions, date. Search and filter. |
| **Laundry Activities** | Per-item status: Added → Waiting → Washing → Completed → Drying → Ironing (optional) → Ready → Delivered. Cleanliness progress 0–100%, washing method, notes, and full history timeline. |
| **Husband Reviews** | Husband reviews each *delivered item*: 1–5 stars, cleanliness %, remaining dirt, comment, photo. Wife can reply, mark as handled, or send the item back for re-washing. |
| **Billing** | Per-item table (qty × price) with inline editing, extra charges, discounts, grand total, paid, outstanding. Printable. |
| **Payments** | Cash, Bank, bKash, Nagad, Other. Reference, date, notes. Partial payments. Husband's payments wait for the wife to confirm. Paying more than the balance needs an extra "yes". |
| **Messages** | Friendly, funny, romantic, gentle and thank-you messages with the real amounts filled in. Copy, Share on WhatsApp, and a shared message board. Nothing is ever sent without your tap. |
| **Reports** | Today / this week / this month / all time / custom dates, search, daily/weekly/monthly tables, most washed clothes, method stats, ratings. CSV export and print. |
| **Settings** | Names, husband's WhatsApp number, billing rule, overdue days, backup / restore (JSON), demo data, clear all. |
| **Help** | Short in-app guide to every feature, with a link to the full [User Manual](USER_MANUAL.md). |

### How the money is calculated

```
Item total       = quantity × price
Subtotal         = sum of item totals for billable items
Grand Total      = Subtotal + Additional charges − Discounts
Total Paid       = sum of CONFIRMED payments
Remaining        = Grand Total − Total Paid
```

- **Billable items** depend on the rule in Settings: *all active items* (default), *washing completed or later*, or *delivered only*.
- **Cancelled and deleted items are never charged.**
- Pending payments (sent by the husband) are shown but are not counted until the wife confirms them.
- If more is paid than owed, the extra shows as **advance (credit)**.
- Status: **Unpaid**, **Partially Paid**, **Fully Paid** (or **Paid in Advance**).
- **Overdue**: money is owed and nothing has been paid for more than *N* days (default 7). The cartoon then changes: wife waiting with the bill, husband hiding behind the basket, then the laundry mountain 😅.

---

## 💾 Where is the data saved?

In **LocalStorage**, in **this browser on this device**.

- It stays after refresh or closing the browser.
- The wife and husband views on the same device share it, and open tabs stay in sync.
- It does **not** sync to another phone by itself. Use **Settings → Download backup**, then **Restore backup** on the other device.
- Clearing browser data deletes it, so download a backup now and then.

The first time you open the app it loads **demo data** so you can try everything. Clear it in **Settings → Clear all data**.

### Ready for a cloud database later

The UI never touches LocalStorage directly. All reads and writes go through the `DataRepository` interface in [`src/storage/repository.ts`](src/storage/repository.ts):

```ts
interface DataRepository {
  load(): Promise<AppData | null>;
  save(data: AppData): Promise<void>;
  subscribe(onChange: (data: AppData) => void): () => void;
  clear(): Promise<void>;
}
```

To use Supabase, Firebase or your own API, write a class that implements this interface and pass it in: `<DataProvider repository={new MyCloudRepository()}>` in `src/main.tsx`. The data model is in [`src/types.ts`](src/types.ts).

---

## ▶️ Run it in VS Code

You need **Node.js 22 or newer** ([nodejs.org](https://nodejs.org)).

1. Open the project folder in VS Code (**File → Open Folder…**).
2. Open the terminal (**View → Terminal**, or <kbd>Ctrl</kbd>+<kbd>`</kbd>).
3. Install once:
   ```bash
   npm install
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
5. Open the link it prints (usually http://localhost:5173). It reloads automatically when you change code.

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the calculation tests (pricing, billing rules, partial payments, overdue, validation, reports) |
| `npm run build` | Type-checks and builds the production site into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally to check the production build |

To open it on your phone during development, run `npm run dev -- --host` and open the "Network" address on a phone connected to the same Wi-Fi.

---

## 🚀 Deploy for free

### Option A: GitHub Pages (automatic)

The repo includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). It tests, builds and publishes on every push to `main`.

1. Push the project to GitHub:
   ```bash
   git add .
   git commit -m "Laundry Love app"
   git push origin main
   ```
2. On GitHub, open the repo → **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Open the **Actions** tab and wait for "Deploy to GitHub Pages" to turn green (about 1 minute).
5. Your app is live at `https://<your-username>.github.io/<repo-name>/`.

It works from any sub-path because the build uses relative paths (`base: './'`) and hash URLs (`#/clothes`), so no extra server setup is needed.

### Option B: Netlify

1. Sign in at [netlify.com](https://netlify.com) → **Add new site → Import an existing project** → choose your GitHub repo.
2. Netlify reads [`netlify.toml`](netlify.toml): build command `npm run build`, publish directory `dist`.
3. Click **Deploy**. Every push to `main` redeploys.

You can also drag and drop the `dist/` folder (after `npm run build`) onto [app.netlify.com/drop](https://app.netlify.com/drop).

> **Privacy note:** the hosted site is public, but the data is not. Each visitor's data stays in their own browser. Backup files (`laundry-backup-*.json`) and CSV exports are in `.gitignore` so they are not committed by accident.

---

## 🗂️ Project structure

```
src/
  types.ts                  Data model (items, reviews, payments, messages, settings)
  main.tsx, App.tsx         Entry point and routes
  store/DataContext.tsx     App state, all actions, save + rollback on error
  store/ToastContext.tsx    Success / error notifications
  storage/                  DataRepository interface, LocalStorage version, schema + backup validation
  lib/billing.ts            All money calculations (pure functions, unit tested)
  lib/validation.ts         Form validation rules
  lib/messages.ts           Message templates and WhatsApp links
  lib/reports.ts            Date ranges, grouping, CSV export
  components/               Layout, UI kit, forms, charts, cartoon reminders
  pages/                    One file per page
  data/demo.ts              Sample demo data
```

Made with ❤️ for a happy home. All the jokes are friendly. Please pay your laundry bills 😄
