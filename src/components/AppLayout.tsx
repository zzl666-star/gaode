import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import LanguageToggle from './LanguageToggle'
import './AppLayout.css'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const { t } = useLanguage()

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="app-topbar-inner">
          <div className="app-brand">
            <span className="app-brand-mark" aria-hidden />
            <span className="app-brand-text">{t('app_brand')}</span>
          </div>
          <div className="app-topbar-actions">
            <LanguageToggle className="app-topbar-lang" />
            <span className="app-user" title={user ?? undefined}>
              {user}
            </span>
            <button type="button" className="app-logout" onClick={logout}>
              {t('user_logout')}
            </button>
          </div>
        </div>
      </header>
      <div className="app-body">
        <aside className="app-sidebar" aria-label={t('nav_main_aria')}>
          <p className="app-sidebar-title">{t('nav_sidebar')}</p>
          <nav className="app-side-nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `app-nav-link${isActive ? ' app-nav-link--active' : ''}`
              }
            >
              <span className="app-nav-ico app-nav-ico--home" aria-hidden />
              {t('nav_home')}
            </NavLink>
            <NavLink
              to="/dealers"
              className={({ isActive }) =>
                `app-nav-link${isActive ? ' app-nav-link--active' : ''}`
              }
            >
              <span className="app-nav-ico app-nav-ico--search" aria-hidden />
              {t('nav_dealers')}
            </NavLink>
          </nav>
        </aside>
        <div className="app-main-wrap">
          <main className="app-main">
            <Outlet />
          </main>
        </div>
      </div>
      <footer className="app-footer">
        <div className="app-footer-inner">
          <p
            className="app-footer-text"
            title={t('footer_privacy_title')}
          >
            {t('footer_privacy')}
          </p>
        </div>
      </footer>
    </div>
  )
}
