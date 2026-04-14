import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useData'
import LoginModal from '../auth/LoginModal'

export default function Header() {
  const { user, signOut } = useAuth()
  const [showAuth, setShowAuth] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="header-logo">
            스드메
          </Link>

          <nav className={`header-nav ${mobileOpen ? 'mobile-open' : ''}`}>
            <Link
              to="/"
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              홈
            </Link>
            <Link
              to="/explore"
              className={`nav-link ${isActive('/explore') ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              탐색
            </Link>
            <Link
              to="/planner"
              className={`nav-link ${isActive('/planner') ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              내 플래너
            </Link>

            {user ? (
              <div style={{ position: 'relative' }}>
                <div
                  className="nav-user-avatar"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  {user.email?.charAt(0).toUpperCase()}
                </div>
                {showUserMenu && (
                  <div style={{
                    position: 'absolute',
                    top: '48px',
                    right: 0,
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: '8px',
                    boxShadow: 'var(--shadow-lg)',
                    minWidth: '160px',
                    zIndex: 100,
                  }}>
                    <div style={{ padding: '8px 12px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {user.email}
                    </div>
                    <button
                      onClick={() => { signOut(); setShowUserMenu(false) }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '8px 12px',
                        fontSize: '0.85rem',
                        borderRadius: '8px',
                        color: '#E74C6F',
                      }}
                    >
                      로그아웃
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="nav-auth-btn"
                onClick={() => { setShowAuth(true); setMobileOpen(false) }}
              >
                로그인
              </button>
            )}
          </nav>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="메뉴 열기"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>

      {showAuth && <LoginModal onClose={() => setShowAuth(false)} />}
    </>
  )
}
