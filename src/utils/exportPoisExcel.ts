import type { Locale } from '../i18n/messages'
import type { AmapPoi } from '../types/amap'
import { formatPoiTel } from './poiTel'

export async function exportPoisToExcel(
  pois: AmapPoi[],
  filenameHint: { keywords: string; city: string },
  locale: Locale = 'zh',
) {
  const XLSX = await import('xlsx')
  const rows =
    locale === 'en'
      ? pois.map((p) => ({
          Name: p.name,
          Phone: formatPoiTel(p.tel, 'empty'),
          Address: p.address || '',
          Province: p.pname ?? '',
          City: p.cityname ?? '',
          District: p.adname ?? '',
          Type: p.type ?? '',
          Coordinates: p.location ?? '',
          POI_ID: p.id ?? '',
        }))
      : pois.map((p) => ({
          名称: p.name,
          电话: formatPoiTel(p.tel, 'empty'),
          地址: p.address || '',
          省: p.pname ?? '',
          市: p.cityname ?? '',
          区: p.adname ?? '',
          类型: p.type ?? '',
          经纬度: p.location ?? '',
          POI_ID: p.id ?? '',
        }))

  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  const sheetName = locale === 'en' ? 'Results' : '查询结果'
  XLSX.utils.book_append_sheet(wb, ws, sheetName)

  const safe = (s: string) =>
    s.replace(/[/\\?*[\]:]/g, '_').slice(0, 40) || 'export'
  const stamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
  const prefix = locale === 'en' ? 'dealers' : '经销商'
  const name = `${prefix}_${safe(filenameHint.keywords)}_${safe(filenameHint.city)}_${stamp}.xlsx`

  XLSX.writeFile(wb, name)
}
