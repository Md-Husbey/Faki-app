import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Database, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useData } from '../store/DataContext';
import { useToast } from '../store/ToastContext';
import type { BillingRule } from '../types';
import { BILLING_RULE_LABEL } from '../lib/constants';
import { todayISO } from '../lib/format';
import { Button, ConfirmDialog, Field, PageHeader } from '../components/ui';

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
  }, [s]);

  async function save(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!wifeName.trim()) errs.wifeName = 'Enter a name.';
    if (!husbandName.trim()) errs.husbandName = 'Enter a name.';
    const digits = husbandPhone.replace(/\D/g, '');
    if (husbandPhone.trim() && (digits.length < 10 || digits.length > 15)) errs.husbandPhone = 'Enter a valid phone number, e.g. 01712345678.';
    const d = Number(dueDays);
    if (!Number.isInteger(d) || d < 1 || d > 365) errs.dueDays = 'Use a whole number from 1 to 365.';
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
    toast.success('Backup downloaded');
  }

  async function pickFile(file: File | undefined) {
    if (fileRef.current) fileRef.current.value = '';
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) return toast.error('That file is too large to be a backup.');
    try {
      const raw = JSON.parse(await file.text());
      setConfirm({ kind: 'import', raw });
    } catch {
      toast.error('Could not read that file. Choose a .json backup made by Laundry Love.');
    }
  }

  const usedKB = Math.round((JSON.stringify(data).length * 2) / 1024);

  return (
    <>
      <PageHeader title="Settings" emoji="⚙️" subtitle="Names, billing rules, reminders and your data." />

      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={save} noValidate className="card space-y-4">
          <h2 className="text-lg font-semibold">Profile & billing</h2>
          {!isWife && <p className="rounded-2xl bg-sky-50 p-3 text-xs text-sky-800">Only the wife can change billing settings. Switch to wife mode at the top to edit.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Wife's name" error={errors.wifeName} htmlFor="s-wife">
              <input id="s-wife" className={`input ${errors.wifeName ? 'input-error' : ''}`} maxLength={30} value={wifeName} onChange={(e) => setWifeName(e.target.value)} disabled={!isWife} />
            </Field>
            <Field label="Husband's name" error={errors.husbandName} htmlFor="s-husband">
              <input id="s-husband" className={`input ${errors.husbandName ? 'input-error' : ''}`} maxLength={30} value={husbandName} onChange={(e) => setHusbandName(e.target.value)} disabled={!isWife} />
            </Field>
          </div>
          <Field label="Husband's WhatsApp number" error={errors.husbandPhone} hint="Optional. Used only to open his WhatsApp chat when you press Share." htmlFor="s-phone">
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
            <legend className="label">Billing rule: which items are charged?</legend>
            <div className="space-y-2">
              {(Object.keys(BILLING_RULE_LABEL) as BillingRule[]).map((r) => (
                <label key={r} className={`flex cursor-pointer items-center gap-3 rounded-2xl p-3 ring-1 transition ${billingRule === r ? 'bg-violet-50 ring-violet-300' : 'ring-violet-100'}`}>
                  <input type="radio" name="rule" value={r} checked={billingRule === r} onChange={() => setBillingRule(r)} className="accent-violet-500" />
                  <span className="text-sm font-semibold">{BILLING_RULE_LABEL[r]}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">Cancelled and deleted items are never charged.</p>
          </fieldset>
          <Field label="Payment is overdue after (days)" error={errors.dueDays} hint="Funny reminders appear when nothing is paid for this long." htmlFor="s-due">
            <input id="s-due" type="number" min={1} max={365} className={`input ${errors.dueDays ? 'input-error' : ''}`} value={dueDays} onChange={(e) => setDueDays(e.target.value)} disabled={!isWife} />
          </Field>
          {isWife && (
            <Button type="submit" className="w-full">
              Save settings
            </Button>
          )}
        </form>

        <div className="space-y-5">
          <section className="card space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Database className="size-5 text-violet-500" /> Your data
            </h2>
            <p className="text-sm text-slate-600">
              Everything is saved in <b>this browser on this device</b> (about {usedKB} KB used). It stays after refresh and is shared by the wife and husband
              views here. Open tabs stay in sync. To use it on another phone, download a backup and restore it there.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="secondary" onClick={exportBackup}>
                <Download className="size-4" /> Download backup
              </Button>
              <Button variant="secondary" onClick={() => fileRef.current?.click()}>
                <Upload className="size-4" /> Restore backup
              </Button>
            </div>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
          </section>

          <section className="card space-y-3">
            <h2 className="text-lg font-semibold">Reset</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="secondary" onClick={() => setConfirm('demo')}>
                <RotateCcw className="size-4" /> Load demo data
              </Button>
              <Button variant="danger" onClick={() => setConfirm('clear')}>
                <Trash2 className="size-4" /> Clear all data
              </Button>
            </div>
            <p className="text-xs text-slate-400">Tip: download a backup first. These actions replace everything.</p>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'demo' ? 'Load demo data?' : confirm === 'clear' ? 'Clear all data?' : 'Restore this backup?'}
        confirmLabel={confirm === 'demo' ? 'Load demo' : confirm === 'clear' ? 'Clear everything' : 'Restore'}
        tone={confirm === 'clear' ? 'danger' : 'primary'}
        message={
          confirm === 'clear'
            ? 'All clothes, reviews, payments, messages and settings will be deleted from this browser. This cannot be undone.'
            : 'Your current clothes, reviews, payments and messages will be replaced. This cannot be undone.'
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
