import {
  CruiseActivityPageApi,
  CruiseAgentApi,
  CruiseBannerApi,
  CruiseHomeEntryApi,
  CruiseHotRouteApi,
  CruiseMemberPlanApi,
  CruiseNavigationTargetApi,
  CruiseOrderApi,
  CruiseDestinationApi,
  CruisePortApi,
  CruiseRefundApi,
  CruiseRouteApi,
  CruiseScheduleApi,
  CruiseScheduleCabinApi,
  CruiseShipApi,
  type CruisePageReqVO
} from '@/api/cruise'
import { toDataURL } from 'qrcode'
import {
  commonStatusOptions,
  commissionStatusOptions,
  filterEmptyParams,
  formatMoney,
  orderStatusOptions,
  refundStatusOptions,
  yesNoOptions,
  type CruiseStatusType
} from './utils'

export type CruisePageKey =
  | 'ship'
  | 'portDestination'
  | 'route'
  | 'schedule'
  | 'scheduleCabin'
  | 'homeConfig'
  | 'homeBanner'
  | 'navigationTarget'
  | 'activityPage'
  | 'hotRoute'
  | 'orderConfirm'
  | 'refund'
  | 'memberPlan'
  | 'agentList'
  | 'agentQrCode'
  | 'agentCommissionRule'
  | 'agentReconciliation'
  | 'agentSettlement'
  | 'productPublish'
  | 'productInventory'

export interface CruiseOption {
  label: string
  value: string | number | boolean
  meta?: Record<string, any>
}

export interface CruiseField {
  prop: string
  label: string
  type?:
    | 'input'
    | 'select'
    | 'number'
    | 'date'
    | 'datetime'
    | 'daterange'
    | 'textarea'
    | 'switch'
    | 'uploadImage'
    | 'uploadImages'
    | 'itineraryDays'
  unit?: 'yuan'
  placeholder?: string
  remark?: string | ((ctx: CruiseFieldContext) => string)
  options?: CruiseOption[]
  optionsApi?: () => Promise<CruiseOption[]>
  required?: boolean | ((ctx: CruiseFieldContext) => boolean)
  disabled?: boolean | ((ctx: CruiseFieldContext) => boolean)
  span?: number
  limit?: number
  width?: string
  height?: string
  defaultValue?: any
  valueFrom?: (row: Record<string, any>) => any
  show?: (ctx: CruiseFieldContext) => boolean
  onChange?: (ctx: {
    value: any
    option?: CruiseOption
    options: CruiseOption[]
    queryParams: Record<string, any>
    formData: Record<string, any>
  }) => void
}

export interface CruiseColumn {
  prop: string
  label: string
  width?: number
  minWidth?: number
  type?: 'text' | 'status' | 'money' | 'date' | 'percent' | 'boolean' | 'image' | 'textarea'
  statusType?: CruiseStatusType
}

export interface CruiseActionContext {
  row: Record<string, any>
  queryParams: Record<string, any>
}

export interface CruiseFieldContext {
  queryParams: Record<string, any>
  formData: Record<string, any>
}

export interface CruiseAction {
  label: string
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  permission: string | ((ctx: CruiseActionContext) => string)
  successText?: string
  confirmText?: string
  fields?: CruiseField[]
  api?: (
    row: Record<string, any>,
    data: Record<string, any>,
    queryParams: Record<string, any>
  ) => Promise<any>
  route?: (ctx: CruiseActionContext) => string | Record<string, any>
  visible?: (ctx: CruiseActionContext) => boolean
}

export interface CruiseCrudApi {
  create?: (data: any) => Promise<any>
  update?: (data: any) => Promise<any>
  updateStatus?: (id: number, status: string | number) => Promise<any>
  delete?: (id: number) => Promise<any>
  get?: (id: number) => Promise<any>
  getPage?: (params: CruisePageReqVO) => Promise<any>
  getList?: (params?: any) => Promise<any>
}

export interface CruisePageConfig {
  title: string
  subtitle: string
  interfaceTag?: {
    label: string
    type?: 'primary' | 'success' | 'warning' | 'info' | 'danger'
  }
  permissionPrefix:
    | string
    | ((queryParams: Record<string, any>, row?: Record<string, any>) => string)
  rowKey: string
  addButtonText?: string
  readonly?: boolean
  searchFields: CruiseField[]
  formFields: CruiseField[]
  columns: CruiseColumn[]
  operationWidth?: number
  api: CruiseCrudApi | ((queryParams: Record<string, any>) => CruiseCrudApi)
  defaultQuery?: Record<string, any>
  buildQueryParams?: (queryParams: Record<string, any>) => Record<string, any>
  normalizeRow?: (row: Record<string, any>, queryParams: Record<string, any>) => Record<string, any>
  buildSubmitData?: (
    formData: Record<string, any>,
    mode: 'create' | 'update',
    queryParams: Record<string, any>
  ) => Record<string, any> | Record<string, any>[]
  getSubmitApi?: (
    data: Record<string, any>,
    mode: 'create' | 'update',
    queryParams: Record<string, any>,
    formData: Record<string, any>
  ) => CruiseCrudApi
  canCreate?: (queryParams: Record<string, any>) => boolean
  canUpdate?: (row: Record<string, any>, queryParams: Record<string, any>) => boolean
  canDelete?: (row: Record<string, any>, queryParams: Record<string, any>) => boolean
  actions?: CruiseAction[]
  batchActions?: CruiseAction[]
  statCards?: Array<{ label: string; prop: string; suffix?: string }>
}

const clean = (params: Record<string, any>) => filterEmptyParams(params)

const priceHierarchyRemark = '价格层级约束：航线价格一定低于航期价格，航期价格一定低于舱型价格。'

const normalizeScenePart = (value: unknown) =>
  String(value ?? '')
    .trim()
    .replace(/[^A-Za-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')

const buildAgentScene = (row?: Record<string, any>) => {
  const suffix = Date.now().toString(36).toUpperCase()
  const seed = normalizeScenePart(row?.code || row?.id || 'cruise')
  const maxSeedLength = 64 - 'agent__'.length - suffix.length
  return `agent_${seed.slice(0, Math.max(1, maxSeedLength))}_${suffix}`
}

const generateAgentQrCode = async (row: Record<string, any>) => {
  const scene = buildAgentScene(row)
  const pagePath = `/pages/cruise/home?agentId=${row.id}&scene=${scene}`
  const qrcodeUrl = await toDataURL(pagePath, {
    width: 220,
    margin: 1,
    errorCorrectionLevel: 'M'
  })
  return CruiseAgentApi.createQrCode({
    agentId: row.id,
    scene,
    pagePath,
    qrcodeUrl
  })
}

const downloadAgentQrCode = async (row: Record<string, any>) => {
  if (!row.qrcodeUrl || typeof document === 'undefined') return
  const fileSeed = normalizeScenePart(row.code || row.name || row.id || 'agent')
  const link = document.createElement('a')
  link.href = row.qrcodeUrl
  link.download = `${fileSeed || 'agent'}_推广二维码.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const excelText = (value: any) => {
  const text = value === undefined || value === null || value === '' ? '-' : String(value)
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const downloadExcelFile = (filename: string, tableHtml: string) => {
  if (typeof document === 'undefined') return
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`
  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const commissionStatusLabel = (status: any) =>
  commissionStatusOptions.find((item) => String(item.value) === String(status))?.label || status || '-'

const exportReconciliationExcel = async (row: Record<string, any>) => {
  const selectedRows = Array.isArray(row.selectedRows) ? row.selectedRows : []
  if (!selectedRows.length) return
  const columns = [
    ['orderNo', '订单号'],
    ['orderTypeLabel', '订单类型'],
    ['cabinNameSnapshot', '仓型名称'],
    ['orderCreateTime', '下单时间'],
    ['orderCompleteTime', '完成时间'],
    ['userId', '用户ID'],
    ['userName', '用户名'],
    ['agentCode', '代理商编码'],
    ['agentName', '代理商名称'],
    ['commissionRuleLabel', '佣金规则'],
    ['recordNo', '佣金记录号'],
    ['orderAmount', '订单金额'],
    ['commissionAmount', '佣金金额'],
    ['status', '佣金状态'],
    ['generatedTime', '生成时间']
  ]
  const cellValue = (item: Record<string, any>, key: string) => {
    if (key === 'orderAmount' || key === 'commissionAmount') return formatMoney(item[key])
    if (key === 'status') return commissionStatusLabel(item[key])
    return item[key]
  }
  const headerHtml = columns.map(([, label]) => `<th>${excelText(label)}</th>`).join('')
  const rowsHtml = selectedRows
    .map(
      (item) =>
        `<tr>${columns
          .map(([key]) => `<td style="mso-number-format:'\\@';">${excelText(cellValue(item, key))}</td>`)
          .join('')}</tr>`
    )
    .join('')
  const totalOrderAmount = selectedRows.reduce((sum, item) => sum + Number(item.orderAmount || 0), 0)
  const totalCommissionAmount = selectedRows.reduce(
    (sum, item) => sum + Number(item.commissionAmount || 0),
    0
  )
  const totalHtml = `<tr><td>合计</td><td colspan="10">共 ${selectedRows.length} 条</td><td>${excelText(
    formatMoney(totalOrderAmount)
  )}</td><td>${excelText(formatMoney(totalCommissionAmount))}</td><td></td><td></td></tr>`
  const tableHtml = `<table border="1"><thead><tr>${headerHtml}</tr></thead><tbody>${rowsHtml}${totalHtml}</tbody></table>`
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, '')
    .slice(0, 14)
  downloadExcelFile(`对账单_${timestamp}.xls`, tableHtml)
}

const normalizeImageUrls = (value: any): string[] => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return []
    if (text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text)
        return Array.isArray(parsed)
          ? parsed.map((item) => String(item).trim()).filter(Boolean)
          : []
      } catch {
        return []
      }
    }
    return text
      .split(/[,\uFF0C]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

const normalizeTagText = (value: any) => {
  if (Array.isArray(value)) return value.filter(Boolean).join('，')
  return String(value || '').trim()
}

interface RouteItineraryDay {
  day: number
  imageUrl: string
  content: string
}

const createRouteItineraryDay = (day: number, imageUrl = '', content = ''): RouteItineraryDay => ({
  day,
  imageUrl,
  content
})

const createDefaultRouteItineraryDays = () => [
  createRouteItineraryDay(1),
  createRouteItineraryDay(2)
]

const parseRouteDayNumber = (value: unknown, fallback: number) => {
  const text = String(value ?? '').trim()
  if (/^\d+$/.test(text)) {
    return Number(text)
  }
  const chineseNumbers: Record<string, number> = {
    一: 1,
    二: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9,
    十: 10
  }
  return chineseNumbers[text] || fallback
}

const normalizeRouteItineraryDays = (days: RouteItineraryDay[]) => {
  const result = days
    .map((day, index) =>
      createRouteItineraryDay(
        Number(day.day) || index + 1,
        String(day.imageUrl || '').trim(),
        String(day.content || '').trim()
      )
    )
    .sort((a, b) => a.day - b.day)

  while (result.length < 2) {
    result.push(createRouteItineraryDay(result.length + 1))
  }

  return result.map((day, index) => ({
    ...day,
    day: index + 1
  }))
}

const parseRouteItineraryJson = (content: string): RouteItineraryDay[] | undefined => {
  if (!content.startsWith('[') && !content.startsWith('{')) {
    return undefined
  }
  try {
    const parsed = JSON.parse(content)
    const rawDays = Array.isArray(parsed) ? parsed : parsed?.days
    if (!Array.isArray(rawDays)) {
      return undefined
    }
    return rawDays.map((item, index) =>
      createRouteItineraryDay(
        Number(item.day || item.dayIndex || index + 1),
        item.imageUrl || item.image || item.pictureUrl || '',
        item.content || item.text || item.description || ''
      )
    )
  } catch {
    return undefined
  }
}

const parseRouteItineraryText = (value: unknown): RouteItineraryDay[] => {
  const content = String(value ?? '').trim()
  if (!content) {
    return createDefaultRouteItineraryDays()
  }

  const jsonDays = parseRouteItineraryJson(content)
  if (jsonDays) {
    return normalizeRouteItineraryDays(jsonDays)
  }

  const dayHeadingPattern =
    /^(?:第\s*([0-9一二三四五六七八九十]+)\s*天|Day\s*([0-9]+)\b)[：:]?\s*(.*)$/gim
  const matches = [...content.matchAll(dayHeadingPattern)]
  if (!matches.length) {
    return normalizeRouteItineraryDays([createRouteItineraryDay(1, '', content)])
  }

  const days = matches.map((match, index) => {
    const start = (match.index ?? 0) + match[0].length
    const end =
      index + 1 < matches.length ? (matches[index + 1].index ?? content.length) : content.length
    const block = content.slice(start, end).trim()
    const imageMatch = block.match(/^图片[：:]\s*(.*)$/m)
    const imageUrl = String(imageMatch?.[1] || '').trim()
    const blockWithoutImage = block.replace(/^图片[：:].*$/m, '').trim()
    const blockContent = blockWithoutImage.replace(/^(?:文本|内容)[：:]\s*/m, '').trim()
    const inlineContent = String(match[3] || '').trim()
    return createRouteItineraryDay(
      parseRouteDayNumber(match[1] || match[2], index + 1),
      imageUrl,
      [inlineContent, blockContent].filter(Boolean).join('\n')
    )
  })

  return normalizeRouteItineraryDays(days)
}

const normalizeRouteItinerarySource = (value: unknown) =>
  Array.isArray(value)
    ? normalizeRouteItineraryDays(
        value.map((item, index) =>
          createRouteItineraryDay(
            Number(item.day || item.dayIndex || index + 1),
            item.imageUrl || item.image || item.pictureUrl || '',
            item.content || item.text || item.description || ''
          )
        )
      )
    : parseRouteItineraryText(value)

const getRouteItineraryDaysValue = (row: Record<string, any>) =>
  normalizeRouteItinerarySource(
    row.routeDays || row.itineraryDays || getRouteDetailSectionValue('itineraryContent')(row)
  )

const formatRouteItineraryContent = (value: unknown) =>
  normalizeRouteItinerarySource(value)
    .filter((day) => day.imageUrl || day.content)
    .map((day) =>
      [
        `第${day.day}天:`,
        day.imageUrl ? `图片: ${day.imageUrl}` : '',
        day.content ? `文本:\n${day.content}` : ''
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n\n')

const pick = (source: Record<string, any>, keys: string[]) =>
  keys.reduce(
    (target, key) => {
      target[key] = source[key]
      return target
    },
    {} as Record<string, any>
  )

const routeDetailSections = [
  { prop: 'itineraryContent', label: '行程安排' },
  { prop: 'feeDescription', label: '费用说明' },
  { prop: 'bookingNotice', label: '预定须知' }
] as const

type RouteDetailSectionProp = (typeof routeDetailSections)[number]['prop']

const routeDetailHeadingPropMap: Record<string, RouteDetailSectionProp> = {
  行程安排: 'itineraryContent',
  费用说明: 'feeDescription',
  预定须知: 'bookingNotice',
  预订须知: 'bookingNotice'
}

const routeDetailHeadingPattern = /^(行程安排|费用说明|预定须知|预订须知)[：:]\s*(.*)$/gm

const createEmptyRouteDetailSections = () =>
  routeDetailSections.reduce(
    (result, section) => {
      result[section.prop] = ''
      return result
    },
    {} as Record<RouteDetailSectionProp, string>
  )

const parseRouteDetailContent = (value: unknown) => {
  const result = createEmptyRouteDetailSections()
  const content = String(value ?? '').trim()
  if (!content) {
    return result
  }

  const matches = [...content.matchAll(routeDetailHeadingPattern)]
  if (!matches.length) {
    result.itineraryContent = content
    return result
  }

  matches.forEach((match, index) => {
    const prop = routeDetailHeadingPropMap[match[1]]
    if (!prop) {
      return
    }
    const inlineContent = String(match[2] || '').trim()
    const start = (match.index ?? 0) + match[0].length
    const end =
      index + 1 < matches.length ? (matches[index + 1].index ?? content.length) : content.length
    const blockContent = content.slice(start, end).trim()
    result[prop] = [inlineContent, blockContent].filter(Boolean).join('\n')
  })

  return result
}

const getRouteDetailSectionValue = (prop: RouteDetailSectionProp) => (row: Record<string, any>) =>
  parseRouteDetailContent(row.detailContent)[prop]

const getRouteItineraryDisplayValue = (row: Record<string, any>) => {
  const value =
    row.itineraryContent ||
    row.routeDays ||
    row.itineraryDays ||
    getRouteDetailSectionValue('itineraryContent')(row)
  return value ? formatRouteItineraryContent(value) : '-'
}

const getRouteDetailTextValue = (prop: RouteDetailSectionProp) => (row: Record<string, any>) =>
  String(row[prop] || getRouteDetailSectionValue(prop)(row) || '').trim() || '-'

const buildRouteDetailContent = (formData: Record<string, any>) =>
  routeDetailSections
    .map((section) => {
      const content =
        section.prop === 'itineraryContent'
          ? formatRouteItineraryContent(formData[section.prop])
          : String(formData[section.prop] ?? '').trim()
      return content ? `${section.label}:\n${content}` : ''
    })
    .filter(Boolean)
    .join('\n\n')

const routeSubmitKeys = [
  'id',
  'routeNo',
  'name',
  'shipId',
  'departurePortId',
  'destinationName',
  'coverImageUrl',
  'summary',
  'routeTags',
  'durationDays',
  'durationNights',
  'status',
  'onShelf'
]

const buildRouteSubmitData = (formData: Record<string, any>) =>
  clean({
    ...pick(formData, routeSubmitKeys),
    detailContent: buildRouteDetailContent(formData)
  })

const scheduleSubmitKeys = [
  'id',
  'routeId',
  'routeNameSnapshot',
  'scheduleNo',
  'departureDate',
  'returnDate',
  'status',
]

const buildScheduleSubmitData = (formData: Record<string, any>) =>
  clean({
    ...pick(formData, scheduleSubmitKeys),
    onShelf: isShelfEnabled(formData.status)
  })

const loadNameOptions = async (api: CruiseCrudApi): Promise<CruiseOption[]> => {
  const data = api.getList
    ? await api.getList({ status: 0 })
    : await api.getPage?.({ pageNo: 1, pageSize: 100, status: 0 })
  const rows = Array.isArray(data) ? data : data?.list || []
  return rows.map((row: Record<string, any>) => ({
    label: row.name || row.title || String(row.id),
    value: row.id,
    meta: row
  }))
}

const loadShipOptions = () => loadNameOptions(CruiseShipApi)
const loadPortOptions = () => loadNameOptions(CruisePortApi)
const loadRouteOptions = () => loadNameOptions(CruiseRouteApi)

const navigationTargetTypeOptions = [
  { label: '航线详情', value: 'ROUTE' },
  { label: '活动页', value: 'ACTIVITY_PAGE' },
  { label: 'H5链接', value: 'H5_URL' },
  { label: '小程序页面', value: 'MINIAPP_PAGE' }
]

const navigationTargetTypeLabelMap = navigationTargetTypeOptions.reduce(
  (result, option) => {
    result[String(option.value)] = option.label
    return result
  },
  {} as Record<string, string>
)

const ACTIVITY_PAGE_FRONT_PATH = '/pages/cruise/activity'
const buildActivityPageJumpPath = (id?: unknown) => {
  const activityId = String(id ?? '').trim()
  return activityId
    ? `${ACTIVITY_PAGE_FRONT_PATH}?id=${activityId}`
    : `${ACTIVITY_PAGE_FRONT_PATH}?id=保存后自动生成`
}

const loadNavigationTargetOptions = async (): Promise<CruiseOption[]> => {
  const data = await CruiseNavigationTargetApi.getList({ status: 0 })
  const rows = Array.isArray(data) ? data : data?.list || []
  return rows.map((row: Record<string, any>) => ({
    label: [
      row.name || row.title || row.path || String(row.id),
      navigationTargetTypeLabelMap[row.targetType],
      row.path
    ]
      .filter(Boolean)
      .join(' / '),
    value: row.id
  }))
}

const loadScheduleOptions = async (): Promise<CruiseOption[]> => {
  const data = await CruiseScheduleApi.getPage({ pageNo: 1, pageSize: 100, status: 0 })
  const rows = data?.list || []
  return rows.map((row: Record<string, any>) => ({
    label: [row.scheduleNo || row.id, row.departureDate, row.returnDate]
      .filter(Boolean)
      .join(' / '),
    value: row.id
  }))
}

const cabinPriceRuleModeOptions = [
  { label: '固定差价', value: 'FIXED_DIFF' },
  { label: '比例差价', value: 'PERCENT_DIFF' }
]

const parseJsonObject = (value: unknown): Record<string, any> => {
  if (!value || typeof value !== 'string') {
    return {}
  }
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

const toCents = (value: any) => {
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  const amount = Number(value)
  return Number.isNaN(amount) ? undefined : Math.round(amount * 100)
}

const toFiniteNumber = (value: any) => {
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  const amount = Number(value)
  return Number.isFinite(amount) ? amount : undefined
}

const roundMoney = (value: number) => Math.round(value * 100) / 100

export const calculateMarketPriceYuan = (formData: Record<string, any>) => {
  const salePrice = toFiniteNumber(formData.salePrice)
  if (salePrice === undefined) {
    return undefined
  }

  if (formData.priceRuleMode === 'PERCENT_DIFF') {
    const percentDiff = toFiniteNumber(formData.percentDiff)
    return percentDiff === undefined ? undefined : roundMoney(salePrice * (1 + percentDiff / 100))
  }

  const fixedDiffPrice = toFiniteNumber(formData.singleRoomDiffPrice)
  return fixedDiffPrice === undefined ? undefined : roundMoney(salePrice + fixedDiffPrice)
}

export const calculateCabinMarketPriceYuan = calculateMarketPriceYuan

const formatPercent = (value: any) => {
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  const amount = Number(value)
  return Number.isNaN(amount) ? undefined : amount
}

const getCabinPriceRuleSnapshot = (row: Record<string, any>) =>
  parseJsonObject(row.priceRuleSnapshot)

const getCabinPriceRuleMode = (row: Record<string, any>) => {
  const snapshot = getCabinPriceRuleSnapshot(row)
  if (snapshot.diffMode) {
    return snapshot.diffMode
  }
  return snapshot.percentDiff || snapshot.diffRate ? 'PERCENT_DIFF' : 'FIXED_DIFF'
}

const getCabinPercentDiff = (row: Record<string, any>) => {
  const snapshot = getCabinPriceRuleSnapshot(row)
  return snapshot.percentDiff ?? snapshot.diffRate
}

const getCabinPriceRuleLabel = (row: Record<string, any>) => {
  const mode = getCabinPriceRuleMode(row)
  if (mode === 'PERCENT_DIFF') {
    const percent = getCabinPercentDiff(row)
    return percent ? `比例差价 ${percent}%` : '比例差价'
  }
  return row.singleRoomDiffPrice ? '固定差价' : '固定差价待配置'
}

const buildCabinPriceRuleSnapshot = (formData: Record<string, any>) => {
  const mode = formData.priceRuleMode || 'FIXED_DIFF'
  const marketPrice = toFiniteNumber(formData.marketPrice) ?? calculateMarketPriceYuan(formData)
  const snapshot = {
    diffMode: mode,
    fixedDiffPrice: mode === 'FIXED_DIFF' ? toCents(formData.singleRoomDiffPrice) : undefined,
    percentDiff: mode === 'PERCENT_DIFF' ? formatPercent(formData.percentDiff) : undefined,
    salePrice: toCents(formData.salePrice),
    marketPrice: toCents(marketPrice),
    currency: 'CNY',
    remark: formData.ruleRemark
  }
  return JSON.stringify(clean(snapshot))
}

const scheduleCabinSubmitKeys = [
  'id',
  'routeId',
  'scheduleId',
  'cabinNameSnapshot',
  'cabinImageUrl',
  'cabinDescription',
  'adultCapacity',
  'childCapacity',
  'status',
  'sort'
]

const buildScheduleCabinSubmitData = (formData: Record<string, any>) =>
  clean({
    ...pick(formData, scheduleCabinSubmitKeys),
    onShelf: isShelfEnabled(formData.status)
  })

export const buildProductPublishSubmitData = (formData: Record<string, any>) => {
  const mode = formData.priceRuleMode || 'FIXED_DIFF'
  const marketPrice = toFiniteNumber(formData.marketPrice) ?? calculateMarketPriceYuan(formData)
  const totalSeats = Math.max(0, Math.trunc(Number(formData.totalSeats || 0)))
  const remainingSeats = Math.min(
    totalSeats,
    Math.max(0, Math.trunc(Number(formData.remainingSeats || 0)))
  )
  const routeImageUrls = normalizeImageUrls(
    formData.routeImageUrls || formData.routeImageUrl || formData.coverImageUrl
  )
  const shipImageUrls = normalizeImageUrls(formData.shipImageUrls || formData.shipImageUrl)
  const cabinImageUrls = normalizeImageUrls(formData.cabinImageUrls || formData.cabinImageUrl)
  const data: Record<string, any> = {
    id: formData.id,
    routeId: formData.routeId,
    scheduleId: formData.scheduleId,
    scheduleCabinId: formData.scheduleCabinId || formData.id,
    productUniqueId: formData.productUniqueId,
    productName: formData.productName,
    routeNo: formData.routeNo,
    routeName: formData.routeName,
    routeNameSnapshot: formData.routeName,
    routeImageUrl: routeImageUrls[0],
    routeImageUrls,
    coverImageUrl: routeImageUrls[0] || formData.coverImageUrl,
    routeTags: formData.routeTags,
    shipId: formData.shipId,
    shipName: formData.shipName,
    shipNameSnapshot: formData.shipName,
    shipImageUrl: shipImageUrls[0],
    shipImageUrls,
    shipDescription: formData.shipDescription,
    shipFacilities: formData.shipFacilities,
    departurePortName: formData.departurePortName,
    departurePort: formData.departurePortName,
    destinationName: formData.destinationName,
    destination: formData.destinationName,
    durationDays: formData.durationDays,
    durationNights: formData.durationNights,
    days: formData.durationDays,
    nights: formData.durationNights,
    itineraryContent: formData.itineraryContent,
    feeDescription: formData.feeDescription,
    bookingNotice: formData.bookingNotice,
    scheduleNo: formData.scheduleNo,
    departureDate: formData.departureDate,
    returnDate: formData.returnDate,
    cabinNo: formData.cabinNo,
    cabinNameSnapshot: formData.cabinNameSnapshot,
    cabinTypeName: formData.cabinNameSnapshot,
    cabinImageUrl: cabinImageUrls[0],
    cabinImageUrls,
    imageUrl: cabinImageUrls[0],
    cabinDescription: formData.cabinDescription,
    description: formData.cabinDescription,
    adultCapacity: formData.adultCapacity,
    childCapacity: formData.childCapacity,
    salePrice: formData.salePrice,
    marketPrice,
    priceRuleMode: mode,
    priceRuleSnapshot: buildCabinPriceRuleSnapshot({ ...formData, priceRuleMode: mode }),
    totalSeats,
    remainingSeats,
    soldSeats: Math.max(0, totalSeats - remainingSeats),
    onShelf: formData.onShelf,
    publishStatus: formData.publishStatus,
    status: formData.status,
    bookingDeadline: formData.bookingDeadline,
    serviceConfirmDaysBefore: formData.serviceConfirmDaysBefore,
    publishRemark: formData.publishRemark
  }
  if (mode === 'FIXED_DIFF') {
    data.singleRoomDiffPrice = formData.singleRoomDiffPrice
  } else {
    data.percentDiff = formatPercent(formData.percentDiff)
  }
  return clean(data)
}

const portDestinationResourceOptions = [
  { label: '港口', value: 'port' },
  { label: '目的地', value: 'destination' }
]

const shelfStatusOptions = [
  { label: '上架', value: true },
  { label: '下架', value: false }
]

const shelfStateOptions = [
  { label: '上架', value: 'ON_SALE' },
  { label: '下架', value: 'OFF_SALE' }
]

const resolvePortDestinationResource = (queryParams: Record<string, any>) =>
  queryParams.resourceType === 'destination' ? 'destination' : 'port'

const resolvePortDestinationFormResource = (
  formData: Record<string, any>,
  queryParams: Record<string, any>
) => (formData.resourceType ? resolvePortDestinationResource(formData) : resolvePortDestinationResource(queryParams))

const portDestinationApiMap: Record<string, CruiseCrudApi> = {
  port: CruisePortApi,
  destination: CruiseDestinationApi
}

const portDestinationPermissionMap: Record<string, string> = {
  port: 'cruise:port',
  destination: 'cruise:destination'
}

const portDestinationLabelMap: Record<string, string> = {
  port: '港口',
  destination: '目的地'
}

const homeResourceOptions = [
  { label: '轮播图', value: 'banner' },
  { label: '首页入口', value: 'homeEntry' },
  { label: '活动页', value: 'activityPage' },
  { label: '热门路线', value: 'hotRoute' }
]

const homeApiMap: Record<string, CruiseCrudApi> = {
  banner: CruiseBannerApi,
  homeEntry: CruiseHomeEntryApi,
  activityPage: CruiseActivityPageApi,
  hotRoute: CruiseHotRouteApi
}

const homePermissionMap: Record<string, string> = {
  banner: 'cruise:banner',
  homeEntry: 'cruise:home-entry',
  activityPage: 'cruise:activity-page',
  hotRoute: 'cruise:hot-route'
}

const homeResourceLabelMap: Record<string, string> = {
  banner: '轮播图',
  homeEntry: '首页入口',
  activityPage: '活动页',
  hotRoute: '热门路线'
}

const homeSubmitKeys: Record<string, string[]> = {
  banner: [
    'id',
    'title',
    'imageUrl',
    'targetType',
    'targetValue',
    'status',
    'sort',
    'startTime',
    'endTime'
  ],
  homeEntry: [
    'id',
    'title',
    'iconUrl',
    'targetId',
    'targetType',
    'phase',
    'visible',
    'status',
    'sort'
  ],
  activityPage: [
    'id',
    'title',
    'imageUrl',
    'targetUrl',
    'content',
    'status',
    'startTime',
    'endTime',
    'sort'
  ],
  hotRoute: ['id', 'routeId', 'scheduleId', 'title', 'coverImageUrl', 'minPrice', 'status', 'sort']
}

const buildBannerSubmitData = (formData: Record<string, any>) => {
  const imageUrls = normalizeImageUrls(formData.imageUrls)
  const data = clean({
    ...pick(formData, ['id', 'title', 'imageUrl', 'status', 'sort', 'startTime', 'endTime']),
    targetType: 'NAVIGATION_TARGET',
    targetValue: formData.targetId ? String(formData.targetId) : formData.targetValue
  })
  if (imageUrls.length > 1) {
    return imageUrls.map((imageUrl, index) =>
      clean({
        ...data,
        id: index === 0 ? data.id : undefined,
        imageUrl,
        sort: typeof data.sort === 'number' ? data.sort + index : data.sort
      })
    )
  }
  return clean({
    ...data,
    imageUrl: imageUrls[0] || formData.imageUrl
  })
}

const buildActivityPageSubmitData = (formData: Record<string, any>) =>
  clean({
    ...pick(formData, homeSubmitKeys.activityPage),
    autoCreateNavigationTarget: true,
    pagePath: ACTIVITY_PAGE_FRONT_PATH,
    pageParams: formData.id ? `id=${formData.id}` : undefined,
    generatedPath: formData.id ? buildActivityPageJumpPath(formData.id) : undefined
  })

const buildHotRouteSubmitData = (formData: Record<string, any>) =>
  clean(pick(formData, homeSubmitKeys.hotRoute))

const bannerTargetTypeOptions = [
  { label: '航线详情', value: 'ROUTE' },
  { label: '小程序页面', value: 'MINIAPP_PAGE' },
  { label: '外部链接', value: 'URL' }
]

const hotRouteTagOptions = [
  { label: '推荐', value: 'RECOMMEND' },
  { label: '爆款', value: 'HOT' },
  { label: '新线', value: 'NEW' }
]

const hotRouteTagLabelMap = hotRouteTagOptions.reduce(
  (result, option) => {
    result[String(option.value)] = option.label
    return result
  },
  {} as Record<string, string>
)

const memberPlanStatusOptions = [
  { label: '上架', value: 0 },
  { label: '下架', value: 1 }
]

const enabledShelfStatusValues = new Set(['0', 'true', 'ENABLE', 'ENABLED', 'ON_SALE'])

const isShelfEnabled = (status: unknown) =>
  status === true || enabledShelfStatusValues.has(String(status))

const agentCommissionModeOptions = [
  { label: '固定金额', value: 'FIXED_AMOUNT' },
  { label: '比例', value: 'PERCENT' }
]

const reconciliationStatusOptions = [
  { label: '未对账', value: 'UNRECONCILED' },
  { label: '已对账', value: 'RECONCILED' }
]

const settlementMethodOptions = [
  { label: '线上打款', value: 'ONLINE_TRANSFER' },
  { label: '线下登记', value: 'OFFLINE_REGISTER' }
]

const agentStatusOptions = [
  { label: '启动', value: 'ENABLED' },
  { label: '关闭', value: 'DISABLED' }
]

const statusSearchField = (
  statusType: 'common' | 'order' | 'refund' | 'agent' | 'commission' = 'common'
) => ({
  prop: 'status',
  label: '状态',
  type: 'select' as const,
  options:
    statusType === 'order'
      ? orderStatusOptions
      : statusType === 'refund'
        ? refundStatusOptions
        : statusType === 'agent'
          ? agentStatusOptions
          : statusType === 'commission'
            ? commissionStatusOptions
            : commonStatusOptions
})

const agentQrCodeActions: CruiseAction[] = [
  {
    label: '生成二维码',
    type: 'primary',
    permission: 'cruise:agent-qrcode:create',
    successText: '推广二维码已生成',
    visible: ({ row }) => !row.qrcodeUrl,
    api: (row) => generateAgentQrCode(row)
  },
  {
    label: '重新生成二维码',
    type: 'warning',
    permission: 'cruise:agent-qrcode:create',
    successText: '推广二维码已重新生成',
    visible: ({ row }) => Boolean(row.qrcodeUrl),
    api: (row) => generateAgentQrCode(row)
  },
  {
    label: '下载二维码',
    type: 'success',
    permission: 'cruise:agent-qrcode:query',
    visible: ({ row }) => Boolean(row.qrcodeUrl),
    api: (row) => downloadAgentQrCode(row)
  }
]

const agentCommissionRuleActions: CruiseAction[] = [
  {
    label: '配置默认佣金规则',
    type: 'warning',
    permission: 'cruise:commission-rule:update',
    successText: '佣金规则已保存',
    fields: [
      {
        prop: 'name',
        label: '规则名称',
        required: true,
        valueFrom: (row) => getAgentCommissionRule(row).name || row.commissionRuleName
      },
      {
        prop: 'commissionType',
        label: '佣金类型',
        type: 'select',
        options: [
          { label: '固定金额（元）', value: 'FIXED_AMOUNT' },
          { label: '比例（百分比）', value: 'PERCENT' }
        ],
        required: true,
        defaultValue: 'PERCENT',
        valueFrom: (row) => getAgentCommissionType(row) || 'PERCENT'
      },
      {
        prop: 'percentCommissionValue',
        label: '比例值(%)',
        type: 'number',
        valueFrom: (row) =>
          getAgentCommissionType(row) === 'PERCENT'
            ? getAgentCommissionValue(row, 'PERCENT')
            : undefined,
        required: ({ formData }) => formData.commissionType === 'PERCENT',
        show: ({ formData }) => formData.commissionType === 'PERCENT'
      },
      {
        prop: 'fixedCommissionValue',
        label: '固定值(元)',
        type: 'number',
        unit: 'yuan',
        valueFrom: (row) =>
          getAgentCommissionType(row) === 'FIXED_AMOUNT'
            ? getAgentCommissionValue(row, 'FIXED_AMOUNT')
            : undefined,
        required: ({ formData }) => formData.commissionType === 'FIXED_AMOUNT',
        show: ({ formData }) => formData.commissionType === 'FIXED_AMOUNT'
      },
      {
        prop: 'status',
        label: '状态',
        type: 'select',
        options: commonStatusOptions,
        defaultValue: 0,
        valueFrom: (row) => getAgentCommissionRule(row).status ?? 0
      },
      {
        prop: 'startTime',
        label: '开始时间',
        type: 'datetime',
        valueFrom: (row) =>
          getAgentCommissionRule(row).startTime ||
          row.commissionRuleStartTime ||
          row.ruleStartTime ||
          row.startTime
      },
      {
        prop: 'endTime',
        label: '结束时间',
        type: 'datetime',
        valueFrom: (row) =>
          getAgentCommissionRule(row).endTime ||
          row.commissionRuleEndTime ||
          row.ruleEndTime ||
          row.endTime
      },
      {
        prop: 'remark',
        label: '备注',
        type: 'textarea',
        span: 24,
        valueFrom: (row) => getAgentCommissionRule(row).remark || row.commissionRuleRemark
      }
    ],
    api: (row, data) => {
      const { fixedCommissionValue, percentCommissionValue, ...ruleData } = data
      const commissionValue =
        data.commissionType === 'FIXED_AMOUNT' ? fixedCommissionValue : percentCommissionValue
      return CruiseAgentApi.saveCommissionRule({ agentId: row.id, ...ruleData, commissionValue })
    }
  }
]

const agentSearchFields: CruiseField[] = [
  { prop: 'keyword', label: '关键词', placeholder: '代理商名称 / 编码 / 手机号 / 联系人' },
  statusSearchField('agent')
]

const agentFormFields: CruiseField[] = [
  { prop: 'name', label: '代理商名称', required: true },
  { prop: 'code', label: '代理编码' },
  { prop: 'phone', label: '手机号' },
  { prop: 'contactName', label: '联系人' },
  {
    prop: 'commissionMode',
    label: '默认佣金模式',
    type: 'select',
    options: agentCommissionModeOptions
  },
  {
    prop: 'status',
    label: '启动状态',
    type: 'select',
    options: agentStatusOptions,
    required: true
  },
  { prop: 'remark', label: '备注', type: 'textarea', span: 24 }
]

const agentBaseColumns: CruiseColumn[] = [
  { prop: 'name', label: '代理商名称', minWidth: 180 },
  { prop: 'code', label: '代理编码', minWidth: 150 },
  { prop: 'phone', label: '手机号', width: 130 },
  { prop: 'contactName', label: '联系人', width: 110 },
  { prop: 'commissionMode', label: '默认佣金模式', width: 130 },
  { prop: 'status', label: '启动状态', type: 'status', statusType: 'agent', width: 110 }
]

const agentSettlementColumns: CruiseColumn[] = [
  { prop: 'settlementNo', label: '结算单号', minWidth: 160 },
  { prop: 'agentName', label: '代理商名称', minWidth: 180 },
  { prop: 'agentCode', label: '代理商编号', minWidth: 150 },
  { prop: 'settlementTime', label: '结算时间', type: 'date', width: 180 },
  { prop: 'settlementAmount', label: '结算金额', type: 'money', width: 130 },
  { prop: 'settlementStatus', label: '结算状态', type: 'status', statusType: 'common', width: 110 }
]

const agentCommissionTypeLabelMap: Record<string, string> = {
  PERCENT: '比例',
  FIXED_AMOUNT: '固定佣金'
}


const normalizeAgentCommissionType = (value: any) => {
  const text = String(value || '').trim()
  if (text === '比例' || text === '百分比' || text.includes('比例')) return 'PERCENT'
  if (text === '固定佣金' || text === '固定金额' || text.includes('固定')) return 'FIXED_AMOUNT'
  return text
}

const getAgentCommissionRule = (row: Record<string, any>) =>
  row.commissionRule && typeof row.commissionRule === 'object' ? row.commissionRule : {}

const hasDisplayValue = (value: any) => value !== undefined && value !== null && value !== ''

const getAgentCommissionType = (row: Record<string, any>) => {
  const rule = getAgentCommissionRule(row)
  return normalizeAgentCommissionType(
    rule.commissionType || row.commissionType || row.commissionMode
  )
}

const getAgentCommissionValue = (row: Record<string, any>, type: string) => {
  const rule = getAgentCommissionRule(row)
  if (hasDisplayValue(rule.commissionValue)) return rule.commissionValue
  if (type === 'PERCENT') {
    return row.percentCommissionValue ?? row.commissionRate ?? row.commissionValue
  }
  if (type === 'FIXED_AMOUNT') {
    return row.fixedCommissionValue ?? row.commissionValue
  }
  return row.commissionValue
}

const formatAgentCommissionValue = (type: string, value: any) => {
  if (!hasDisplayValue(value)) return '-'
  if (type === 'PERCENT') {
    const text = String(value).trim()
    return text.endsWith('%') ? text : `${text}%`
  }
  if (type === 'FIXED_AMOUNT') {
    return formatMoney(value)
  }
  return String(value)
}

const normalizeAgentRow = (row: Record<string, any>) => {
  const rule = getAgentCommissionRule(row)
  const type = getAgentCommissionType(row)
  const typeLabel = agentCommissionTypeLabelMap[type] || '-'
  return {
    ...row,
    name: row.name || row.agentName,
    code: row.code || row.agentCode || row.recordNo,
    phone: row.phone || row.mobile,
    commissionType: type,
    commissionMode:
      agentCommissionTypeLabelMap[row.commissionMode] || row.commissionMode || typeLabel,
    commissionRuleTypeLabel: typeLabel,
    commissionRuleValueLabel: formatAgentCommissionValue(type, getAgentCommissionValue(row, type)),
    commissionRuleStartTime:
      rule.startTime || row.commissionRuleStartTime || row.ruleStartTime || row.startTime,
    commissionRuleEndTime: rule.endTime || row.commissionRuleEndTime || row.ruleEndTime || row.endTime
  }
}

const getSettlementStatus = (row: Record<string, any>) => {
  const status = String(row.settlementStatus || row.settlementStatusValue || '').trim()
  if (status === 'SETTLED' || status === '已结算') return 'SETTLED'
  if (status === 'UNSETTLED' || status === '未结算') return 'UNSETTLED'
  return row.settled === true ? 'SETTLED' : 'UNSETTLED'
}

const normalizeSettlementRow = (row: Record<string, any>) => ({
  ...row,
  settlementNo: row.settlementNo || row.recordNo || '-',
  agentName: row.agentName || row.name || '-',
  agentCode: row.agentCode || row.code || '-',
  settlementTime: row.settlementTime || row.createTime,
  settlementAmount: row.settlementAmount ?? row.amount ?? row.commissionAmount ?? 0,
  settlementStatus: getSettlementStatus(row)
})

const buildCommissionRuleLabel = (row: Record<string, any>) => {
  const type = getAgentCommissionType(row)
  const typeLabel = row.commissionRuleTypeLabel || agentCommissionTypeLabelMap[type] || '-'
  const valueLabel =
    row.commissionRuleValueLabel || formatAgentCommissionValue(type, getAgentCommissionValue(row, type))
  return typeLabel === '-' ? '-' : `${typeLabel} / ${valueLabel}`
}

const normalizeCommissionRow = (row: Record<string, any>) => ({
  ...row,
  reconciliationStatus:
    row.reconciliationStatus ||
    (['10', 'PENDING_RECONCILIATION'].includes(String(row.status)) ? 'UNRECONCILED' : 'RECONCILED'),
  userName: row.userName || row.userNameSnapshot || row.memberName || '-',
  orderTypeLabel: '航线订单',
  cabinNameSnapshot:
    row.cabinNameSnapshot || row.cabinTypeNameSnapshot || row.cabinTypeName || row.cabinName || '-',
  agentCode: row.agentCode || row.agentCodeSnapshot || row.code || row.agentNo || '-',
  agentName: row.agentName || row.agentNameSnapshot || row.name || '-',
  commissionRuleLabel: row.commissionRuleLabel || buildCommissionRuleLabel(row)
})

export const cruisePageConfigs: Record<CruisePageKey, CruisePageConfig> = {
  ship: {
    title: '邮轮管理',
    subtitle: '维护邮轮基础信息，包括名称、图片、介绍、设施说明和容量等运营资料。',
    permissionPrefix: 'cruise:ship',
    rowKey: 'name',
    addButtonText: '新增邮轮',
    api: CruiseShipApi,
    searchFields: [
      { prop: 'keyword', label: '关键词', placeholder: '邮轮名称 / 编码 / 介绍 / 设施' },
      { prop: 'onShelf', label: '状态', type: 'select', options: shelfStatusOptions }
    ],
    formFields: [
      { prop: 'name', label: '邮轮名称', required: true },
      { prop: 'code', label: '邮轮编码' },
      {
        prop: 'coverImageUrl',
        label: '邮轮图片',
        type: 'uploadImage',
        span: 24,
        width: '260px',
        height: '146px'
      },
      { prop: 'description', label: '介绍', type: 'textarea', span: 24 },
      { prop: 'facilities', label: '设施说明', type: 'textarea', span: 24 },
      { prop: 'grossTonnage', label: '总吨位', type: 'number' },
      { prop: 'passengerCapacity', label: '载客量', type: 'number' },
      { prop: 'deckCount', label: '甲板层数', type: 'number' },
      {
        prop: 'onShelf',
        label: '状态',
        type: 'select',
        options: shelfStatusOptions,
        required: true,
        defaultValue: true
      }
    ],
    columns: [
      { prop: 'name', label: '邮轮名称', minWidth: 160 },
      { prop: 'code', label: '编码', width: 150 },
      { prop: 'coverImageUrl', label: '图片', type: 'image', width: 120 },
      { prop: 'description', label: '介绍', minWidth: 220 },
      { prop: 'facilities', label: '设施说明', minWidth: 240 },
      { prop: 'grossTonnage', label: '总吨位', width: 100 },
      { prop: 'passengerCapacity', label: '载客量', width: 100 },
      { prop: 'deckCount', label: '甲板', width: 80 },
      { prop: 'onShelf', label: '状态', type: 'status', statusType: 'shelf', width: 110 }
    ],
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:ship:update',
        successText: '邮轮已上架',
        visible: ({ row }) => !isShelfEnabled(row.onShelf),
        api: (row) => CruiseShipApi.update({ id: row.id, onShelf: true })
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:ship:update',
        successText: '邮轮已下架',
        visible: ({ row }) => isShelfEnabled(row.onShelf),
        api: (row) => CruiseShipApi.update({ id: row.id, onShelf: false })
      }
    ]
  },
  portDestination: {
    title: '港口/目的地管理',
    subtitle: '维护出发港口、目的地基础数据，用于航线配置和前端筛选。',
    permissionPrefix: (queryParams) =>
      portDestinationPermissionMap[resolvePortDestinationResource(queryParams)],
    rowKey: 'name',
    addButtonText: '新增港口/目的地',
    api: (queryParams) => portDestinationApiMap[resolvePortDestinationResource(queryParams)],
    getSubmitApi: (_data, _mode, queryParams, formData) =>
      portDestinationApiMap[resolvePortDestinationFormResource(formData, queryParams)],
    defaultQuery: { resourceType: 'port' },
    buildQueryParams: (queryParams) => {
      const { resourceType, ...params } = queryParams
      return clean(params)
    },
    normalizeRow: (row, queryParams) => {
      const resourceType = resolvePortDestinationResource(queryParams)
      return {
        ...row,
        resourceType,
        resourceLabel: portDestinationLabelMap[resourceType]
      }
    },
    buildSubmitData: (formData, _mode, queryParams) => {
      const resourceType = resolvePortDestinationFormResource(formData, queryParams)
      const data = pick(formData, ['id', 'name', 'country', 'city', 'description', 'onShelf'])
      if (_mode === 'create') {
        queryParams.resourceType = resourceType
      }
      if (resourceType === 'destination') {
        return clean(data)
      }
      return clean({
        ...data,
        longitude: formData.longitude,
        latitude: formData.latitude
      })
    },
    searchFields: [
      {
        prop: 'resourceType',
        label: '数据类型',
        type: 'select',
        options: portDestinationResourceOptions,
        defaultValue: 'port'
      },
      { prop: 'keyword', label: '关键词', placeholder: '名称 / 国家 / 城市' },
      { prop: 'onShelf', label: '状态', type: 'select', options: shelfStatusOptions }
    ],
    formFields: [
      {
        prop: 'resourceType',
        label: '类型',
        type: 'select',
        options: portDestinationResourceOptions,
        required: true,
        defaultValue: 'port',
        disabled: ({ formData }) => Boolean(formData.id)
      },
      { prop: 'name', label: '名称', required: true },
      { prop: 'country', label: '国家/地区' },
      { prop: 'city', label: '城市' },
      {
        prop: 'longitude',
        label: '经度',
        show: ({ formData, queryParams }) =>
          resolvePortDestinationFormResource(formData, queryParams) === 'port'
      },
      {
        prop: 'latitude',
        label: '纬度',
        show: ({ formData, queryParams }) =>
          resolvePortDestinationFormResource(formData, queryParams) === 'port'
      },
      {
        prop: 'description',
        label: '介绍',
        type: 'textarea',
        span: 24
      },
      {
        prop: 'onShelf',
        label: '状态',
        type: 'select',
        options: shelfStatusOptions,
        required: true,
        defaultValue: true
      }
    ],
    columns: [
      { prop: 'resourceLabel', label: '类型', width: 100 },
      { prop: 'name', label: '名称', minWidth: 160 },
      { prop: 'country', label: '国家/地区', minWidth: 120 },
      { prop: 'city', label: '城市', minWidth: 120 },
      { prop: 'longitude', label: '经度', width: 120 },
      { prop: 'latitude', label: '纬度', width: 120 },
      { prop: 'description', label: '介绍', minWidth: 220 },
      { prop: 'onShelf', label: '状态', type: 'status', statusType: 'shelf', width: 110 }
    ],
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: ({ queryParams }) =>
          `${portDestinationPermissionMap[resolvePortDestinationResource(queryParams)]}:update`,
        successText: '基础数据已上架',
        visible: ({ row }) => !isShelfEnabled(row.onShelf),
        api: (row, _data, queryParams) =>
          portDestinationApiMap[resolvePortDestinationResource(queryParams)].update!({
            id: row.id,
            onShelf: true
          })
      },
      {
        label: '下架',
        type: 'warning',
        permission: ({ queryParams }) =>
          `${portDestinationPermissionMap[resolvePortDestinationResource(queryParams)]}:update`,
        successText: '基础数据已下架',
        visible: ({ row }) => isShelfEnabled(row.onShelf),
        api: (row, _data, queryParams) =>
          portDestinationApiMap[resolvePortDestinationResource(queryParams)].update!({
            id: row.id,
            onShelf: false
          })
      }
    ]
  },
  route: {
    title: '航线管理',
    subtitle: '维护邮轮航线、邮轮名称、出发港、目的地、行程天数、上下架和启停状态。',
    permissionPrefix: 'cruise:route',
    rowKey: 'routeNo',
    addButtonText: '新增航线',
    api: CruiseRouteApi,
    buildSubmitData: buildRouteSubmitData,
    searchFields: [
      { prop: 'keyword', label: '关键词', placeholder: '航线编号 / 名称 / 目的地 / 邮轮 / 出发港' },
      statusSearchField(),
      { prop: 'onShelf', label: '上架', type: 'select', options: yesNoOptions }
    ],
    formFields: [
      { prop: 'routeNo', label: '航线编号', required: true },
      { prop: 'name', label: '航线名称', required: true },
      { prop: 'shipId', label: '邮轮名称', type: 'select', optionsApi: loadShipOptions },
      { prop: 'departurePortId', label: '出发港名称', type: 'select', optionsApi: loadPortOptions },
      { prop: 'destinationName', label: '目的地名称' },
      { prop: 'durationDays', label: '天数', type: 'number' },
      { prop: 'durationNights', label: '晚数', type: 'number' },
      { prop: 'coverImageUrl', label: '封面图', type: 'uploadImage', span: 24 },
      { prop: 'summary', label: '摘要', type: 'textarea', span: 24 },
      { prop: 'routeTags', label: '标签', span: 24, placeholder: '多个标签用逗号分隔' },
      {
        prop: 'itineraryContent',
        label: '行程安排',
        type: 'itineraryDays',
        span: 24,
        placeholder: '请输入当天行程文本',
        defaultValue: createDefaultRouteItineraryDays,
        valueFrom: getRouteItineraryDaysValue
      },
      {
        prop: 'feeDescription',
        label: '费用说明',
        type: 'textarea',
        span: 24,
        placeholder: '请输入费用说明',
        valueFrom: getRouteDetailSectionValue('feeDescription')
      },
      {
        prop: 'bookingNotice',
        label: '预定须知',
        type: 'textarea',
        span: 24,
        placeholder: '请输入预定须知',
        valueFrom: getRouteDetailSectionValue('bookingNotice')
      },
      {
        prop: 'status',
        label: '状态',
        type: 'select',
        options: commonStatusOptions,
        required: true
      },
      { prop: 'onShelf', label: '是否上架', type: 'switch' }
    ],
    columns: [
      { prop: 'routeNo', label: '航线编号', minWidth: 140 },
      { prop: 'name', label: '航线名称', minWidth: 220 },
      { prop: 'shipName', label: '邮轮名称', minWidth: 140 },
      { prop: 'departurePortName', label: '港口', minWidth: 140 },
      { prop: 'destinationName', label: '目的地', minWidth: 160 },
      { prop: 'durationDays', label: '天数', width: 80 },
      { prop: 'durationNights', label: '晚数', width: 80 },
      { prop: 'coverImageUrl', label: '图片', type: 'image', width: 120 },
      { prop: 'routeTags', label: '标签', minWidth: 160 },
      { prop: 'itineraryContent', label: '行程安排', type: 'textarea', minWidth: 260 },
      { prop: 'feeDescription', label: '费用说明', type: 'textarea', minWidth: 220 },
      { prop: 'bookingNotice', label: '预定须知', type: 'textarea', minWidth: 220 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'common', width: 110 }
    ],
    normalizeRow: (row) => ({
      ...row,
      routeNo: row.routeNo || row.code || row.routeCode,
      name: row.name || row.routeName,
      shipName: row.shipName || row.shipNameSnapshot,
      departurePortName:
        row.departurePortName || row.departurePortNameSnapshot || row.departurePort,
      destinationName: row.destinationName || row.destination,
      durationDays: row.durationDays || row.days,
      durationNights: row.durationNights || row.nights,
      summary: row.summary || row.routeName || row.name,
      routeTags: normalizeTagText(row.routeTags || row.tags || row.tagList),
      itineraryContent: getRouteItineraryDisplayValue(row),
      feeDescription: getRouteDetailTextValue('feeDescription')(row),
      bookingNotice: getRouteDetailTextValue('bookingNotice')(row)
    }),
    actions: [
      {
        label: '舱型配置',
        type: 'primary',
        permission: 'cruise:schedule-cabin:query',
        route: ({ row }) => ({
          path: '/cruise/product/cabin',
          query: {
            routeId: row.id,
            routeName: row.name
          }
        })
      },
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:route:update',
        successText: '航线已上架',
        visible: ({ row }) => row.onShelf !== true,
        api: (row) => CruiseRouteApi.update({ id: row.id, onShelf: true, status: 'ON_SALE' })
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:route:update',
        successText: '航线已下架',
        visible: ({ row }) => row.onShelf === true,
        api: (row) => CruiseRouteApi.update({ id: row.id, onShelf: false, status: 'OFF_SALE' })
      }
    ],
    statCards: [
      { label: '航线总数', prop: 'totalRoutes', suffix: '条' },
      { label: '已上架', prop: 'onShelfRoutes', suffix: '条' }
    ]
  },
  schedule: {
    title: '航期管理',
    subtitle: '维护航线下的出发日期、返程日期和销售状态。',
    permissionPrefix: 'cruise:schedule',
    rowKey: 'scheduleNo',
    addButtonText: '新增航期',
    api: CruiseScheduleApi,
    buildSubmitData: buildScheduleSubmitData,
    searchFields: [
      { prop: 'keyword', label: '关键词', placeholder: '航期编号' },
      { prop: 'routeId', label: '航线名称', type: 'select', optionsApi: loadRouteOptions },
      { prop: 'status', label: '状态', type: 'select', options: shelfStateOptions }
    ],
    formFields: [
      {
        prop: 'routeSelector',
        label: '航线名称',
        type: 'select',
        optionsApi: loadRouteOptions,
        required: true,
        valueFrom: (row) => row.routeId,
        onChange: ({ value, option, formData }) => {
          formData.routeId = value
          formData.routeNameSnapshot = option?.label
        }
      },
      {
        prop: 'routeId',
        label: '航线编号',
        type: 'number',
        required: true,
        disabled: true
      },
      {
        prop: 'routeNameSnapshot',
        label: '航线名称',
        valueFrom: (row) => row.routeName || row.routeNameSnapshot,
        show: () => false
      },
      { prop: 'scheduleNo', label: '航期编号', required: true },
      { prop: 'departureDate', label: '出发日期', type: 'date', required: true },
      { prop: 'returnDate', label: '返程日期', type: 'date', required: true },
      {
        prop: 'status',
        label: '状态',
        type: 'select',
        options: shelfStateOptions,
        required: true
      }
    ],
    columns: [
      { prop: 'scheduleNo', label: '航期编号', minWidth: 170 },
      { prop: 'routeId', label: '航线编号', width: 100 },
      { prop: 'routeName', label: '航线名称', minWidth: 180 },
      { prop: 'departureDate', label: '出发日期', type: 'date', width: 120 },
      { prop: 'returnDate', label: '返程日期', type: 'date', width: 120 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'shelf', width: 110 }
    ],
    normalizeRow: (row) => ({
      ...row,
      routeName: row.routeName || row.routeNameSnapshot || `航线#${row.routeId || '-'}`,
      onShelf: row.onShelf ?? isShelfEnabled(row.status)
    }),
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:schedule:update',
        successText: '航期已上架',
        visible: ({ row }) => row.onShelf !== true,
        api: (row) => CruiseScheduleApi.update({ id: row.id, onShelf: true, status: 'ON_SALE' })
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:schedule:update',
        successText: '航期已下架',
        visible: ({ row }) => row.onShelf === true,
        api: (row) => CruiseScheduleApi.update({ id: row.id, onShelf: false, status: 'OFF_SALE' })
      }
    ]
  },
  scheduleCabin: {
    title: '舱型配置管理',
    subtitle: '管理航线、航期下可发布的舱型基础信息，包括舱型编号、名称和上下架状态。',
    interfaceTag: { label: '前端先行', type: 'warning' },
    permissionPrefix: 'cruise:schedule-cabin',
    rowKey: 'id',
    addButtonText: '新增舱型配置',
    api: CruiseScheduleCabinApi,
    buildSubmitData: buildScheduleCabinSubmitData,
    searchFields: [
      { prop: 'routeId', label: '航线', type: 'select', optionsApi: loadRouteOptions },
      { prop: 'scheduleId', label: '航期编号', type: 'select', optionsApi: loadScheduleOptions },
      { prop: 'status', label: '状态', type: 'select', options: shelfStateOptions }
    ],
    formFields: [
      { prop: 'routeId', label: '所属航线', type: 'select', optionsApi: loadRouteOptions },
      {
        prop: 'scheduleId',
        label: '航期编号',
        type: 'select',
        optionsApi: loadScheduleOptions,
        required: true
      },
      { prop: 'cabinNameSnapshot', label: '舱型名称', required: true },
      {
        prop: 'cabinImageUrl',
        label: '舱型图片',
        type: 'uploadImage',
        span: 24,
        valueFrom: (row) => row.cabinImageUrl || row.imageUrl || row.coverImageUrl
      },
      {
        prop: 'cabinDescription',
        label: '舱型介绍',
        type: 'textarea',
        span: 24,
        valueFrom: (row) => row.cabinDescription || row.description || row.introduction
      },
      { prop: 'adultCapacity', label: '大人入住人数', type: 'number' },
      { prop: 'childCapacity', label: '小孩入住人数', type: 'number' },
      {
        prop: 'status',
        label: '状态',
        type: 'select',
        options: shelfStateOptions,
        required: true
      },
      { prop: 'sort', label: '排序', type: 'number' }
    ],
    columns: [
      { prop: 'routeNo', label: '航线编号', minWidth: 120 },
      { prop: 'routeName', label: '航线名称', minWidth: 180 },
      { prop: 'scheduleNo', label: '航期编号', minWidth: 150 },
      { prop: 'departureDate', label: '出发日期', type: 'date', width: 120 },
      { prop: 'returnDate', label: '返程日期', type: 'date', width: 120 },
      { prop: 'cabinNo', label: '舱型编号', minWidth: 120 },
      { prop: 'cabinNameSnapshot', label: '舱型名称', minWidth: 170 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'shelf', width: 110 }
    ],
    normalizeRow: (row) => {
      const rawOnShelf = row.onShelf ?? (row.status === 'LOW_STOCK' ? true : row.status)
      const onShelf = isShelfEnabled(rawOnShelf)
      return {
        ...row,
        routeNo: row.routeNo || row.routeCode || row.routeId || '-',
        routeName: row.routeName || row.routeNameSnapshot || '-',
        scheduleNo: row.scheduleNo || row.scheduleCode || row.scheduleId || '-',
        cabinNo:
          row.cabinNo ||
          row.cabinCode ||
          row.cabinTypeNo ||
          row.cabinTypeCode ||
          row.cabinTypeId ||
          row.id ||
          '-',
        cabinNameSnapshot: row.cabinNameSnapshot || row.cabinTypeNameSnapshot || row.cabinTypeName,
        cabinImageUrl: row.cabinImageUrl || row.imageUrl || row.coverImageUrl,
        cabinDescription: row.cabinDescription || row.description || row.introduction,
        adultCapacity: row.adultCapacity ?? row.adultCount ?? row.adults,
        childCapacity: row.childCapacity ?? row.childCount ?? row.children,
        onShelf,
        status: isShelfEnabled(onShelf) ? 'ON_SALE' : 'OFF_SALE'
      }
    },
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:schedule-cabin:update',
        successText: '舱型已上架',
        visible: ({ row }) => !isShelfEnabled(row.onShelf),
        api: (row) => CruiseScheduleCabinApi.update({ id: row.id, onShelf: true, status: 'ON_SALE' })
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:schedule-cabin:update',
        successText: '舱型已下架',
        visible: ({ row }) => isShelfEnabled(row.onShelf),
        api: (row) => CruiseScheduleCabinApi.update({ id: row.id, onShelf: false, status: 'OFF_SALE' })
      }
    ],
    statCards: [
      { label: '舱型配置数', prop: 'totalCabins', suffix: '条' },
      { label: '上架舱型', prop: 'onShelfCabins', suffix: '条' }
    ]
  },
  productPublish: {
    title: '发布管理',
    subtitle:
      '将仓型管理配置出的产品（航线+航期+舱型）发布到用户端，并在这里配置销售价、划线价、库存、预订截止和提前确认天数。',
    permissionPrefix: 'cruise:schedule-cabin',
    rowKey: 'id',
    api: CruiseScheduleCabinApi,
    canCreate: () => false,
    canDelete: () => false,
    buildSubmitData: buildProductPublishSubmitData,
    searchFields: [
      { prop: 'routeId', label: '航线', type: 'select', optionsApi: loadRouteOptions },
      { prop: 'scheduleId', label: '航期', type: 'select', optionsApi: loadScheduleOptions },
      { prop: 'onShelf', label: '发布状态', type: 'select', options: yesNoOptions },
      statusSearchField()
    ],
    formFields: [
      { prop: 'productName', label: '产品名称', span: 24 },
      { prop: 'productUniqueId', label: '产品唯一ID', disabled: true, span: 24 },
      {
        prop: 'salePrice',
        label: '销售价(元)',
        type: 'number',
        unit: 'yuan',
        required: true,
        remark: priceHierarchyRemark
      },
      {
        prop: 'marketPrice',
        label: '划线价(元)',
        type: 'number',
        unit: 'yuan',
        disabled: true,
        remark: '根据销售价和差价规则自动生成：固定差价=销售价+差价，比例差价=销售价×(1+比例值)。'
      },
      {
        prop: 'priceRuleMode',
        label: '差价规则',
        type: 'select',
        options: cabinPriceRuleModeOptions,
        required: true,
        defaultValue: 'FIXED_DIFF',
        valueFrom: getCabinPriceRuleMode
      },
      {
        prop: 'singleRoomDiffPrice',
        label: '差价(元)',
        type: 'number',
        unit: 'yuan',
        required: ({ formData }) => formData.priceRuleMode !== 'PERCENT_DIFF',
        show: ({ formData }) => formData.priceRuleMode !== 'PERCENT_DIFF'
      },
      {
        prop: 'percentDiff',
        label: '比例值(%)',
        type: 'number',
        valueFrom: getCabinPercentDiff,
        required: ({ formData }) => formData.priceRuleMode === 'PERCENT_DIFF',
        show: ({ formData }) => formData.priceRuleMode === 'PERCENT_DIFF'
      },
      { prop: 'totalSeats', label: '总库存', type: 'number', required: true },
      { prop: 'remainingSeats', label: '可售库存', type: 'number', required: true },
      { prop: 'bookingDeadline', label: '预订截止', type: 'datetime' },
      { prop: 'serviceConfirmDaysBefore', label: '提前确认天数', type: 'number' },
      { prop: 'onShelf', label: '发布到用户端', type: 'switch' },
      {
        prop: 'status',
        label: '状态',
        type: 'select',
        options: commonStatusOptions,
        required: true
      },
      { prop: 'publishRemark', label: '发布备注', type: 'textarea', span: 24 }
    ],
    columns: [
      { prop: 'productName', label: '产品', minWidth: 260 },
      { prop: 'productUniqueId', label: '产品唯一ID', minWidth: 160 },
      { prop: 'routeName', label: '航线', minWidth: 180 },
      { prop: 'scheduleNo', label: '航期', minWidth: 130 },
      { prop: 'cabinNameSnapshot', label: '舱型', minWidth: 130 },
      { prop: 'salePrice', label: '售价', type: 'money', width: 110 },
      { prop: 'marketPrice', label: '划线价', type: 'money', width: 120 },
      { prop: 'priceRuleLabel', label: '差价规则', minWidth: 140 },
      { prop: 'totalSeats', label: '总库存', width: 90 },
      { prop: 'remainingSeats', label: '可售库存', width: 100 },
      { prop: 'soldSeats', label: '已售', width: 80 },
      { prop: 'bookingDeadline', label: '预订截止', type: 'date', width: 180 },
      { prop: 'serviceConfirmDaysBefore', label: '提前确认天数', width: 120 },
      { prop: 'onShelf', label: '已发布', type: 'boolean', width: 90 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'common', width: 110 }
    ],
    normalizeRow: (row) => {
      const cabinName =
        row.cabinNameSnapshot || row.cabinTypeNameSnapshot || row.cabinTypeName || '-'
      const routeName = row.routeName || row.routeNameSnapshot || `航线#${row.routeId || '-'}`
      const scheduleNo = row.scheduleNo || `航期#${row.scheduleId || '-'}`
      const totalSeats = Math.max(0, Number(row.totalSeats || 0))
      const remainingSeats = Math.max(0, Number(row.remainingSeats || 0))
      return {
        ...row,
        routeName,
        scheduleNo,
        cabinNameSnapshot: cabinName,
        productUniqueId:
          row.productUniqueId || `${row.routeId || '-'}_${row.scheduleId || '-'}_${row.id || '-'}`,
        productName: row.productName || [routeName, scheduleNo, cabinName].join(' / '),
        priceRuleMode: getCabinPriceRuleMode(row),
        percentDiff: getCabinPercentDiff(row),
        priceRuleLabel: getCabinPriceRuleLabel(row),
        totalSeats,
        remainingSeats,
        soldSeats: Math.max(0, totalSeats - remainingSeats)
      }
    },
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:schedule-cabin:update',
        successText: '产品已发布到用户端',
        visible: ({ row }) => row.onShelf !== true,
        api: (row) => CruiseScheduleCabinApi.update({ id: row.id, onShelf: true, status: 0 })
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:schedule-cabin:update',
        successText: '产品已从用户端下架',
        visible: ({ row }) => row.onShelf === true,
        api: (row) => CruiseScheduleCabinApi.update({ id: row.id, onShelf: false, status: 1 })
      }
    ],
    statCards: [
      { label: '已配置产品', prop: 'totalCabins', suffix: '个' },
      { label: '可售库存', prop: 'availableStock', suffix: '位' }
    ]
  },
  productInventory: {
    title: '库存管理',
    subtitle: '按产品维度查看航线、航期、仓型和库存变化，支持快速编辑总库存与可售库存。',
    permissionPrefix: 'cruise:schedule-cabin',
    rowKey: 'productUniqueId',
    api: CruiseScheduleCabinApi,
    canCreate: () => false,
    canDelete: () => false,
    buildSubmitData: (formData) => clean(pick(formData, ['id', 'totalSeats', 'remainingSeats'])),
    searchFields: [
      { prop: 'keyword', label: '关键字', placeholder: '产品编号 / 航线名 / 航期 / 仓型' },
      { prop: 'routeId', label: '航线', type: 'select', optionsApi: loadRouteOptions },
      { prop: 'scheduleId', label: '航期', type: 'select', optionsApi: loadScheduleOptions }
    ],
    formFields: [
      { prop: 'productUniqueId', label: '产品编号', disabled: true, span: 24 },
      { prop: 'routeName', label: '航线名', disabled: true },
      { prop: 'scheduleNo', label: '航期', disabled: true },
      { prop: 'cabinNameSnapshot', label: '仓型', disabled: true },
      { prop: 'totalSeats', label: '总库存', type: 'number', required: true },
      { prop: 'remainingSeats', label: '可售库存', type: 'number', required: true },
      { prop: 'soldSeats', label: '已售', type: 'number', disabled: true },
      { prop: 'remainingStock', label: '剩余库存', type: 'number', disabled: true }
    ],
    columns: [
      { prop: 'productUniqueId', label: '产品编号', minWidth: 160 },
      { prop: 'routeName', label: '航线名', minWidth: 180 },
      { prop: 'scheduleNo', label: '航期', minWidth: 140 },
      { prop: 'cabinNameSnapshot', label: '仓型', minWidth: 130 },
      { prop: 'totalSeats', label: '总库存', width: 100 },
      { prop: 'remainingSeats', label: '可售库存', width: 110 },
      { prop: 'soldSeats', label: '已售', width: 90 },
      { prop: 'remainingStock', label: '剩余库存', width: 110 }
    ],
    normalizeRow: (row) => {
      const cabinName =
        row.cabinNameSnapshot || row.cabinTypeNameSnapshot || row.cabinTypeName || '-'
      const routeName = row.routeName || row.routeNameSnapshot || `航线#${row.routeId || '-'}`
      const scheduleNo = row.scheduleNo || row.scheduleCode || `航期#${row.scheduleId || '-'}`
      const totalSeats = Math.max(0, Number(row.totalSeats ?? row.totalInventory ?? 0))
      const availableSeats = Math.max(
        0,
        Number(row.remainingSeats ?? row.availableSeats ?? row.availableInventory ?? 0)
      )
      const soldSeats = Math.max(
        0,
        Number(row.soldSeats ?? row.soldInventory ?? totalSeats - availableSeats)
      )
      const remainingStock = Math.max(
        0,
        Number(row.remainingStock ?? row.leftSeats ?? totalSeats - soldSeats)
      )
      return {
        ...row,
        productUniqueId:
          row.productUniqueId || `${row.routeId || '-'}_${row.scheduleId || '-'}_${row.id || '-'}`,
        routeName,
        scheduleNo,
        cabinNameSnapshot: cabinName,
        totalSeats,
        remainingSeats: availableSeats,
        soldSeats,
        remainingStock
      }
    },
    statCards: [
      { label: '产品库存项', prop: 'totalCabins', suffix: '个' },
      { label: '可售库存', prop: 'availableStock', suffix: '位' }
    ]
  },
  homeConfig: {
    title: '首页运营配置',
    subtitle: '按资源类型维护轮播图、首页入口、活动页和热门路线。',
    permissionPrefix: (queryParams) => homePermissionMap[queryParams.resourceType || 'banner'],
    rowKey: 'id',
    addButtonText: '新增配置',
    api: (queryParams) => homeApiMap[queryParams.resourceType || 'banner'],
    defaultQuery: { resourceType: 'banner' },
    buildQueryParams: (queryParams) => {
      const { resourceType, ...params } = queryParams
      return clean(params)
    },
    normalizeRow: (row, queryParams) => {
      const resourceType = queryParams.resourceType || 'banner'
      const imageUrls = normalizeImageUrls(row.imageUrls || row.imageUrl)
      return {
        ...row,
        resourceType,
        resourceLabel: homeResourceLabelMap[resourceType],
        displayImage: imageUrls[0] || row.iconUrl || row.coverImageUrl,
        targetText: row.targetValue || row.targetUrl || row.targetId || row.routeId || '-'
      }
    },
    buildSubmitData: (formData, _mode, queryParams) => {
      const resourceType = queryParams.resourceType || 'banner'
      const data = pick(formData, homeSubmitKeys[resourceType])
      if (resourceType === 'banner') {
        const imageUrls = normalizeImageUrls(formData.imageUrls)
        if (imageUrls.length > 1) {
          return imageUrls.map((imageUrl, index) =>
            clean({
              ...data,
              id: index === 0 ? data.id : undefined,
              imageUrl,
              sort: typeof data.sort === 'number' ? data.sort + index : data.sort
            })
          )
        }
        data.imageUrl = imageUrls[0]
      }
      return clean(data)
    },
    searchFields: [
      {
        prop: 'resourceType',
        label: '配置类型',
        type: 'select',
        options: homeResourceOptions,
        defaultValue: 'banner'
      },
      { prop: 'keyword', label: '关键词', placeholder: '标题 / 跳转目标' },
      statusSearchField(),
      { prop: 'visible', label: '可见', type: 'select', options: yesNoOptions }
    ],
    formFields: [
      { prop: 'title', label: '标题', required: true, span: 24 },
      {
        prop: 'imageUrls',
        label: '轮播图片',
        type: 'uploadImages',
        span: 24,
        limit: 6,
        width: '180px',
        height: '96px',
        defaultValue: [],
        valueFrom: (row) => normalizeImageUrls(row.imageUrls || row.imageUrl),
        required: ({ queryParams }) => queryParams.resourceType === 'banner',
        show: ({ queryParams }) => queryParams.resourceType === 'banner'
      },
      {
        prop: 'imageUrl',
        label: '活动图片',
        type: 'uploadImage',
        span: 24,
        width: '240px',
        height: '128px',
        show: ({ queryParams }) => queryParams.resourceType === 'activityPage'
      },
      {
        prop: 'coverImageUrl',
        label: '封面地址',
        span: 24,
        show: ({ queryParams }) => queryParams.resourceType === 'hotRoute'
      },
      {
        prop: 'iconUrl',
        label: '图标地址',
        span: 24,
        show: ({ queryParams }) => queryParams.resourceType === 'homeEntry'
      },
      {
        prop: 'targetType',
        label: '跳转类型',
        type: 'select',
        options: bannerTargetTypeOptions,
        required: ({ queryParams }) => queryParams.resourceType === 'banner',
        show: ({ queryParams }) => ['banner', 'homeEntry'].includes(queryParams.resourceType)
      },
      {
        prop: 'targetValue',
        label: '跳转值',
        required: ({ queryParams }) => queryParams.resourceType === 'banner',
        placeholder: '航线编号、页面路径或外部链接',
        show: ({ queryParams }) => queryParams.resourceType === 'banner'
      },
      {
        prop: 'targetId',
        label: '跳转目标ID',
        type: 'number',
        show: ({ queryParams }) => queryParams.resourceType === 'homeEntry'
      },
      {
        prop: 'targetUrl',
        label: '活动链接',
        span: 24,
        show: ({ queryParams }) => queryParams.resourceType === 'activityPage'
      },
      {
        prop: 'content',
        label: '活动内容',
        type: 'textarea',
        span: 24,
        show: ({ queryParams }) => queryParams.resourceType === 'activityPage'
      },
      {
        prop: 'routeId',
        label: '航线编号',
        type: 'number',
        show: ({ queryParams }) => queryParams.resourceType === 'hotRoute'
      },
      {
        prop: 'scheduleId',
        label: '航期ID',
        type: 'number',
        show: ({ queryParams }) => queryParams.resourceType === 'hotRoute'
      },
      {
        prop: 'minPrice',
        label: '展示价(元)',
        type: 'number',
        unit: 'yuan',
        show: ({ queryParams }) => queryParams.resourceType === 'hotRoute'
      },
      {
        prop: 'phase',
        label: '阶段',
        type: 'number',
        show: ({ queryParams }) => queryParams.resourceType === 'homeEntry'
      },
      {
        prop: 'visible',
        label: '是否可见',
        type: 'switch',
        show: ({ queryParams }) => queryParams.resourceType === 'homeEntry'
      },
      {
        prop: 'startTime',
        label: '开始时间',
        type: 'datetime',
        show: ({ queryParams }) => ['banner', 'activityPage'].includes(queryParams.resourceType)
      },
      {
        prop: 'endTime',
        label: '结束时间',
        type: 'datetime',
        show: ({ queryParams }) => ['banner', 'activityPage'].includes(queryParams.resourceType)
      },
      {
        prop: 'status',
        label: '状态',
        type: 'select',
        options: commonStatusOptions,
        required: true,
        defaultValue: 0
      },
      { prop: 'sort', label: '排序', type: 'number', defaultValue: 0 }
    ],
    columns: [
      { prop: 'resourceLabel', label: '类型', width: 100 },
      { prop: 'title', label: '标题', minWidth: 180 },
      { prop: 'displayImage', label: '图片/图标', minWidth: 180 },
      { prop: 'targetType', label: '跳转类型', width: 120 },
      { prop: 'targetText', label: '跳转目标', minWidth: 150 },
      { prop: 'visible', label: '可见', type: 'boolean', width: 80 },
      { prop: 'phase', label: '阶段', width: 80 },
      { prop: 'minPrice', label: '展示价', type: 'money', width: 120 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'common', width: 100 },
      { prop: 'sort', label: '排序', width: 80 },
      { prop: 'startTime', label: '开始时间', type: 'date', width: 180 },
      { prop: 'endTime', label: '结束时间', type: 'date', width: 180 }
    ]
  },
  homeBanner: {
    title: 'Banner配置',
    subtitle: '配置 Banner 图片、标题、排序、上下架；每个 Banner 必须绑定跳转目标才可上架。',
    permissionPrefix: 'cruise:banner',
    rowKey: 'id',
    addButtonText: '新增 Banner',
    api: CruiseBannerApi,
    buildSubmitData: buildBannerSubmitData,
    normalizeRow: (row) => {
      const imageUrls = normalizeImageUrls(row.imageUrls || row.imageUrl)
      return {
        ...row,
        displayImage: imageUrls[0] || row.imageUrl,
        targetId:
          row.targetType === 'NAVIGATION_TARGET'
            ? Number(row.targetValue) || row.targetValue
            : undefined,
        targetText:
          row.targetName || row.navigationTargetName || row.targetValue || row.targetUrl || '-'
      }
    },
    searchFields: [
      { prop: 'keyword', label: '关键词', placeholder: 'Banner 标题 / 跳转目标' },
      statusSearchField()
    ],
    formFields: [
      { prop: 'title', label: 'Banner标题', required: true, span: 24 },
      {
        prop: 'imageUrls',
        label: 'Banner图片',
        type: 'uploadImages',
        span: 24,
        limit: 6,
        width: '220px',
        height: '118px',
        defaultValue: [],
        valueFrom: (row) => normalizeImageUrls(row.imageUrls || row.imageUrl),
        required: true
      },
      {
        prop: 'targetId',
        label: '跳转目标',
        type: 'select',
        optionsApi: loadNavigationTargetOptions,
        valueFrom: (row) => Number(row.targetValue) || row.targetValue,
        required: true,
        span: 24
      },
      { prop: 'startTime', label: '开始时间', type: 'datetime' },
      { prop: 'endTime', label: '结束时间', type: 'datetime' },
      {
        prop: 'status',
        label: '上下架',
        type: 'select',
        options: commonStatusOptions,
        required: true,
        defaultValue: 0
      },
      { prop: 'sort', label: '排序', type: 'number', defaultValue: 0 }
    ],
    columns: [
      { prop: 'title', label: 'Banner标题', minWidth: 190 },
      { prop: 'displayImage', label: '图片', type: 'image', width: 120 },
      { prop: 'targetText', label: '绑定跳转目标', minWidth: 180 },
      { prop: 'status', label: '上下架', type: 'status', statusType: 'shelf', width: 100 },
      { prop: 'sort', label: '排序', width: 80 },
      { prop: 'startTime', label: '开始时间', type: 'date', width: 180 },
      { prop: 'endTime', label: '结束时间', type: 'date', width: 180 }
    ],
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:banner:update',
        successText: 'Banner 已上架',
        visible: ({ row }) => !isShelfEnabled(row.status),
        api: (row) => CruiseBannerApi.updateStatus(row.id, 0)
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:banner:update',
        successText: 'Banner 已下架',
        visible: ({ row }) => isShelfEnabled(row.status),
        api: (row) => CruiseBannerApi.updateStatus(row.id, 1)
      }
    ]
  },
  navigationTarget: {
    title: '页面路径管理',
    subtitle:
      '统一维护可被 Banner 选择的跳转目标。内部页面用相对路径；活动页保存后系统自动生成路径记录，H5 外链才手动填完整 URL。',
    permissionPrefix: 'cruise:navigation-target',
    rowKey: 'name',
    addButtonText: '新增页面路径',
    api: CruiseNavigationTargetApi,
    normalizeRow: (row) => ({
      ...row,
      targetTypeLabel: navigationTargetTypeLabelMap[row.targetType] || row.targetType || '-',
      fullPath: [row.path, row.params].filter(Boolean).join('?') || '-'
    }),
    searchFields: [
      { prop: 'keyword', label: '关键词', placeholder: '路径名称 / 页面路径 / 参数' },
      {
        prop: 'targetType',
        label: '路径类型',
        type: 'select',
        options: navigationTargetTypeOptions
      },
      statusSearchField()
    ],
    formFields: [
      { prop: 'name', label: '路径名称', required: true },
      {
        prop: 'targetType',
        label: '路径类型',
        type: 'select',
        options: navigationTargetTypeOptions,
        required: true,
        defaultValue: 'ROUTE',
        remark:
          '航线详情、活动页、小程序页面使用前台相对路径；活动页通常由“活动页管理”自动生成，无需手动新增。'
      },
      {
        prop: 'path',
        label: '页面路径/外部链接',
        span: 24,
        placeholder: '/pages/cruise/detail 或 https://example.com',
        required: true,
        remark: ({ formData }) => {
          if (formData.targetType === 'ACTIVITY_PAGE') {
            return `活动页保存后会自动生成 ${buildActivityPageJumpPath()}；这里仅用于人工补录或修正。`
          }
          if (formData.targetType === 'H5_URL') {
            return 'H5 外链请填写完整 https:// 地址；不要只填相对路径。'
          }
          return '内部页面请填写相对路径，参数建议放到“默认参数”，避免运营手写长链接。'
        }
      },
      {
        prop: 'params',
        label: '默认参数',
        type: 'textarea',
        span: 24,
        placeholder: 'id=10001 或 JSON 参数，可留空',
        remark: ({ formData }) =>
          formData.targetType === 'ACTIVITY_PAGE'
            ? '活动页自动生成时会写入 id=活动ID；手动补录时需要和活动ID保持一致。'
            : '可填写 query 参数或 JSON 参数；没有参数时保持为空。'
      },
      {
        prop: 'status',
        label: '状态',
        type: 'select',
        options: commonStatusOptions,
        required: true,
        defaultValue: 0
      }
    ],
    columns: [
      { prop: 'name', label: '路径名称', minWidth: 180 },
      { prop: 'targetTypeLabel', label: '路径类型', width: 120 },
      { prop: 'path', label: '页面路径/H5链接', minWidth: 260 },
      { prop: 'params', label: '参数', minWidth: 160 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'common', width: 100 }
    ]
  },
  activityPage: {
    title: '活动页管理',
    subtitle:
      '创建活动专题页（图文或外链），配置有效时间，过期自动下架；保存后系统自动生成前台相对路径并写入页面路径管理。',
    permissionPrefix: 'cruise:activity-page',
    rowKey: 'title',
    addButtonText: '新增活动页',
    api: CruiseActivityPageApi,
    buildSubmitData: buildActivityPageSubmitData,
    normalizeRow: (row) => ({
      ...row,
      displayImage: row.imageUrl,
      targetText:
        row.targetName ||
        row.navigationTargetName ||
        row.targetUrl ||
        row.generatedPath ||
        [row.pagePath, row.pageParams].filter(Boolean).join('?') ||
        '-'
    }),
    searchFields: [
      { prop: 'keyword', label: '关键词', placeholder: '活动标题 / 外链 / 内容' },
      statusSearchField()
    ],
    formFields: [
      { prop: 'title', label: '活动标题', required: true, span: 24 },

      {
        prop: 'imageUrl',
        label: '活动图片',
        type: 'uploadImage',
        span: 24,
        width: '240px',
        height: '128px'
      },
      {
        prop: 'targetUrl',
        label: '外链/H5地址（可选）',
        span: 24,
        placeholder: '只有跳第三方 H5 时填写，如 https://example.com',
        remark: '普通活动专题页不填外链，系统会自动生成内部相对路径供 Banner 选择。'
      },
      {
        prop: 'content',
        label: '图文内容',
        type: 'textarea',
        span: 24,
        placeholder: '可填写活动说明、权益规则或图文详情'
      },
      { prop: 'startTime', label: '开始时间', type: 'datetime' },
      { prop: 'endTime', label: '结束时间', type: 'datetime', required: true },
      {
        prop: 'status',
        label: '上下架',
        type: 'select',
        options: commonStatusOptions,
        required: true,
        defaultValue: 0
      },
      { prop: 'sort', label: '排序', type: 'number', defaultValue: 0 }
    ],
    columns: [
      { prop: 'title', label: '活动标题', minWidth: 190 },
      { prop: 'displayImage', label: '图片', type: 'image', width: 120 },
      { prop: 'targetText', label: '活动链接/路径', minWidth: 220 },
      { prop: 'status', label: '上下架', type: 'status', statusType: 'shelf', width: 100 },
      { prop: 'sort', label: '排序', width: 80 },
      { prop: 'startTime', label: '开始时间', type: 'date', width: 180 },
      { prop: 'endTime', label: '结束时间', type: 'date', width: 180 }
    ],
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:activity-page:update',
        successText: '活动页已上架',
        visible: ({ row }) => !isShelfEnabled(row.status),
        api: (row) => CruiseActivityPageApi.updateStatus(row.id, 0)
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:activity-page:update',
        successText: '活动页已下架',
        visible: ({ row }) => isShelfEnabled(row.status),
        api: (row) => CruiseActivityPageApi.updateStatus(row.id, 1)
      }
    ]
  },
  hotRoute: {
    title: '热门航线配置',
    subtitle: '配置首页热门航线列表，支持排序、标签（推荐/爆款/新线）、上下架；内容与航线库联动。',
    permissionPrefix: 'cruise:hot-route',
    rowKey: 'title',
    addButtonText: '新增热门航线',
    api: CruiseHotRouteApi,
    buildSubmitData: buildHotRouteSubmitData,
    normalizeRow: (row) => ({
      ...row,
      routeName: row.routeName || row.routeNameSnapshot || row.title || row.routeId || '-',
      tagLabel: hotRouteTagLabelMap[row.tag] || row.tag || '-',
      displayImage: row.coverImageUrl
    }),
    searchFields: [
      { prop: 'routeId', label: '航线', type: 'select', optionsApi: loadRouteOptions },
      { prop: 'tag', label: '标签', type: 'select', options: hotRouteTagOptions },
      statusSearchField()
    ],
    formFields: [
      {
        prop: 'routeId',
        label: '航线',
        type: 'select',
        optionsApi: loadRouteOptions,
        required: true
      },
      { prop: 'scheduleId', label: '航期', type: 'select', optionsApi: loadScheduleOptions },
      { prop: 'title', label: '展示标题', required: true, span: 24 },
      {
        prop: 'tag',
        label: '标签',
        type: 'select',
        options: hotRouteTagOptions,
        defaultValue: 'RECOMMEND'
      },
      {
        prop: 'coverImageUrl',
        label: '封面图',
        type: 'uploadImage',
        span: 24,
        width: '240px',
        height: '128px'
      },
      { prop: 'minPrice', label: '展示价(元)', type: 'number', unit: 'yuan' },
      {
        prop: 'status',
        label: '上下架',
        type: 'select',
        options: commonStatusOptions,
        required: true,
        defaultValue: 0
      },
      { prop: 'sort', label: '排序', type: 'number', defaultValue: 0 }
    ],
    columns: [
      { prop: 'routeName', label: '关联航线', minWidth: 220 },
      { prop: 'title', label: '展示标题', minWidth: 180 },
      { prop: 'displayImage', label: '封面', type: 'image', width: 120 },
      { prop: 'tagLabel', label: '标签', width: 100 },
      { prop: 'minPrice', label: '展示价', type: 'money', width: 120 },
      { prop: 'status', label: '上下架', type: 'status', statusType: 'shelf', width: 100 },
      { prop: 'sort', label: '排序', width: 80 }
    ],
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:hot-route:update',
        successText: '热门航线已上架',
        visible: ({ row }) => !isShelfEnabled(row.status),
        api: (row) => CruiseHotRouteApi.updateStatus(row.id, 0)
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:hot-route:update',
        successText: '热门航线已下架',
        visible: ({ row }) => isShelfEnabled(row.status),
        api: (row) => CruiseHotRouteApi.updateStatus(row.id, 1)
      }
    ]
  },
  orderConfirm: {
    title: '订单确认工作台',
    subtitle: '查询待确认、补差待支付和已确认订单，执行客服确认、沟通记录和取消操作。',
    permissionPrefix: 'cruise:order',
    rowKey: 'orderNo',
    readonly: true,
    api: CruiseOrderApi,
    searchFields: [
      { prop: 'orderNo', label: '订单号' },
      { prop: 'routeId', label: '航线编号', type: 'number' },
      { prop: 'scheduleId', label: '航期ID', type: 'number' },
      { prop: 'agentId', label: '代理ID', type: 'number' },
      statusSearchField('order')
    ],
    formFields: [],
    columns: [
      { prop: 'orderNo', label: '订单号', minWidth: 160 },
      { prop: 'userId', label: '用户ID', width: 100 },
      { prop: 'routeNameSnapshot', label: '路线', minWidth: 220 },
      { prop: 'shipNameSnapshot', label: '邮轮', minWidth: 130 },
      { prop: 'departureDate', label: '出发日期', type: 'date', width: 120 },
      { prop: 'cabinNameSnapshot', label: '舱型', minWidth: 160 },
      { prop: 'passengerCount', label: '人数', width: 80 },
      { prop: 'totalAmount', label: '总金额', type: 'money', width: 120 },
      { prop: 'paidAmount', label: '已支付', type: 'money', width: 120 },
      { prop: 'priceAdjustAmount', label: '补差', type: 'money', width: 110 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'order', width: 130 }
    ],
    actions: [
      {
        label: '客服确认',
        type: 'primary',
        permission: 'cruise:order:confirm',
        successText: '订单确认已提交',
        fields: [
          {
            prop: 'confirmType',
            label: '确认类型',
            type: 'select',
            options: [
              { label: '无补差确认', value: 'NORMAL' },
              { label: '创建补差单', value: 'PRICE_DIFF' }
            ],
            required: true,
            defaultValue: 'NORMAL'
          },
          { prop: 'hasPriceDiff', label: '是否补差', type: 'switch', defaultValue: false },
          { prop: 'priceDiffAmount', label: '补差金额(元)', type: 'number', unit: 'yuan' },
          { prop: 'priceDiffExpireTime', label: '补差截止', type: 'datetime' },
          { prop: 'result', label: '确认结果' },
          { prop: 'operatorName', label: '操作人' },
          { prop: 'remark', label: '备注', type: 'textarea', span: 24 }
        ],
        api: (row, data) => CruiseOrderApi.serviceConfirm({ orderId: row.id, ...data })
      },
      {
        label: '记录沟通',
        type: 'success',
        permission: 'cruise:order:confirm',
        successText: '沟通记录已保存',
        fields: [
          { prop: 'contactType', label: '沟通方式', required: true, defaultValue: 'PHONE' },
          { prop: 'contactResult', label: '沟通结果', required: true, defaultValue: 'CONNECTED' },
          { prop: 'operatorName', label: '操作人' },
          { prop: 'content', label: '沟通内容', type: 'textarea', span: 24 }
        ],
        api: (row, data) => CruiseOrderApi.createCommunicationLog({ orderId: row.id, ...data })
      },
      {
        label: '取消订单',
        type: 'danger',
        permission: 'cruise:order:cancel',
        successText: '订单已取消',
        fields: [
          { prop: 'operatorName', label: '操作人' },
          { prop: 'remark', label: '取消原因', type: 'textarea', span: 24 }
        ],
        api: (row, data) => CruiseOrderApi.cancel({ orderId: row.id, ...data })
      }
    ]
  },
  refund: {
    title: '退款审批',
    subtitle: '处理全额、部分和补差退款，审批与执行分离。',
    permissionPrefix: 'cruise:refund',
    rowKey: 'refundNo',
    readonly: true,
    api: CruiseRefundApi,
    searchFields: [],
    formFields: [],
    columns: [
      { prop: 'refundNo', label: '退款单号', minWidth: 160 },
      { prop: 'orderNo', label: '订单号', minWidth: 160 },
      { prop: 'userId', label: '用户ID', width: 100 },
      { prop: 'refundType', label: '类型', width: 130 },
      { prop: 'amount', label: '退款金额', type: 'money', width: 120 },
      { prop: 'reason', label: '原因', minWidth: 220 },
      { prop: 'status', label: '状态', type: 'status', statusType: 'refund', width: 120 },
      { prop: 'applyTime', label: '申请时间', type: 'date', width: 180 },
      { prop: 'approveTime', label: '审批时间', type: 'date', width: 180 },
      { prop: 'executeTime', label: '执行时间', type: 'date', width: 180 }
    ],
    actions: [
      {
        label: '审批',
        type: 'primary',
        permission: 'cruise:refund:approve',
        successText: '退款审批已提交',
        fields: [
          { prop: 'approved', label: '是否通过', type: 'switch', defaultValue: true },
          { prop: 'rejectReason', label: '拒绝原因', type: 'textarea', span: 24 }
        ],
        api: (row, data) => CruiseRefundApi.approve({ refundOrderId: row.id, ...data })
      },
      {
        label: '执行退款',
        type: 'success',
        permission: 'cruise:refund:execute',
        successText: '退款执行已提交',
        fields: [{ prop: 'requestNo', label: '请求流水号', placeholder: '可留空由后端适配器处理' }],
        api: (row, data) => CruiseRefundApi.execute({ refundOrderId: row.id, ...data })
      }
    ]
  },
  memberPlan: {
    title: '会员管理',
    subtitle: '配置会员套餐名称、价格、权益内容与有效期，支持多套餐管理和上下架控制。',
    permissionPrefix: 'cruise:member-plan',
    rowKey: 'name',
    addButtonText: '新增套餐',
    api: CruiseMemberPlanApi,
    canDelete: () => false,
    searchFields: [
      { prop: 'keyword', label: '套餐名称', placeholder: '套餐名称 / 编码 / 权益内容' },
      {
        prop: 'status',
        label: '上架状态',
        type: 'select',
        options: memberPlanStatusOptions
      }
    ],
    formFields: [
      { prop: 'name', label: '套餐名称', required: true },
      { prop: 'code', label: '套餐编码' },
      { prop: 'price', label: '价格(元)', type: 'number', unit: 'yuan', required: true },
      { prop: 'marketPrice', label: '划线价(元)', type: 'number', unit: 'yuan' },
      { prop: 'validDays', label: '有效期(天)', type: 'number', required: true },
      {
        prop: 'rightsContent',
        label: '权益内容',
        type: 'textarea',
        span: 24,
        placeholder: '请输入会员权益内容，可按行填写专属客服、优先预订、生日礼遇等',
        required: true
      },
      {
        prop: 'status',
        label: '上架状态',
        type: 'select',
        options: memberPlanStatusOptions,
        required: true,
        defaultValue: 0
      },
      { prop: 'sort', label: '排序', type: 'number', defaultValue: 0 }
    ],
    columns: [
      { prop: 'name', label: '套餐名称', minWidth: 170 },
      { prop: 'code', label: '编码', width: 130 },
      { prop: 'price', label: '价格', type: 'money', width: 120 },
      { prop: 'marketPrice', label: '划线价', type: 'money', width: 120 },
      { prop: 'validDays', label: '有效期', width: 110 },
      { prop: 'rightsContent', label: '权益内容', minWidth: 300 },
      { prop: 'status', label: '上架状态', type: 'status', statusType: 'shelf', width: 110 },
      { prop: 'sort', label: '排序', width: 80 }
    ],
    actions: [
      {
        label: '上架',
        type: 'success',
        permission: 'cruise:member-plan:update',
        successText: '会员套餐已上架',
        visible: ({ row }) => !isShelfEnabled(row.status),
        api: (row) => CruiseMemberPlanApi.updateStatus(row.id, 0)
      },
      {
        label: '下架',
        type: 'warning',
        permission: 'cruise:member-plan:update',
        successText: '会员套餐已下架',
        visible: ({ row }) => isShelfEnabled(row.status),
        api: (row) => CruiseMemberPlanApi.updateStatus(row.id, 1)
      }
    ]
  },
  agentList: {
    title: '代理商列表',
    subtitle: '维护代理商基础资料、联系方式、默认佣金模式和启动状态。',
    permissionPrefix: 'cruise:agent',
    rowKey: 'id',
    addButtonText: '新增代理商',
    api: CruiseAgentApi,
    canDelete: () => false,
    searchFields: agentSearchFields,
    formFields: agentFormFields,
    columns: [
      ...agentBaseColumns,
      { prop: 'commissionRuleTypeLabel', label: '佣金类型', width: 110 },
      { prop: 'commissionRuleValueLabel', label: '佣金值', width: 120 },
      { prop: 'commissionRuleStartTime', label: '规则开始时间', type: 'date', width: 180 },
      { prop: 'commissionRuleEndTime', label: '规则结束时间', type: 'date', width: 180 }
    ],
    normalizeRow: normalizeAgentRow,
    operationWidth: 420,
    actions: [
      {
        label: '启动',
        type: 'success',
        permission: 'cruise:agent:update',
        successText: '代理商已启动',
        visible: ({ row }) => !isShelfEnabled(row.status),
        api: (row) => CruiseAgentApi.updateStatus(row.id, 'ENABLED')
      },
      {
        label: '关闭',
        type: 'warning',
        permission: 'cruise:agent:update',
        successText: '代理商已关闭',
        visible: ({ row }) => isShelfEnabled(row.status),
        api: (row) => CruiseAgentApi.updateStatus(row.id, 'DISABLED')
      },
      ...agentQrCodeActions,
      ...agentCommissionRuleActions
    ]
  },
  agentQrCode: {
    title: '二维码操作',
    subtitle: '按代理商生成推广二维码；二维码下载和重置仍等待后端补充接口。',
    permissionPrefix: 'cruise:agent',
    rowKey: 'id',
    readonly: true,
    api: CruiseAgentApi,
    searchFields: agentSearchFields,
    formFields: [],
    columns: [
      ...agentBaseColumns,
      { prop: 'qrcodeUrl', label: '推广二维码', type: 'image', width: 120 }
    ],
    actions: [
      {
        label: '生成二维码',
        type: 'primary',
        permission: 'cruise:agent-qrcode:create',
        successText: '推广二维码已生成',
        visible: ({ row }) => !row.qrcodeUrl,
        api: (row) => generateAgentQrCode(row)
      },
      {
        label: '重新生成二维码',
        type: 'warning',
        permission: 'cruise:agent-qrcode:create',
        successText: '推广二维码已重新生成',
        visible: ({ row }) => Boolean(row.qrcodeUrl),
        api: (row) => generateAgentQrCode(row)
      },
      {
        label: '下载二维码',
        type: 'success',
        permission: 'cruise:agent-qrcode:query',
        visible: ({ row }) => Boolean(row.qrcodeUrl),
        api: (row) => downloadAgentQrCode(row)
      }
    ]
  },
  agentCommissionRule: {
    title: '佣金规则配置',
    subtitle: '围绕代理商维护佣金规则，支持按比例或固定金额配置。',
    permissionPrefix: 'cruise:agent',
    rowKey: 'id',
    readonly: true,
    api: CruiseAgentApi,
    searchFields: agentSearchFields,
    formFields: [],
    columns: agentBaseColumns,
    actions: [
      {
        label: '配置默认佣金规则',
        type: 'warning',
        permission: 'cruise:commission-rule:update',
        successText: '佣金规则已保存',
        fields: [
          {
            prop: 'name',
            label: '规则名称',
            required: true,
            valueFrom: (row) => getAgentCommissionRule(row).name || row.commissionRuleName
          },
          {
            prop: 'commissionType',
            label: '佣金类型',
            type: 'select',
            options: [
              { label: '固定金额（元）', value: 'FIXED_AMOUNT' },
              { label: '比例（百分比）', value: 'PERCENT' }
            ],
            required: true,
            defaultValue: 'PERCENT',
            valueFrom: (row) => getAgentCommissionType(row) || 'PERCENT'
          },
          {
            prop: 'percentCommissionValue',
            label: '比例值(%)',
            type: 'number',
            valueFrom: (row) =>
              getAgentCommissionType(row) === 'PERCENT'
                ? getAgentCommissionValue(row, 'PERCENT')
                : undefined,
            required: ({ formData }) => formData.commissionType === 'PERCENT',
            show: ({ formData }) => formData.commissionType === 'PERCENT'
          },
          {
            prop: 'fixedCommissionValue',
            label: '固定值(元)',
            type: 'number',
            unit: 'yuan',
            valueFrom: (row) =>
              getAgentCommissionType(row) === 'FIXED_AMOUNT'
                ? getAgentCommissionValue(row, 'FIXED_AMOUNT')
                : undefined,
            required: ({ formData }) => formData.commissionType === 'FIXED_AMOUNT',
            show: ({ formData }) => formData.commissionType === 'FIXED_AMOUNT'
          },
          {
            prop: 'status',
            label: '状态',
            type: 'select',
            options: commonStatusOptions,
            defaultValue: 0,
            valueFrom: (row) => getAgentCommissionRule(row).status ?? 0
          },
          {
            prop: 'startTime',
            label: '开始时间',
            type: 'datetime',
            valueFrom: (row) =>
              getAgentCommissionRule(row).startTime ||
              row.commissionRuleStartTime ||
              row.ruleStartTime ||
              row.startTime
          },
          {
            prop: 'endTime',
            label: '结束时间',
            type: 'datetime',
            valueFrom: (row) =>
              getAgentCommissionRule(row).endTime ||
              row.commissionRuleEndTime ||
              row.ruleEndTime ||
              row.endTime
          },
          {
            prop: 'remark',
            label: '备注',
            type: 'textarea',
            span: 24,
            valueFrom: (row) => getAgentCommissionRule(row).remark || row.commissionRuleRemark
          }
        ],
        api: (row, data) => {
          const { fixedCommissionValue, percentCommissionValue, ...ruleData } = data
          const commissionValue =
            data.commissionType === 'FIXED_AMOUNT' ? fixedCommissionValue : percentCommissionValue
          return CruiseAgentApi.saveCommissionRule({ agentId: row.id, ...ruleData, commissionValue })
        }
      }
    ]
  },
  agentReconciliation: {
    title: '对账管理',
    subtitle: '查看佣金记录并修改佣金规则、创建对账单等对账动作。',
    permissionPrefix: 'cruise:commission-record',
    rowKey: 'id',
    readonly: true,
    api: { getPage: CruiseAgentApi.getCommissionPage },
    searchFields: [
      { prop: 'orderCreateTime', label: '下单时间', type: 'daterange' },
      { prop: 'orderCompleteTime', label: '完成时间', type: 'daterange' },
      { prop: 'agentCode', label: '代理商编码' },
      { prop: 'agentName', label: '代理商名称' },
      { prop: 'reconciliationStatus', label: '对账状态', type: 'select', options: reconciliationStatusOptions },
      statusSearchField('commission')
    ],
    formFields: [],
    statCards: [
      { label: '总订单金额', prop: 'totalOrderAmount' },
      { label: '总佣金金额', prop: 'totalCommissionAmount' }
    ],
    columns: [
      { prop: 'orderNo', label: '订单号', minWidth: 160 },
      { prop: 'orderTypeLabel', label: '订单类型', width: 110 },
      { prop: 'cabinNameSnapshot', label: '仓型名称', minWidth: 150 },
      { prop: 'orderCreateTime', label: '下单时间', type: 'date', width: 180 },
      { prop: 'orderCompleteTime', label: '完成时间', type: 'date', width: 180 },
      { prop: 'userId', label: '用户ID', width: 100 },
      { prop: 'userName', label: '用户名', width: 120 },
      { prop: 'agentCode', label: '代理商编码', minWidth: 140 },
      { prop: 'agentName', label: '代理商名称', minWidth: 150 },
      { prop: 'commissionRuleLabel', label: '佣金规则', minWidth: 150 },
      { prop: 'recordNo', label: '佣金记录号', minWidth: 160 },
      { prop: 'orderAmount', label: '订单金额', type: 'money', width: 120 },
      { prop: 'commissionAmount', label: '佣金金额', type: 'money', width: 120 },
      { prop: 'reconciliationStatus', label: '对账状态', type: 'status', statusType: 'reconciliation', width: 110 },
      { prop: 'status', label: '佣金状态', type: 'status', statusType: 'commission', width: 110 },
      { prop: 'generatedTime', label: '生成时间', type: 'date', width: 180 }
    ],
    normalizeRow: normalizeCommissionRow,
    batchActions: [
      {
        label: '生成结算单',
        type: 'primary',
        permission: 'cruise:settlement:create',
        successText: '结算单已生成',
        api: (row) => {
          const selectedRows = Array.isArray(row.selectedRows) ? row.selectedRows : []
          const uniqueText = (key: string) =>
            [...new Set(selectedRows.map((item) => item[key]).filter(Boolean).map(String))].join('、')
          const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
          return CruiseAgentApi.createSettlement({
            settlementNo: `JS${Date.now()}`,
            source: 'SELECTED_COMMISSION_RECORDS',
            agentName: uniqueText('agentName') || '-',
            agentCode: uniqueText('agentCode') || '-',
            settlementTime: now,
            settlementAmount: selectedRows.reduce(
              (sum, item) => sum + Number(item.commissionAmount || 0),
              0
            ),
            orderAmount: selectedRows.reduce((sum, item) => sum + Number(item.orderAmount || 0), 0),
            commissionAmount: selectedRows.reduce(
              (sum, item) => sum + Number(item.commissionAmount || 0),
              0
            ),
            commissionRecordIds: selectedRows.map((item) => item.id),
            recordNos: selectedRows.map((item) => item.recordNo).filter(Boolean),
            orderNos: selectedRows.map((item) => item.orderNo).filter(Boolean),
            settlementStatus: 'UNSETTLED'
          })
        }
      },
      {
        label: '导出对账单',
        type: 'success',
        permission: 'cruise:reconciliation:export',
        successText: '对账单 Excel 已导出',
        api: (row) => exportReconciliationExcel(row)
      }
    ],
    actions: [
      {
        label: '编辑',
        type: 'primary',
        permission: 'cruise:commission-record:update',
        successText: '对账记录已保存',
        fields: [
          { prop: 'orderNo', label: '订单号', disabled: true },
          { prop: 'cabinNameSnapshot', label: '仓型名称' },
          { prop: 'orderAmount', label: '订单金额', type: 'number', unit: 'yuan' },
          { prop: 'commissionAmount', label: '佣金金额', type: 'number', unit: 'yuan' },
          { prop: 'reconciliationStatus', label: '对账状态', type: 'select', options: reconciliationStatusOptions }
        ],
        api: (row, data) =>
          CruiseAgentApi.updateCommissionRecord({
            id: row.id,
            orderNo: data.orderNo,
            cabinNameSnapshot: data.cabinNameSnapshot,
            orderAmount: data.orderAmount,
            commissionAmount: data.commissionAmount,
            reconciliationStatus: data.reconciliationStatus
          })
      },
      {
        label: '修改佣金规则',
        type: 'success',
        permission: 'cruise:commission-record:update',
        successText: '佣金规则已修改',
        fields: [
          {
            prop: 'orderNo',
            label: '订单号',
            required: true,
            disabled: true,
            valueFrom: (row) => row.orderNo
          },
          {
            prop: 'commissionRuleMode',
            label: '佣金规则',
            type: 'select',
            options: [
              { label: '使用代理商默认佣金规则', value: 'DEFAULT' },
              { label: '自定义本次佣金规则', value: 'CUSTOM' }
            ],
            required: true,
            defaultValue: 'DEFAULT',
            span: 24,
            remark: ({ formData }) =>
              formData.commissionRuleMode === 'CUSTOM'
                ? '自定义规则仅用于当前佣金记录，不修改代理商列表里的默认佣金规则。'
                : '默认按照代理商列表里配置的默认佣金规则计算。'
          },
          {
            prop: 'commissionType',
            label: '自定义类型',
            type: 'select',
            options: [
              { label: '固定金额（元）', value: 'FIXED_AMOUNT' },
              { label: '比例（百分比）', value: 'PERCENT' }
            ],
            defaultValue: 'PERCENT',
            required: ({ formData }) => formData.commissionRuleMode === 'CUSTOM',
            show: ({ formData }) => formData.commissionRuleMode === 'CUSTOM'
          },
          {
            prop: 'percentCommissionValue',
            label: '比例值(%)',
            type: 'number',
            required: ({ formData }) =>
              formData.commissionRuleMode === 'CUSTOM' && formData.commissionType === 'PERCENT',
            show: ({ formData }) =>
              formData.commissionRuleMode === 'CUSTOM' && formData.commissionType === 'PERCENT'
          },
          {
            prop: 'fixedCommissionValue',
            label: '固定值(元)',
            type: 'number',
            unit: 'yuan',
            required: ({ formData }) =>
              formData.commissionRuleMode === 'CUSTOM' && formData.commissionType === 'FIXED_AMOUNT',
            show: ({ formData }) =>
              formData.commissionRuleMode === 'CUSTOM' && formData.commissionType === 'FIXED_AMOUNT'
          }
        ],
        api: (row, data) => {
          const payload: Record<string, any> = {
            id: row.id,
            orderId: row.orderId || data.orderId,
            commissionRuleMode: data.commissionRuleMode || 'DEFAULT'
          }
          if (payload.commissionRuleMode === 'CUSTOM') {
            payload.commissionType = data.commissionType
            payload.commissionValue =
              data.commissionType === 'FIXED_AMOUNT'
                ? data.fixedCommissionValue
                : data.percentCommissionValue
          }
          return CruiseAgentApi.updateCommissionRule(payload)
        }
      },
      {
        label: '创建对账单',
        type: 'primary',
        permission: 'cruise:reconciliation:create',
        successText: '对账批次已创建',
        fields: [
          {
            prop: 'agentId',
            label: '代理商ID',
            type: 'number',
            required: true,
            defaultValue: ({ row }: { row?: Record<string, any> }) => row?.agentId
          },
          { prop: 'startDate', label: '开始日期', type: 'date' },
          { prop: 'endDate', label: '结束日期', type: 'date' },
          { prop: 'remark', label: '备注', type: 'textarea', span: 24 }
        ],
        api: (row, data) =>
          CruiseAgentApi.createReconciliation({ agentId: row.agentId || data.agentId, ...data })
      }
    ]
  },
  agentSettlement: {
    title: '结算操作',
    subtitle: '按代理商新增结算记录，登记结算单号、结算时间和结算金额。',
    permissionPrefix: 'cruise:settlement',
    rowKey: 'id',
    addButtonText: '新增结算',
    readonly: false,
    api: {
      getPage: CruiseAgentApi.getSettlementPage,
      create: CruiseAgentApi.createSettlement,
      get: CruiseAgentApi.getSettlement
    },
    searchFields: [
      { prop: 'settlementNo', label: '结算单号' },
      { prop: 'agentName', label: '代理商名称' },
      { prop: 'agentCode', label: '代理商编号' },
      {
        prop: 'settlementStatus',
        label: '结算状态',
        type: 'select',
        options: [
          { label: '未结算', value: 'UNSETTLED' },
          { label: '已结算', value: 'SETTLED' }
        ]
      }
    ],
    formFields: [
      {
        prop: 'settlementNo',
        label: '结算单号',
        required: true,
        defaultValue: () => `JS${Date.now()}`
      },
      { prop: 'agentName', label: '代理商名称', required: true },
      { prop: 'agentCode', label: '代理商编号', required: true },
      {
        prop: 'settlementTime',
        label: '结算时间',
        type: 'datetime',
        required: true,
        defaultValue: () => new Date().toISOString().slice(0, 19).replace('T', ' ')
      },
      { prop: 'settlementAmount', label: '结算金额', type: 'number', unit: 'yuan', required: true }
    ],
    columns: agentSettlementColumns,
    normalizeRow: normalizeSettlementRow,
    actions: [
      {
        label: '登记结算',
        type: 'success',
        permission: 'cruise:settlement:create',
        successText: '结算记录已创建',
        fields: [
          { prop: 'reconciliationId', label: '对账批次ID', type: 'number', required: true },
          { prop: 'method', label: '结算方式', type: 'select', options: settlementMethodOptions },
          { prop: 'transactionNo', label: '交易流水号' },
          { prop: 'remark', label: '备注', type: 'textarea', span: 24 }
        ],
        api: (row, data) =>
          CruiseAgentApi.createSettlement({
            ...row,
            ...data,
            id: row.id,
            settlementStatus: 'SETTLED',
            settlementTime: row.settlementTime || new Date().toISOString().slice(0, 19).replace('T', ' ')
          })
      }
    ]
  }
}
