/* Wife Laundry Manager – script.js
 * Static app: all data is saved in this browser's LocalStorage.
 * No server, no tracking, no external API.
 */
(function () {
  'use strict';

  /* ======================= Storage ======================= */
  var STORE_KEY = 'wlm_data_v1';
  var UNDO_KEY = 'wlm_before_restore';

  var DEFAULT_ITEMS = [
    ['Shirt / শার্ট', 20], ['Pant / প্যান্ট', 30], ['T-Shirt / টি-শার্ট', 15],
    ['Jeans / জিন্স', 40], ['Panjabi / পাঞ্জাবি', 35], ['Towel / তোয়ালে', 15],
    ['Bed Sheet / বেডশিট', 50], ['Saree / শাড়ি', 150], ['Three-piece / থ্রি-পিস', 120]
  ];

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function freshData() {
    return {
      version: 1,
      items: DEFAULT_ITEMS.map(function (d) { return { id: uid(), name: d[0], price: d[1] }; }),
      bills: [],
      payments: [],
      excuses: [],
      settings: { lang: 'bn', overdueDays: 7, husband: '', wife: '' }
    };
  }

  function normalize(d) {
    if (!d || typeof d !== 'object') throw new Error('bad');
    if (!Array.isArray(d.items) || !Array.isArray(d.bills) || !Array.isArray(d.payments)) throw new Error('bad');
    d.excuses = Array.isArray(d.excuses) ? d.excuses : [];
    var s = d.settings || {};
    d.settings = {
      lang: s.lang === 'en' ? 'en' : 'bn',
      overdueDays: Math.max(1, Math.min(365, parseInt(s.overdueDays, 10) || 7)),
      husband: typeof s.husband === 'string' ? s.husband : '',
      wife: typeof s.wife === 'string' ? s.wife : ''
    };
    d.items = d.items.filter(function (i) { return i && i.id && typeof i.name === 'string'; })
      .map(function (i) { return { id: String(i.id), name: i.name, price: Math.max(0, Number(i.price) || 0) }; });
    d.bills = d.bills.filter(function (b) { return b && b.id && Array.isArray(b.lines) && isDate(b.date); })
      .map(function (b) {
        return {
          id: String(b.id), date: b.date, notes: typeof b.notes === 'string' ? b.notes : '',
          createdAt: b.createdAt || b.date,
          lines: b.lines.map(function (l) {
            return { name: String(l.name || ''), qty: Math.max(1, parseInt(l.qty, 10) || 1), price: Math.max(0, Number(l.price) || 0) };
          })
        };
      });
    d.payments = d.payments.filter(function (p) { return p && p.id && p.billId && isDate(p.date) && Number(p.amount) > 0; })
      .map(function (p) {
        return { id: String(p.id), billId: String(p.billId), amount: Number(p.amount), date: p.date, note: typeof p.note === 'string' ? p.note : '', createdAt: p.createdAt || p.date };
      });
    d.version = 1;
    return d;
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return freshData();
      return normalize(JSON.parse(raw));
    } catch (e) {
      // Never silently throw away stored data: keep a copy of the unreadable value.
      try {
        var bad = localStorage.getItem(STORE_KEY);
        if (bad) localStorage.setItem('wlm_corrupt_' + Date.now(), bad);
      } catch (e2) { /* ignore */ }
      return freshData();
    }
  }

  var DB = load();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(DB));
      return true;
    } catch (e) {
      toast(t('saveFailed'));
      return false;
    }
  }

  /* ======================= i18n ======================= */
  var T = {
    bn: {
      appName: 'বউয়ের কাপড় ধোয়ার হিসাব',
      navDashboard: 'ড্যাশবোর্ড', navBills: 'বিল', navPayments: 'পেমেন্ট', navItems: 'কাপড়', navReports: 'রিপোর্ট', navSettings: 'সেটিংস',
      welcome: 'স্বাগতম! বউয়ের লন্ড্রি সার্ভিসে। কাপড় ধোয়া হয়েছে, এবার টাকা দেওয়ার পালা! 😂',
      welcomeSub: 'সব হিসাব এই ব্রাউজারেই সেভ থাকে।',
      stBills: 'মোট লন্ড্রি বিল', stAmount: 'মোট টাকা', stPaid: 'মোট পরিশোধ', stDue: 'মোট বাকি', stClothes: 'ধোয়া কাপড়', stPending: 'বাকি পেমেন্ট',
      anotherWarning: 'আরেকটা সতর্কবার্তা 😅',
      angerMeter: 'বউয়ের রাগের মিটার 😡', creditScore: 'স্বামীর ক্রেডিট স্কোর',
      romanticPay: 'বউকে টাকা দিয়ে মন জয় করুন ❤️', getCertificate: '🏆 সার্টিফিকেট দেখুন',
      excusesTitle: 'স্বামীর অজুহাত 🙈', excusesSub: 'একটা অজুহাত বেছে নিন, দেখুন বউ কী বলে…',
      recentTx: 'সাম্প্রতিক লেনদেন',
      newBill: 'নতুন বিল তৈরি করুন', editBill: 'বিল এডিট করুন', billDate: 'বিলের তারিখ',
      clothItem: 'কাপড়', qty: 'সংখ্যা', pricePer: 'প্রতি পিস ৳', lineTotal: 'মোট',
      addLine: '+ আরেকটা কাপড় যোগ করুন', notes: 'নোট', billTotal: 'বিলের মোট:',
      saveBill: 'বিল সেভ করুন', updateBill: 'বিল আপডেট করুন', cancelEdit: 'এডিট বাতিল',
      allBills: 'সব বিল', all: 'সব', unpaid: 'বাকি', partial: 'আংশিক পরিশোধ', paid: 'পরিশোধিত', overdue: 'ওভারডিউ',
      recordPayment: 'পেমেন্ট রেকর্ড করুন', selectBill: 'কোন বিল?', amount: 'টাকার পরিমাণ (৳)', payDate: 'পেমেন্টের তারিখ',
      savePayment: 'পেমেন্ট সেভ করুন', fillFull: 'পুরো বাকি বসান', paymentHistory: 'পেমেন্টের ইতিহাস',
      addItem: 'নতুন কাপড় যোগ করুন', editItem: 'কাপড় এডিট করুন', itemName: 'কাপড়ের নাম', washPrice: 'ধোয়ার দাম (৳)', saveItem: 'সেভ করুন', priceList: 'দামের তালিকা',
      reportFilters: 'রিপোর্ট ফিল্টার', fromDate: 'শুরুর তারিখ', toDate: 'শেষ তারিখ', status: 'অবস্থা', clearFilters: 'ফিল্টার মুছুন',
      print: '🖨️ প্রিন্ট', csvBills: '⬇️ বিল CSV', csvPays: '⬇️ পেমেন্ট CSV',
      settings: 'সেটিংস', overdueDays: 'কত দিন পর বিল "ওভারডিউ" হবে?', husbandName: 'স্বামীর নাম (সার্টিফিকেটের জন্য)', wifeName: 'বউয়ের নাম',
      saveSettings: 'সেটিংস সেভ করুন', backupTitle: 'ব্যাকআপ ও রিস্টোর',
      backup: '⬇️ JSON ব্যাকআপ ডাউনলোড', restore: '⬆️ ব্যাকআপ থেকে রিস্টোর', undoRestore: '↩️ রিস্টোরের আগের ডাটা ফিরিয়ে আনুন',
      dangerZone: 'বিপদজনক এলাকা', resetInfo: 'সব ডাটা মুছে ফেলবে। আগে ব্যাকআপ নিন!', resetAll: '🗑️ সব ডাটা মুছুন',
      footer: 'এটা শুধুই মজার জন্য বানানো, ভালোবাসা দিয়ে। ❤️ কোনো আসল হুমকি নয়!',
      storageInfo: '<p><b>জরুরি কথা:</b> সব ডাটা শুধু <b>এই ব্রাউজারে, এই ডিভাইসে</b> সেভ থাকে (LocalStorage)।</p><p>অন্য ফোন বা কম্পিউটারে নিজে নিজে যাবে না। ব্রাউজারের ডাটা/হিস্ট্রি মুছলে হিসাবও মুছে যেতে পারে।</p><p>তাই মাঝে মাঝে <b>JSON ব্যাকআপ</b> ডাউনলোড করে রাখুন। অন্য ডিভাইসে নিতে চাইলে সেখানে গিয়ে <b>রিস্টোর</b> করুন।</p>',
      other: 'অন্যান্য (নিজে লিখুন)', customName: 'কাপড়ের নাম লিখুন', remove: 'মুছুন',
      edit: 'এডিট', del: 'ডিলিট', pay: 'টাকা দিন', certificate: 'সার্টিফিকেট',
      total: 'মোট', paidAmt: 'পরিশোধ', dueAmt: 'বাকি', clothes: 'কাপড়', pcs: 'পিস', bill: 'বিল', date: 'তারিখ', items: 'কাপড়সমূহ',
      lastPaid: 'শেষ পেমেন্ট', daysOverdue: '{n} দিন ওভারডিউ',
      noBills: 'এখনো কোনো বিল নেই। প্রথম বিলটা বানিয়ে ফেলুন! 🧺', noPayments: 'এখনো কোনো পেমেন্ট নেই। স্বামী সাহেব কি ঘুমাচ্ছেন? 😴',
      noItems: 'কোনো কাপড় নেই। উপরে যোগ করুন।', noRecent: 'এখনো কোনো লেনদেন হয়নি।',
      noDueBills: 'কোনো বাকি বিল নেই 🎉', chooseBill: '— বিল বাছুন —',
      errDate: 'সঠিক তারিখ দিন।', errLines: 'অন্তত একটা কাপড় যোগ করুন।', errLineName: 'কাপড়ের নাম দিন।', errQty: 'সংখ্যা ১ বা তার বেশি হতে হবে।',
      errPrice: 'দাম ০ বা তার বেশি হতে হবে।', errTotalZero: 'বিলের মোট ৳০ এর বেশি হতে হবে।', errBelowPaid: 'এই বিলে ইতিমধ্যে {paid} পরিশোধ হয়েছে। মোট বিল এর চেয়ে কম হতে পারবে না।',
      errBill: 'একটা বিল বাছুন।', errAmount: 'সঠিক টাকার পরিমাণ দিন।', errOverpay: 'বাকি মাত্র {due}। এর বেশি দেওয়া যাবে না।', errFuture: 'ভবিষ্যতের তারিখ দেওয়া যাবে না।',
      errBeforeBill: 'পেমেন্টের তারিখ বিলের তারিখের আগে হতে পারে না।', errItemName: 'কাপড়ের নাম দিন।', errItemDup: 'এই নামে কাপড় আগেই আছে।',
      billSaved: 'বিল সেভ হয়েছে! এবার টাকা চাই 😏', billUpdated: 'বিল আপডেট হয়েছে ✔️', billDeleted: 'বিল ডিলিট হয়েছে',
      paySaved: 'পেমেন্ট সেভ হয়েছে! বউ খুশি 😍', payDeleted: 'পেমেন্ট ডিলিট হয়েছে',
      itemSaved: 'কাপড় সেভ হয়েছে ✔️', itemDeleted: 'কাপড় ডিলিট হয়েছে', settingsSaved: 'সেটিংস সেভ হয়েছে ✔️',
      confirmTitle: 'আপনি কি নিশ্চিত?', yesDelete: 'হ্যাঁ, ডিলিট করুন', cancel: 'না, থাক', ok: 'ঠিক আছে', close: 'বন্ধ করুন',
      confirmDelBill: 'এই বিলটা ({amt}) ডিলিট হবে।', confirmDelBillPays: 'সাবধান! এই বিলের {n}টা পেমেন্ট রেকর্ডও ({paid}) মুছে যাবে।',
      confirmDelPay: '{amt} টাকার এই পেমেন্টটা ডিলিট হবে। বাকি আবার বেড়ে যাবে!', confirmDelItem: '"{name}" দামের তালিকা থেকে মুছে যাবে। পুরনো বিল ঠিক থাকবে।',
      saveFailed: 'সেভ করা যায়নি! ব্রাউজারের স্টোরেজ ভর্তি বা বন্ধ থাকতে পারে।',
      noticeTitle: '🚨 জরুরি নোটিশ!', noticeBody: 'আপনার বউয়ের কাছে আপনার {due} টাকা বাকি!', noticeBody2: 'দয়া করে দ্রুত পরিশোধ করুন!',
      noticeOverdue: '{n}টা বিল ওভারডিউ, সবচেয়ে পুরনোটা {d} দিন ধরে!',
      promiseBtn: 'আমি টাকা দিয়ে দেব ❤️',
      promiseTitle: 'প্রতিশ্রুতি রেকর্ড করা হলো! 📝',
      promiseMsgs: ['ঠিক আছে, বিশ্বাস করলাম… তবে আজকের মধ্যেই! নাহলে রাতের ভাত বন্ধ 🍚😤', 'এই নিয়ে কতবার বললেন হিসাব আছে কিন্তু! 😏 এবার সত্যি দিবেন তো?', 'ওয়াও! কী রোমান্টিক কথা! এখন কথাটা টাকায় রূপান্তর করুন ❤️💸', 'প্রতিশ্রুতি গ্রহণ করা হলো। ওয়াশিং মেশিন আপাতত বিশ্রামে থাকবে 😂'],
      payNow: 'এখনই পেমেন্ট করুন 💸', later: 'পরে দেব 🙈', laterReply: 'পরে মানে কখন? ঘড়ি দেখে বলুন! ⏰😤',
      romanticTitle: 'বউয়ের মন জয় করার সুযোগ! ❤️', romanticBody: 'মোট বাকি {due}। কত টাকা দিয়ে মন জয় করবেন?',
      romanticNoDue: 'কোনো বাকি নেই! আপনি তো বেস্ট হাজব্যান্ড 🥰 তবুও ভালোবাসা দিতে পারেন… চা বানিয়ে দিন ☕',
      payAllOldest: 'এই টাকা সবচেয়ে পুরনো বিল থেকে শোধ হবে।', payIt: 'টাকা দিলাম ❤️',
      fullPaidTitle: 'অভিনন্দন! 🎉', fullPaidMsg: 'সব বিল পরিশোধ! বউ এখন সবচেয়ে খুশি 😍',
      certTitle: 'লন্ড্রি পরিশোধ সার্টিফিকেট', certMain: 'Congratulations! আপনি বউয়ের লন্ড্রি বিল সফলভাবে পরিশোধ করেছেন!',
      certTo: 'এই সার্টিফিকেট প্রদান করা হলো', certHusbandDefault: 'প্রিয় স্বামী সাহেব', certFor: 'মোট {n}টা বিল, {amt} টাকা সম্পূর্ণ পরিশোধের জন্য।',
      certBillFor: '{date} তারিখের {amt} টাকার বিল সম্পূর্ণ পরিশোধের জন্য।',
      certPerk: 'পুরস্কার: আগামী এক সপ্তাহ বকা ফ্রি + এক কাপ গরম চা ☕', certSignWife: 'বউ (লন্ড্রি সার্ভিসের মালিক)', certSignHusband: 'স্বামী (গর্বিত গ্রাহক)',
      certNotYet: 'আগে সব বিল পরিশোধ করুন, তারপর সার্টিফিকেট! 😏',
      excuses: ['বেতন এখনো পাইনি।', 'কালকে দিয়ে দেব।', 'বিকাশে টাকা নেই।', 'ATM কাজ করছে না।', 'ভুলে গিয়েছিলাম।'],
      excuseReplies: [
        'বেতন পাননি? গত মাসে নতুন জুতা কিনলেন কীভাবে? 🤨👟',
        'এই "কালকে" টা কি কখনো আসবে? ক্যালেন্ডারে লিখে দিলাম! 📅😤',
        'বিকাশে টাকা নেই, কিন্তু মোবাইলে রিচার্জ ঠিকই আছে! 📱😒',
        'ATM কাজ করছে না? তাহলে ওয়াশিং মেশিনও আজ কাজ করবে না! 🧺🚫',
        'ভুলে গিয়েছিলেন? আমার জন্মদিনও ভুলবেন নাকি? 😠🎂'
      ],
      excuseLogged: 'অজুহাত রেকর্ড হলো। রাগের মিটার একটু বাড়ল! 📈',
      moods: { romantic: 'কিউট রোমান্টিক বউ 🥰', funny: 'মজার বউ 😆', sad: 'মন খারাপ বউ 😢', warning: 'সতর্ক বউ ⚠️', angry: 'রাগী বউ 😡', crying: 'কাঁদতে থাকা বউ 😭' },
      msgs: {
        romantic: ['সব বিল পরিশোধ! আপনি দুনিয়ার সেরা স্বামী 🥰❤️', 'টাকা দিলে স্বামীকে আরও বেশি সুন্দর লাগে 😍', 'কোনো বাকি নেই, তাই আজ আপনার পছন্দের রান্না হবে 🍛❤️'],
        funny: ['এই যে সাহেব! কাপড় পরিষ্কার হয়েছে, টাকা কবে দিবেন?', 'বউয়ের কাপড় পরিষ্কার, কিন্তু স্বামীর পকেট খালি! 😂', 'বউ অপেক্ষায় আছে, পেমেন্ট কই? 🤣'],
        sad: ['আপনার বকেয়া বিল এখনো বাকি! টাকা দিন, শান্তিতে থাকুন! 😅', 'এত কষ্ট করে কাপড় ধুলাম, আর আপনি টাকাটাও দিলেন না… 😢', 'বিয়ের সময় দায়িত্ব নিয়েছিলেন, এখন কাপড় ধোয়ার টাকা দিতে এত কষ্ট কেন?'],
        warning: ['কাপড় ধোয়ার টাকা না দিলে পরেরবার কাপড় ধোয়া বন্ধ! 😡', 'আপনার বাকি টাকা বাড়ছে, আমার রাগও বাড়ছে!', 'সতর্কবার্তা: সাবানের দাম বেড়েছে, কিন্তু আপনার পেমেন্ট এখনো শূন্য! ⚠️'],
        angry: ['শেষ সতর্কবার্তা! টাকা দিন, নাহলে কাপড়সহ আপনাকেও ওয়াশিং মেশিনে ঢুকিয়ে দেব! 😂', 'আপনার বাকি টাকা বাড়ছে, আমার রাগও বাড়ছে!', 'আজ থেকে আপনার শার্ট আপনি নিজেই ধুবেন! 😤'],
        crying: ['এত দিন হয়ে গেল, এখনো টাকা দিলেন না… মায়ের বাড়ি চলে যাব! 😭', 'আমার হাত ব্যথা, আপনার পকেট বন্ধ… এ কেমন সংসার! 😭', 'শেষ সতর্কবার্তা! টাকা দিন, নাহলে কাপড়সহ আপনাকেও ওয়াশিং মেশিনে ঢুকিয়ে দেব! 😂']
      },
      emptyMsg: 'এখনো কোনো বিল নেই। কাপড় ধোয়ার পর বিল বানান, তারপর মজা শুরু! 🧺',
      anger: ['একদম শান্ত 😇', 'একটু বিরক্ত 🙂', 'বিরক্ত 😒', 'রেগে যাচ্ছে 😠', 'খুব রাগ 😡', 'আগ্নেয়গিরি! 🌋'],
      scoreLabels: ['চমৎকার! সেরা স্বামী 🏆', 'ভালো 👍', 'মোটামুটি 😐', 'খারাপ 😬', 'খুবই খারাপ! ঋণখেলাপি স্বামী 🚨'],
      repSummary: 'সারাংশ', repDaily: 'দৈনিক রিপোর্ট', repMonthly: 'মাসিক রিপোর্ট', repItems: 'কাপড়ভিত্তিক খরচ', repPays: 'পেমেন্টের ইতিহাস', repDue: 'বাকি বিলের তালিকা',
      repPrinted: 'রিপোর্ট তৈরির তারিখ', repRange: 'সময়কাল', allTime: 'সব সময়', month: 'মাস', noData: 'কোনো ডাটা নেই',
      backupDone: 'ব্যাকআপ ডাউনলোড হয়েছে ✔️', restoreBad: 'এই ফাইলটা সঠিক ব্যাকআপ ফাইল না।',
      restoreTitle: 'ব্যাকআপ রিস্টোর করবেন?', restoreBody: 'ফাইলে আছে: {fb} বিল, {fp} পেমেন্ট, {fi} কাপড়।<br>এখন আছে: {cb} বিল, {cp} পেমেন্ট, {ci} কাপড়।<br><br>এখনকার ডাটা <b>ফাইলের ডাটা দিয়ে বদলে যাবে</b>। তবে এখনকার ডাটার একটা কপি রাখা হবে, চাইলে "রিস্টোরের আগের ডাটা ফিরিয়ে আনুন" বাটনে ফেরত পাবেন।',
      restoreYes: 'হ্যাঁ, রিস্টোর করুন', restored: 'রিস্টোর সম্পন্ন ✔️', undone: 'আগের ডাটা ফিরে এসেছে ✔️',
      undoTitle: 'আগের ডাটা ফিরিয়ে আনবেন?', undoBody: 'রিস্টোরের আগে যে ডাটা ছিল সেটা ফিরে আসবে, এখনকার ডাটা বদলে যাবে।', undoYes: 'হ্যাঁ, ফিরিয়ে আনুন',
      resetTitle: 'সব ডাটা মুছে ফেলবেন?', resetBody: 'সব বিল, পেমেন্ট আর কাপড়ের তালিকা মুছে যাবে। এটা আর ফেরত আনা যাবে না। আগে ব্যাকআপ নিয়েছেন তো?',
      resetType: 'নিশ্চিত হলে নিচের ঘরে DELETE লিখুন:', resetYes: 'সব মুছুন', resetDone: 'সব ডাটা মুছে ফেলা হয়েছে',
      paymentFor: '{date} এর বিল', remainingHint: 'এই বিলে বাকি: {due}',
      bdtSymbol: '৳'
    },
    en: {
      appName: 'Wife Laundry Manager',
      navDashboard: 'Dashboard', navBills: 'Bills', navPayments: 'Payments', navItems: 'Clothes', navReports: 'Reports', navSettings: 'Settings',
      welcome: 'Welcome to Wife\'s Laundry Service! Clothes are washed, now it\'s time to pay! 😂',
      welcomeSub: 'All records are saved in this browser.',
      stBills: 'Total Laundry Bills', stAmount: 'Total Amount', stPaid: 'Total Paid', stDue: 'Total Due', stClothes: 'Clothes Washed', stPending: 'Pending Payments',
      anotherWarning: 'Another warning 😅',
      angerMeter: 'Wife\'s Anger Meter 😡', creditScore: 'Husband\'s Credit Score',
      romanticPay: 'Win her heart, pay your wife ❤️', getCertificate: '🏆 View Certificate',
      excusesTitle: 'Husband\'s Excuses 🙈', excusesSub: 'Pick an excuse and see what your wife says…',
      recentTx: 'Recent Transactions',
      newBill: 'Create a New Bill', editBill: 'Edit Bill', billDate: 'Bill Date',
      clothItem: 'Clothing', qty: 'Qty', pricePer: 'Price/item ৳', lineTotal: 'Total',
      addLine: '+ Add another item', notes: 'Notes', billTotal: 'Bill Total:',
      saveBill: 'Save Bill', updateBill: 'Update Bill', cancelEdit: 'Cancel edit',
      allBills: 'All Bills', all: 'All', unpaid: 'Unpaid', partial: 'Partially Paid', paid: 'Paid', overdue: 'Overdue',
      recordPayment: 'Record a Payment', selectBill: 'Which bill?', amount: 'Amount (৳)', payDate: 'Payment date',
      savePayment: 'Save Payment', fillFull: 'Fill full due', paymentHistory: 'Payment History',
      addItem: 'Add Clothing Item', editItem: 'Edit Clothing Item', itemName: 'Item name', washPrice: 'Washing price (৳)', saveItem: 'Save', priceList: 'Price List',
      reportFilters: 'Report Filters', fromDate: 'From', toDate: 'To', status: 'Status', clearFilters: 'Clear filters',
      print: '🖨️ Print', csvBills: '⬇️ Bills CSV', csvPays: '⬇️ Payments CSV',
      settings: 'Settings', overdueDays: 'A bill becomes "overdue" after how many days?', husbandName: 'Husband\'s name (for certificate)', wifeName: 'Wife\'s name',
      saveSettings: 'Save Settings', backupTitle: 'Backup & Restore',
      backup: '⬇️ Download JSON Backup', restore: '⬆️ Restore from Backup', undoRestore: '↩️ Bring back data from before restore',
      dangerZone: 'Danger Zone', resetInfo: 'This erases everything. Take a backup first!', resetAll: '🗑️ Erase All Data',
      footer: 'Made just for fun, with love. ❤️ Not a real threat!',
      storageInfo: '<p><b>Important:</b> All data is saved only <b>in this browser on this device</b> (LocalStorage).</p><p>It does not sync to other phones or computers automatically. Clearing browser data/history may erase it.</p><p>So download a <b>JSON backup</b> from time to time. To move to another device, open the app there and <b>Restore</b> the file.</p>',
      other: 'Other (custom)', customName: 'Type item name', remove: 'Remove',
      edit: 'Edit', del: 'Delete', pay: 'Pay', certificate: 'Certificate',
      total: 'Total', paidAmt: 'Paid', dueAmt: 'Due', clothes: 'Clothes', pcs: 'pcs', bill: 'Bill', date: 'Date', items: 'Items',
      lastPaid: 'Last payment', daysOverdue: '{n} days overdue',
      noBills: 'No bills yet. Create the first one! 🧺', noPayments: 'No payments yet. Is the husband sleeping? 😴',
      noItems: 'No items. Add one above.', noRecent: 'No transactions yet.',
      noDueBills: 'No unpaid bills 🎉', chooseBill: '— Choose a bill —',
      errDate: 'Enter a valid date.', errLines: 'Add at least one item.', errLineName: 'Enter the item name.', errQty: 'Quantity must be 1 or more.',
      errPrice: 'Price must be 0 or more.', errTotalZero: 'Bill total must be more than ৳0.', errBelowPaid: '{paid} is already paid on this bill. The total can\'t be less than that.',
      errBill: 'Choose a bill.', errAmount: 'Enter a valid amount.', errOverpay: 'Only {due} is due. You can\'t pay more.', errFuture: 'Future dates are not allowed.',
      errBeforeBill: 'Payment date can\'t be before the bill date.', errItemName: 'Enter an item name.', errItemDup: 'An item with this name already exists.',
      billSaved: 'Bill saved! Now pay up 😏', billUpdated: 'Bill updated ✔️', billDeleted: 'Bill deleted',
      paySaved: 'Payment saved! Wife is happy 😍', payDeleted: 'Payment deleted',
      itemSaved: 'Item saved ✔️', itemDeleted: 'Item deleted', settingsSaved: 'Settings saved ✔️',
      confirmTitle: 'Are you sure?', yesDelete: 'Yes, delete', cancel: 'No, keep it', ok: 'OK', close: 'Close',
      confirmDelBill: 'This bill ({amt}) will be deleted.', confirmDelBillPays: 'Careful! Its {n} payment record(s) ({paid}) will be deleted too.',
      confirmDelPay: 'This payment of {amt} will be deleted. The due will go up again!', confirmDelItem: '"{name}" will be removed from the price list. Old bills stay as they are.',
      saveFailed: 'Could not save! Browser storage may be full or blocked.',
      noticeTitle: '🚨 Urgent Notice!', noticeBody: 'You owe your wife {due}!', noticeBody2: 'Please pay quickly!',
      noticeOverdue: '{n} bill(s) overdue, the oldest for {d} days!',
      promiseBtn: 'I will pay ❤️',
      promiseTitle: 'Promise recorded! 📝',
      promiseMsgs: ['Okay, I believe you… but today! Or no dinner tonight 🍚😤', 'I\'m counting how many times you\'ve said this! 😏 Really this time?', 'Wow, so romantic! Now turn those words into money ❤️💸', 'Promise accepted. The washing machine will rest for now 😂'],
      payNow: 'Pay now 💸', later: 'Later 🙈', laterReply: 'Later means when? Look at the clock and tell me! ⏰😤',
      romanticTitle: 'A chance to win her heart! ❤️', romanticBody: 'Total due is {due}. How much will you pay to win her heart?',
      romanticNoDue: 'Nothing due! You\'re the best husband 🥰 You can still show love… make her a cup of tea ☕',
      payAllOldest: 'This amount pays the oldest bills first.', payIt: 'Pay with love ❤️',
      fullPaidTitle: 'Congratulations! 🎉', fullPaidMsg: 'All bills paid! Your wife is the happiest now 😍',
      certTitle: 'Laundry Payment Certificate', certMain: 'Congratulations! You have successfully paid your wife\'s laundry bill!',
      certTo: 'This certificate is proudly presented to', certHusbandDefault: 'Dear Husband', certFor: 'for fully paying {n} bill(s) totalling {amt}.',
      certBillFor: 'for fully paying the {amt} bill of {date}.',
      certPerk: 'Reward: one week of no scolding + a cup of hot tea ☕', certSignWife: 'Wife (Laundry Service Owner)', certSignHusband: 'Husband (Proud Customer)',
      certNotYet: 'Pay all bills first, then the certificate! 😏',
      excuses: ['Haven\'t got my salary yet.', 'I\'ll pay tomorrow.', 'No money in bKash.', 'The ATM isn\'t working.', 'I forgot.'],
      excuseReplies: [
        'No salary? Then how did you buy new shoes last month? 🤨👟',
        'Will this "tomorrow" ever come? I\'m writing it on the calendar! 📅😤',
        'No money in bKash, but mobile recharge is always there! 📱😒',
        'ATM not working? Then the washing machine isn\'t working today either! 🧺🚫',
        'You forgot? Will you forget my birthday too? 😠🎂'
      ],
      excuseLogged: 'Excuse recorded. The anger meter went up a bit! 📈',
      moods: { romantic: 'Cute Romantic Wife 🥰', funny: 'Funny Wife 😆', sad: 'Sad Wife 😢', warning: 'Warning Wife ⚠️', angry: 'Angry Wife 😡', crying: 'Crying Wife 😭' },
      msgs: {
        romantic: ['All bills paid! You are the best husband in the world 🥰❤️', 'A husband who pays looks even more handsome 😍', 'Nothing due, so your favourite dish is on the menu today 🍛❤️'],
        funny: ['Hey mister! The clothes are clean, when will you pay?', 'Wife\'s clothes are clean, but husband\'s pocket is empty! 😂', 'Wife is waiting, where\'s the payment? 🤣'],
        sad: ['Your bill is still due! Pay and live in peace! 😅', 'I worked so hard washing, and you didn\'t even pay… 😢', 'You took responsibility at the wedding, why is the laundry bill so hard now?'],
        warning: ['No payment, no more washing next time! 😡', 'Your due is growing, and so is my anger!', 'Warning: soap prices went up, but your payment is still zero! ⚠️'],
        angry: ['Final warning! Pay up, or I\'ll put you in the washing machine with the clothes! 😂', 'Your due is growing, and so is my anger!', 'From today you wash your own shirts! 😤'],
        crying: ['So many days and still no payment… I\'m going to my mother\'s house! 😭', 'My hands hurt, your wallet is shut… what kind of marriage is this! 😭', 'Final warning! Pay up, or I\'ll put you in the washing machine with the clothes! 😂']
      },
      emptyMsg: 'No bills yet. Make a bill after washing, then the fun begins! 🧺',
      anger: ['Totally calm 😇', 'A little annoyed 🙂', 'Annoyed 😒', 'Getting angry 😠', 'Very angry 😡', 'Volcano! 🌋'],
      scoreLabels: ['Excellent! Best husband 🏆', 'Good 👍', 'Okay-ish 😐', 'Bad 😬', 'Terrible! Defaulter husband 🚨'],
      repSummary: 'Summary', repDaily: 'Daily Report', repMonthly: 'Monthly Report', repItems: 'Item-wise Expense', repPays: 'Payment History', repDue: 'Unpaid Bills',
      repPrinted: 'Report generated', repRange: 'Period', allTime: 'All time', month: 'Month', noData: 'No data',
      backupDone: 'Backup downloaded ✔️', restoreBad: 'This file is not a valid backup file.',
      restoreTitle: 'Restore this backup?', restoreBody: 'In file: {fb} bills, {fp} payments, {fi} items.<br>Now: {cb} bills, {cp} payments, {ci} items.<br><br>Current data <b>will be replaced by the file</b>. A copy of the current data is kept, so you can bring it back with "Bring back data from before restore".',
      restoreYes: 'Yes, restore', restored: 'Restore complete ✔️', undone: 'Previous data is back ✔️',
      undoTitle: 'Bring back previous data?', undoBody: 'The data from before the restore comes back and the current data is replaced.', undoYes: 'Yes, bring it back',
      resetTitle: 'Erase all data?', resetBody: 'All bills, payments and the item list will be erased. This cannot be undone. Did you take a backup?',
      resetType: 'If you are sure, type DELETE below:', resetYes: 'Erase everything', resetDone: 'All data erased',
      paymentFor: 'Bill of {date}', remainingHint: 'Due on this bill: {due}',
      bdtSymbol: '৳'
    }
  };

  function lang() { return DB.settings.lang; }
  function t(key, vars) {
    var s = T[lang()][key];
    if (s === undefined) s = T.bn[key];
    if (s === undefined) return key;
    if (vars && typeof s === 'string') {
      Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    }
    return s;
  }

  function applyI18n() {
    document.documentElement.lang = lang();
    document.body.classList.toggle('lang-en', lang() === 'en');
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $('langBtn').textContent = lang() === 'bn' ? 'English' : 'বাংলা';
  }

  /* ======================= Helpers ======================= */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00').getTime()); }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysBetween(a, b) {
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  }
  function num(n) { return Number(n).toLocaleString(lang() === 'bn' ? 'bn-BD' : 'en-IN', { maximumFractionDigits: 2 }); }
  function money(n) { return '৳' + num(Math.round(Number(n) * 100) / 100); }
  function fmtDate(s) {
    if (!isDate(s)) return '';
    return new Date(s + 'T00:00:00').toLocaleDateString(lang() === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtMonth(ym) {
    return new Date(ym + '-01T00:00:00').toLocaleDateString(lang() === 'bn' ? 'bn-BD' : 'en-GB', { month: 'long', year: 'numeric' });
  }
  function round2(n) { return Math.round(n * 100) / 100; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  var toastTimer;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  /* ======================= Modal ======================= */
  var modalResolve = null;
  function openModal(html, buttons, opts) {
    opts = opts || {};
    $('modalBody').innerHTML = html;
    var actions = $('modalActions');
    actions.innerHTML = '';
    var modal = $('modal').querySelector('.modal');
    modal.classList.toggle('wide', !!opts.wide);
    return new Promise(function (resolve) {
      modalResolve = resolve;
      buttons.forEach(function (b) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn ' + (b.cls || 'btn-ghost');
        btn.textContent = b.label;
        btn.addEventListener('click', function () {
          if (b.onClick && b.onClick() === false) return;
          closeModal(b.value);
        });
        actions.appendChild(btn);
      });
      $('modal').classList.remove('hidden');
      var first = actions.querySelector('.btn-primary, .btn-danger') || actions.querySelector('button');
      var focusEl = $('modalBody').querySelector('input') || first;
      if (focusEl) setTimeout(function () { focusEl.focus(); }, 30);
    });
  }
  function closeModal(value) {
    $('modal').classList.add('hidden');
    document.body.classList.remove('printing-cert');
    var r = modalResolve; modalResolve = null;
    if (r) r(value);
  }
  function confirmBox(msg, yesLabel, danger) {
    return openModal(
      '<div class="modal-art">' + wifeSVG('warning') + '</div><h3>' + esc(t('confirmTitle')) + '</h3><p>' + msg + '</p>',
      [{ label: t('cancel'), value: false }, { label: yesLabel || t('yesDelete'), value: true, cls: danger === false ? 'btn-primary' : 'btn-danger' }]
    );
  }
  $('modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(undefined); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('modal').classList.contains('hidden')) closeModal(undefined); });

  /* ======================= Calculations ======================= */
  function billTotal(b) { return round2(b.lines.reduce(function (s, l) { return s + l.qty * l.price; }, 0)); }
  function billClothes(b) { return b.lines.reduce(function (s, l) { return s + l.qty; }, 0); }
  function billPayments(id) {
    return DB.payments.filter(function (p) { return p.billId === id; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function billPaid(id) { return round2(billPayments(id).reduce(function (s, p) { return s + p.amount; }, 0)); }
  function billInfo(b) {
    var total = billTotal(b), paid = billPaid(b.id), due = round2(Math.max(0, total - paid));
    var status = due <= 0 ? 'paid' : paid > 0 ? 'partial' : 'unpaid';
    var age = daysBetween(b.date, todayStr());
    var overdueBy = due > 0 ? Math.max(0, age - DB.settings.overdueDays) : 0;
    var pays = billPayments(b.id);
    return { bill: b, total: total, paid: paid, due: due, status: status, overdueBy: overdueBy, lastPay: pays.length ? pays[pays.length - 1].date : '' };
  }
  function sortedBills() {
    return DB.bills.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (a.createdAt || '') < (b.createdAt || '') ? 1 : -1;
    });
  }
  function totals() {
    var r = { bills: DB.bills.length, amount: 0, paid: 0, due: 0, clothes: 0, pending: 0, overdue: 0, maxOverdue: 0 };
    DB.bills.forEach(function (b) {
      var i = billInfo(b);
      r.amount += i.total; r.paid += i.paid; r.due += i.due; r.clothes += billClothes(b);
      if (i.due > 0) r.pending++;
      if (i.overdueBy > 0) { r.overdue++; r.maxOverdue = Math.max(r.maxOverdue, i.overdueBy); }
    });
    r.amount = round2(r.amount); r.paid = round2(r.paid); r.due = round2(r.due);
    return r;
  }
  function recentExcuses() {
    var today = todayStr();
    return DB.excuses.filter(function (e) { return daysBetween(e.date, today) <= 7; }).length;
  }
  function angerLevel(tt) {
    if (tt.due <= 0) return 0;
    var a = 8 + tt.maxOverdue * 3 + tt.due / 25 + Math.min(25, recentExcuses() * 5);
    return Math.max(1, Math.min(100, Math.round(a)));
  }
  function moodFor(anger, tt) {
    if (tt.due <= 0) return 'romantic';
    if (tt.maxOverdue === 0 && anger < 35) return 'funny';
    if (anger < 35) return 'sad';
    if (anger < 55) return 'warning';
    if (anger < 80) return 'angry';
    return 'crying';
  }

  /* ======================= Cartoon (original SVG) ======================= */
  function wifeSVG(mood) {
    var skin = '#ffd9c2', hair = '#3b2340', saree = '#ff5fa2';
    var eyes = '', brows = '', mouth = '', extra = '', blush = '', faceTint = '';
    var eyeL = 80, eyeR = 120, ey = 102;
    switch (mood) {
      case 'romantic':
        eyes = arcEye(eyeL, ey, -1) + arcEye(eyeR, ey, -1);
        brows = '<path d="M70 86 Q80 81 90 86 M110 86 Q120 81 130 86" stroke="' + hair + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
        mouth = '<path d="M86 124 Q100 138 114 124" stroke="#c2185b" stroke-width="3.5" fill="#ff8fb8" stroke-linecap="round"/>';
        blush = cheeks('#ff8fb8', .75);
        extra = heart(36, 50, 14, '#ff4d8d', 0) + heart(160, 40, 11, '#ff7aa8', .3) + heart(168, 92, 9, '#ff4d8d', .6);
        break;
      case 'funny':
        eyes = dotEye(eyeL, ey) + '<path d="M112 103 Q120 96 128 103" stroke="#2b1b2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
        brows = '<path d="M70 84 Q80 77 90 83 M110 82 Q120 76 130 82" stroke="' + hair + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
        mouth = '<path d="M84 120 Q100 120 116 120 Q112 140 100 140 Q88 140 84 120 Z" fill="#8b1e3f"/><path d="M90 131 Q100 126 110 131 Q106 139 100 139 Q94 139 90 131Z" fill="#ff6f91"/>';
        blush = cheeks('#ffa3c2', .6);
        extra = '<text x="150" y="60" font-size="22">😂</text><text x="28" y="66" font-size="18">💸</text>';
        break;
      case 'sad':
        eyes = dotEye(eyeL, ey + 2) + dotEye(eyeR, ey + 2);
        brows = '<path d="M70 90 L89 84 M111 84 L130 90" stroke="' + hair + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
        mouth = '<path d="M88 132 Q100 122 112 132" stroke="#8b1e3f" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
        extra = '<ellipse class="svg-tear" cx="124" cy="112" rx="3" ry="5" fill="#5ab8ff"/>' +
          '<path d="M30 40 q8 -10 16 0 q8 -6 12 4 h-30z" fill="#c7d2e8"/><path d="M36 50 l-2 8 M44 50 l-2 8 M52 50 l-2 8" stroke="#5ab8ff" stroke-width="2"/>';
        break;
      case 'warning':
        eyes = '<path d="M72 102 h16 M112 102 h16" stroke="#2b1b2e" stroke-width="4" stroke-linecap="round"/>';
        brows = '<path d="M70 90 L90 92 M110 86 Q120 78 130 84" stroke="' + hair + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
        mouth = '<path d="M90 128 h20" stroke="#8b1e3f" stroke-width="3.5" stroke-linecap="round"/>';
        extra = '<g transform="translate(150 36)"><path d="M14 0 L28 26 H0 Z" fill="#ffd166" stroke="#e0a100" stroke-width="2" stroke-linejoin="round"/><rect x="12.5" y="8" width="3" height="10" rx="1.5" fill="#5a3d00"/><circle cx="14" cy="22" r="1.8" fill="#5a3d00"/></g>' +
          '<g transform="translate(150 140) rotate(-15)"><rect x="0" y="0" width="10" height="26" rx="5" fill="' + skin + '" stroke="#e8b89a"/></g>';
        break;
      case 'angry':
        eyes = '<circle cx="' + eyeL + '" cy="' + (ey + 1) + '" r="5" fill="#2b1b2e"/><circle cx="' + eyeR + '" cy="' + (ey + 1) + '" r="5" fill="#2b1b2e"/>' +
          '<circle cx="' + (eyeL + 1.5) + '" cy="' + ey + '" r="1.5" fill="#fff"/><circle cx="' + (eyeR + 1.5) + '" cy="' + ey + '" r="1.5" fill="#fff"/>';
        brows = '<path d="M68 84 L90 94 M110 94 L132 84" stroke="' + hair + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
        mouth = '<path d="M86 132 Q100 120 114 132 Z" fill="#8b1e3f"/><path d="M90 129 h20" stroke="#fff" stroke-width="3"/>';
        faceTint = '<ellipse cx="100" cy="104" rx="52" ry="56" fill="#ff3b3b" opacity=".18"/>';
        extra = '<g class="svg-steam"><path d="M30 60 q-8 -10 0 -18 q8 -8 0 -18" stroke="#c9c9d6" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
          '<g class="svg-steam" style="animation-delay:.5s"><path d="M170 60 q8 -10 0 -18 q-8 -8 0 -18" stroke="#c9c9d6" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
          '<path d="M140 62 l8 -4 l-2 8 l8 -2" stroke="#ff3b3b" stroke-width="3" fill="none" stroke-linecap="round"/>';
        break;
      case 'crying':
        eyes = arcEye(eyeL, ey, 1) + arcEye(eyeR, ey, 1);
        brows = '<path d="M70 90 L89 82 M111 82 L130 90" stroke="' + hair + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
        mouth = '<ellipse cx="100" cy="130" rx="11" ry="9" fill="#8b1e3f"/><ellipse cx="100" cy="134" rx="6" ry="3.5" fill="#ff6f91"/>';
        blush = cheeks('#ff9db5', .5);
        extra = '<path d="M76 108 q-3 18 -1 40" stroke="#5ab8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M124 108 q3 18 1 40" stroke="#5ab8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>' +
          '<ellipse class="svg-tear" cx="70" cy="112" rx="3.5" ry="5.5" fill="#5ab8ff"/><ellipse class="svg-tear" style="animation-delay:.7s" cx="130" cy="112" rx="3.5" ry="5.5" fill="#5ab8ff"/>';
        break;
    }
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(t('moods')[mood] || mood) + '">' +
      '<circle cx="100" cy="100" r="96" fill="' + (mood === 'angry' ? '#ffe5e5' : mood === 'romantic' ? '#ffe3f0' : mood === 'sad' || mood === 'crying' ? '#e4f4ff' : '#efe6ff') + '"/>' +
      // hair back + bun
      '<circle cx="100" cy="34" r="20" fill="' + hair + '"/><circle cx="100" cy="34" r="6" fill="#ff5fa2"/>' +
      '<ellipse cx="100" cy="100" rx="66" ry="70" fill="' + hair + '"/>' +
      // body / saree
      '<path d="M34 200 Q42 156 100 152 Q158 156 166 200 Z" fill="' + saree + '"/>' +
      '<path d="M58 200 Q70 168 132 156 L150 170 Q110 178 92 200Z" fill="#8a4dff" opacity=".85"/>' +
      '<path d="M66 176 l6 4 M80 168 l6 4 M96 162 l6 4" stroke="#ffd166" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="90" y="140" width="20" height="18" rx="6" fill="' + skin + '"/>' +
      // face
      '<ellipse cx="100" cy="104" rx="52" ry="56" fill="' + skin + '"/>' + faceTint +
      '<path d="M48 96 Q56 50 100 48 Q144 50 152 96 Q132 70 100 74 Q68 70 48 96Z" fill="' + hair + '"/>' +
      '<circle cx="100" cy="84" r="3.5" fill="#e53935"/>' +
      '<circle cx="50" cy="112" r="4" fill="#ffd166"/><circle cx="150" cy="112" r="4" fill="#ffd166"/>' +
      blush + eyes + brows +
      '<path d="M98 108 q2 6 4 0" stroke="#e8a98a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      mouth + extra + '</svg>';

    function dotEye(x, y) {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="5.5" ry="7" fill="#2b1b2e"/><circle cx="' + (x + 2) + '" cy="' + (y - 2.5) + '" r="2" fill="#fff"/>';
    }
    function arcEye(x, y, dir) {
      // dir -1 = happy arc (∩), 1 = closed crying (∪)
      return '<path d="M' + (x - 8) + ' ' + y + ' Q' + x + ' ' + (y + dir * 8) + ' ' + (x + 8) + ' ' + y + '" stroke="#2b1b2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    }
    function cheeks(c, o) {
      return '<ellipse cx="70" cy="118" rx="9" ry="5.5" fill="' + c + '" opacity="' + o + '"/><ellipse cx="130" cy="118" rx="9" ry="5.5" fill="' + c + '" opacity="' + o + '"/>';
    }
    function heart(x, y, s, c, delay) {
      return '<path class="svg-heart" style="animation-delay:' + delay + 's" transform="translate(' + x + ' ' + y + ') scale(' + (s / 16) + ')" d="M0 4 C0 -2 8 -2 8 4 C8 -2 16 -2 16 4 C16 10 8 14 8 16 C8 14 0 10 0 4Z" fill="' + c + '"/>';
    }
  }

  /* ======================= Navigation ======================= */
  var currentPage = 'dashboard';
  function showPage(name) {
    currentPage = name;
    document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('active', b.dataset.page === name); });
    document.querySelectorAll('.page').forEach(function (p) { p.classList.toggle('active', p.id === 'page-' + name); });
    renderPage(name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
  }
  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () { showPage(b.dataset.page); });
  });

  function renderPage(name) {
    if (name === 'dashboard') renderDashboard();
    else if (name === 'bills') { renderBillList(); refreshLineSelects(); }
    else if (name === 'payments') { renderPayForm(); renderPayList(); }
    else if (name === 'items') renderItemList();
    else if (name === 'reports') renderReports();
    else if (name === 'settings') renderSettings();
  }
  function renderAll() { applyI18n(); renderPage(currentPage); }

  /* ======================= Dashboard ======================= */
  var currentMood = 'romantic';
  function renderDashboard() {
    var tt = totals();
    var cards = [
      ['stBills', num(tt.bills), 'purple', '🧾'],
      ['stAmount', money(tt.amount), 'blue', '💰'],
      ['stPaid', money(tt.paid), 'green', '✅'],
      ['stDue', money(tt.due), 'red', '⏳'],
      ['stClothes', num(tt.clothes), 'pink', '👕'],
      ['stPending', num(tt.pending), 'purple', '📌']
    ];
    $('stats').innerHTML = cards.map(function (c, i) {
      return '<div class="stat ' + c[2] + '" data-emoji="' + c[3] + '" style="animation-delay:' + (i * 0.05) + 's"><div class="label">' + esc(t(c[0])) + '</div><div class="value">' + c[1] + '</div></div>';
    }).join('');

    // Notice
    var notice = $('notice');
    if (tt.overdue > 0) {
      notice.innerHTML = '<h3>' + esc(t('noticeTitle')) + '</h3><p>' + esc(t('noticeBody', { due: money(tt.due) })) + '<br>' +
        esc(t('noticeOverdue', { n: num(tt.overdue), d: num(tt.maxOverdue + DB.settings.overdueDays) })) + '<br>' + esc(t('noticeBody2')) + '</p>' +
        '<button class="btn" type="button" id="promiseBtn">' + esc(t('promiseBtn')) + '</button>';
      notice.classList.remove('hidden');
      $('promiseBtn').addEventListener('click', onPromise);
    } else {
      notice.classList.add('hidden');
      notice.innerHTML = '';
    }

    // Wife + meters
    var anger = angerLevel(tt);
    currentMood = DB.bills.length ? moodFor(anger, tt) : 'romantic';
    var art = $('wifeArt');
    art.className = 'wife-art ' + currentMood;
    art.innerHTML = wifeSVG(currentMood);
    $('moodLabel').textContent = t('moods')[currentMood];
    $('wifeBubble').textContent = DB.bills.length ? pick(t('msgs')[currentMood]) : t('emptyMsg');
    $('nextWarningBtn').classList.toggle('hidden', !DB.bills.length);

    $('angerFill').style.width = anger + '%';
    $('angerFill').style.backgroundPosition = '0 0';
    var angerTxt = t('anger');
    $('angerText').textContent = num(anger) + '% · ' + angerTxt[anger === 0 ? 0 : anger < 20 ? 1 : anger < 40 ? 2 : anger < 60 ? 3 : anger < 80 ? 4 : 5];

    var score = Math.max(300, Math.min(900, 900 - anger * 6));
    $('scoreNum').textContent = num(score);
    var sl = t('scoreLabels');
    $('scoreLabel').textContent = sl[score >= 800 ? 0 : score >= 700 ? 1 : score >= 580 ? 2 : score >= 450 ? 3 : 4];
    $('scoreNum').style.color = score >= 700 ? 'var(--green)' : score >= 500 ? '#e0a100' : 'var(--red)';

    $('certBtn').classList.toggle('hidden', !(DB.bills.length && tt.due <= 0));

    // Excuses
    $('excuseChips').innerHTML = t('excuses').map(function (e, i) {
      return '<button type="button" class="chip" data-ex="' + i + '">' + esc(e) + '</button>';
    }).join('');
    $('excuseReply').classList.add('hidden');

    renderRecent();
  }

  function renderRecent() {
    var events = [];
    DB.bills.forEach(function (b) { events.push({ type: 'bill', date: b.date, at: b.createdAt || b.date, b: b }); });
    DB.payments.forEach(function (p) { events.push({ type: 'pay', date: p.date, at: p.createdAt || p.date, p: p }); });
    events.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.at < b.at ? 1 : -1;
    });
    events = events.slice(0, 6);
    if (!events.length) { $('recentList').innerHTML = empty('🧺', t('noRecent')); return; }
    $('recentList').innerHTML = '<div class="list">' + events.map(function (e) {
      if (e.type === 'bill') {
        var i = billInfo(e.b);
        return '<div class="item-row"><div><div class="row-title">🧾 ' + esc(t('bill')) + ' · ' + num(billClothes(e.b)) + ' ' + esc(t('pcs')) + '</div><div class="row-sub">' + fmtDate(e.date) + '</div></div>' +
          '<div><span class="price">' + money(i.total) + '</span>' + statusBadge(i) + '</div></div>';
      }
      var bill = DB.bills.find(function (b) { return b.id === e.p.billId; });
      return '<div class="item-row"><div><div class="row-title">💸 ' + esc(t('paidAmt')) + (bill ? ' · ' + esc(t('paymentFor', { date: fmtDate(bill.date) })) : '') + '</div><div class="row-sub">' + fmtDate(e.date) + (e.p.note ? ' · ' + esc(e.p.note) : '') + '</div></div>' +
        '<div><span class="price" style="color:var(--green)">+' + money(e.p.amount) + '</span></div></div>';
    }).join('') + '</div>';
  }

  function statusBadge(i) {
    var s = '<span class="badge ' + i.status + '">' + esc(t(i.status)) + '</span>';
    if (i.overdueBy > 0) s += ' <span class="badge overdue">' + esc(t('overdue')) + '</span>';
    return s;
  }
  function empty(icon, msg) { return '<div class="empty"><span class="big">' + icon + '</span>' + esc(msg) + '</div>'; }

  $('nextWarningBtn').addEventListener('click', function () {
    var list = t('msgs')[currentMood];
    var cur = $('wifeBubble').textContent, next = cur, guard = 0;
    while (next === cur && guard++ < 10) next = pick(list);
    var b = $('wifeBubble');
    b.textContent = next;
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  });

  $('excuseChips').addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    var i = parseInt(btn.dataset.ex, 10);
    DB.excuses.push({ date: todayStr(), idx: i });
    if (DB.excuses.length > 200) DB.excuses = DB.excuses.slice(-200);
    save();
    var reply = t('excuseReplies')[i];
    var tt = totals();
    // update meters without re-rendering chips
    var anger = angerLevel(tt);
    $('angerFill').style.width = anger + '%';
    var angerTxt = t('anger');
    $('angerText').textContent = num(anger) + '% · ' + angerTxt[anger === 0 ? 0 : anger < 20 ? 1 : anger < 40 ? 2 : anger < 60 ? 3 : anger < 80 ? 4 : 5];
    var score = Math.max(300, Math.min(900, 900 - anger * 6));
    $('scoreNum').textContent = num(score);
    var r = $('excuseReply');
    r.textContent = '👩: ' + reply;
    r.classList.remove('hidden');
    r.style.animation = 'none'; void r.offsetWidth; r.style.animation = '';
    if (tt.due > 0) toast(t('excuseLogged'));
  });

  function onPromise() {
    openModal('<div class="modal-art">' + wifeSVG('funny') + '</div><h3>' + esc(t('promiseTitle')) + '</h3><p>' + esc(pick(t('promiseMsgs'))) + '</p>',
      [{ label: t('later'), value: 'later' }, { label: t('payNow'), value: 'pay', cls: 'btn-primary' }]
    ).then(function (v) {
      if (v === 'pay') openRomanticPay();
      else if (v === 'later') toast(t('laterReply'));
    });
  }

  $('romanticPayBtn').addEventListener('click', openRomanticPay);
  $('certBtn').addEventListener('click', function () { showCertificate(null); });

  function openRomanticPay() {
    var tt = totals();
    if (tt.due <= 0) {
      openModal('<div class="modal-art">' + wifeSVG('romantic') + '</div><p>' + esc(t('romanticNoDue')) + '</p>', [{ label: t('ok'), value: true, cls: 'btn-primary' }]);
      return;
    }
    var html = '<div class="modal-art">' + wifeSVG('romantic') + '</div><h3>' + esc(t('romanticTitle')) + '</h3>' +
      '<p>' + esc(t('romanticBody', { due: money(tt.due) })) + '</p>' +
      '<label>' + esc(t('amount')) + '<input type="number" id="rpAmount" min="1" step="1" max="' + tt.due + '" value="' + tt.due + '" inputmode="numeric"></label>' +
      '<label class="mt">' + esc(t('payDate')) + '<input type="date" id="rpDate" value="' + todayStr() + '" max="' + todayStr() + '"></label>' +
      '<p class="muted small">' + esc(t('payAllOldest')) + '</p><div class="form-error" id="rpError"></div>';
    openModal(html, [
      { label: t('cancel'), value: false },
      {
        label: t('payIt'), cls: 'btn-primary', value: true, onClick: function () {
          var amt = round2(parseFloat($('rpAmount').value));
          var date = $('rpDate').value;
          var cur = totals();
          if (!(amt > 0)) { $('rpError').textContent = t('errAmount'); return false; }
          if (amt > cur.due) { $('rpError').textContent = t('errOverpay', { due: money(cur.due) }); return false; }
          if (!isDate(date)) { $('rpError').textContent = t('errDate'); return false; }
          if (date > todayStr()) { $('rpError').textContent = t('errFuture'); return false; }
          pendingPay = { amt: amt, date: date };
          return true;
        }
      }
    ]).then(function (v) {
      // run after the dialog has closed, so the next dialog can open cleanly
      if (v && pendingPay) payOldestFirst(pendingPay.amt, pendingPay.date);
      pendingPay = null;
    });
  }
  var pendingPay = null;

  function payOldestFirst(amount, date) {
    var left = amount;
    var bills = DB.bills.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var now = new Date().toISOString();
    bills.forEach(function (b) {
      if (left <= 0) return;
      var i = billInfo(b);
      if (i.due <= 0) return;
      var part = round2(Math.min(left, i.due));
      // Payment date can't be before the bill date
      var pd = date < b.date ? b.date : date;
      DB.payments.push({ id: uid(), billId: b.id, amount: part, date: pd, note: '❤️', createdAt: now });
      left = round2(left - part);
    });
    if (save()) afterPayment();
  }

  function afterPayment() {
    var tt = totals();
    renderAll();
    if (tt.due <= 0 && DB.bills.length) {
      confetti();
      openModal('<div class="modal-art">' + wifeSVG('romantic') + '</div><h3>' + esc(t('fullPaidTitle')) + '</h3><p>' + esc(t('fullPaidMsg')) + '</p>',
        [{ label: t('close'), value: false }, { label: t('getCertificate'), value: true, cls: 'btn-gold' }]
      ).then(function (v) { if (v) showCertificate(null); });
    } else {
      toast(t('paySaved'));
    }
  }

  function confetti() {
    var bits = ['❤️', '💖', '🎉', '💸', '🌸', '✨'];
    for (var i = 0; i < 28; i++) {
      var s = document.createElement('span');
      s.className = 'confetti';
      s.textContent = pick(bits);
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = (2 + Math.random() * 2) + 's';
      s.style.animationDelay = (Math.random() * 0.6) + 's';
      document.body.appendChild(s);
      setTimeout(function (el) { el.remove(); }.bind(null, s), 4800);
    }
  }

  function showCertificate(billId) {
    var tt = totals();
    var body;
    var husband = DB.settings.husband || t('certHusbandDefault');
    var wife = DB.settings.wife;
    if (billId) {
      var b = DB.bills.find(function (x) { return x.id === billId; });
      if (!b) return;
      var i = billInfo(b);
      if (i.due > 0) { toast(t('certNotYet')); return; }
      body = t('certBillFor', { amt: money(i.total), date: fmtDate(b.date) });
    } else {
      if (!DB.bills.length || tt.due > 0) { toast(t('certNotYet')); return; }
      body = t('certFor', { n: num(tt.bills), amt: money(tt.amount) });
    }
    var html = '<div class="certificate"><div class="seal">🏆</div><h2>' + esc(t('certTitle')) + '</h2>' +
      '<p><b>' + esc(t('certMain')) + '</b></p><p class="muted">' + esc(t('certTo')) + '</p>' +
      '<div class="who">' + esc(husband) + '</div><p>' + esc(body) + '</p><p>' + esc(t('certPerk')) + '</p>' +
      '<p class="muted small">' + fmtDate(todayStr()) + '</p>' +
      '<div class="sign"><span>💋 ' + esc(wife || '') + '<br>' + esc(t('certSignWife')) + '</span><span>✍️ ' + esc(DB.settings.husband || '') + '<br>' + esc(t('certSignHusband')) + '</span></div></div>';
    openModal(html, [
      { label: t('close'), value: false },
      {
        label: t('print'), cls: 'btn-primary', value: true, onClick: function () {
          document.body.classList.add('printing-cert');
          window.print();
          setTimeout(function () { document.body.classList.remove('printing-cert'); }, 500);
          return false;
        }
      }
    ], { wide: true });
  }

  /* ======================= Items ======================= */
  function renderItemList() {
    var items = DB.items.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (!items.length) { $('itemList').innerHTML = empty('👕', t('noItems')); return; }
    $('itemList').innerHTML = items.map(function (i) {
      return '<div class="item-row"><div class="row-title">' + esc(i.name) + '</div><div class="row-actions"><span class="price">' + money(i.price) + '</span>' +
        '<button class="btn btn-soft btn-sm" type="button" data-edit-item="' + esc(i.id) + '">' + esc(t('edit')) + '</button>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-del-item="' + esc(i.id) + '">' + esc(t('del')) + '</button></div></div>';
    }).join('');
  }

  $('itemList').addEventListener('click', function (e) {
    var ed = e.target.closest('[data-edit-item]'), dl = e.target.closest('[data-del-item]');
    if (ed) {
      var it = DB.items.find(function (i) { return i.id === ed.dataset.editItem; });
      if (!it) return;
      $('itemId').value = it.id; $('itemName').value = it.name; $('itemPrice').value = it.price;
      $('itemFormTitle').textContent = t('editItem');
      $('itemCancelBtn').classList.remove('hidden');
      $('itemName').focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (dl) {
      var item = DB.items.find(function (i) { return i.id === dl.dataset.delItem; });
      if (!item) return;
      confirmBox(esc(t('confirmDelItem', { name: item.name }))).then(function (ok) {
        if (!ok) return;
        DB.items = DB.items.filter(function (i) { return i.id !== item.id; });
        if ($('itemId').value === item.id) resetItemForm();
        save(); renderItemList(); toast(t('itemDeleted'));
      });
    }
  });

  function resetItemForm() {
    $('itemForm').reset(); $('itemId').value = '';
    $('itemFormTitle').textContent = t('addItem');
    $('itemCancelBtn').classList.add('hidden');
    $('itemError').textContent = '';
    clearInvalid($('itemForm'));
  }
  $('itemCancelBtn').addEventListener('click', resetItemForm);

  $('itemForm').addEventListener('submit', function (e) {
    e.preventDefault();
    clearInvalid(this);
    var id = $('itemId').value, name = $('itemName').value.trim(), priceRaw = $('itemPrice').value;
    var price = parseFloat(priceRaw);
    if (!name) return fail('itemError', 'errItemName', $('itemName'));
    if (priceRaw === '' || !(price >= 0)) return fail('itemError', 'errPrice', $('itemPrice'));
    var dup = DB.items.some(function (i) { return i.id !== id && i.name.toLowerCase() === name.toLowerCase(); });
    if (dup) return fail('itemError', 'errItemDup', $('itemName'));
    if (id) {
      var it = DB.items.find(function (i) { return i.id === id; });
      if (it) { it.name = name; it.price = round2(price); }
    } else {
      DB.items.push({ id: uid(), name: name, price: round2(price) });
    }
    if (save()) { resetItemForm(); renderItemList(); toast(t('itemSaved')); }
  });

  function fail(errId, key, input, vars) {
    $(errId).textContent = t(key, vars);
    if (input) { input.classList.add('invalid'); input.focus(); }
    return false;
  }
  function clearInvalid(root) { root.querySelectorAll('.invalid').forEach(function (el) { el.classList.remove('invalid'); }); }

  /* ======================= Bills ======================= */
  function itemOptions(selectedId) {
    var items = DB.items.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    return items.map(function (i) {
      return '<option value="' + esc(i.id) + '"' + (i.id === selectedId ? ' selected' : '') + '>' + esc(i.name) + ' (' + money(i.price) + ')</option>';
    }).join('') + '<option value="__other"' + (selectedId === '__other' ? ' selected' : '') + '>' + esc(t('other')) + '</option>';
  }

  function addLine(line) {
    var wrap = document.createElement('div');
    wrap.className = 'line';
    var selected = '__other', name = '', qty = 1, price = '';
    if (line) {
      var match = DB.items.find(function (i) { return i.name === line.name; });
      selected = match ? match.id : '__other';
      name = line.name; qty = line.qty; price = line.price;
    } else if (DB.items.length) {
      var first = DB.items.slice().sort(function (a, b) { return a.name.localeCompare(b.name); })[0];
      selected = first.id; name = first.name; price = first.price;
    }
    wrap.innerHTML =
      '<div class="line-item"><select class="l-item" aria-label="' + esc(t('clothItem')) + '">' + itemOptions(selected) + '</select>' +
      '<input type="text" class="l-name mt-s' + (selected === '__other' ? '' : ' hidden') + '" maxlength="40" placeholder="' + esc(t('customName')) + '" value="' + esc(selected === '__other' ? name : '') + '"></div>' +
      '<label><span class="line-label">' + esc(t('qty')) + '</span><input type="number" class="l-qty" min="1" step="1" value="' + esc(qty) + '" inputmode="numeric" aria-label="' + esc(t('qty')) + '"></label>' +
      '<label><span class="line-label">' + esc(t('pricePer')) + '</span><input type="number" class="l-price" min="0" step="1" value="' + esc(price) + '" inputmode="numeric" aria-label="' + esc(t('pricePer')) + '"></label>' +
      '<div class="line-total">৳0</div>' +
      '<button type="button" class="btn btn-ghost btn-sm line-del" title="' + esc(t('remove')) + '" aria-label="' + esc(t('remove')) + '">✕</button>';
    $('billLines').appendChild(wrap);
    updateBillTotal();
  }

  function refreshLineSelects() {
    // keep item dropdowns in sync with price list changes
    $('billLines').querySelectorAll('.line').forEach(function (row) {
      var sel = row.querySelector('.l-item');
      var v = sel.value;
      var exists = v === '__other' || DB.items.some(function (i) { return i.id === v; });
      sel.innerHTML = itemOptions(exists ? v : '__other');
      if (!exists) row.querySelector('.l-name').classList.remove('hidden');
    });
    if (!$('billLines').children.length) addLine();
    if (!$('billDate').value) $('billDate').value = todayStr();
  }

  $('billLines').addEventListener('change', function (e) {
    var row = e.target.closest('.line');
    if (!row) return;
    if (e.target.classList.contains('l-item')) {
      var nameIn = row.querySelector('.l-name');
      if (e.target.value === '__other') {
        nameIn.classList.remove('hidden'); nameIn.focus();
      } else {
        nameIn.classList.add('hidden'); nameIn.value = '';
        var it = DB.items.find(function (i) { return i.id === e.target.value; });
        if (it) row.querySelector('.l-price').value = it.price;
      }
    }
    updateBillTotal();
  });
  $('billLines').addEventListener('input', updateBillTotal);
  $('billLines').addEventListener('click', function (e) {
    var del = e.target.closest('.line-del');
    if (!del) return;
    del.closest('.line').remove();
    if (!$('billLines').children.length) addLine();
    updateBillTotal();
  });
  $('addLineBtn').addEventListener('click', function () { addLine(); });

  function readLines() {
    return Array.prototype.map.call($('billLines').querySelectorAll('.line'), function (row) {
      var sel = row.querySelector('.l-item');
      var it = DB.items.find(function (i) { return i.id === sel.value; });
      var name = sel.value === '__other' ? row.querySelector('.l-name').value.trim() : (it ? it.name : '');
      return { row: row, name: name, qtyRaw: row.querySelector('.l-qty').value, priceRaw: row.querySelector('.l-price').value };
    });
  }

  function updateBillTotal() {
    var sum = 0;
    readLines().forEach(function (l) {
      var q = parseInt(l.qtyRaw, 10), p = parseFloat(l.priceRaw);
      var lt = (q > 0 && p >= 0) ? q * p : 0;
      sum += lt;
      l.row.querySelector('.line-total').textContent = money(lt);
    });
    $('billFormTotal').textContent = money(sum);
  }

  function resetBillForm() {
    $('billForm').reset();
    $('billId').value = '';
    $('billLines').innerHTML = '';
    $('billDate').value = todayStr();
    $('billError').textContent = '';
    $('billFormTitle').textContent = t('newBill');
    $('billSaveBtn').textContent = t('saveBill');
    $('billCancelBtn').classList.add('hidden');
    addLine();
  }
  $('billCancelBtn').addEventListener('click', resetBillForm);

  $('billForm').addEventListener('submit', function (e) {
    e.preventDefault();
    clearInvalid(this);
    $('billError').textContent = '';
    var id = $('billId').value, date = $('billDate').value;
    if (!isDate(date)) return fail('billError', 'errDate', $('billDate'));
    if (date > todayStr()) return fail('billError', 'errFuture', $('billDate'));
    var raw = readLines();
    if (!raw.length) return fail('billError', 'errLines');
    var lines = [];
    for (var k = 0; k < raw.length; k++) {
      var l = raw[k];
      var q = Number(l.qtyRaw), p = Number(l.priceRaw);
      if (!l.name) return fail('billError', 'errLineName', l.row.querySelector('.l-name:not(.hidden)') || l.row.querySelector('.l-item'));
      if (l.qtyRaw === '' || !Number.isInteger(q) || q < 1) return fail('billError', 'errQty', l.row.querySelector('.l-qty'));
      if (l.priceRaw === '' || !(p >= 0)) return fail('billError', 'errPrice', l.row.querySelector('.l-price'));
      lines.push({ name: l.name, qty: q, price: round2(p) });
    }
    var total = round2(lines.reduce(function (s, x) { return s + x.qty * x.price; }, 0));
    if (total <= 0) return fail('billError', 'errTotalZero');
    var notes = $('billNotes').value.trim();
    if (id) {
      var b = DB.bills.find(function (x) { return x.id === id; });
      if (!b) { resetBillForm(); return; }
      var paid = billPaid(id);
      if (total < paid) return fail('billError', 'errBelowPaid', null, { paid: money(paid) });
      var early = billPayments(id).some(function (p) { return p.date < date; });
      if (early) return fail('billError', 'errBeforeBill', $('billDate'));
      b.date = date; b.lines = lines; b.notes = notes;
      if (save()) { resetBillForm(); renderBillList(); toast(t('billUpdated')); }
    } else {
      DB.bills.push({ id: uid(), date: date, lines: lines, notes: notes, createdAt: new Date().toISOString() });
      if (save()) { resetBillForm(); renderBillList(); toast(t('billSaved')); }
    }
  });

  $('billStatusFilter').addEventListener('change', renderBillList);

  function renderBillList() {
    var f = $('billStatusFilter').value;
    var list = sortedBills().map(billInfo).filter(function (i) { return f === 'all' || i.status === f; });
    if (!list.length) { $('billList').innerHTML = empty('🧾', t('noBills')); return; }
    $('billList').innerHTML = '<div class="list">' + list.map(function (i) {
      var b = i.bill;
      return '<div class="row-card"><div class="row-top"><div><div class="row-title">🧾 ' + fmtDate(b.date) + '</div>' +
        (i.overdueBy > 0 ? '<div class="row-sub" style="color:var(--red)">' + esc(t('daysOverdue', { n: num(i.overdueBy) })) + '</div>' : '') + '</div>' +
        '<div>' + statusBadge(i) + '</div></div>' +
        '<div class="lines-mini">' + b.lines.map(function (l) {
          return '<div><span>' + esc(l.name) + ' × ' + num(l.qty) + ' @ ' + money(l.price) + '</span><b>' + money(l.qty * l.price) + '</b></div>';
        }).join('') + '</div>' +
        (b.notes ? '<div class="row-sub">📝 ' + esc(b.notes) + '</div>' : '') +
        '<div class="row-money"><span>' + esc(t('total')) + ': <b>' + money(i.total) + '</b></span><span style="color:var(--green)">' + esc(t('paidAmt')) + ': <b>' + money(i.paid) + '</b></span><span style="color:var(--red)">' + esc(t('dueAmt')) + ': <b>' + money(i.due) + '</b></span>' +
        (i.lastPay ? '<span class="muted">' + esc(t('lastPaid')) + ': ' + fmtDate(i.lastPay) + '</span>' : '') + '</div>' +
        '<div class="row-actions">' +
        (i.due > 0 ? '<button class="btn btn-primary btn-sm" type="button" data-pay-bill="' + esc(b.id) + '">💸 ' + esc(t('pay')) + '</button>' : '<button class="btn btn-gold btn-sm" type="button" data-cert-bill="' + esc(b.id) + '">🏆 ' + esc(t('certificate')) + '</button>') +
        '<button class="btn btn-soft btn-sm" type="button" data-edit-bill="' + esc(b.id) + '">' + esc(t('edit')) + '</button>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-del-bill="' + esc(b.id) + '">' + esc(t('del')) + '</button></div></div>';
    }).join('') + '</div>';
  }

  $('billList').addEventListener('click', function (e) {
    var pay = e.target.closest('[data-pay-bill]'), ed = e.target.closest('[data-edit-bill]'),
      dl = e.target.closest('[data-del-bill]'), ct = e.target.closest('[data-cert-bill]');
    if (pay) {
      showPage('payments');
      $('payBill').value = pay.dataset.payBill;
      updatePayHint();
      $('payAmount').focus();
    } else if (ct) {
      showCertificate(ct.dataset.certBill);
    } else if (ed) {
      var b = DB.bills.find(function (x) { return x.id === ed.dataset.editBill; });
      if (!b) return;
      $('billId').value = b.id; $('billDate').value = b.date; $('billNotes').value = b.notes || '';
      $('billLines').innerHTML = '';
      b.lines.forEach(function (l) { addLine(l); });
      $('billFormTitle').textContent = t('editBill');
      $('billSaveBtn').textContent = t('updateBill');
      $('billCancelBtn').classList.remove('hidden');
      $('billError').textContent = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (dl) {
      var bill = DB.bills.find(function (x) { return x.id === dl.dataset.delBill; });
      if (!bill) return;
      var pays = billPayments(bill.id);
      var msg = esc(t('confirmDelBill', { amt: money(billTotal(bill)) }));
      if (pays.length) msg += '<br><b style="color:var(--red)">' + esc(t('confirmDelBillPays', { n: num(pays.length), paid: money(billPaid(bill.id)) })) + '</b>';
      confirmBox(msg).then(function (ok) {
        if (!ok) return;
        DB.bills = DB.bills.filter(function (x) { return x.id !== bill.id; });
        DB.payments = DB.payments.filter(function (p) { return p.billId !== bill.id; });
        if ($('billId').value === bill.id) resetBillForm();
        save(); renderBillList(); toast(t('billDeleted'));
      });
    }
  });

  /* ======================= Payments ======================= */
  function renderPayForm() {
    var keep = $('payBill').value;
    var due = sortedBills().map(billInfo).filter(function (i) { return i.due > 0; }).reverse();
    var opts = '<option value="">' + esc(due.length ? t('chooseBill') : t('noDueBills')) + '</option>' + due.map(function (i) {
      return '<option value="' + esc(i.bill.id) + '">' + fmtDate(i.bill.date) + ' · ' + esc(t('dueAmt')) + ' ' + money(i.due) + ' / ' + money(i.total) + '</option>';
    }).join('');
    $('payBill').innerHTML = opts;
    if (keep && due.some(function (i) { return i.bill.id === keep; })) $('payBill').value = keep;
    else if (due.length === 1) $('payBill').value = due[0].bill.id;
    if (!$('payDate').value) $('payDate').value = todayStr();
    $('payDate').max = todayStr();
    updatePayHint();
  }
  function updatePayHint() {
    var b = DB.bills.find(function (x) { return x.id === $('payBill').value; });
    $('payHint').textContent = b ? t('remainingHint', { due: money(billInfo(b).due) }) : '';
  }
  $('payBill').addEventListener('change', updatePayHint);
  $('payFullBtn').addEventListener('click', function () {
    var b = DB.bills.find(function (x) { return x.id === $('payBill').value; });
    if (!b) { fail('payError', 'errBill', $('payBill')); return; }
    $('payError').textContent = '';
    $('payAmount').value = billInfo(b).due;
  });

  $('payForm').addEventListener('submit', function (e) {
    e.preventDefault();
    clearInvalid(this);
    $('payError').textContent = '';
    var b = DB.bills.find(function (x) { return x.id === $('payBill').value; });
    if (!b) return fail('payError', 'errBill', $('payBill'));
    var amt = round2(parseFloat($('payAmount').value));
    if (!(amt > 0)) return fail('payError', 'errAmount', $('payAmount'));
    var info = billInfo(b);
    if (amt > info.due) return fail('payError', 'errOverpay', $('payAmount'), { due: money(info.due) });
    var date = $('payDate').value;
    if (!isDate(date)) return fail('payError', 'errDate', $('payDate'));
    if (date > todayStr()) return fail('payError', 'errFuture', $('payDate'));
    if (date < b.date) return fail('payError', 'errBeforeBill', $('payDate'));
    DB.payments.push({ id: uid(), billId: b.id, amount: amt, date: date, note: $('payNote').value.trim(), createdAt: new Date().toISOString() });
    if (save()) {
      $('payAmount').value = ''; $('payNote').value = '';
      afterPayment();
    }
  });

  function renderPayList() {
    var pays = DB.payments.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (a.createdAt || '') < (b.createdAt || '') ? 1 : -1;
    });
    if (!pays.length) { $('payList').innerHTML = empty('😴', t('noPayments')); return; }
    $('payList').innerHTML = '<div class="list">' + pays.map(function (p) {
      var b = DB.bills.find(function (x) { return x.id === p.billId; });
      return '<div class="item-row"><div><div class="row-title" style="color:var(--green)">+' + money(p.amount) + '</div><div class="row-sub">' + fmtDate(p.date) +
        (b ? ' · ' + esc(t('paymentFor', { date: fmtDate(b.date) })) : '') + (p.note ? ' · ' + esc(p.note) : '') + '</div></div>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-del-pay="' + esc(p.id) + '">' + esc(t('del')) + '</button></div>';
    }).join('') + '</div>';
  }

  $('payList').addEventListener('click', function (e) {
    var dl = e.target.closest('[data-del-pay]');
    if (!dl) return;
    var p = DB.payments.find(function (x) { return x.id === dl.dataset.delPay; });
    if (!p) return;
    confirmBox(esc(t('confirmDelPay', { amt: money(p.amount) }))).then(function (ok) {
      if (!ok) return;
      DB.payments = DB.payments.filter(function (x) { return x.id !== p.id; });
      save(); renderPayForm(); renderPayList(); toast(t('payDeleted'));
    });
  });

  /* ======================= Reports ======================= */
  function reportFilter() {
    return { from: $('repFrom').value, to: $('repTo').value, status: $('repStatus').value };
  }
  function inRange(d, f) { return (!f.from || d >= f.from) && (!f.to || d <= f.to); }
  function filteredBillInfos(f) {
    return sortedBills().map(billInfo).filter(function (i) {
      return inRange(i.bill.date, f) && (f.status === 'all' || i.status === f.status);
    });
  }
  function filteredPayments(f) {
    return DB.payments.filter(function (p) {
      if (!inRange(p.date, f)) return false;
      if (f.status === 'all') return true;
      var b = DB.bills.find(function (x) { return x.id === p.billId; });
      return b && billInfo(b).status === f.status;
    }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  ['repFrom', 'repTo', 'repStatus'].forEach(function (id) { $(id).addEventListener('change', renderReports); });
  $('repClear').addEventListener('click', function () { $('repFrom').value = ''; $('repTo').value = ''; $('repStatus').value = 'all'; renderReports(); });

  function table(headers, rows, foot) {
    if (!rows.length) return '<p class="muted">' + esc(t('noData')) + '</p>';
    return '<div class="table-wrap"><table><thead><tr>' + headers.map(function (h) {
      return '<th' + (h.num ? ' class="num"' : '') + '>' + esc(h.label) + '</th>';
    }).join('') + '</tr></thead><tbody>' + rows.map(function (r) {
      return '<tr>' + r.map(function (c, i) { return '<td' + (headers[i].num ? ' class="num"' : '') + '>' + c + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody>' + (foot ? '<tfoot><tr>' + foot.map(function (c, i) { return '<td' + (headers[i].num ? ' class="num"' : '') + '>' + c + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>';
  }

  function renderReports() {
    if (!$('repTo').max) { $('repTo').max = todayStr(); $('repFrom').max = todayStr(); }
    var f = reportFilter();
    var infos = filteredBillInfos(f);
    var pays = filteredPayments(f);
    var sum = infos.reduce(function (s, i) { s.total += i.total; s.paid += i.paid; s.due += i.due; s.clothes += billClothes(i.bill); return s; }, { total: 0, paid: 0, due: 0, clothes: 0 });

    var daily = {}, monthly = {}, items = {};
    infos.forEach(function (i) {
      var d = i.bill.date, m = d.slice(0, 7);
      [[daily, d], [monthly, m]].forEach(function (pair) {
        var o = pair[0][pair[1]] || (pair[0][pair[1]] = { bills: 0, clothes: 0, total: 0, paid: 0, due: 0 });
        o.bills++; o.clothes += billClothes(i.bill); o.total += i.total; o.paid += i.paid; o.due += i.due;
      });
      i.bill.lines.forEach(function (l) {
        var o = items[l.name] || (items[l.name] = { qty: 0, amount: 0 });
        o.qty += l.qty; o.amount += l.qty * l.price;
      });
    });

    var H = function (label, isNum) { return { label: label, num: !!isNum }; };
    var periodHeaders = function (first) { return [H(first), H(t('bill'), 1), H(t('clothes'), 1), H(t('total'), 1), H(t('paidAmt'), 1), H(t('dueAmt'), 1)]; };
    var periodRows = function (obj, fmt) {
      return Object.keys(obj).sort().reverse().map(function (k) {
        var o = obj[k];
        return [fmt(k), num(o.bills), num(o.clothes), money(o.total), money(o.paid), money(o.due)];
      });
    };
    var foot = [esc(t('total')), num(infos.length), num(sum.clothes), money(sum.total), money(sum.paid), money(sum.due)];
    var range = (f.from || f.to) ? (f.from ? fmtDate(f.from) : '…') + ' – ' + (f.to ? fmtDate(f.to) : '…') : t('allTime');

    var itemRows = Object.keys(items).sort(function (a, b) { return items[b].amount - items[a].amount; }).map(function (k) {
      return [esc(k), num(items[k].qty), money(items[k].amount)];
    });
    var itemFoot = [esc(t('total')), num(sum.clothes), money(sum.total)];

    var payRows = pays.map(function (p) {
      var b = DB.bills.find(function (x) { return x.id === p.billId; });
      return [fmtDate(p.date), money(p.amount), b ? fmtDate(b.date) : '', esc(p.note || '')];
    });
    var payTotal = pays.reduce(function (s, p) { return s + p.amount; }, 0);

    var dueRows = infos.filter(function (i) { return i.due > 0; }).map(function (i) {
      return [fmtDate(i.bill.date), money(i.total), money(i.paid), money(i.due), esc(t(i.status)) + (i.overdueBy > 0 ? ' · ' + esc(t('daysOverdue', { n: num(i.overdueBy) })) : '')];
    });

    $('reportArea').innerHTML =
      '<div class="print-header"><h1>🧺 ' + esc(t('appName')) + '</h1><p>' + esc(t('repRange')) + ': ' + esc(range) + ' · ' + esc(t('status')) + ': ' + esc(t(f.status)) + '<br>' + esc(t('repPrinted')) + ': ' + fmtDate(todayStr()) + '</p></div>' +
      '<div class="card"><h2>' + esc(t('repSummary')) + ' <span class="muted small">(' + esc(range) + ')</span></h2><div class="report-summary">' +
      '<div class="stat purple"><div class="label">' + esc(t('stBills')) + '</div><div class="value">' + num(infos.length) + '</div></div>' +
      '<div class="stat blue"><div class="label">' + esc(t('stAmount')) + '</div><div class="value">' + money(sum.total) + '</div></div>' +
      '<div class="stat green"><div class="label">' + esc(t('stPaid')) + '</div><div class="value">' + money(sum.paid) + '</div></div>' +
      '<div class="stat red"><div class="label">' + esc(t('stDue')) + '</div><div class="value">' + money(sum.due) + '</div></div></div></div>' +
      '<div class="card"><h2>📅 ' + esc(t('repDaily')) + '</h2>' + table(periodHeaders(t('date')), periodRows(daily, fmtDate), foot) + '</div>' +
      '<div class="card"><h2>🗓️ ' + esc(t('repMonthly')) + '</h2>' + table(periodHeaders(t('month')), periodRows(monthly, fmtMonth), foot) + '</div>' +
      '<div class="card"><h2>👕 ' + esc(t('repItems')) + '</h2>' + table([H(t('clothItem')), H(t('qty'), 1), H(t('total'), 1)], itemRows, itemFoot) + '</div>' +
      '<div class="card"><h2>⏳ ' + esc(t('repDue')) + '</h2>' + table([H(t('date')), H(t('total'), 1), H(t('paidAmt'), 1), H(t('dueAmt'), 1), H(t('status'))], dueRows, [esc(t('total')), '', '', money(sum.due), '']) + '</div>' +
      '<div class="card"><h2>💸 ' + esc(t('repPays')) + '</h2>' + table([H(t('payDate')), H(t('amount'), 1), H(t('bill')), H(t('notes'))], payRows, [esc(t('total')), money(payTotal), '', '']) + '</div>';
  }

  $('repPrint').addEventListener('click', function () {
    renderReports();
    document.body.classList.add('printing-report');
    window.print();
    setTimeout(function () { document.body.classList.remove('printing-report'); }, 500);
  });

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // guard against spreadsheet formula injection
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function download(name, content, type) {
    var blob = new Blob([content], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function csv(rows) { return '﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'); }

  $('repCsvBills').addEventListener('click', function () {
    var f = reportFilter();
    var rows = [['Bill Date', 'Items', 'Clothes', 'Total (BDT)', 'Paid (BDT)', 'Due (BDT)', 'Status', 'Last Payment Date', 'Days Overdue', 'Notes']];
    filteredBillInfos(f).forEach(function (i) {
      rows.push([i.bill.date, i.bill.lines.map(function (l) { return l.name + ' x' + l.qty + ' @' + l.price; }).join('; '),
        billClothes(i.bill), i.total, i.paid, i.due, i.status, i.lastPay, i.overdueBy, i.bill.notes || '']);
    });
    download('laundry-bills-' + todayStr() + '.csv', csv(rows), 'text/csv;charset=utf-8');
  });
  $('repCsvPays').addEventListener('click', function () {
    var f = reportFilter();
    var rows = [['Payment Date', 'Amount (BDT)', 'Bill Date', 'Note']];
    filteredPayments(f).forEach(function (p) {
      var b = DB.bills.find(function (x) { return x.id === p.billId; });
      rows.push([p.date, p.amount, b ? b.date : '', p.note || '']);
    });
    download('laundry-payments-' + todayStr() + '.csv', csv(rows), 'text/csv;charset=utf-8');
  });

  /* ======================= Settings & backup ======================= */
  function renderSettings() {
    $('setOverdue').value = DB.settings.overdueDays;
    $('setHusband').value = DB.settings.husband;
    $('setWife').value = DB.settings.wife;
    $('undoRestoreBtn').classList.toggle('hidden', !localStorage.getItem(UNDO_KEY));
  }
  $('saveSettings').addEventListener('click', function () {
    var d = parseInt($('setOverdue').value, 10);
    if (!(d >= 1 && d <= 365)) { $('setOverdue').classList.add('invalid'); $('setOverdue').focus(); return; }
    $('setOverdue').classList.remove('invalid');
    DB.settings.overdueDays = d;
    DB.settings.husband = $('setHusband').value.trim();
    DB.settings.wife = $('setWife').value.trim();
    if (save()) toast(t('settingsSaved'));
  });

  $('langBtn').addEventListener('click', function () {
    DB.settings.lang = lang() === 'bn' ? 'en' : 'bn';
    save();
    var editingBill = $('billId').value, editingItem = $('itemId').value;
    renderAll();
    $('billFormTitle').textContent = t(editingBill ? 'editBill' : 'newBill');
    $('billSaveBtn').textContent = t(editingBill ? 'updateBill' : 'saveBill');
    $('itemFormTitle').textContent = t(editingItem ? 'editItem' : 'addItem');
    refreshLineSelects();
    updateBillTotal();
  });

  $('backupBtn').addEventListener('click', function () {
    var payload = { app: 'wife-laundry-manager', version: 1, exportedAt: new Date().toISOString(), data: DB };
    download('laundry-backup-' + todayStr() + '.json', JSON.stringify(payload, null, 2), 'application/json');
    toast(t('backupDone'));
  });

  $('restoreFile').addEventListener('change', function () {
    var file = this.files && this.files[0];
    this.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var incoming;
      try {
        var parsed = JSON.parse(reader.result);
        incoming = normalize(JSON.parse(JSON.stringify(parsed && parsed.data ? parsed.data : parsed)));
      } catch (e) {
        openModal('<div class="modal-art">' + wifeSVG('sad') + '</div><p>' + esc(t('restoreBad')) + '</p>', [{ label: t('ok'), value: true, cls: 'btn-primary' }]);
        return;
      }
      var msg = t('restoreBody', {
        fb: num(incoming.bills.length), fp: num(incoming.payments.length), fi: num(incoming.items.length),
        cb: num(DB.bills.length), cp: num(DB.payments.length), ci: num(DB.items.length)
      });
      openModal('<div class="modal-art">' + wifeSVG('warning') + '</div><h3>' + esc(t('restoreTitle')) + '</h3><p>' + msg + '</p>',
        [{ label: t('cancel'), value: false }, { label: t('restoreYes'), value: true, cls: 'btn-primary' }]
      ).then(function (ok) {
        if (!ok) return;
        try { localStorage.setItem(UNDO_KEY, JSON.stringify(DB)); } catch (e) { toast(t('saveFailed')); return; }
        DB = incoming;
        if (save()) { resetBillForm(); resetItemForm(); renderAll(); toast(t('restored')); }
      });
    };
    reader.readAsText(file);
  });

  $('undoRestoreBtn').addEventListener('click', function () {
    var raw = localStorage.getItem(UNDO_KEY);
    if (!raw) return;
    confirmBox(esc(t('undoBody')), t('undoYes'), false).then(function (ok) {
      if (!ok) return;
      try {
        var prev = normalize(JSON.parse(raw));
        localStorage.setItem(UNDO_KEY, JSON.stringify(DB)); // swap, so nothing is lost
        DB = prev;
        if (save()) { resetBillForm(); resetItemForm(); renderAll(); toast(t('undone')); }
      } catch (e) { toast(t('restoreBad')); }
    });
  });

  $('resetBtn').addEventListener('click', function () {
    var html = '<div class="modal-art">' + wifeSVG('crying') + '</div><h3>' + esc(t('resetTitle')) + '</h3><p>' + esc(t('resetBody')) + '</p>' +
      '<label>' + esc(t('resetType')) + '<input type="text" id="resetConfirm" autocomplete="off"></label>';
    openModal(html, [
      { label: t('cancel'), value: false },
      {
        label: t('resetYes'), value: true, cls: 'btn-danger', onClick: function () {
          if ($('resetConfirm').value.trim() !== 'DELETE') { $('resetConfirm').classList.add('invalid'); $('resetConfirm').focus(); return false; }
          return true;
        }
      }
    ]).then(function (ok) {
      if (!ok) return;
      try { localStorage.setItem(UNDO_KEY, JSON.stringify(DB)); } catch (e) { /* ignore */ }
      var l = lang();
      DB = freshData();
      DB.settings.lang = l;
      save(); resetBillForm(); resetItemForm(); renderAll(); toast(t('resetDone'));
    });
  });

  /* ======================= Start ======================= */
  applyI18n();
  resetBillForm();
  var start = (location.hash || '').replace('#', '');
  showPage(['dashboard', 'bills', 'payments', 'items', 'reports', 'settings'].indexOf(start) >= 0 ? start : 'dashboard');
  if (!localStorage.getItem(STORE_KEY)) save();

  // Keep "overdue" status fresh if the app stays open past midnight
  setInterval(function () { if (currentPage === 'dashboard' && $('modal').classList.contains('hidden')) renderDashboard(); }, 10 * 60 * 1000);

  // Expose a tiny API for automated tests only
  window.__WLM__ = { get data() { return DB; }, totals: totals, billInfo: billInfo, wifeSVG: wifeSVG };
})();
