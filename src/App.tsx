import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { EmptyState } from './components/ui';
import Home from './pages/Home';
import QuickAdd from './pages/QuickAdd';
import WashBoard from './pages/WashBoard';
import Accounts from './pages/Accounts';
import Work from './pages/Work';
import Welcome from './pages/Welcome';
import FunHub from './pages/fun/FunHub';
import Wheel from './pages/fun/Wheel';
import Excuses from './pages/fun/Excuses';
import Report from './pages/fun/Report';
import Anger from './pages/fun/Anger';
import Game from './pages/fun/Game';
import Level from './pages/fun/Level';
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

export default function App() {
  const { lang, firstVisit } = useLang();
  if (firstVisit) return <Welcome />;
  // Keyed on the language so every screen redraws in the new language at once.
  return (
    <Layout key={lang}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/add" element={<QuickAdd />} />
        <Route path="/wash" element={<WashBoard />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/work" element={<Work />} />
        <Route path="/fun" element={<FunHub />} />
        <Route path="/fun/wheel" element={<Wheel />} />
        <Route path="/fun/excuses" element={<Excuses />} />
        <Route path="/fun/report" element={<Report />} />
        <Route path="/fun/anger" element={<Anger />} />
        <Route path="/fun/game" element={<Game />} />
        <Route path="/fun/level" element={<Level />} />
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
