import { useState } from 'react'
import { NavLink, useNavigate, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, Users, BookOpen, Building2, Briefcase,
  ClipboardList, Activity, BarChart3, Settings, LogOut,
  Menu, X, Bell, ChevronDown, GraduationCap, MapPin,
  Building, UserCheck
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { authService } from '../../services/services'
import { toast } from 'react-toastify'
import { getInitials } from '../../utils/helpers'

const NAV = [
  {
    group: 'Principal',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
    ]
  },
  {
    group: 'Organisation',
    roles: ['admin', 'central', 'regional'],
    items: [
      { to: '/regions',        icon: MapPin,      label: 'Régions',           roles: ['admin', 'central'] },
      { to: '/etablissements', icon: Building,     label: 'Établissements',    roles: ['admin', 'central', 'regional'] },
      { to: '/entreprises',    icon: Briefcase,    label: 'Entreprises',       roles: ['admin', 'central', 'regional'] },
    ]
  },
  {
    group: 'Formation',
    items: [
      { to: '/domaines', icon: BookOpen,      label: 'Domaines',          roles: ['admin', 'central'] },
      { to: '/themes',   icon: GraduationCap, label: 'Offre de formation' },
      { to: '/plans',    icon: ClipboardList, label: 'Plans de formation' },
      { to: '/actions',  icon: Activity,      label: 'Actions de formation'},
    ]
  },
  {
    group: 'Ressources',
    roles: ['admin', 'central', 'regional', 'local'],
    items: [
      { to: '/intervenants', icon: UserCheck, label: 'Intervenants' },
    ]
  },
  {
    group: 'Administration',
    roles: ['admin'],
    items: [
      { to: '/users',   icon: Users,     label: 'Utilisateurs' },
      { to: '/reports', icon: BarChart3, label: 'Rapports & Stats' },
    ]
  },
]

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, logout, hasAnyRole } = useAuthStore()
  const navigate = useNavigate()

  const userRoles = user?.roles?.map(r => r.name) || []

  const handleLogout = async () => {
    try { await authService.logout() } catch {}
    logout()
    navigate('/login')
    toast.info('Déconnexion réussie')
  }

  const filteredNav = NAV.map(section => ({
    ...section,
    items: section.items?.filter(item =>
      !item.roles || item.roles.some(r => userRoles.includes(r))
    )
  })).filter(section =>
    (!section.roles || section.roles.some(r => userRoles.includes(r))) &&
    section.items?.length > 0
  )

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className={`
        ${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}
        flex-shrink-0 bg-white border-r border-gray-200
        flex flex-col transition-all duration-300 ease-in-out
        fixed md:relative h-full z-30
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-100">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <GraduationCap size={20} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 leading-tight">OFPPT</p>
            <p className="text-xs text-gray-400">Formation Continue</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {filteredNav.map((section) => (
            <div key={section.group}>
              <p className="sidebar-group-title">{section.group}</p>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `sidebar-link mb-0.5 ${isActive ? 'active' : ''}`
                  }
                >
                  <item.icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="border-t border-gray-100 p-3">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-white">{getInitials(user?.name)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.roles?.[0]?.name}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="hidden md:block">
              <p className="text-sm text-gray-400">Bienvenue, <span className="text-gray-700 font-medium">{user?.name}</span></p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell size={18} className="text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white">{getInitials(user?.name)}</span>
                </div>
                <ChevronDown size={14} className="text-gray-500" />
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-20 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-400">{user?.email}</p>
                    </div>
                    <NavLink
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Settings size={15} /> Mon profil
                    </NavLink>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={15} /> Déconnexion
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

          <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
