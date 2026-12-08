import { useLang, type Lang } from '../i18n';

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
