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

export default function App() {
  return (
    <Layout>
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
              title="This page got lost in the laundry"
              text="Like a missing sock, we could not find it."
              action={
                <Link to="/" className="font-bold text-violet-600 underline">
                  Back to dashboard
                </Link>
              }
            />
          }
        />
      </Routes>
    </Layout>
  );
}
