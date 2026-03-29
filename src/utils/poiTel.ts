/** 高德 POI 的 tel 可能是字符串、空、或多段分号分隔；兼容异常类型避免 .replace 报错 */
export function formatPoiTel(
  tel: unknown,
  empty: 'dash' | 'empty' = 'dash',
): string {
  if (tel == null || tel === '') {
    return empty === 'dash' ? '—' : ''
  }
  const s = Array.isArray(tel)
    ? tel.map((x) => String(x)).filter(Boolean).join('；')
    : String(tel)
  const out = s.replace(/;/g, '；').trim()
  if (!out) return empty === 'dash' ? '—' : ''
  return out
}
