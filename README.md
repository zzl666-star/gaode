# 高德经销商 / 门店查询系统

基于高德地图 POI 搜索的经销商（门店）查询工具：登录后按「关键词 + 城市」检索门店，支持翻页浏览与导出 Excel；仓库内的 `mcp-server/` 还提供了一套 MCP Server，把同样的查询能力开放给 AI 客户端。

## 功能特性

- **门店搜索**：按关键词（如「比亚迪」）+ 城市查询高德 POI，限定城市（`citylimit`），单页 25 条，可翻页或一次拉取全部
- **导出 Excel**：查询结果可导出为 `.xlsx`，字段为 名称 / 电话 / 地址 / 省 / 市 / 区 / 类型 / 经纬度 / POI_ID
- **中英双语**：界面文案与导出表头均支持中文 / English 切换
- **登录保护**：未登录访问业务页面会跳转到 `/login`
- **MCP Server**：3 个工具，支持 AI 客户端按关键词 + 城市搜索门店或直接导出 Excel

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | React 19 + TypeScript 5.9 + Vite 8 + React Router 7 |
| 样式 | 原生 CSS |
| Excel | xlsx（SheetJS） |
| 数据源 | 高德开放平台 Web 服务 API `v3/place/text` |
| MCP | @modelcontextprotocol/server + zod |
| 规范 | ESLint 9 + typescript-eslint |

## 目录结构

```
.
├─ src/
│  ├─ pages/         页面：Login、Register、DashboardHome、DealerSearch
│  ├─ components/    通用组件：AppLayout、ProtectedRoute、LanguageToggle
│  ├─ context/       AuthContext（登录态，存 localStorage）
│  ├─ services/      amapPlaceSearch.ts —— 高德 POI 搜索封装（单页 / 全量翻页）
│  ├─ utils/         exportPoisExcel.ts（导出 Excel）、poiTel.ts（电话格式化）
│  ├─ i18n/          中英文案 messages.ts、语言上下文、高德错误信息翻译
│  ├─ config/        fixedAuth.ts —— 内置演示账号
│  ├─ types/         高德接口与 POI 类型定义
│  └─ App.tsx        路由表
├─ mcp-server/       独立 MCP Server（server.mjs）
├─ vite.config.ts    开发 / 预览代理：/api/amap → https://restapi.amap.com
├─ .env.example      环境变量示例
└─ 启动项目.bat      Windows 一键启动脚本
```

## 快速开始

环境要求：Node.js 18+（建议 20+）。

### 1. 准备高德 Key

到 [高德开放平台控制台](https://console.amap.com/dev/key/app) → 应用管理 → 添加 Key，**服务平台必须选「Web服务」**。

### 2. 配置环境变量

```bash
cp .env.example .env        # Windows: copy .env.example .env
```

编辑 `.env`：

```ini
VITE_AMAP_KEY=你的高德Web服务Key
# 可选：默认走 Vite 代理 /api/amap；如需直连高德再打开下面这行（可能受浏览器 CORS 限制）
# VITE_AMAP_API_BASE=https://restapi.amap.com
```

### 3. 启动

```bash
npm install
npm run dev            # 打开 http://localhost:5173
```

Windows 也可以直接双击 `启动项目.bat`，脚本会自动安装依赖并启动开发服务器。

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器（带 `/api/amap` 代理） |
| `npm run build` | `tsc -b` 类型检查 + 打包到 `dist/` |
| `npm run preview` | 预览构建产物（同样带 `/api/amap` 代理） |
| `npm run lint` | ESLint 检查 |

### 4. 登录

当前为演示阶段：使用前端内置账号（见 `src/config/fixedAuth.ts`），登录态存在浏览器 `localStorage`；注册页只有前端校验，**没有服务端鉴权**。

## 关于高德 Key 与代理

- `npm run dev` / `npm run preview` 时，前端请求 `/api/amap/v3/place/text?...`，由 `vite.config.ts` 代理到 `https://restapi.amap.com` 并**在服务端注入 `VITE_AMAP_KEY`**，Key 不会出现在浏览器请求中。
- 生产部署（nginx / 静态托管）不会自带该代理：需要自己把 `/api/amap` 转发到高德并注入 Key；或者配置 `VITE_AMAP_API_BASE` 直连（此时 Key 会暴露在前端，且可能被 CORS 拦截）。
- 不要直接用浏览器打开 `dist/index.html`，SPA 路由与接口请求都会失效。
- 修改 `.env` 后必须重启开发服务器。

## MCP Server

`mcp-server/` 是基于 stdio 的 MCP 服务，把同样的高德搜索能力提供给 AI 客户端。

```bash
cd mcp-server
npm install
node server.mjs
```

Key 读取顺序：环境变量 `AMAP_KEY` → 项目根目录 `.env` 中的 `VITE_AMAP_KEY`。

在支持 MCP 的客户端中注册（路径按本机实际情况修改）：

```json
{
  "mcpServers": {
    "study-amap": {
      "command": "node",
      "args": ["D:/path/to/gaode/mcp-server/server.mjs"]
    }
  }
}
```

提供的工具：

| 工具 | 作用 |
| --- | --- |
| `search_dealers` | 按关键词 + 城市查单页 POI（每页最多 25 条），适合快速查少量结果 |
| `search_all_dealers` | 自动翻页拉取全部 POI，返回总数与前 20 条预览（`max_pages` 默认 20，上限 50） |
| `export_dealers_excel` | 拉取全部结果并生成 Excel，默认输出到项目内 `exports/`，返回文件路径与总数 |

导出目录被限制在项目内，越界路径会被拒绝。

## 常见问题

**提示「收到的是网页而不是接口数据」**
请求打到了 `index.html` 而非接口。请检查：`.env` 中已配置 `VITE_AMAP_KEY`；用 `npm run dev` 或 `npm run preview` 启动；改过 `.env` 后已重启服务。

**提示 `INVALID_USER_KEY`**
Key 不是「Web服务」类型、未启用，或填写有误。

**为什么结果限定在一个城市？**
搜索固定带 `citylimit=true`，只返回指定城市的 POI，避免结果散落全国。

**为什么每页最多 25 条？**
高德关键字搜索接口 `offset` 上限为 25；需要更多数据时靠翻页（前端 `searchPlaceAllPages`）。

## 已知限制 / 待办

- 鉴权为纯前端演示实现，生产环境需改为服务端登录与会话校验
- 注册未接后端，不会持久化账号
- `.env.example` 中曾提交过真实高德 Key，建议到高德控制台重置该 Key，并改为占位符
