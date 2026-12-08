import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { EmptyState } from './components/ui';
import Dashboard from './pages/Dashboard';
import Clothes from './pages/Clothes';
import Activities from './pages/Activities';
import Reviews from './pages/Reviews';
import Billing from './pages/Billing';
import Payments from './pages/Payments';
import Messages from './pages/Messages';
import Reports from './pages/Reports';
import SettingsPage from './pages/Settings';
import Help from './pages/Help';
import { t, useLang } from './i18n';
import { WelcomeLanguage } from './components/LanguagePicker';

export default function App() {
  const { lang, firstVisit } = useLang();
  if (firstVisit) return <WelcomeLanguage />;
  // Keyed on the language so every screen redraws in the new language at once.
  return (
    <Layout key={lang}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/clothes" element={<Clothes />} />
        <Route path="/activities" element={<Activities />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/help" element={<Help />} />
        <Route
          path="*"
          element={
            <EmptyState
              emoji="🧦"
              title={t('This page got lost in the laundry', 'পেজটা লন্ড্রিতে হারিয়ে গেছে')}
              text={t('Like a missing sock, we could not find it.', 'হারানো মোজার মতো, খুঁজে পাওয়া গেল না।')}
              action={
                <Link to="/" className="font-bold text-violet-600 underline">
                  {t('Back to home', 'হোমে ফিরে যান')}
                </Link>
              }
            />
          }
        />
      </Routes>
    </Layout>
  );
}
