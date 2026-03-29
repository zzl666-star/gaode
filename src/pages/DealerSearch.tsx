import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AMAP_PLACE_PAGE_SIZE,
  searchPlaceAllPages,
} from '../services/amapPlaceSearch'
import type { AmapPoi } from '../types/amap'
import { mapAmapErrorMessage } from '../i18n/mapAmapError'
import { useLanguage } from '../i18n/LanguageContext'
import { exportPoisToExcel } from '../utils/exportPoisExcel'
import { formatPoiTel } from '../utils/poiTel'
import './Home.css'

export default function DealerSearch() {
  const { locale, t } = useLanguage()
  const [dealer, setDealer] = useState('')
  const [city, setCity] = useState('')
  const [pois, setPois] = useState<AmapPoi[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [fetchProgress, setFetchProgress] = useState<{
    totalLoaded: number
    lastPage: number
  } | null>(null)
  const [error, setError] = useState('')

  const totalPages = Math.max(1, Math.ceil(pois.length / AMAP_PLACE_PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageStart = (safePage - 1) * AMAP_PLACE_PAGE_SIZE
  const visiblePois = pois.slice(pageStart, pageStart + AMAP_PLACE_PAGE_SIZE)

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages))
  }, [totalPages])

  const handleSearch = useCallback(
    async (e?: FormEvent) => {
      e?.preventDefault()
      setError('')
      setFetchProgress(null)
      setLoading(true)
      setPage(1)
      try {
        const list = await searchPlaceAllPages(dealer, city, {
          onProgress: (info) => setFetchProgress(info),
        })
        setPois(list)
        if (list.length === 0) {
          setError(t('dealer_empty'))
        }
      } catch (err) {
        setPois([])
        const raw =
          err instanceof Error ? err.message : t('dealer_failed')
        setError(mapAmapErrorMessage(raw, locale))
      } finally {
        setLoading(false)
        setFetchProgress(null)
      }
    },
    [dealer, city, locale, t],
  )

  async function handleExport() {
    if (pois.length === 0) return
    await exportPoisToExcel(
      pois,
      {
        keywords: dealer.trim() || t('dealer_search'),
        city: city.trim() || t('dealer_city'),
      },
      locale,
    )
  }

  return (
    <div className="dealer-page">
      <header className="dealer-header">
        <h1 className="dealer-title">{t('dealer_title')}</h1>
        <p className="dealer-subtitle">{t('dealer_subtitle')}</p>
      </header>

      <form className="home-search" onSubmit={handleSearch}>
        <div className="home-fields">
          <label className="home-field">
            <span>{t('dealer_keyword')}</span>
            <input
              className="home-input"
              value={dealer}
              onChange={(e) => setDealer(e.target.value)}
              placeholder={t('dealer_ph_keyword')}
              autoComplete="off"
            />
          </label>
          <label className="home-field">
            <span>{t('dealer_city')}</span>
            <input
              className="home-input"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t('dealer_ph_city')}
              autoComplete="off"
            />
          </label>
        </div>
        <div className="home-actions">
          <button
            type="submit"
            className="home-btn home-btn-primary"
            disabled={loading}
          >
            {loading
              ? fetchProgress
                ? t('dealer_fetching', {
                    loaded: fetchProgress.totalLoaded,
                    page: fetchProgress.lastPage,
                  })
                : t('dealer_searching')
              : t('dealer_search')}
          </button>
          <button
            type="button"
            className="home-btn home-btn-secondary"
            disabled={pois.length === 0 || loading}
            onClick={handleExport}
          >
            {t('dealer_export')}
          </button>
        </div>
      </form>

      {error ? (
        <p className="home-message home-message-error" role="alert">
          {error}
        </p>
      ) : null}

      {pois.length > 0 ? (
        <section className="home-results" aria-live="polite">
          <h2 className="home-results-title">
            {t('dealer_results', {
              total: pois.length,
              size: AMAP_PLACE_PAGE_SIZE,
            })}
          </h2>
          <div
            className="home-pagination"
            role="navigation"
            aria-label={t('dealer_pager_aria')}
          >
            <button
              type="button"
              className="home-page-btn"
              disabled={safePage <= 1}
              onClick={() => setPage(1)}
            >
              {t('dealer_first')}
            </button>
            <button
              type="button"
              className="home-page-btn"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {t('dealer_prev')}
            </button>
            <span className="home-page-info">
              {t('dealer_page', { current: safePage, total: totalPages })}
            </span>
            <button
              type="button"
              className="home-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              {t('dealer_next')}
            </button>
            <button
              type="button"
              className="home-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => setPage(totalPages)}
            >
              {t('dealer_last')}
            </button>
          </div>
          <div className="home-table-wrap">
            <table className="home-table">
              <thead>
                <tr>
                  <th>{t('dealer_col_name')}</th>
                  <th>{t('dealer_col_tel')}</th>
                  <th>{t('dealer_col_addr')}</th>
                  <th>{t('dealer_col_prov')}</th>
                  <th>{t('dealer_col_city')}</th>
                  <th>{t('dealer_col_dist')}</th>
                  <th>{t('dealer_col_type')}</th>
                </tr>
              </thead>
              <tbody>
                {visiblePois.map((p, i) => {
                  const globalIndex = pageStart + i
                  const rowKey =
                    p.id != null && p.id !== ''
                      ? `${globalIndex}-${String(p.id)}`
                      : `poi-${globalIndex}`
                  return (
                    <tr key={rowKey}>
                      <td className="home-td-name">{p.name ?? '—'}</td>
                      <td className="home-td-tel">
                        {formatPoiTel(p.tel)}
                      </td>
                      <td>{p.address || '—'}</td>
                      <td>{p.pname ?? '—'}</td>
                      <td>{p.cityname ?? '—'}</td>
                      <td>{p.adname ?? '—'}</td>
                      <td className="home-td-type">{p.type ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  )
}
