import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/server'
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio'
import * as z from 'zod/v4'

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PAGE_SIZE = 25
const MAX_PAGES = 50
/** 单次请求高德接口的超时时间（毫秒） */
const REQUEST_TIMEOUT_MS = 60_000

function loadAmapKey() {
  if (process.env.AMAP_KEY) return process.env.AMAP_KEY
  try {
    const text = readFileSync(path.join(PROJECT_ROOT, '.env'), 'utf8')
    const line = text.split(/\r?\n/).find((l) => /^\s*VITE_AMAP_KEY\s*=/.test(l))
    if (!line) return ''
    const value = line.slice(line.indexOf('=') + 1).trim()
    return value.replace(/^['"]|['"]$/g, '')
  } catch {
    return ''
  }
}

const AMAP_KEY = loadAmapKey()

function formatTel(tel) {
  if (tel == null || tel === '') return ''
  const raw = Array.isArray(tel)
    ? tel.map((x) => String(x)).filter(Boolean).join('；')
    : String(tel)
  return raw.replace(/;/g, '；').trim()
}

function normalizePoi(p) {
  return {
    名称: p.name ?? '',
    电话: formatTel(p.tel),
    地址: p.address ?? '',
    省: p.pname ?? '',
    市: p.cityname ?? '',
    区: p.adname ?? '',
    类型: p.type ?? '',
    经纬度: p.location ?? '',
    POI_ID: p.id ?? '',
  }
}

async function amapRequest(params) {
  if (!AMAP_KEY) {
    throw new Error('未找到高德 Key：请在项目根目录 .env 配置 VITE_AMAP_KEY，或设置环境变量 AMAP_KEY')
  }
  const url = new URL('https://restapi.amap.com/v3/place/text')
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value))
  }
  url.searchParams.set('key', AMAP_KEY)

  let response
  let text
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    text = (await response.text()).replace(/^\uFEFF/, '')
  } catch (err) {
    if (err && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
      throw new Error(`请求高德接口超时（超过 ${REQUEST_TIMEOUT_MS / 1000} 秒），请稍后重试`)
    }
    throw err
  }

  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`高德接口返回的不是 JSON：${text.slice(0, 120)}`)
  }
  if (!response.ok || String(data.status) !== '1') {
    throw new Error(data.info || `高德接口请求失败（HTTP ${response.status}）`)
  }
  return data
}

async function searchPage({ keywords, city, page = 1, offset = PAGE_SIZE }) {
  const kw = keywords.trim()
  const ct = city.trim()
  if (!kw) throw new Error('关键词不能为空')
  if (!ct) throw new Error('城市不能为空')
  const data = await amapRequest({
    keywords: kw,
    city: ct,
    extensions: 'all',
    offset: Math.min(offset, PAGE_SIZE),
    page,
    citylimit: 'true',
  })
  const pois = data.pois
  if (Array.isArray(pois)) return pois
  if (typeof pois === 'string' && pois.trim()) {
    try {
      const parsed = JSON.parse(pois)
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      return []
    }
  }
  return pois && typeof pois === 'object' ? [pois] : []
}

function textResult(value) {
  return { content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] }
}

const server = new McpServer({ name: 'study-amap', version: '1.0.0' })

server.registerTool(
  'search_dealers',
  {
    description: '按关键词和城市搜索经销商/门店 POI，返回单页结果（每页最多 25 条）。适合快速查询少量结果。',
    inputSchema: z.object({
      keywords: z.string().min(1).describe('经销商名称或搜索关键词，例如“比亚迪”'),
      city: z.string().min(1).describe('城市名称，例如“成都”'),
      page: z.number().int().min(1).default(1).describe('页码，从 1 开始'),
      offset: z.number().int().min(1).max(25).default(25).describe('每页条数，最多 25'),
    }),
  },
  async ({ keywords, city, page, offset }) => {
    const pois = await searchPage({ keywords, city, page, offset })
    return textResult({ total: pois.length, page, pois: pois.map(normalizePoi) })
  },
)

server.registerTool(
  'search_all_dealers',
  {
    description: '按关键词和城市分页拉取全部经销商/门店 POI，返回总数和前 20 条预览。需要完整数据请使用 export_dealers_excel。',
    inputSchema: z.object({
      keywords: z.string().min(1).describe('经销商名称或搜索关键词'),
      city: z.string().min(1).describe('城市名称'),
      max_pages: z.number().int().min(1).max(MAX_PAGES).default(20).describe('最多拉取页数，默认 20，上限 50'),
    }),
  },
  async ({ keywords, city, max_pages }) => {
    const all = []
    for (let page = 1; page <= max_pages; page += 1) {
      const batch = await searchPage({ keywords, city, page, offset: PAGE_SIZE })
      all.push(...batch)
      if (batch.length < PAGE_SIZE) break
    }
    return textResult({
      keywords,
      city,
      total: all.length,
      preview: all.slice(0, 20).map(normalizePoi),
      note: all.length > 20 ? `仅展示前 20 条，完整 ${all.length} 条请用 export_dealers_excel 导出` : '',
    })
  },
)

server.registerTool(
  'export_dealers_excel',
  {
    description: '搜索指定关键词和城市的全部经销商 POI，并在 study 项目的 exports 目录下生成 Excel 文件，返回文件路径和总数。',
    inputSchema: z.object({
      keywords: z.string().min(1).describe('经销商名称或搜索关键词'),
      city: z.string().min(1).describe('城市名称'),
      max_pages: z.number().int().min(1).max(MAX_PAGES).default(20).describe('最多拉取页数，默认 20，上限 50'),
      output_dir: z.string().optional().describe('可选输出目录，必须是 study 项目内的相对路径，默认 exports'),
    }),
  },
  async ({ keywords, city, max_pages, output_dir }) => {
    const all = []
    for (let page = 1; page <= max_pages; page += 1) {
      const batch = await searchPage({ keywords, city, page, offset: PAGE_SIZE })
      all.push(...batch)
      if (batch.length < PAGE_SIZE) break
    }

    const relative = (output_dir ?? 'exports').replace(/^[\/\\]+/, '')
    const targetDir = path.resolve(PROJECT_ROOT, relative)
    const rel = path.relative(PROJECT_ROOT, targetDir)
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      throw new Error('输出目录必须位于 study 项目内')
    }

    const rows = all.map(normalizePoi)
    const safe = (s) => s.replace(/[\\/:*?"<>|]/g, '_').slice(0, 40) || 'export'
    const stamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
    const filename = `经销商_${safe(keywords)}_${safe(city)}_${stamp}.xlsx`
    mkdirSync(targetDir, { recursive: true })
    const filePath = path.join(targetDir, filename)

    const XLSX = (await import('xlsx')).default
    const sheet = XLSX.utils.json_to_sheet(rows)
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, '查询结果')
    XLSX.writeFile(book, filePath)

    return textResult({ total: rows.length, file: filePath })
  },
)

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error('[study-amap] MCP server ready')
}

main().catch((error) => {
  console.error('[study-amap] failed to start:', error)
  process.exit(1)
})
