import { useLanguage } from '../i18n/LanguageContext'
import './LanguageToggle.css'

export default function LanguageToggle({
  className = '',
}: {
  className?: string
}) {
  const { locale, setLocale, t } = useLanguage()

  return (
    <div
      className={`lang-toggle ${className}`.trim()}
      role="group"
      aria-label={t('lang_aria')}
    >
      <button
        type="button"
        className={`lang-toggle-btn${locale === 'zh' ? ' is-on' : ''}`}
        onClick={() => setLocale('zh')}
      >
        {t('lang_short_zh')}
      </button>
      <button
        type="button"
        className={`lang-toggle-btn${locale === 'en' ? ' is-on' : ''}`}
        onClick={() => setLocale('en')}
      >
        {t('lang_short_en')}
      </button>
    </div>
  )
}
