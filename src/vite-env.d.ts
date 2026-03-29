/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 高德 Web 服务 Key；开发时由 Vite 代理拼接到请求中 */
  readonly VITE_AMAP_KEY?: string
  /** 默认 `/api/amap`（Vite 代理）。直连示例：`https://restapi.amap.com` */
  readonly VITE_AMAP_API_BASE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
