import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import Layout from './components/layout/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import SettingsPage from './pages/SettingsPage'
import ReportsPage from './pages/ReportsPage'
import TicketsPage from './pages/TicketsPage'
import GestoriaPage from './pages/GestoriaPage'
import SettlementsPage from './pages/SettlementsPage'
import LogsPage from './pages/LogsPage'
import WalletPage from './pages/WalletPage'
import TreasuryPayoutsPage from './pages/TreasuryPayoutsPage'
import TreasuryStatsPage from './pages/TreasuryStatsPage'

function AppGuard() {
  const { user, isAdmin, isPartner, isEconomi } = useAuth()
  if (!user || !(isAdmin || isPartner || isEconomi)) return <Navigate to="/login" replace />
  return <Layout />
}

function AdminOrPartner() {
  const { isAdmin, isPartner } = useAuth()
  return isAdmin || isPartner ? <Outlet /> : <Navigate to="/login" replace />
}

function PartnerOnly() {
  const { isPartner } = useAuth()
  return isPartner ? <Outlet /> : <Navigate to="/login" replace />
}

function StatsViewer() {
  const { isAdmin, isPartner, isEconomi } = useAuth()
  return isAdmin || isPartner || isEconomi ? <Outlet /> : <Navigate to="/login" replace />
}

function EconomiOnly() {
  const { isEconomi } = useAuth()
  return isEconomi ? <Outlet /> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<AppGuard />}>
            <Route element={<AdminOrPartner />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/tickets" element={<TicketsPage />} />
              <Route path="/gestoria" element={<GestoriaPage />} />
              <Route path="/settlements" element={<SettlementsPage />} />
              <Route path="/logs" element={<LogsPage />} />
            </Route>
            <Route element={<PartnerOnly />}>
              <Route path="/wallet" element={<WalletPage />} />
            </Route>
            <Route element={<StatsViewer />}>
              <Route path="/treasury/stats" element={<TreasuryStatsPage />} />
            </Route>
            <Route element={<EconomiOnly />}>
              <Route path="/treasury/payouts" element={<TreasuryPayoutsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
