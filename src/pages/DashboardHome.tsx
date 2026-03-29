import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import './DashboardHome.css'

function formatSystemTime(d: Date, locale: 'zh' | 'en') {
  const loc = locale === 'zh' ? 'zh-CN' : 'en-US'
  return d.toLocaleString(loc, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export default function DashboardHome() {
  const { user } = useAuth()
  const { locale, t } = useLanguage()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="dash">
      <div className="dash-hero">
        <p className="dash-kicker">{t('dash_kicker')}</p>
        <h1 className="dash-title">{t('dash_title')}</h1>
        <p className="dash-lead">
          {t('dash_welcome')}
          <strong className="dash-name">{user}</strong>
          {locale === 'zh' ? '！' : ' '}
          {t('dash_time')}
          <time className="dash-time" dateTime={now.toISOString()}>
            {formatSystemTime(now, locale)}
          </time>
        </p>
      </div>

      <div className="dash-cards">
        <Link to="/dealers" className="dash-card dash-card--primary">
          <span className="dash-card-badge">{t('dash_badge')}</span>
          <h2 className="dash-card-title">{t('dash_dealer_title')}</h2>
          <p className="dash-card-desc">{t('dash_dealer_desc')}</p>
          <span className="dash-card-cta">{t('dash_dealer_cta')}</span>
        </Link>
        <div className="dash-card dash-card--muted">
          <h2 className="dash-card-title">{t('dash_sys_title')}</h2>
          <p className="dash-card-desc">{t('dash_sys_desc')}</p>
        </div>
      </div>
    </div>
  )
}
