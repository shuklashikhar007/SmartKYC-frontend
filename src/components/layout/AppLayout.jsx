import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, FilePlus, FolderOpen,
  LogOut, ShieldCheck, ChevronRight,
} from 'lucide-react'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
  { to: '/dashboard',    Icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/submit',       Icon: FilePlus,        label: 'Submit KYC'   },
  { to: '/applications', Icon: FolderOpen,      label: 'Applications' },
]

export default function AppLayout() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    toast.success('Signed out')
    navigate('/login')
  }

  // Initials for avatar
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '??'

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">
            <div className="sidebar-icon-wrap">
              <ShieldCheck size={18} color="var(--color-accent)" />
            </div>
            <div>
              <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', color:'var(--color-text-1)', lineHeight:1.1 }}>
                SmartKYC
              </div>
              <div style={{ fontSize:'0.65rem', color:'var(--color-accent)', fontFamily:'var(--font-mono)', letterSpacing:'0.1em', marginTop:2 }}>
                RISK ENGINE
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={16} style={{ flexShrink:0 }} />
              <span style={{ flex:1 }}>{label}</span>
              {/* active indicator rendered via CSS */}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div style={{ minWidth:0, flex:1 }}>
              <div style={{ fontSize:'0.825rem', fontWeight:600, color:'var(--color-text-1)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {user?.name}
              </div>
              <div style={{ fontSize:'0.65rem', color:'var(--color-text-3)', fontFamily:'var(--font-mono)', marginTop:2 }}>
                {isAdmin ? 'Admin' : 'Analyst'}
              </div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-ghost" style={{ width:'100%', justifyContent:'flex-start', color:'var(--color-text-3)' }}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main-content">
        <div className="page-container">
          <Outlet />
        </div>
      </main>
    </div>
  )
}