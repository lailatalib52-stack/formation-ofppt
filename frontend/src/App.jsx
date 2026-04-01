import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Layout from './components/layout/Layout'

// Pages
import LoginPage      from './pages/auth/LoginPage'
import RegisterPage   from './pages/auth/RegisterPage'
import DashboardPage  from './pages/dashboard/DashboardPage'
import IntervenantsPage   from './pages/intervenants/IntervenantsPage'
import IntervenantDetail  from './pages/intervenants/IntervenantDetail'
import ThemesPage         from './pages/themes/ThemesPage'
import DomainesPage       from './pages/themes/DomainesPage'
import PlansPage          from './pages/plans/PlansPage'
import PlanDetail         from './pages/plans/PlanDetail'
import ActionsPage        from './pages/actions/ActionsPage'
import EntreprisesPage    from './pages/entreprises/EntreprisesPage'
import EtablissementsPage from './pages/etablissements/EtablissementsPage'
import RegionsPage        from './pages/etablissements/RegionsPage'
import UsersPage          from './pages/users/UsersPage'
import ReportsPage        from './pages/reports/ReportsPage'
import ProfilePage        from './pages/auth/ProfilePage'

function PrivateRoute({ children }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

        {/* Private */}
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"      element={<DashboardPage />} />
          <Route path="intervenants"   element={<IntervenantsPage />} />
          <Route path="intervenants/:id" element={<IntervenantDetail />} />
          <Route path="domaines"       element={<DomainesPage />} />
          <Route path="themes"         element={<ThemesPage />} />
          <Route path="plans"          element={<PlansPage />} />
          <Route path="plans/:id"      element={<PlanDetail />} />
          <Route path="actions"        element={<ActionsPage />} />
          <Route path="entreprises"    element={<EntreprisesPage />} />
          <Route path="etablissements" element={<EtablissementsPage />} />
          <Route path="users"          element={<UsersPage />} />
          <Route path="reports"        element={<ReportsPage />} />
          <Route path="profile"        element={<ProfilePage />} />
          <Route path="regions"        element={<RegionsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
