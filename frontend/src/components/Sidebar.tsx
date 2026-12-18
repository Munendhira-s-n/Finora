
import './Sidebar.css'
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  ChartNoAxesCombined,
  Settings,
} from 'lucide-react'

type SidebarProps = {
  userName: string
}

function Sidebar({ userName }: SidebarProps) {
  const displayName = userName.trim() || 'Finora User'
  const avatarLetter = displayName.charAt(0).toUpperCase()

  return (
    <aside className="sidebar">

      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <img
            src="/pwa-192x192.png"
            alt="Finora logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: 'inherit',
            }}
          />
        </div>
        <h2>Finora</h2>
      </div>

      {/* Navigation */}
      <div className="sidebar-menu">
        <p className="menu-label">MENU</p>

        <button className="menu-item active">
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </button>

        <button className="menu-item">
          <ArrowLeftRight size={20} />
          <span>Transactions</span>
        </button>

        <button className="menu-item">
          <PiggyBank size={20} />
          <span>Budgets</span>
        </button>

        <button className="menu-item">
          <ChartNoAxesCombined size={20} />
          <span>Analytics</span>
        </button>
      </div>

      {/* Bottom navigation */}
      <div className="sidebar-bottom">
        <button className="menu-item">
          <Settings size={20} />
          <span>Settings</span>
        </button>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {avatarLetter}
          </div>

          <div>
            <h4>{displayName}</h4>
            <p>Personal Finance</p>
          </div>
        </div>
      </div>

    </aside>
  )
}

export default Sidebar
