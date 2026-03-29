import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function amapProxyConfig(amapKey: string) {
  return {
    '/api/amap': {
      target: 'https://restapi.amap.com',
      changeOrigin: true,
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
