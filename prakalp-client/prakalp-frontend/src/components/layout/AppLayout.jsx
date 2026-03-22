import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { selectCurrentUser, logout } from '../../features/auth/authSlice'
import styles from './AppLayout.module.css'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { to: '/projects', label: 'Projects', icon: '◫' },
  { to: '/tasks', label: 'My Tasks', icon: '✓' },
]

const ROLE_BADGE = {
  ADMIN: { label: 'Admin', color: 'var(--purple)' },
  PROJECT_MANAGER: { label: 'Manager', color: 'var(--accent)' },
  USER: { label: 'Member', color: 'var(--green)' },
}

export default function AppLayout() {
  const user = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const badge = ROLE_BADGE[user?.role] || ROLE_BADGE.USER
  const navItems = user?.role === 'ADMIN'
    ? [...NAV_ITEMS, { to: '/admin', label: 'Admin', icon: '⚙' }]
    : NAV_ITEMS

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>P</span>
          <span className={styles.logoText}>rakalp</span>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navLabel}>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.userCard}>
            <div className={styles.avatar}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className={styles.userInfo}>
              <p className={styles.userName}>{user?.name || 'User'}</p>
              <span className={styles.roleBadge} style={{ color: badge.color }}>
                {badge.label}
              </span>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout} title="Logout">
            ⎋
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
