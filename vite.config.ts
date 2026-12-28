import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/** 代理转发到高德的超时时间（毫秒） */
const AMAP_PROXY_TIMEOUT_MS = 60_000

function amapProxyConfig(amapKey: string) {
  return {
    '/api/amap': {
      target: 'https://restapi.amap.com',
      changeOrigin: true,
      timeout: AMAP_PROXY_TIMEOUT_MS,
      proxyTimeout: AMAP_PROXY_TIMEOUT_MS,
      rewrite(path: string) {
        const u = new URL(path, 'http://localhost')
        const pathname = u.pathname.replace(/^\/api\/amap/, '') || '/'
        u.searchParams.set('key', amapKey)
        return `${pathname}?${u.searchParams.toString()}`
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const amapKey = env.VITE_AMAP_KEY || ''

  // 始终注册代理：未配置 Key 时请求仍会转发到高德并返回 JSON 错误信息；
  // 若完全不注册代理，/api/amap 会落到 SPA 回退得到 index.html，导致 JSON 解析报错。
  return {
    plugins: [react()],
    server: {
      proxy: amapProxyConfig(amapKey),
    },
    preview: {
      proxy: amapProxyConfig(amapKey),
    },
  }
})
