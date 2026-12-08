import { Component, type ReactNode } from 'react';
import { t } from '../i18n';
import { STORAGE_KEY } from '../storage/localStorageRepository';

interface State {
  error: Error | null;
}

/** Shows a friendly screen instead of a blank page if anything crashes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('Laundry Love crashed:', error);
  }

  private downloadData = () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `laundry-backup-rescue-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  private reset = () => {
    if (!window.confirm(t('Delete all saved laundry data in this browser and start again with demo data?', 'এই ব্রাউজারের সব লন্ড্রি তথ্য মুছে ডেমো দিয়ে আবার শুরু করবেন?'))) return;
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="card max-w-md text-center">
          <div className="mb-3 text-5xl">🧦</div>
          <h1 className="text-xl font-semibold">{t('Oops, something got tangled in the laundry', 'উফ, লন্ড্রিতে কিছু একটা জট পাকিয়ে গেছে')}</h1>
          <p className="mt-2 text-sm text-slate-500">
            {t(
              'The app hit an unexpected error. Try reloading. If it keeps happening, download your data first, then reset.',
              'অ্যাপে একটা সমস্যা হয়েছে। আবার লোড করে দেখুন। বারবার হলে আগে তথ্য ডাউনলোড করুন, তারপর রিসেট করুন।',
            )}
          </p>
          <p className="mt-3 rounded-xl bg-slate-50 p-2 font-mono text-xs break-words text-slate-500">{this.state.error.message}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => window.location.reload()} className="rounded-2xl bg-violet-500 px-4 py-2 text-sm font-bold text-white">
              {t('Reload', 'আবার লোড করুন')}
            </button>
            <button type="button" onClick={this.downloadData} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-violet-700 ring-1 ring-violet-200">
              {t('Download my data', 'আমার তথ্য ডাউনলোড')}
            </button>
            <button type="button" onClick={this.reset} className="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-rose-600 ring-1 ring-rose-200">
              {t('Reset app data', 'অ্যাপ রিসেট')}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
