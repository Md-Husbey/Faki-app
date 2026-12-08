import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Camera, Database, Download, Languages, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useData } from '../store/DataContext';
import { useToast } from '../store/ToastContext';
import type { BillingRule } from '../types';
import { BILLING_RULE_LABEL } from '../lib/constants';
import { todayISO } from '../lib/format';
import { Button, ConfirmDialog, Field, PageHeader } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { LangSwitch } from '../components/LanguagePicker';
import { compressImage } from '../lib/image';
import type { Role } from '../types';
import { t } from '../i18n';

export default function SettingsPage() {
  const { data, role, updateSettings, importData, loadDemo, clearAll } = useData();
  const toast = useToast();
  const s = data.settings;
  const [wifeName, setWifeName] = useState(s.wifeName);
  const [husbandName, setHusbandName] = useState(s.husbandName);
  const [husbandPhone, setHusbandPhone] = useState(s.husbandPhone);
  const [billingRule, setBillingRule] = useState<BillingRule>(s.billingRule);
  const [dueDays, setDueDays] = useState(String(s.dueDays));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<null | 'demo' | 'clear' | { kind: 'import'; raw: unknown }>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isWife = role === 'wife';

  // Keep the form in step when settings change elsewhere (restore, demo, other tab).
  useEffect(() => {
    setWifeName(s.wifeName);
    setHusbandName(s.husbandName);
    setHusbandPhone(s.husbandPhone);
    setBillingRule(s.billingRule);
    setDueDays(String(s.dueDays));
    setErrors({});
  }, [s.wifeName, s.husbandName, s.husbandPhone, s.billingRule, s.dueDays]);

  async function save(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!wifeName.trim()) errs.wifeName = t('Enter a name.', 'একটা নাম লিখুন।');
    if (!husbandName.trim()) errs.husbandName = t('Enter a name.', 'একটা নাম লিখুন।');
    const digits = husbandPhone.replace(/\D/g, '');
    if (husbandPhone.trim() && (digits.length < 10 || digits.length > 15)) errs.husbandPhone = t('Enter a valid phone number, e.g. 01712345678.', 'সঠিক ফোন নম্বর দিন, যেমন 01712345678।');
    const d = Number(dueDays);
    if (!Number.isInteger(d) || d < 1 || d > 365) errs.dueDays = t('Use a whole number from 1 to 365.', '১ থেকে ৩৬৫ এর মধ্যে একটা সংখ্যা দিন।');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    await updateSettings({
      wifeName: wifeName.trim(),
      husbandName: husbandName.trim(),
      husbandPhone: husbandPhone.trim(),
      billingRule,
      dueDays: d,
    });
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laundry-backup-${todayISO()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success(t('Backup downloaded', 'ব্যাকআপ ডাউনলোড হয়েছে'));
  }

  async function pickFile(file: File | undefined) {
    if (fileRef.current) fileRef.current.value = '';
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) return toast.error(t('That file is too large to be a backup.', 'এত বড় ফাইল ব্যাকআপ হতে পারে না।'));
    try {
      const raw = JSON.parse(await file.text());
      setConfirm({ kind: 'import', raw });
    } catch {
      toast.error(t('Could not read that file. Choose a .json backup made by Laundry Love.', 'ফাইলটা পড়া গেল না। লন্ড্রি লাভের .json ব্যাকআপ বাছুন।'));
    }
  }

  const usedKB = Math.round((JSON.stringify(data).length * 2) / 1024);

  return (
    <>
      <PageHeader title={t('Settings', 'সেটিংস')} emoji="⚙️" subtitle={t('Photos, names, language, billing rules and your data.', 'ছবি, নাম, ভাষা, বিলের নিয়ম আর আপনার তথ্য।')} />

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
            <Camera className="size-5 text-violet-500" /> {t('Profile photos', 'প্রোফাইল ছবি')}
          </h2>
          <p className="mb-4 text-sm text-slate-600">
            {t(
              'Anyone can add or change a photo. Photos stay on this device only and are never put online.',
              'যে কেউ ছবি দিতে বা বদলাতে পারবে। ছবি শুধু এই ডিভাইসেই থাকে, ইন্টারনেটে যায় না।',
            )}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <PhotoCard role="wife" />
            <PhotoCard role="husband" />
          </div>
        </section>
        <section className="card">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
            <Languages className="size-5 text-violet-500" /> {t('Language', 'ভাষা')}
          </h2>
          <p className="mb-4 text-sm text-slate-600">
            {t('Each phone remembers its own language. বাংলা or English.', 'প্রতিটা ফোন নিজের ভাষা মনে রাখে। বাংলা বা English।')}
          </p>
          <LangSwitch />
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={save} noValidate className="card space-y-4">
          <h2 className="text-lg font-semibold">{t('Names & billing', 'নাম ও বিল')}</h2>
          {!isWife && <p className="rounded-2xl bg-sky-50 p-3 text-xs text-sky-800">{t('Only the wife can change billing settings. Switch to wife mode at the top to edit.', 'শুধু বউ বিলের সেটিংস বদলাতে পারবে। বদলাতে উপরে বউ মোডে যান।')}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("Wife's name", 'বউয়ের নাম')} error={errors.wifeName} htmlFor="s-wife">
              <input id="s-wife" className={`input ${errors.wifeName ? 'input-error' : ''}`} maxLength={30} value={wifeName} onChange={(e) => setWifeName(e.target.value)} disabled={!isWife} />
            </Field>
            <Field label={t("Husband's name", 'জামাইয়ের নাম')} error={errors.husbandName} htmlFor="s-husband">
              <input id="s-husband" className={`input ${errors.husbandName ? 'input-error' : ''}`} maxLength={30} value={husbandName} onChange={(e) => setHusbandName(e.target.value)} disabled={!isWife} />
            </Field>
          </div>
          <Field label={t("Husband's WhatsApp number", 'জামাইয়ের হোয়াটসঅ্যাপ নম্বর')} error={errors.husbandPhone} hint={t('Optional. Used only to open his WhatsApp chat when you press Share.', 'ঐচ্ছিক। শুধু শেয়ার চাপলে তার চ্যাট খুলতে লাগে।')} htmlFor="s-phone">
            <input
              id="s-phone"
              type="tel"
              inputMode="tel"
              className={`input ${errors.husbandPhone ? 'input-error' : ''}`}
              placeholder="01712345678"
              value={husbandPhone}
              onChange={(e) => setHusbandPhone(e.target.value)}
              disabled={!isWife}
            />
          </Field>
          <fieldset disabled={!isWife}>
            <legend className="label">{t('Billing rule: which items are charged?', 'বিলের নিয়ম: কোন কাপড়ের বিল হবে?')}</legend>
            <div className="space-y-2">
              {(Object.keys(BILLING_RULE_LABEL) as BillingRule[]).map((r) => (
                <label key={r} className={`flex cursor-pointer items-center gap-3 rounded-2xl p-3 ring-1 transition ${billingRule === r ? 'bg-violet-50 ring-violet-300' : 'ring-violet-100'}`}>
                  <input type="radio" name="rule" value={r} checked={billingRule === r} onChange={() => setBillingRule(r)} className="accent-violet-500" />
                  <span className="text-sm font-semibold">{BILLING_RULE_LABEL[r]}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">{t('Cancelled and deleted items are never charged.', 'বাতিল বা মুছে ফেলা কাপড়ের কখনো বিল হয় না।')}</p>
          </fieldset>
          <Field label={t('Payment is overdue after (days)', 'কত দিন পরে বাকি ধরা হবে')} error={errors.dueDays} hint={t('Funny reminders appear when nothing is paid for this long.', 'এত দিন টাকা না দিলে মজার রিমাইন্ডার দেখাবে।')} htmlFor="s-due">
            <input id="s-due" type="number" min={1} max={365} className={`input ${errors.dueDays ? 'input-error' : ''}`} value={dueDays} onChange={(e) => setDueDays(e.target.value)} disabled={!isWife} />
          </Field>
          {isWife && (
            <Button type="submit" className="w-full">
              {t('Save settings', 'সেটিংস সেভ করুন')}
            </Button>
          )}
        </form>

        <div className="space-y-5">
          <section className="card space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Database className="size-5 text-violet-500" /> {t('Your data', 'আপনার তথ্য')}
            </h2>
            <p className="text-sm text-slate-600">
              {t(
                `Everything is saved in this browser on this device (about ${usedKB} KB used). It stays after refresh and is shared by the wife and husband views here. Open tabs stay in sync. To use it on another phone, download a backup and restore it there.`,
                `সব তথ্য এই ডিভাইসের এই ব্রাউজারে সেভ থাকে (প্রায় ${usedKB} KB)। রিফ্রেশ করলেও থাকে, বউ আর জামাই দুই মোডেই একই তথ্য। অন্য ফোনে নিতে ব্যাকআপ ডাউনলোড করে সেখানে ফিরিয়ে আনুন।`,
              )}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="secondary" onClick={exportBackup}>
                <Download className="size-4" /> {t('Download backup', 'ব্যাকআপ ডাউনলোড')}
              </Button>
              <Button variant="secondary" onClick={() => fileRef.current?.click()}>
                <Upload className="size-4" /> {t('Restore backup', 'ব্যাকআপ ফিরিয়ে আনুন')}
              </Button>
            </div>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
          </section>

          <section className="card space-y-3">
            <h2 className="text-lg font-semibold">{t('Reset', 'রিসেট')}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="secondary" onClick={() => setConfirm('demo')}>
                <RotateCcw className="size-4" /> {t('Load demo data', 'ডেমো তথ্য লোড')}
              </Button>
              <Button variant="danger" onClick={() => setConfirm('clear')}>
                <Trash2 className="size-4" /> {t('Clear all data', 'সব তথ্য মুছুন')}
              </Button>
            </div>
            <p className="text-xs text-slate-500">{t('Tip: download a backup first. These actions replace everything.', 'টিপস: আগে ব্যাকআপ ডাউনলোড করুন। এগুলো সব কিছু বদলে দেয়।')}</p>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'demo' ? t('Load demo data?', 'ডেমো তথ্য লোড করবেন?') : confirm === 'clear' ? t('Clear all data?', 'সব তথ্য মুছে ফেলবেন?') : t('Restore this backup?', 'এই ব্যাকআপ ফিরিয়ে আনবেন?')}
        confirmLabel={confirm === 'demo' ? t('Load demo', 'ডেমো লোড') : confirm === 'clear' ? t('Clear everything', 'সব মুছুন') : t('Restore', 'ফিরিয়ে আনুন')}
        tone={confirm === 'clear' ? 'danger' : 'primary'}
        message={
          confirm === 'clear'
            ? t(
                'All clothes, reviews, payments, messages and settings will be deleted from this browser. This cannot be undone.',
                'এই ব্রাউজার থেকে সব কাপড়, রিভিউ, পেমেন্ট, মেসেজ আর সেটিংস মুছে যাবে। এটা ফেরানো যাবে না।',
              )
            : t(
                'Your current clothes, reviews, payments and messages will be replaced. This cannot be undone.',
                'এখনকার সব কাপড়, রিভিউ, পেমেন্ট আর মেসেজ বদলে যাবে। এটা ফেরানো যাবে না।',
              )
        }
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          const c = confirm;
          setConfirm(null);
          if (c === 'demo') await loadDemo();
          else if (c === 'clear') await clearAll();
          else if (c) await importData(c.raw);
        }}
      />
    </>
  );
}

/** One person's photo with Upload and Remove. Anyone can change either photo. */
function PhotoCard({ role }: { role: Role }) {
  const { data, updateSettings } = useData();
  const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const name = role === 'wife' ? data.settings.wifeName : data.settings.husbandName;
  const photo = role === 'wife' ? data.settings.wifePhoto : data.settings.husbandPhoto;
  const key = role === 'wife' ? 'wifePhoto' : 'husbandPhoto';

  async function pick(file: File | undefined) {
    if (ref.current) ref.current.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error(t('Please choose an image file.', 'একটা ছবি বাছুন।'));
    if (file.size > 15 * 1024 * 1024) return toast.error(t('That photo is too large (max 15 MB).', 'ছবিটা অনেক বড় (সর্বোচ্চ ১৫ MB)।'));
    setBusy(true);
    try {
      // Small square-ish photo: plenty for a round icon and light on storage.
      await updateSettings({ [key]: await compressImage(file, 320, 0.8) });
    } catch {
      toast.error(t('Could not read that image. Try another one.', 'ছবিটা খোলা গেল না। অন্য একটা দিন।'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-violet-50/60 p-3">
      <Avatar role={role} size="md" className="!size-16" />
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold">{name}</div>
        <div className="text-xs text-slate-500">{role === 'wife' ? t('Wife', 'বউ') : t('Husband', 'জামাই')}</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Button size="sm" onClick={() => ref.current?.click()} disabled={busy} className="min-h-9">
            <Upload className="size-3.5" /> {busy ? t('Processing…', 'প্রস্তুত হচ্ছে…') : photo ? t('Change', 'বদলান') : t('Upload', 'ছবি দিন')}
          </Button>
          {photo && (
            <Button size="sm" variant="ghost" onClick={() => updateSettings({ [key]: undefined })} className="min-h-9">
              <Trash2 className="size-3.5" /> {t('Remove', 'সরান')}
            </Button>
          )}
        </div>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={t(`Upload photo for ${name}`, `${name}-এর ছবি দিন`)}
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </div>
  );
}
