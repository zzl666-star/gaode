export type Locale = 'zh' | 'en'

const STORAGE_KEY = 'study_locale'

export function readStoredLocale(): Locale {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'en' || v === 'zh') return v
  } catch {
    /* ignore */
  }
  return 'zh'
}

export function writeStoredLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    /* ignore */
  }
}

export const zh = {
  lang_short_zh: '中文',
  lang_short_en: 'EN',
  lang_aria: '切换语言',

  app_brand: '成都市春秋茶叶',
  nav_sidebar: '功能菜单',
  nav_main_aria: '主导航',
  nav_home: '首页',
  nav_dealers: '经销商查询',
  user_logout: '退出登录',

  footer_privacy: '隐私说明：本系统仅供内部使用；登录仅存于本机浏览器；地图检索与导出请遵守法律法规及地图服务商协议。',
  footer_privacy_title:
    '本系统仅供内部使用。登录信息以本地存储方式保存在当前浏览器。经销商查询通过第三方地图服务检索公开 POI，请遵守法律法规及地图服务商用户协议，勿超范围使用。',

  dash_kicker: '工作台',
  dash_title: '欢迎回来',
  dash_welcome: '欢迎，',
  dash_time: '当前系统时间：',
  dash_badge: '常用功能',
  dash_dealer_title: '经销商查询',
  dash_dealer_desc:
    '按经销商名称与城市检索高德 POI，支持分页浏览与导出 Excel。',
  dash_dealer_cta: '进入查询 →',
  dash_sys_title: '系统说明',
  dash_sys_desc:
    '左侧菜单可在「首页」与「经销商查询」之间切换。请在高德 Key 配置完成后使用地图检索功能。',

  dealer_title: '经销商查询',
  dealer_subtitle:
    '输入经销商名称（或关键词）与城市，通过高德地图关键字搜索获取 POI 信息，并支持导出为 Excel。',
  dealer_keyword: '经销商名称 / 关键词',
  dealer_city: '城市',
  dealer_ph_keyword: '例如：峨眉雪芽',
  dealer_ph_city: '例如：成都',
  dealer_search: '查询',
  dealer_searching: '查询中…',
  dealer_fetching: '拉取中…（已 {loaded} 条，第 {page} 页）',
  dealer_export: '导出 Excel',
  dealer_empty: '未查询到结果，可尝试更换关键词或城市。',
  dealer_failed: '查询失败',
  dealer_results:
    '查询结果（共 {total} 条，每页 {size} 条；导出 Excel 包含全部 {total} 条）',
  dealer_pager_aria: '分页',
  dealer_first: '首页',
  dealer_prev: '上一页',
  dealer_page: '第 {current} / {total} 页',
  dealer_next: '下一页',
  dealer_last: '末页',
  dealer_col_name: '名称',
  dealer_col_tel: '电话',
  dealer_col_addr: '地址',
  dealer_col_prov: '省',
  dealer_col_city: '市',
  dealer_col_dist: '区',
  dealer_col_type: '类型',

  login_brand: '成都春秋茶叶',
  login_subtitle: '使用管理员账号登录',
  login_user: '账号',
  login_pass: '密码',
  login_submit: '登录',
  login_footer: '还没有账号？',
  login_register: '注册说明',
  login_err_user: '请输入账号',
  login_err_pass: '请输入密码',
  login_err_auth: '账号或密码错误',

  reg_title: '注册',
  reg_message:
    '当前系统未开放自助注册，请使用管理员账号在登录页登录。',
  reg_back: '返回登录',

  amap_need_kw: '请输入经销商名称或关键词',
  amap_need_city: '请输入城市',
  amap_need_key:
    '直连高德需配置环境变量 VITE_AMAP_KEY，建议使用默认代理方式在 .env 中配置 VITE_AMAP_KEY',
  amap_html:
    '收到的是网页而不是接口数据。请确认：1) 已在项目根目录 .env 中配置 VITE_AMAP_KEY；2) 执行 npm run dev 或 npm run preview 启动（不要直接双击打开 dist 里的 html）；3) 修改 .env 后需重启开发服务器。',
  amap_bad_json: '接口返回内容无法解析为 JSON，请检查网络或代理配置。',
  amap_network: '网络错误 {status}',
  amap_hint_key: '（请检查 VITE_AMAP_KEY 是否为高德「Web服务」Key 且已启用）',
  amap_fail: '高德接口返回异常',
} as const

const en: Record<keyof typeof zh, string> = {
  lang_short_zh: '中文',
  lang_short_en: 'EN',
  lang_aria: 'Switch language',

  app_brand: 'Chengdu Chunqiu Tea',
  nav_sidebar: 'Menu',
  nav_main_aria: 'Main navigation',
  nav_home: 'Home',
  nav_dealers: 'Dealer search',
  user_logout: 'Log out',

  footer_privacy:
    'Privacy: For internal use only; login stays in this browser; map search & export must comply with laws and map provider terms.',
  footer_privacy_title:
    'For internal use only. Login is stored locally in this browser. Dealer search uses a third-party map API for public POIs; comply with laws and the provider’s terms. Do not use beyond authorization.',

  dash_kicker: 'Workspace',
  dash_title: 'Welcome back',
  dash_welcome: 'Welcome, ',
  dash_time: 'System time: ',
  dash_badge: 'Shortcuts',
  dash_dealer_title: 'Dealer search',
  dash_dealer_desc:
    'Search Amap POIs by dealer name and city, paginate, and export to Excel.',
  dash_dealer_cta: 'Open search →',
  dash_sys_title: 'About',
  dash_sys_desc:
    'Use the left menu to switch between Home and Dealer search. Configure the Amap key before using map search.',

  dealer_title: 'Dealer search',
  dealer_subtitle:
    'Enter dealer name (or keyword) and city to query Amap POIs and export to Excel.',
  dealer_keyword: 'Dealer / keyword',
  dealer_city: 'City',
  dealer_ph_keyword: 'e.g. brand name',
  dealer_ph_city: 'e.g. Chengdu',
  dealer_search: 'Search',
  dealer_searching: 'Searching…',
  dealer_fetching: 'Loading… ({loaded} rows, page {page})',
  dealer_export: 'Export Excel',
  dealer_empty: 'No results. Try another keyword or city.',
  dealer_failed: 'Search failed',
  dealer_results:
    'Results ({total} total, {size} per page; export includes all {total})',
  dealer_pager_aria: 'Pagination',
  dealer_first: 'First',
  dealer_prev: 'Previous',
  dealer_page: 'Page {current} / {total}',
  dealer_next: 'Next',
  dealer_last: 'Last',
  dealer_col_name: 'Name',
  dealer_col_tel: 'Phone',
  dealer_col_addr: 'Address',
  dealer_col_prov: 'Province',
  dealer_col_city: 'City',
  dealer_col_dist: 'District',
  dealer_col_type: 'Type',

  login_brand: 'Chunqiu Tea · Chengdu',
  login_subtitle: 'Sign in with administrator account',
  login_user: 'Username',
  login_pass: 'Password',
  login_submit: 'Sign in',
  login_footer: 'No account?',
  login_register: 'Registration info',
  login_err_user: 'Please enter username',
  login_err_pass: 'Please enter password',
  login_err_auth: 'Invalid username or password',

  reg_title: 'Register',
  reg_message:
    'Self-service registration is disabled. Please sign in on the login page with the admin account.',
  reg_back: 'Back to login',

  amap_need_kw: 'Please enter dealer name or keyword',
  amap_need_city: 'Please enter city',
  amap_need_key:
    'Set VITE_AMAP_KEY in .env for direct API access, or use the dev proxy (recommended).',
  amap_html:
    'Received HTML instead of API data. Check VITE_AMAP_KEY in .env, run via npm run dev / npm run preview, and restart after changing .env.',
  amap_bad_json: 'Response is not valid JSON. Check network or proxy.',
  amap_network: 'Network error {status}',
  amap_hint_key:
    ' (Check that VITE_AMAP_KEY is a Web Service key and enabled.)',
  amap_fail: 'Map API returned an error',
}

export type MessageKey = keyof typeof zh

export function pickMessages(locale: Locale) {
  return locale === 'en' ? en : zh
}

export function translateParams(
  template: string,
  params?: Record<string, string | number>,
) {
  if (!params) return template
  let s = template
  for (const [k, v] of Object.entries(params)) {
    s = s.split(`{${k}}`).join(String(v))
  }
  return s
}
