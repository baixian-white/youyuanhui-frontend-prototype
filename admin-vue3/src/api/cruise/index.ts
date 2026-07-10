import request from '@/config/axios'
import {
  CRUISE_DATA_MODE_CONFIG,
  CRUISE_DATA_MODE_STORAGE_KEY,
  CRUISE_DEMO_MODE,
  normalizeCruiseDataMode
} from '@/config/cruise'
import type { CruiseDataMode } from '@/config/cruise'
export { CRUISE_DATA_MODE_CONFIG, CRUISE_DATA_MODE_STORAGE_KEY } from '@/config/cruise'
import {
  agentRows,
  cabinRows,
  cloneRows,
  formatMoney,
  homeConfigRows,
  inventoryLogRows,
  memberPlanRows,
  orderRows,
  refundRows,
  reportAgentSummary,
  reportOrderSummary,
  routeRows,
  scheduleRows
} from './mock'

export interface CruisePageReqVO {
  pageNo: number
  pageSize: number
  [key: string]: any
}

type Row = Record<string, any>
type Store = Record<string, Row[]>

const clone = <T>(value: T): T => {
  if (value === undefined || value === null) return value
  return JSON.parse(JSON.stringify(value))
}

const readStorage = (key: string) => {
  try {
    if (typeof localStorage === 'undefined') return undefined
    return localStorage.getItem(key)
  } catch (error) {
    return undefined
  }
}

const writeStorage = (key: string, value: string) => {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value)
  } catch (error) {}
}

export const getCruiseDataMode = (): CruiseDataMode => {
  if (!CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch) return CRUISE_DATA_MODE_CONFIG.defaultMode
  return normalizeCruiseDataMode(
    readStorage(CRUISE_DATA_MODE_STORAGE_KEY),
    CRUISE_DATA_MODE_CONFIG.defaultMode
  )
}

export const setCruiseDataMode = (mode: CruiseDataMode | boolean) => {
  const nextMode = normalizeCruiseDataMode(mode, CRUISE_DATA_MODE_CONFIG.defaultMode)
  if (!CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch) return CRUISE_DATA_MODE_CONFIG.defaultMode
  writeStorage(CRUISE_DATA_MODE_STORAGE_KEY, nextMode)
  return nextMode
}

export const isCruiseDemoMode = () => getCruiseDataMode() === CRUISE_DEMO_MODE
export const isCruiseModeSwitchEnabled = () => CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch

const toIdMap = (rows: Row[], field: string) => {
  const map = new Map<string, number>()
  rows.forEach((row, index) => {
    const key = String(row[field] || '')
    if (key && !map.has(key)) map.set(key, index + 1)
  })
  return map
}

const uniqueRows = (rows: Row[], field: string, nameKey = 'name') =>
  Array.from(new Set(rows.map((row) => row[field]).filter(Boolean))).map((value, index) => ({
    id: index + 1,
    [nameKey]: value,
    name: value,
    status: 0,
    onShelf: true,
    sort: (index + 1) * 10
  }))

const shipIdMap = toIdMap(routeRows, 'shipName')
const portIdMap = toIdMap(routeRows, 'departurePort')
const destinationIdMap = toIdMap(routeRows, 'destination')
const cabinTypeIdMap = toIdMap(cabinRows, 'cabinTypeName')
const routeIdMap = new Map(routeRows.map((row) => [row.routeName, row.id]))
const routeCodeMap = new Map(routeRows.map((row) => [row.routeName, row.routeCode]))
const scheduleIdMap = new Map(scheduleRows.map((row) => [row.scheduleCode, row.id]))
const scheduleByCodeMap = new Map(
  scheduleRows.map((row) => [
    row.scheduleCode,
    {
      ...row,
      scheduleNo: row.scheduleCode,
      routeId: routeIdMap.get(row.routeName),
      routeNo: routeCodeMap.get(row.routeName),
      routeCode: routeCodeMap.get(row.routeName),
      routeName: row.routeName
    }
  ])
)
const paidOrderStatuses = new Set([
  'TENTATIVE',
  'WAITING_CONFIRM',
  'PRICE_ADJUST_PENDING',
  'CONFIRMED',
  'BOARDING',
  'COMPLETED'
])

const refundStatusValueMap: Record<string, string | number> = {
  REFUND_APPLIED: 10,
  REFUND_APPROVED: 20,
  REFUND_REJECTED: 30,
  REFUND_EXECUTING: 40,
  REFUND_EXECUTED: 50,
  REFUND_FAILED: 60
}

const normalizeRefundType = (type: unknown) => {
  const value = String(type || '').trim()
  if (!value) return value
  if (['FULL', 'ORDER', '全额退款', '整单退款'].includes(value)) return 'FULL'
  return 'PARTIAL'
}

const nowText = () => {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const withOrderOperationTime = (patch: Row) => {
  const time = nowText()
  return { updateTime: time, lastOperationTime: time, ...patch }
}

const commissionTypeTextMap: Record<string, string> = {
  PERCENT: '比例',
  FIXED_AMOUNT: '固定佣金'
}

const normalizeCommissionType = (value: any) => {
  const text = String(value || '').trim()
  if (text === '比例' || text === '百分比' || text.includes('比例')) return 'PERCENT'
  if (text === '固定佣金' || text === '固定金额' || text.includes('固定')) return 'FIXED_AMOUNT'
  return text
}

const getCommissionRule = (agent?: Row) =>
  agent?.commissionRule && typeof agent.commissionRule === 'object' ? agent.commissionRule : {}

const getAgentCode = (agent?: Row, agentId?: number | string) =>
  agent?.code || agent?.agentCode || (agentId ? `AGT-${String(agentId).padStart(3, '0')}` : '-')

const getCommissionRuleValue = (agent: Row | undefined, type: string) => {
  const rule = getCommissionRule(agent)
  if (rule.commissionValue !== undefined && rule.commissionValue !== null && rule.commissionValue !== '') {
    return rule.commissionValue
  }
  if (type === 'PERCENT') return agent?.commissionRate ?? agent?.commissionValue
  return agent?.commissionValue
}

const formatCommissionRuleValue = (type: string, value: any) => {
  if (value === undefined || value === null || value === '') return '-'
  if (type === 'PERCENT') {
    const text = String(value).trim()
    return text.endsWith('%') ? text : `${text}%`
  }
  if (type === 'FIXED_AMOUNT') return formatMoney(Number(value))
  return String(value)
}

const buildCommissionRecord = (order: Row, agent?: Row, index = 0, patch: Row = {}) => {
  const orderStatus = String(order.status || '')
  const orderCompleteTime =
    order.completeTime ||
    order.completedTime ||
    (orderStatus === 'COMPLETED' ? order.updateTime || order.lastOperationTime : '')
  const agentId = order.agentId ?? agent?.id
  const agentCode = getAgentCode(agent, agentId)
  const agentName = order.agentName || agent?.agentName || agent?.name || '-'
  const type = normalizeCommissionType(
    getCommissionRule(agent).commissionType || agent?.commissionType || agent?.commissionMode
  )
  const typeLabel = commissionTypeTextMap[type] || '-'
  const ruleValue = getCommissionRuleValue(agent, type)
  const ruleValueLabel = formatCommissionRuleValue(type, ruleValue)
  const commissionRuleLabel = typeLabel === '-' ? '-' : `${typeLabel} / ${ruleValueLabel}`
  const orderAmount = Number(order.totalAmount || order.paidAmount || 0)
  const commissionAmount =
    type === 'FIXED_AMOUNT'
      ? Number(ruleValue || 0)
      : Math.round((orderAmount * Number(ruleValue || 0)) / 100)

  return {
    id: 9000 + index + 1,
    recordNo: `CM${String(order.id ?? index + 1).padStart(8, '0')}`,
    orderId: order.id,
    orderNo: order.orderNo,
    orderType: 'CRUISE_ORDER',
    cabinNameSnapshot: order.cabinNameSnapshot || order.cabinTypeNameSnapshot || order.cabinTypeName || '-',
    cabinTypeNameSnapshot: order.cabinTypeNameSnapshot || order.cabinNameSnapshot || order.cabinTypeName || '-',
    orderCreateTime: order.createTime,
    orderCompleteTime,
    userId: order.userId,
    userName: order.userName,
    agentId,
    agentCode,
    agentCodeSnapshot: agentCode,
    agentName,
    agentNameSnapshot: agentName,
    commissionType: type,
    commissionValue: ruleValue,
    commissionRuleTypeLabel: typeLabel,
    commissionRuleValueLabel: ruleValueLabel,
    commissionRuleLabel,
    commissionRule: commissionRuleLabel,
    orderAmount,
    commissionAmount,
    reconciliationStatus: 'UNRECONCILED',
    status: 10,
    generatedTime: order.updateTime || order.createTime || nowText(),
    ...patch
  }
}

const buildMockStore = (): Store => ({
  ships: uniqueRows(routeRows, 'shipName', 'shipName'),
  ports: uniqueRows(routeRows, 'departurePort', 'portName'),
  destinations: uniqueRows(routeRows, 'destination', 'destinationName'),
  cabinTypes: uniqueRows(cabinRows, 'cabinTypeName', 'cabinTypeName'),
  routes: cloneRows(routeRows).map((row) => ({
    ...row,
    code: row.routeCode,
    name: row.routeName,
    routeNameSnapshot: row.routeName,
    shipId: shipIdMap.get(row.shipName),
    shipNameSnapshot: row.shipName,
    departurePortId: portIdMap.get(row.departurePort),
    departurePortName: row.departurePort,
    departurePortNameSnapshot: row.departurePort,
    destinationId: destinationIdMap.get(row.destination),
    destinationName: row.destination,
    onShelf: row.status === 'ON_SALE'
  })),
  routeDays: [],
  routeSections: [],
  schedules: cloneRows(scheduleRows).map((row) => ({
    ...row,
    scheduleNo: row.scheduleCode,
    routeId: routeIdMap.get(row.routeName),
    routeNo: routeCodeMap.get(row.routeName),
    routeCode: routeCodeMap.get(row.routeName),
    routeNameSnapshot: row.routeName,
    shipNameSnapshot: row.shipName,
    totalSeats: row.totalCabins,
    remainingSeats: row.availableCabins,
    soldSeats: Math.max(0, Number(row.totalCabins || 0) - Number(row.availableCabins || 0)),
    onShelf: row.status === 'ON_SALE' || row.status === 'LOW_STOCK'
  })),
  scheduleCabins: cloneRows(cabinRows).map((row) => {
    const schedule = scheduleByCodeMap.get(row.scheduleCode)
    const scheduleId = scheduleIdMap.get(row.scheduleCode)
    const fixedDiffPrice = Math.max(0, Number(row.marketPrice || 0) - Number(row.salePrice || 0))
    return {
      ...row,
      routeId: schedule?.routeId,
      routeNo: schedule?.routeNo,
      routeCode: schedule?.routeCode,
      routeName: schedule?.routeName,
      routeNameSnapshot: schedule?.routeName,
      shipName: schedule?.shipName,
      shipNameSnapshot: schedule?.shipName,
      scheduleId,
      scheduleNo: row.scheduleCode,
      departureDate: schedule?.departureDate,
      returnDate: schedule?.returnDate,
      cabinTypeId: cabinTypeIdMap.get(row.cabinTypeName),
      cabinTypeNameSnapshot: row.cabinTypeName,
      cabinNameSnapshot: row.cabinTypeName,
      productUniqueId: `${schedule?.routeId}_${scheduleId}_${row.id}`,
      productName: [
        schedule?.routeName,
        schedule?.departureDate || row.scheduleCode,
        row.cabinTypeName
      ]
        .filter(Boolean)
        .join(' / '),
      priceRuleMode: 'FIXED_DIFF',
      singleRoomDiffPrice: fixedDiffPrice,
      priceRuleSnapshot: JSON.stringify({
        diffMode: 'FIXED_DIFF',
        fixedDiffPrice,
        salePrice: row.salePrice,
        marketPrice: row.marketPrice,
        currency: 'CNY'
      }),
      totalSeats: row.totalInventory,
      remainingSeats: row.availableInventory,
      lockedSeats: row.lockedInventory,
      soldSeats: Math.max(0, Number(row.totalInventory || 0) - Number(row.availableInventory || 0)),
      onShelf: row.status === 'ON_SALE' || row.status === 'LOW_STOCK',
      publishStatus: row.status === 'ON_SALE' || row.status === 'LOW_STOCK' ? 'PUBLISHED' : 'UNPUBLISHED'
    }
  }),
  inventoryLogs: cloneRows(inventoryLogRows).map((row) => ({
    ...row,
    scheduleId: scheduleIdMap.get(row.scheduleCode),
    cabinTypeId: cabinTypeIdMap.get(row.cabinTypeName),
    beforeRemainingSeats: row.beforeQuantity,
    changedSeats: row.changeQuantity,
    afterRemainingSeats: row.afterQuantity,
    operatorName: row.operator
  })),
  scheduleImportBatches: [],
  banners: cloneRows(homeConfigRows),
  homeEntries: cloneRows(homeConfigRows),
  navigationTargets: cloneRows(homeConfigRows),
  activityPages: cloneRows(homeConfigRows),
  hotRoutes: cloneRows(homeConfigRows),
  orders: cloneRows(orderRows).map((row) => {
    const schedule = scheduleByCodeMap.get(row.scheduleCode)
    return {
      ...row,
      orderType: row.orderType ?? 'CRUISE_ORDER',
      userId: row.userId ?? 9001,
      routeId: row.routeId ?? routeIdMap.get(row.routeName),
      scheduleId: row.scheduleId ?? schedule?.id,
      routeNameSnapshot: row.routeNameSnapshot || row.routeName,
      shipNameSnapshot: row.shipNameSnapshot || schedule?.shipName,
      departureDate: row.departureDate || schedule?.departureDate,
      returnDate: row.returnDate || schedule?.returnDate,
      cabinNameSnapshot: row.cabinNameSnapshot || row.cabinTypeName,
      cabinTypeNameSnapshot: row.cabinTypeNameSnapshot || row.cabinTypeName,
      memberDiscountAmount: row.memberDiscountAmount ?? 0,
      paidAmount:
        row.paidAmount ?? (paidOrderStatuses.has(String(row.status)) ? row.totalAmount : 0),
      refundAmount: row.refundAmount ?? (row.status === 'REFUNDED' ? row.totalAmount : 0),
      priceAdjustPaidAmount: row.priceAdjustPaidAmount ?? 0
    }
  }),
  refunds: cloneRows(refundRows).map((row) => {
    const refund = row as Row
    const order = orderRows.find((item) => item.orderNo === refund.orderNo)
    return {
      ...refund,
      orderType: refund.orderType ?? order?.orderType ?? 'CRUISE_ORDER',
      userId: refund.userId ?? order?.userId,
      mobile: refund.mobile ?? order?.mobile,
      refundType: normalizeRefundType(refund.refundType),
      status: refundStatusValueMap[String(refund.status)] ?? refund.status,
      amount: refund.refundAmount
    }
  }),
  memberPlans: cloneRows(memberPlanRows),
  memberOrders: [],
  memberRights: [],
  agents: cloneRows(agentRows),
  commissions: cloneRows(orderRows)
    .filter((row) => Number(row.agentId || 0) > 0 && String(row.orderType || 'CRUISE_ORDER') === 'CRUISE_ORDER')
    .map((order, index) =>
      buildCommissionRecord(
        order,
        agentRows.find((agent) => Number(agent.id) === Number(order.agentId)),
        index
      )
    ),
  reconciliations: [],
  settlements: [],
  customerServiceConfigs: [
    {
      id: 1,
      name: 'Online service',
      type: 'ONLINE',
      onlineUrl: 'https://work.weixin.qq.com/kfid/mock',
      status: 0
    },
    { id: 2, name: 'Phone service', type: 'PHONE', phone: '400-100-2026', status: 0 }
  ]
})

const store = buildMockStore()
const pageKeys = new Set(['pageNo', 'pageSize'])
const ACTIVITY_PAGE_FRONT_PATH = '/pages/cruise/activity'

const ok = <T>(data: T) => Promise.resolve(clone(data))
const getRows = (key: string) => store[key] || (store[key] = [])
const nextId = (rows: Row[]) => rows.reduce((max, row) => Math.max(max, Number(row.id || 0)), 0) + 1

const getPayloadId = (data: Row | number | string) =>
  typeof data === 'object' ? (data.id ?? data.orderId ?? data.refundOrderId ?? data.agentId) : data

const findRow = (key: string, id: number | string) =>
  getRows(key).find((row) => String(row.id) === String(id))

const searchableText = (row: Row) =>
  Object.values(row)
    .filter((value) => ['string', 'number', 'boolean'].includes(typeof value))
    .join(' ')
    .toLowerCase()

const matchesValue = (rowValue: any, queryValue: any) => {
  if (queryValue === undefined || queryValue === null || queryValue === '') return true
  if (Array.isArray(queryValue)) return queryValue.some((item) => matchesValue(rowValue, item))
  if (typeof rowValue === 'boolean') return String(rowValue) === String(queryValue)
  return String(rowValue) === String(queryValue)
}

const matchesDateRange = (rowValue: any, queryValue: any) => {
  if (!Array.isArray(queryValue) || queryValue.length !== 2) return matchesValue(rowValue, queryValue)
  if (!rowValue) return false
  const value = String(rowValue)
  const start = String(queryValue[0] || '')
  const rawEnd = String(queryValue[1] || '')
  const end = rawEnd.length === 10 ? `${rawEnd} 23:59:59` : rawEnd
  return (!start || value >= start) && (!end || value <= end)
}

const matchesParams = (row: Row, params: Row = {}) =>
  Object.entries(params).every(([key, value]) => {
    if (pageKeys.has(key) || value === undefined || value === null || value === '') return true
    if (key === 'keyword') return searchableText(row).includes(String(value).trim().toLowerCase())
    if (key.endsWith('Keyword')) {
      const baseKey = key.replace(/Keyword$/, '')
      return String(row[baseKey] ?? row[`${baseKey}Name`] ?? searchableText(row))
        .toLowerCase()
        .includes(String(value).trim().toLowerCase())
    }
    if (Object.prototype.hasOwnProperty.call(row, key)) {
      if (/(Time|Date)$/.test(key)) return matchesDateRange(row[key], value)
      return matchesValue(row[key], value)
    }
    return true
  })

const queryRows = (key: string, params: Row = {}) =>
  getRows(key)
    .filter((row) => matchesParams(row, params))
    .sort((a, b) => Number(a.sort ?? a.id ?? 0) - Number(b.sort ?? b.id ?? 0))

const pageRows = (key: string, params: CruisePageReqVO) => {
  const rows = queryRows(key, params)
  const pageNo = Math.max(1, Number(params?.pageNo || 1))
  const pageSize = Math.max(1, Number(params?.pageSize || rows.length || 10))
  const start = (pageNo - 1) * pageSize
  return ok({ list: rows.slice(start, start + pageSize), total: rows.length })
}

const createOne = (key: string, data: Row) => {
  const rows = getRows(key)
  const row = { ...data, id: data.id ?? nextId(rows) }
  rows.unshift(row)
  return ok(row.id)
}

const updateOne = (key: string, data: Row) => {
  const rows = getRows(key)
  const index = rows.findIndex((row) => String(row.id) === String(data.id))
  if (index >= 0) {
    rows[index] = { ...rows[index], ...data }
    return ok(rows[index])
  }
  return createOne(key, data)
}

const deleteOne = (key: string, id: number) => {
  const rows = getRows(key)
  const index = rows.findIndex((row) => Number(row.id) === Number(id))
  if (index >= 0) rows.splice(index, 1)
  return ok(true)
}

const choose = <T>(demo: () => Promise<T>, backend: () => Promise<T>) =>
  isCruiseDemoMode() ? demo() : backend()

const mockCrudApi = (key: string) => ({
  create: (data: any) => createOne(key, data),
  update: (data: any) => updateOne(key, data),
  updateStatus: (id: number, status: string | number) => updateOne(key, { id, status }),
  delete: (id: number) => deleteOne(key, id),
  get: (id: number) => ok(findRow(key, id)),
  getPage: (params: CruisePageReqVO) => pageRows(key, params),
  getList: (params?: any) => ok(queryRows(key, params))
})

const backendCrudApi = (url: string) => ({
  create: (data: any) => request.post({ url: `${url}/create`, data }),
  update: (data: any) => request.put({ url: `${url}/update`, data }),
  updateStatus: (id: number, status: string | number) =>
    request.put({ url: `${url}/update-status`, data: { id, status } }),
  delete: (id: number) => request.delete({ url: `${url}/delete?id=${id}` }),
  get: (id: number) => request.get({ url: `${url}/get?id=${id}` }),
  getPage: (params: CruisePageReqVO) => request.get({ url: `${url}/page`, params }),
  getList: (params?: any) => request.get({ url: `${url}/list`, params })
})

const modeCrudApi = (key: string, url: string) => {
  const mockApi = mockCrudApi(key)
  const backendApi = backendCrudApi(url)
  return {
    create: (data: any) =>
      choose(
        () => mockApi.create(data),
        () => backendApi.create(data)
      ),
    update: (data: any) =>
      choose(
        () => mockApi.update(data),
        () => backendApi.update(data)
      ),
    updateStatus: (id: number, status: string | number) =>
      choose(
        () => mockApi.updateStatus(id, status),
        () => backendApi.updateStatus(id, status)
      ),
    delete: (id: number) =>
      choose(
        () => mockApi.delete(id),
        () => backendApi.delete(id)
      ),
    get: (id: number) =>
      choose(
        () => mockApi.get(id),
        () => backendApi.get(id)
      ),
    getPage: (params: CruisePageReqVO) =>
      choose(
        () => mockApi.getPage(params),
        () => backendApi.getPage(params)
      ),
    getList: (params?: any) =>
      choose(
        () => mockApi.getList(params),
        () => backendApi.getList(params)
      )
  }
}

const updateOrder = (data: Row, patch: Row) => {
  const id = getPayloadId(data)
  const row = id ? findRow('orders', id) : undefined
  if (row) Object.assign(row, withOrderOperationTime(patch))
  return ok(row || patch)
}

const updateRefund = (data: Row, patch: Row) => {
  const id = data.refundOrderId ?? data.id
  const row = id ? findRow('refunds', id) : undefined
  if (row) Object.assign(row, withOrderOperationTime(patch))
  return ok(row || patch)
}

const createInventoryLog = (data: Row, before: number, after: number) =>
  createOne('inventoryLogs', {
    scheduleCabinId: data.scheduleCabinId,
    scheduleId: data.scheduleId,
    cabinTypeId: data.cabinTypeId,
    beforeRemainingSeats: before,
    changedSeats: Number(data.changedSeats || 0),
    afterRemainingSeats: after,
    bizType: 'MANUAL_ADJUST',
    bizId: data.bizId,
    reason: data.reason,
    operatorName: data.operatorName || 'Demo'
  })

const buildActivityPageParams = (id: number | string) => `id=${id}`
const buildActivityGeneratedPath = (id: number | string) =>
  `${ACTIVITY_PAGE_FRONT_PATH}?${buildActivityPageParams(id)}`

const enrichActivityPageRow = (row: Row) => {
  if (!row?.id) return row
  return {
    ...row,
    pagePath: row.pagePath || ACTIVITY_PAGE_FRONT_PATH,
    pageParams: row.pageParams || buildActivityPageParams(row.id),
    generatedPath: row.generatedPath || buildActivityGeneratedPath(row.id)
  }
}

const upsertActivityNavigationTarget = async (activity: Row) => {
  if (!activity?.id) return ok(undefined)
  const pagePath = activity.pagePath || ACTIVITY_PAGE_FRONT_PATH
  const pageParams = activity.pageParams || buildActivityPageParams(activity.id)
  const target = {
    name: activity.title,
    targetType: 'ACTIVITY_PAGE',
    path: pagePath,
    params: pageParams,
    status: activity.status ?? 0,
    sourceType: 'ACTIVITY_PAGE',
    sourceId: activity.id,
    remark: '由活动页管理自动生成'
  }
  const existing = getRows('navigationTargets').find(
    (row) =>
      (row.sourceType === 'ACTIVITY_PAGE' && String(row.sourceId) === String(activity.id)) ||
      (row.targetType === 'ACTIVITY_PAGE' && row.path === pagePath && row.params === pageParams)
  )
  if (existing) {
    Object.assign(existing, target)
    return ok(existing.id)
  }
  return createOne('navigationTargets', target)
}

const createActivityPageWithTarget = async (data: Row) => {
  const id = await createOne('activityPages', {
    ...data,
    pagePath: data.pagePath || ACTIVITY_PAGE_FRONT_PATH
  })
  const row = findRow('activityPages', id)
  if (row) {
    Object.assign(row, enrichActivityPageRow(row))
    await upsertActivityNavigationTarget(row)
  }
  return ok(id)
}

const updateActivityPageWithTarget = async (data: Row) => {
  const result = await updateOne('activityPages', {
    ...data,
    pagePath: data.pagePath || ACTIVITY_PAGE_FRONT_PATH
  })
  const id = typeof result === 'object' ? result.id : (data.id ?? result)
  const row = id ? findRow('activityPages', id) : undefined
  if (row) {
    Object.assign(row, enrichActivityPageRow(row))
    await upsertActivityNavigationTarget(row)
    return ok(row)
  }
  return ok(result)
}

const updateActivityPageStatusWithTarget = async (id: number, status: string | number) => {
  await updateOne('activityPages', { id, status })
  const row = findRow('activityPages', id)
  if (row) {
    Object.assign(row, enrichActivityPageRow(row))
    await upsertActivityNavigationTarget(row)
  }
  return ok(row)
}

const deleteActivityPageWithTarget = async (id: number) => {
  const rows = getRows('navigationTargets')
  const index = rows.findIndex(
    (row) => row.sourceType === 'ACTIVITY_PAGE' && String(row.sourceId) === String(id)
  )
  if (index >= 0) rows.splice(index, 1)
  return deleteOne('activityPages', id)
}

export const CruiseShipApi = modeCrudApi('ships', '/cruise/ship')
export const CruisePortApi = modeCrudApi('ports', '/cruise/port')
export const CruiseDestinationApi = modeCrudApi('destinations', '/cruise/destination')
export const CruiseCabinTypeApi = modeCrudApi('cabinTypes', '/cruise/cabin-type')
export const CruiseRouteApi = modeCrudApi('routes', '/cruise/route')
export const CruiseRouteDayApi = modeCrudApi('routeDays', '/cruise/route-day')
export const CruiseRouteSectionApi = modeCrudApi('routeSections', '/cruise/route-section')
export const CruiseScheduleApi = modeCrudApi('schedules', '/cruise/schedule')

const scheduleCabinMockApi = mockCrudApi('scheduleCabins')
export const CruiseScheduleCabinApi = {
  ...modeCrudApi('scheduleCabins', '/cruise/schedule-cabin'),
  adjustInventory: (data: any) =>
    choose(
      async () => {
        const row = findRow('scheduleCabins', data.scheduleCabinId)
        if (!row) return ok(false)
        const before = Number(row.remainingSeats || 0)
        const after = Math.max(0, before + Number(data.changedSeats || 0))
        row.remainingSeats = after
        row.soldSeats = Math.max(0, Number(row.totalSeats || 0) - after)
        await createInventoryLog(
          { ...data, scheduleId: row.scheduleId, cabinTypeId: row.cabinTypeId },
          before,
          after
        )
        return ok(row)
      },
      () => request.post({ url: '/cruise/schedule-cabin/adjust-inventory', data })
    ),
  importCabins: (data: any) =>
    choose(
      () =>
        Promise.all(
          (Array.isArray(data) ? data : data?.items || []).map((item: Row) =>
            scheduleCabinMockApi.create(item)
          )
        ),
      () => request.post({ url: '/cruise/schedule-cabin/import', data })
    )
}

export const CruiseInventoryLogApi = modeCrudApi('inventoryLogs', '/cruise/inventory-log')
export const CruiseScheduleImportBatchApi = modeCrudApi(
  'scheduleImportBatches',
  '/cruise/schedule-import-batch'
)
export const CruiseBannerApi = modeCrudApi('banners', '/cruise/banner')
export const CruiseHomeEntryApi = modeCrudApi('homeEntries', '/cruise/home-entry')
export const CruiseNavigationTargetApi = modeCrudApi(
  'navigationTargets',
  '/cruise/navigation-target'
)
const activityPageBackendApi = backendCrudApi('/cruise/activity-page')
export const CruiseActivityPageApi = {
  ...modeCrudApi('activityPages', '/cruise/activity-page'),
  create: (data: any) =>
    choose(
      () => createActivityPageWithTarget(data),
      () =>
        activityPageBackendApi.create({
          ...data,
          autoCreateNavigationTarget: true,
          pagePath: data.pagePath || ACTIVITY_PAGE_FRONT_PATH
        })
    ),
  update: (data: any) =>
    choose(
      () => updateActivityPageWithTarget(data),
      () =>
        activityPageBackendApi.update({
          ...data,
          autoCreateNavigationTarget: true,
          pagePath: data.pagePath || ACTIVITY_PAGE_FRONT_PATH
        })
    ),
  updateStatus: (id: number, status: string | number) =>
    choose(
      () => updateActivityPageStatusWithTarget(id, status),
      () => activityPageBackendApi.updateStatus(id, status)
    ),
  delete: (id: number) =>
    choose(
      () => deleteActivityPageWithTarget(id),
      () => activityPageBackendApi.delete(id)
    )
}
export const CruiseHotRouteApi = modeCrudApi('hotRoutes', '/cruise/hot-route')

export const CruiseOrderApi = {
  getPage: (params: CruisePageReqVO) =>
    choose(
      () => pageRows('orders', params),
      () => request.get({ url: '/cruise/order/page', params })
    ),
  get: (id: number) =>
    choose(
      () => ok(findRow('orders', id)),
      () => request.get({ url: `/cruise/order/get?id=${id}` })
    ),
  serviceConfirm: (data: any) =>
    choose(
      () => {
        const hasPriceDiff = data.hasPriceDiff || data.confirmType === 'PRICE_DIFF'
        const priceDiffAmount = Number(data.priceDiffAmount ?? data.priceDiffAmountYuan ?? 0)
        const id = getPayloadId(data)
        const order = id ? findRow('orders', id) : undefined
        const patch: Row = {
          status: hasPriceDiff ? 'PRICE_ADJUST_PENDING' : 'CONFIRMED',
          priceAdjustAmount: priceDiffAmount,
          serviceConfirmTime: nowText(),
          serviceRemark: data.result || data.remark,
          serviceNote: data.result || data.remark
        }
        if (hasPriceDiff && order) {
          const createdAt = nowText()
          const modifiedAmount =
            data.modifiedAmount ?? Number(order.totalAmount || 0) + Number(priceDiffAmount || 0)
          patch.priceAdjustPaidAmount = 0
          patch.priceAdjustOrders = [
            ...(Array.isArray(order.priceAdjustOrders) ? order.priceAdjustOrders : []),
            {
              id: Date.now(),
              adjustNo: data.priceDiffOrderNo || `PD${Date.now()}`,
              createTime: createdAt,
              originalRouteName: data.originalRouteSnapshot || order.routeNameSnapshot,
              targetRouteName: data.targetRouteSnapshot || order.routeNameSnapshot,
              originalDepartureDate: data.originalDepartureDate || order.departureDate,
              targetDepartureDate: data.targetDepartureDate || order.departureDate,
              originalCabinName: data.originalCabinSnapshot || order.cabinNameSnapshot,
              targetCabinName: data.targetCabinSnapshot || order.cabinNameSnapshot,
              originalAmount: data.originalAmount ?? order.totalAmount,
              modifiedAmount,
              amount: priceDiffAmount,
              remark: data.remark || data.result,
              status: 10,
              expireTime: data.priceDiffExpireTime
            }
          ]
        }
        return updateOrder(data, patch)
      },
      () => request.post({ url: '/cruise/order/service-confirm', data })
    ),
  createCommunicationLog: (data: any) =>
    choose(
      () => updateOrder(data, { lastCommunicationLog: data, serviceRemark: data.content || data.remark }),
      () => request.post({ url: '/cruise/order/communication-log/create', data })
    ),
  handleChange: (data: any) =>
    choose(
      () => updateOrder(data, { changeRequest: data }),
      () => request.post({ url: '/cruise/order/handle-change', data })
    ),
  closePriceDiff: (data: any) =>
    choose(
      () => updateOrder(data, { status: 'PRICE_DIFF_TIMEOUT_CLOSED', priceAdjustAmount: 0 }),
      () => request.post({ url: '/cruise/order/close-price-diff', data })
    ),
  pushPriceDiffToClient: (data: any) =>
    choose(
      () => updateOrder(data, { priceDiffPushTime: nowText(), serviceRemark: data.remark || '差价信息已推送至客户端' }),
      () => request.post({ url: '/cruise/order/push-price-diff', data })
    ),
  manualDowngrade: (data: any) =>
    choose(
      () => updateOrder(data, { status: 'CONFIRMED', manualDowngrade: data }),
      () => request.post({ url: '/cruise/order/manual-downgrade', data })
    ),
  publishBoardingNotice: (data: any) =>
    choose(
      () => updateOrder(data, { status: 'BOARDING', serviceRemark: data.remark || '订单状态更新为出发登船' }),
      () => request.post({ url: '/cruise/order/publish-boarding-notice', data })
    ),
  complete: (data: any) =>
    choose(
      () => {
        const completeTime = nowText()
        return updateOrder(data, {
          status: 'COMPLETED',
          completeTime,
          completedTime: completeTime,
          serviceRemark: data.remark || '订单状态更新为订单完成'
        })
      },
      () => request.post({ url: '/cruise/order/complete', data })
    ),
  cancel: (data: any) =>
    choose(
      () => updateOrder(data, { status: 'CANCELLED', cancelRemark: data.remark }),
      () => request.post({ url: '/cruise/order/cancel', data })
    )
}

export const CruiseRefundApi = {
  create: (data: any) =>
    choose(
      () => {
        const refundAmount = Number(data.refundAmount ?? data.amount ?? 0)
        const order = data.orderId ? findRow('orders', data.orderId) : undefined
        if (order) {
          const targetOrderAmount = Number(data.targetOrderAmount ?? data.modifiedAmount ?? order.totalAmount)
          updateOrder(
            { id: order.id },
            {
              refundAmount: Number(order.refundAmount || 0) + refundAmount,
              totalAmount: targetOrderAmount || order.totalAmount,
              priceAdjustPaidAmount: data.targetPayableAmount ?? order.priceAdjustPaidAmount,
              routeId: data.targetRouteId ?? order.routeId,
              scheduleId: data.targetScheduleId ?? order.scheduleId,
              scheduleCabinId: data.targetScheduleCabinId ?? order.scheduleCabinId,
              productUniqueId: data.targetProductUniqueId || order.productUniqueId,
              productNameSnapshot: data.targetProductName || order.productNameSnapshot,
              routeNo: data.targetRouteNo || order.routeNo,
              routeNameSnapshot: data.targetRouteSnapshot || order.routeNameSnapshot,
              shipNameSnapshot: data.targetShipNameSnapshot || order.shipNameSnapshot,
              departurePortNameSnapshot:
                data.targetDeparturePortNameSnapshot || order.departurePortNameSnapshot,
              destinationNameSnapshot:
                data.targetDestinationNameSnapshot || order.destinationNameSnapshot,
              scheduleNo: data.targetScheduleNo || order.scheduleNo,
              departureDate: data.targetDepartureDate || order.departureDate,
              returnDate: data.targetReturnDate || order.returnDate,
              bookingDeadline: data.targetBookingDeadline || order.bookingDeadline,
              serviceConfirmDaysBefore:
                data.targetServiceConfirmDaysBefore ?? order.serviceConfirmDaysBefore,
              cabinNo: data.targetCabinNo || order.cabinNo,
              cabinNameSnapshot: data.targetCabinSnapshot || order.cabinNameSnapshot,
              cabinTypeNameSnapshot: data.targetCabinSnapshot || order.cabinTypeNameSnapshot,
              serviceRemark: data.reason || order.serviceRemark
            }
          )
        }
        return createOne('refunds', {
          ...data,
          refundNo: data.refundNo || `RF${Date.now()}`,
          orderType: data.orderType ?? order?.orderType ?? 'CRUISE_ORDER',
          userId: data.userId ?? order?.userId,
          userName: data.userName ?? order?.userName,
          mobile: data.mobile ?? order?.mobile,
          refundType: normalizeRefundType(data.refundType),
          amount: refundAmount,
          status: data.status ?? 10,
          applyTime: data.applyTime || nowText()
        })
      },
      () => request.post({ url: '/cruise/refund/create', data })
    ),
  getPage: (params: CruisePageReqVO) =>
    choose(
      () => pageRows('refunds', params),
      () => request.get({ url: '/cruise/refund/page', params })
    ),
  get: (id: number) =>
    choose(
      () => ok(findRow('refunds', id)),
      () => request.get({ url: `/cruise/refund/get?id=${id}` })
    ),
  approve: (data: any) =>
    choose(
      () =>
        updateRefund(data, {
          status: data.approved === false ? 30 : 20,
          approveTime: nowText(),
          approvedAmount: data.approvedAmount,
          rejectReason: data.rejectReason
        }),
      () => request.post({ url: '/cruise/refund/approve', data })
    ),
  execute: (data: any) =>
    choose(
      () => updateRefund(data, { status: 50, requestNo: data.requestNo, executeTime: nowText() }),
      () => request.post({ url: '/cruise/refund/execute', data })
    )
}

export const CruiseMemberPlanApi = {
  create: (data: any) =>
    choose(
      () => createOne('memberPlans', data),
      () => request.post({ url: '/cruise/member-plan/create', data })
    ),
  update: (data: any) =>
    choose(
      () => updateOne('memberPlans', data),
      () => request.put({ url: '/cruise/member-plan/update', data })
    ),
  updateStatus: (id: number, status: string | number) =>
    choose(
      () => updateOne('memberPlans', { id, status }),
      () => request.put({ url: '/cruise/member-plan/update-status', data: { id, status } })
    ),
  delete: (id: number) =>
    choose(
      () => deleteOne('memberPlans', id),
      () => request.delete({ url: `/cruise/member-plan/delete?id=${id}` })
    ),
  get: (id: number) =>
    choose(
      () => ok(findRow('memberPlans', id)),
      () => request.get({ url: `/cruise/member-plan/get?id=${id}` })
    ),
  getPage: (params: CruisePageReqVO) =>
    choose(
      () => pageRows('memberPlans', params),
      () => request.get({ url: '/cruise/member-plan/page', params })
    ),
  getList: (params?: any) =>
    choose(
      () => ok(queryRows('memberPlans', params)),
      () => request.get({ url: '/cruise/member-plan/list', params })
    )
}

export const CruiseMemberOrderApi = {
  get: (id: number) =>
    choose(
      () => ok(findRow('memberOrders', id)),
      () => request.get({ url: `/cruise/member-order/get?id=${id}` })
    )
}
export const CruiseMemberRightApi = {
  getList: (params?: any) =>
    choose(
      () => ok(queryRows('memberRights', params)),
      () => request.get({ url: '/cruise/member-right/list', params })
    )
}

export const CruiseAgentApi = {
  ...modeCrudApi('agents', '/cruise/agent'),
  createQrCode: (data: any) =>
    choose(
      () =>
        updateOne('agents', {
          id: data.agentId,
          qrcodeUrl: data.qrcodeUrl,
          qrcodeScene: data.scene,
          qrcodePagePath: data.pagePath
        }),
      () => request.post({ url: '/cruise/agent/create-qrcode', data })
    ),
  saveCommissionRule: (data: any) =>
    choose(
      () => updateOne('agents', { id: data.agentId, commissionRule: data }),
      () => request.post({ url: '/cruise/agent/save-commission-rule', data })
    ),
  updateCommissionRule: (data: Row) =>
    choose(
      () => {
        const current = findRow('commissions', data.id) || {}
        const orderId = data.orderId ?? current.orderId
        const order = findRow('orders', orderId) || current || { id: orderId, orderId }
        const agentId = order.agentId ?? current.agentId
        const agent = agentId ? findRow('agents', agentId) : undefined
        const mode = data.commissionRuleMode || 'DEFAULT'
        const patch: Row = {
          id: data.id,
          recordNo: current.recordNo,
          generatedTime: nowText(),
          status: current.status ?? 10,
          commissionRuleMode: mode
        }
        if (mode === 'CUSTOM') {
          const type = normalizeCommissionType(data.commissionType)
          const ruleValue = data.commissionValue
          const typeLabel = commissionTypeTextMap[type] || '-'
          const ruleValueLabel = formatCommissionRuleValue(type, ruleValue)
          const commissionRuleLabel = typeLabel === '-' ? '-' : `${typeLabel} / ${ruleValueLabel}`
          const orderAmount = Number(order.totalAmount || order.paidAmount || current.orderAmount || 0)
          patch.commissionType = type
          patch.commissionValue = ruleValue
          patch.commissionRuleTypeLabel = typeLabel
          patch.commissionRuleValueLabel = ruleValueLabel
          patch.commissionRuleLabel = commissionRuleLabel
          patch.commissionRule = commissionRuleLabel
          patch.commissionAmount =
            type === 'FIXED_AMOUNT'
              ? Number(ruleValue || 0)
              : Math.round((orderAmount * Number(ruleValue || 0)) / 100)
        }
        return updateOne('commissions', buildCommissionRecord(order, agent, 0, patch))
      },
      () => request.put({ url: '/cruise/agent/update-commission-rule', data })
    ),
  updateCommissionRecord: (data: Row) =>
    choose(
      () => updateOne('commissions', data),
      () => request.put({ url: '/cruise/agent/commission-record/update', data })
    ),
  getCommissionPage: (params: CruisePageReqVO) =>
    choose(
      () => {
        const rows = queryRows('commissions', params)
        const pageNo = Math.max(1, Number(params?.pageNo || 1))
        const pageSize = Math.max(1, Number(params?.pageSize || rows.length || 10))
        const start = (pageNo - 1) * pageSize
        return ok({
          list: rows.slice(start, start + pageSize),
          total: rows.length,
          totalOrderAmount: rows.reduce((sum, item) => sum + Number(item.orderAmount || 0), 0),
          totalCommissionAmount: rows.reduce(
            (sum, item) => sum + Number(item.commissionAmount || 0),
            0
          )
        })
      },
      () => request.get({ url: '/cruise/agent/commission-page', params })
    ),
  createReconciliation: (data: any) =>
    choose(
      () => {
        const selectedIds = new Set(
          (data.commissionRecordIds || data.recordIds || [])
            .filter((id: any) => id !== undefined && id !== null && id !== '')
            .map((id: any) => String(id))
        )
        const selectedRows = getRows('commissions').filter((row) =>
          selectedIds.size
            ? selectedIds.has(String(row.id))
            : data.agentId
              ? String(row.agentId) === String(data.agentId)
              : false
        )
        const rows = getRows('reconciliations')
        const id = data.id ?? nextId(rows)
        const reconciliationNo = data.reconciliationNo || `RC${Date.now()}`
        const uniqueText = (key: string) => [
          ...new Set(selectedRows.map((row) => row[key]).filter(Boolean).map(String))
        ]
        const row = {
          ...data,
          id,
          reconciliationNo,
          commissionRecordIds: selectedRows.map((item) => item.id),
          recordNos: selectedRows.map((item) => item.recordNo).filter(Boolean),
          agentIds: [...new Set(selectedRows.map((item) => item.agentId).filter(Boolean))],
          agentCodes: uniqueText('agentCode'),
          agentNames: uniqueText('agentName'),
          commissionCount: selectedRows.length,
          orderAmount: selectedRows.reduce((sum, item) => sum + Number(item.orderAmount || 0), 0),
          commissionAmount: selectedRows.reduce(
            (sum, item) => sum + Number(item.commissionAmount || 0),
            0
          ),
          status: data.status ?? 10,
          createTime: data.createTime || nowText()
        }
        rows.unshift(row)
        selectedRows.forEach((item) => {
          item.status = 20
          item.reconciliationStatus = 'RECONCILED'
          item.reconciliationId = id
          item.reconciliationNo = reconciliationNo
        })
        return ok(id)
      },
      () => request.post({ url: '/cruise/agent/reconciliation/create', data })
    ),
  getReconciliation: (id: number) =>
    choose(
      () => ok(findRow('reconciliations', id)),
      () => request.get({ url: `/cruise/agent/reconciliation/get?id=${id}` })
    ),
  createSettlement: (data: any) =>
    choose(
      () => {
        const rows = getRows('settlements')
        const id = data.id ?? nextId(rows)
        const index = rows.findIndex((item) => String(item.id) === String(id))
        const current: Row = index >= 0 ? rows[index] : {}
        const row = {
          ...current,
          ...data,
          id,
          settlementNo: data.settlementNo || current.settlementNo || `JS${Date.now()}`,
          settlementStatus: data.settlementStatus || current.settlementStatus || 'UNSETTLED',
          settlementTime: data.settlementTime || current.settlementTime || nowText(),
          settlementAmount:
            data.settlementAmount ?? current.settlementAmount ?? data.amount ?? data.commissionAmount ?? 0,
          createTime: current.createTime || data.createTime || nowText()
        }
        if (index >= 0) rows[index] = row
        else rows.unshift(row)
        getRows('commissions').forEach((item) => {
          if ((row.commissionRecordIds || []).map(String).includes(String(item.id))) {
            item.settlementId = id
            item.settlementNo = row.settlementNo
            item.reconciliationStatus = 'RECONCILED'
            if (row.settlementStatus === 'SETTLED') item.status = 30
          }
        })
        const agent = getRows('agents').find((item) =>
          row.agentId
            ? String(item.id) === String(row.agentId)
            : String(item.agentCode || item.code || '') === String(row.agentCode || '') ||
              String(item.agentName || item.name || '') === String(row.agentName || '')
        )
        if (agent && row.settlementStatus === 'SETTLED') {
          agent.settlementStatus = 'SETTLED'
          agent.settlementNo = row.settlementNo || agent.settlementNo
          agent.settlementTime = row.settlementTime || nowText()
          agent.settlementAmount = row.settlementAmount ?? agent.settlementAmount
        }
        return ok(id)
      },
      () => request.post({ url: '/cruise/agent/settlement/create', data })
    ),
  getSettlementPage: (params: CruisePageReqVO) =>
    choose(
      () => pageRows('settlements', params),
      () => request.get({ url: '/cruise/agent/settlement-page', params })
    ),
  getSettlement: (id: number) =>
    choose(
      () => ok(findRow('settlements', id)),
      () => request.get({ url: `/cruise/agent/settlement/get?id=${id}` })
    )
}

export const CruiseReportApi = {
  getOrders: (params?: any) =>
    choose(
      () =>
        ok({
          ...reportOrderSummary,
          count: queryRows('orders', params).length,
          orderAmount: reportOrderSummary.bookingAmount,
          list: queryRows('orders', params)
        }),
      () => request.get({ url: '/cruise/reports/orders', params })
    ),
  getAgents: (params?: any) =>
    choose(
      () =>
        ok({
          ...reportAgentSummary,
          count: queryRows('commissions', params).length,
          orderAmount: reportAgentSummary.commissionAmount,
          list: queryRows('commissions', params)
        }),
      () => request.get({ url: '/cruise/reports/agents', params })
    )
}
export const CruiseCustomerServiceConfigApi = modeCrudApi(
  'customerServiceConfigs',
  '/cruise/customer-service-config'
)
