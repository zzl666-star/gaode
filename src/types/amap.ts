/** 高德「关键字搜索」POI（extensions=all 时常用字段） */
export type AmapPoi = {
  id?: string
  name?: string
  type?: string
  typecode?: string
  /** 接口多为字符串，偶发非字符串时需在使用处做格式化 */
  tel?: string | number | string[]
  address?: string
  location?: string
  pname?: string
  cityname?: string
  adname?: string
  business_area?: string
  website?: string
}

export type AmapPlaceTextResponse = {
  /** 文档多为字符串 "1"，部分环境下可能为数字 1 */
  status?: string | number
  info?: string
  count?: string | number
  pois?: unknown
}
