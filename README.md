# 🧺 Wife Laundry Manager – বউয়ের কাপড় ধোয়ার হিসাব

A funny, romantic laundry money tracker for a husband and wife.
The wife adds clothes and prices, makes bills, and the husband pays (or makes excuses 😅).

একটা মজার অ্যাপ: বউ কাপড় ধোয়ার বিল বানায়, স্বামী টাকা দেয় (অথবা অজুহাত দেয় 😅)।

> This is only a playful joke made with love ❤️. Not a real threat!
> এটা শুধুই মজা, ভালোবাসা দিয়ে বানানো। কোনো আসল হুমকি নয়!

---

## ✨ Features / যা যা আছে

- **Dashboard / ড্যাশবোর্ড**: total bills, total amount, paid, due, clothes washed, pending payments, recent transactions.
- **Clothes price list / কাপড়ের দাম**: add, edit, delete items (Shirt ৳20, Saree ৳150, …).
- **Bills / বিল**: many clothes in one bill, quantity × price is calculated automatically, notes, edit, delete.
- **Payments / পেমেন্ট**: partial or full payments, payment dates, full history. Remaining Due = Total Bill − Total Paid.
- **Status / অবস্থা**: Paid (পরিশোধিত), Partially Paid (আংশিক), Unpaid (বাকি), Overdue (ওভারডিউ).
- **Funny wife cartoon / মজার বউ কার্টুন**: 6 original moods (Romantic, Funny, Sad, Warning, Angry, Crying). The mood changes with the due amount and overdue days.
- **Urgent notice / জরুরি নোটিশ** with the button "আমি টাকা দিয়ে দেব ❤️".
- **Anger meter / রাগের মিটার** and **Husband's credit score / ক্রেডিট স্কোর**.
- **Romantic payment button / রোমান্টিক পেমেন্ট**: "বউকে টাকা দিয়ে মন জয় করুন ❤️" pays the oldest bills first.
- **Certificate / সার্টিফিকেট** after full payment (printable).
- **Husband's excuses / অজুহাত**: each excuse gets a funny reply and raises the anger meter 😂.
- **Reports / রিপোর্ট**: daily, monthly, item-wise, unpaid bills, payment history. Filter by date and status. Print and CSV export.
- **Backup & restore / ব্যাকআপ ও রিস্টোর** (JSON), with undo for the last restore.
- **Bangla + English** switch, Taka (৳), mobile / tablet / desktop.

## 💾 Where is the data saved? / ডাটা কোথায় থাকে?

All data is saved in **LocalStorage**, inside **this browser on this device only**.

- It stays after refresh or closing the browser.
- It does **not** sync automatically to other phones or computers.
- Clearing browser data/history can erase it.
- So download a **JSON backup** from **Settings → Backup** sometimes. To use the data on another device, open the app there and **Restore** the backup file.

সব ডাটা শুধু **এই ব্রাউজারে, এই ডিভাইসে** থাকে। অন্য ফোনে নিজে নিজে যাবে না। মাঝে মাঝে **সেটিংস → JSON ব্যাকআপ** ডাউনলোড করে রাখুন, অন্য ডিভাইসে গিয়ে **রিস্টোর** করুন।

No server, no login, no paid service, no tracking. Your data is never sent anywhere.

## ▶️ Run on your computer / কম্পিউটারে চালানো

**Easiest / সবচেয়ে সহজ:** double-click `index.html`. It opens in your browser. Done!

**In VS Code (optional):** install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.

Or in Terminal:

```bash
cd ~/Projects/Faki-app
python3 -m http.server 8000
# then open http://localhost:8000
```

## 🌐 Put it online for free (GitHub Pages) / ফ্রিতে অনলাইনে দেওয়া

> GitHub Pages on a free account needs a **public** repository. Anyone with the link can see the **code**, but **not your data** (your data stays in your own browser).
> ফ্রি GitHub Pages-এর জন্য রিপোজিটরি **Public** হতে হয়। কোড সবাই দেখতে পারবে, কিন্তু আপনার হিসাবের ডাটা না।

### 1. Create the repository (only once) / রিপোজিটরি বানানো

1. Go to <https://github.com/new> and sign in on GitHub's own page (never share your password with anyone).
2. Name: `Faki-app` → choose **Public** → **Create repository**.

### 2. Upload the files / ফাইল আপলোড

From Terminal (in VS Code: **Terminal → New Terminal**):

```bash
cd ~/Projects/Faki-app
git add index.html style.css script.js README.md .gitignore
git commit -m "Add Wife Laundry Manager app"
git push
```

### 3. Turn on GitHub Pages / পেজ চালু করা

1. Open your repository on GitHub → **Settings** → **Pages**.
2. **Source:** Deploy from a branch → **Branch:** `main`, folder `/ (root)` → **Save**.
3. Wait 1–2 minutes. Your app link will be:
   `https://<your-github-username>.github.io/Faki-app/`

All paths are relative (`./style.css`, `./script.js`), so it works on GitHub Pages without changes.

## 🔄 Update the app later / পরে আপডেট করা

Edit the files in VS Code, then:

```bash
cd ~/Projects/Faki-app
git add .
git commit -m "Describe what you changed"
git push
```

GitHub Pages updates itself in 1–2 minutes. Your saved data in the browser is **not** lost when the app updates.
অ্যাপ আপডেট করলে ব্রাউজারের হিসাব মুছবে না।

## 📁 Files / ফাইল

| File | What it does |
|---|---|
| `index.html` | Page structure |
| `style.css` | Design, colours, animations, print layout |
| `script.js` | All logic: bills, payments, cartoons, reports, backup |
| `README.md` | This guide |
| `.gitignore` | Keeps backups/CSV exports and secrets out of Git |

## 🔒 Security notes

- No passwords or tokens are stored in the code.
- Use GitHub's official sign-in (browser or `gh auth login`) only.
- Backup files contain your personal records; `.gitignore` stops them from being uploaded by mistake.
