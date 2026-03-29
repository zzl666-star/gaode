import { type Locale, pickMessages, translateParams } from './messages'

/** 将本项目抛出的中文错误映射为英文；后缀「（请检查 VITE_AMAP_KEY…」替换为英文说明 */
export function mapAmapErrorMessage(message: string, locale: Locale): string {
  if (locale === 'zh') return message

  const z = pickMessages('zh')
  const e = pickMessages('en')

  const exact: [string, string][] = [
    [z.amap_need_kw, e.amap_need_kw],
    [z.amap_need_city, e.amap_need_city],
    [z.amap_need_key, e.amap_need_key],
    [z.amap_html, e.amap_html],
    [z.amap_bad_json, e.amap_bad_json],
  ]

  for (const [from, to] of exact) {
    if (message === from) return to
  }

  const netPrefix = '网络错误 '
  if (message.startsWith(netPrefix)) {
    const status = message.slice(netPrefix.length).trim()
    return translateParams(e.amap_network, { status })
  }

  if (/（请检查 VITE_AMAP_KEY/.test(message)) {
    return message.replace(/\s*（请检查 VITE_AMAP_KEY[\s\S]*$/, e.amap_hint_key)
  }

  return message
}
