import './Sidebar.css'
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  ChartNoAxesCombined,
  Settings,
} from 'lucide-react'

export type AppPage =
  | 'dashboard'
  | 'transactions'
  | 'budgets'
  | 'analytics'

type SidebarProps = {
  userName: string
  activePage: AppPage
  onNavigate: (page: AppPage) => void
  onSettings: () => void
}

function Sidebar({
  userName,
  activePage,
  onNavigate,
  onSettings,
}: SidebarProps) {
  const displayName = userName.trim() || 'Finora User'
  const avatarLetter = displayName.charAt(0).toUpperCase()

  const menuItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions' as const, label: 'Transactions', icon: ArrowLeftRight },
    { id: 'budgets' as const, label: 'Budgets', icon: PiggyBank },
    { id: 'analytics' as const, label: 'Analytics', icon: ChartNoAxesCombined },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <img src="/pwa-192x192.png" alt="Finora" className="sidebar-logo" />
        </div>
        <h2>Finora</h2>
      </div>

      <nav className="sidebar-menu" aria-label="Main navigation">
        <p className="menu-label">MENU</p>

        {menuItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`menu-item ${activePage === id ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
            aria-current={activePage === id ? 'page' : undefined}
          >
            <Icon size={21} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="menu-item settings-item"
          onClick={onSettings}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>

        <div className="sidebar-profile">
          <div className="profile-avatar">{avatarLetter}</div>
          <div className="profile-details">
            <h4>{displayName}</h4>
            <p>Personal Finance</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
