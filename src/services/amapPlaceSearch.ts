import type { AmapPlaceTextResponse, AmapPoi } from '../types/amap'

function stripBom(s: string) {
  return s.replace(/^\uFEFF/, '')
}

function isAmapOk(status: unknown) {
  return status === 1 || status === '1'
}

/** 高德关键字搜索单页条数上限为 25，与列表分页一致 */
export const AMAP_PLACE_PAGE_SIZE = 25

/** 防止异常死循环；高德实际可返回总条数有上限，一般远小于该值 */
const DEFAULT_MAX_PAGES = 100

/** 单次请求高德接口的超时时间（毫秒） */
export const AMAP_REQUEST_TIMEOUT_MS = 60_000

function normalizePois(raw: unknown): AmapPoi[] {
  if (raw == null) return []
  if (Array.isArray(raw)) return raw as AmapPoi[]
  if (typeof raw === 'object') return [raw as AmapPoi]
  if (typeof raw === 'string') {
    const t = raw.trim()
    if (!t) return []
    try {
      return normalizePois(JSON.parse(t) as unknown)
    } catch {
      return []
    }
  }
  return []
}

/**
 * 开发/预览：请求走 Vite 代理 `/api/amap`，key 在服务端拼接（见 vite.config）。
 * 直连：设置 VITE_AMAP_API_BASE=https://restapi.amap.com 并配置 VITE_AMAP_KEY（可能受浏览器 CORS 限制）。
 */
export async function searchPlaceByKeyword(
  keywords: string,
  city: string,
  options?: { page?: number; offset?: number },
): Promise<AmapPoi[]> {
  const kw = keywords.trim()
  const ct = city.trim()
  if (!kw) throw new Error('请输入经销商名称或关键词')
  if (!ct) throw new Error('请输入城市')

  const page = options?.page ?? 1
  const offset = Math.min(options?.offset ?? 25, 25)

  const params = new URLSearchParams({
    keywords: kw,
    city: ct,
    extensions: 'all',
    offset: String(offset),
    page: String(page),
    citylimit: 'true',
  })

  const base =
    import.meta.env.VITE_AMAP_API_BASE?.replace(/\/$/, '') ?? '/api/amap'
  const isAbsolute = /^https?:\/\//i.test(base)
  let url = `${base}/v3/place/text?${params.toString()}`
  if (isAbsolute) {
    const key = import.meta.env.VITE_AMAP_KEY
    if (!key) {
      throw new Error(
        '直连高德需配置环境变量 VITE_AMAP_KEY，建议使用默认代理方式在 .env 中配置 VITE_AMAP_KEY',
      )
    }
    url += `&key=${encodeURIComponent(key)}`
  }

  const controller = new AbortController()
  const timer = setTimeout(
    () => controller.abort(),
    AMAP_REQUEST_TIMEOUT_MS,
  )

  let res: Response
  let raw: string
  try {
    res = await fetch(url, { signal: controller.signal })
    raw = stripBom(await res.text())
  } catch (err) {
    if (controller.signal.aborted) {
      throw new Error(
        `请求高德接口超时（超过 ${AMAP_REQUEST_TIMEOUT_MS / 1000} 秒），请检查网络或稍后重试。`,
      )
    }
    throw err
  } finally {
    clearTimeout(timer)
  }

  const trimmed = raw.trimStart()

  let data: AmapPlaceTextResponse
  try {
    data = JSON.parse(raw) as AmapPlaceTextResponse
  } catch {
    if (trimmed.startsWith('<!') || trimmed.toLowerCase().startsWith('<!doctype')) {
      throw new Error(
        '收到的是网页而不是接口数据。请确认：1) 已在项目根目录 .env 中配置 VITE_AMAP_KEY；2) 执行 npm run dev 或 npm run preview 启动（不要直接双击打开 dist 里的 html）；3) 修改 .env 后需重启开发服务器。',
      )
    }
    throw new Error('接口返回内容无法解析为 JSON，请检查网络或代理配置。')
  }

  if (!res.ok) {
    throw new Error(data.info || `网络错误 ${res.status}`)
  }

  if (!isAmapOk(data.status)) {
    const info = data.info ?? '高德接口返回异常'
    const hint =
      data.info === 'INVALID_USER_KEY' || /key|KEY|用户/i.test(String(info))
        ? '（请检查 VITE_AMAP_KEY 是否为高德「Web服务」Key 且已启用）'
        : ''
    throw new Error(info + hint)
  }

  return normalizePois(data.pois)
}

/**
 * 按页拉取当前关键词下的全部 POI（每页 {@link AMAP_PLACE_PAGE_SIZE} 条），直到某一页不足一页或达到 maxPages。
 */
export async function searchPlaceAllPages(
  keywords: string,
  city: string,
  options?: {
    maxPages?: number
    onProgress?: (info: { totalLoaded: number; lastPage: number }) => void
  },
): Promise<AmapPoi[]> {
  const maxPages = options?.maxPages ?? DEFAULT_MAX_PAGES
  const pageSize = AMAP_PLACE_PAGE_SIZE
  const all: AmapPoi[] = []

  for (let page = 1; page <= maxPages; page++) {
    const batch = await searchPlaceByKeyword(keywords, city, {
      page,
      offset: pageSize,
    })
    all.push(...batch)
    options?.onProgress?.({ totalLoaded: all.length, lastPage: page })
    if (batch.length < pageSize) break
  }

  return all
}
