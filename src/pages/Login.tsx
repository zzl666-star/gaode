import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { FIXED_LOGIN } from '../config/fixedAuth'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import './AuthPages.css'
import './Login.css'

export default function Login() {
  const { login, user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) navigate(from, { replace: true })
  }, [user, navigate, from])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const u = username.trim()
    if (!u) {
      setError(t('login_err_user'))
      return
    }
    if (!password) {
      setError(t('login_err_pass'))
      return
    }
    if (u !== FIXED_LOGIN.username || password !== FIXED_LOGIN.password) {
      setError(t('login_err_auth'))
      return
    }
    login(FIXED_LOGIN.username)
    navigate(from, { replace: true })
  }

  return (
    <div className="login-shell">
      <div className="login-lang">
        <LanguageToggle />
      </div>
      <div className="auth-page login-page">
        <div className="auth-card login-card">
          <header className="login-card-head">
            <h1 className="auth-title login-title">{t('login_brand')}</h1>
            <p className="auth-subtitle login-subtitle">{t('login_subtitle')}</p>
          </header>
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error ? (
              <p className="auth-error" role="alert">
                {error}
              </p>
            ) : null}
            <label className="auth-label">
              <span>{t('login_user')}</span>
              <input
                className="auth-input login-input"
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
              />
            </label>
            <label className="auth-label">
              <span>{t('login_pass')}</span>
              <input
                className="auth-input login-input"
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </label>
            <button className="login-submit" type="submit">
              {t('login_submit')}
            </button>
          </form>
          <p className="auth-footer login-footer">
            {t('login_footer')}
            <Link className="auth-link login-link" to="/register">
              {t('login_register')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
