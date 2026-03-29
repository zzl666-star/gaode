import { Link } from 'react-router-dom'
import LanguageToggle from '../components/LanguageToggle'
import { useLanguage } from '../i18n/LanguageContext'
import './AuthPages.css'
import './Register.css'

export default function Register() {
  const { t } = useLanguage()

  return (
    <div className="auth-page register-page">
      <div className="register-lang">
        <LanguageToggle />
      </div>
      <div className="auth-card">
        <h1 className="auth-title">{t('reg_title')}</h1>
        <p className="auth-subtitle">{t('reg_message')}</p>
        <p className="auth-footer auth-footer--tight">
          <Link className="auth-link" to="/login">
            {t('reg_back')}
          </Link>
        </p>
      </div>
    </div>
  )
}
