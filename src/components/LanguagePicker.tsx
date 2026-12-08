import { ChevronRight } from 'lucide-react';
import { useLang, type Lang } from '../i18n';
import { Mascot } from './Mascot';

/** Small বাংলা | EN switch for the top bar. */
export function LangSwitch() {
  const { lang, setLang } = useLang();
  const opts: { value: Lang; label: string }[] = [
    { value: 'bn', label: 'বাংলা' },
    { value: 'en', label: 'EN' },
  ];
  return (
    <div className="flex rounded-2xl bg-violet-50 p-1" role="group" aria-label="Language / ভাষা">
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.value}
          aria-pressed={lang === o.value}
          onClick={() => setLang(o.value)}
          className={`min-h-8 rounded-xl px-2.5 text-xs font-bold transition ${
            lang === o.value ? 'bg-violet-600 text-white shadow' : 'text-violet-700 hover:bg-white'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Full-screen welcome shown the first time the app opens on a device. */
export function WelcomeLanguage() {
  const { setLang } = useLang();
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-violet-600 text-white" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center px-7 py-10 text-center">
        <Mascot className="mt-4 h-40 w-40" />
        <h1 id="welcome-title" className="mt-6 text-4xl leading-tight font-bold">
          স্বাগতম! <span lang="en">Welcome!</span>
        </h1>
        <p className="mt-3 text-lg text-violet-100">
          আমি ধোপা-বট। কোন ভাষায় কথা বলব?
          <br />
          <span lang="en">I’m Washy. Which language do you like?</span>
        </p>
        <div className="mt-8 flex w-full flex-col gap-3">
          <button
            type="button"
            lang="bn"
            onClick={() => setLang('bn')}
            className="flex min-h-16 items-center justify-between rounded-3xl bg-white px-6 text-2xl font-bold text-violet-700 shadow-lg"
          >
            বাংলা <ChevronRight className="size-6" />
          </button>
          <button
            type="button"
            lang="en"
            onClick={() => setLang('en')}
            className="flex min-h-16 items-center justify-between rounded-3xl px-6 text-2xl font-bold text-white ring-2 ring-violet-300"
          >
            English <ChevronRight className="size-6" />
          </button>
        </div>
        <p className="mt-auto pt-8 text-sm text-violet-200">পরে সেটিংস থেকে বদলানো যাবে · You can change this later</p>
      </div>
    </div>
  );
}
