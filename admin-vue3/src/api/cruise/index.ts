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
      onShelf: row.status === 'ON_SALE' || row.status === 'LOW_STOCK'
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
  orders: cloneRows(orderRows).map((row) => ({
    ...row,
    userId: 9001,
    routeNameSnapshot: row.routeName,
    cabinTypeNameSnapshot: row.cabinTypeName,
    paidAmount: row.status === 'CONFIRMED' ? row.totalAmount : 0,
    refundAmount: 0
  })),
  refunds: cloneRows(refundRows).map((row) => ({ ...row, amount: row.refundAmount })),
  memberPlans: cloneRows(memberPlanRows),
  memberOrders: [],
  memberRights: [],
  agents: cloneRows(agentRows),
  commissions: cloneRows(agentRows).map((row) => ({
    ...row,
    agentId: row.id,
    commissionAmount: row.amount,
    orderAmount: Math.round(
      (Number(row.amount || 0) / Math.max(Number(row.commissionRate || 1), 1)) * 100
    )
  })),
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
    if (Object.prototype.hasOwnProperty.call(row, key)) return matchesValue(row[key], value)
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
  if (row) Object.assign(row, patch)
  return ok(row || patch)
}

const updateRefund = (data: Row, patch: Row) => {
  const id = data.refundOrderId ?? data.id
  const row = id ? findRow('refunds', id) : undefined
  if (row) Object.assign(row, patch)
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
      () =>
        updateOrder(data, {
          status:
            data.hasPriceDiff || data.confirmType === 'PRICE_DIFF'
              ? 'PRICE_ADJUST_PENDING'
              : 'CONFIRMED',
          priceAdjustAmount: data.priceDiffAmount ?? data.priceDiffAmountYuan ?? 0,
          serviceNote: data.result || data.remark
        }),
      () => request.post({ url: '/cruise/order/service-confirm', data })
    ),
  createCommunicationLog: (data: any) =>
    choose(
      () => updateOrder(data, { lastCommunicationLog: data }),
      () => request.post({ url: '/cruise/order/communication-log/create', data })
    ),
  handleChange: (data: any) =>
    choose(
      () => updateOrder(data, { changeRequest: data }),
      () => request.post({ url: '/cruise/order/handle-change', data })
    ),
  closePriceDiff: (data: any) =>
    choose(
      () => updateOrder(data, { status: 'CONFIRMED', priceAdjustAmount: 0 }),
      () => request.post({ url: '/cruise/order/close-price-diff', data })
    ),
  manualDowngrade: (data: any) =>
    choose(
      () => updateOrder(data, { manualDowngrade: data }),
      () => request.post({ url: '/cruise/order/manual-downgrade', data })
    ),
  publishBoardingNotice: (data: any) =>
    choose(
      () => updateOrder(data, { status: 'TRAVELING', boardingInfo: data }),
      () => request.post({ url: '/cruise/order/publish-boarding-notice', data })
    ),
  cancel: (data: any) =>
    choose(
      () => updateOrder(data, { status: 'CANCELLED', cancelRemark: data.remark }),
      () => request.post({ url: '/cruise/order/cancel', data })
    )
}

export const CruiseRefundApi = {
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
        updateRefund(data, { status: data.approved === false ? 'CANCELLED' : 'REFUND_APPROVED' }),
      () => request.post({ url: '/cruise/refund/approve', data })
    ),
  execute: (data: any) =>
    choose(
      () => updateRefund(data, { status: 'REFUND_EXECUTED', requestNo: data.requestNo }),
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
  generateCommission: (orderId: number) =>
    choose(
      () =>
        createOne('commissions', {
          orderId,
          recordNo: `CM${Date.now()}`,
          commissionAmount: 0,
          status: 'PENDING'
        }),
      () => request.post({ url: '/cruise/agent/generate-commission', data: { orderId } })
    ),
  getCommissionPage: (params: CruisePageReqVO) =>
    choose(
      () => pageRows('commissions', params),
      () => request.get({ url: '/cruise/agent/commission-page', params })
    ),
  createReconciliation: (data: any) =>
    choose(
      () => createOne('reconciliations', data),
      () => request.post({ url: '/cruise/agent/reconciliation/create', data })
    ),
  getReconciliation: (id: number) =>
    choose(
      () => ok(findRow('reconciliations', id)),
      () => request.get({ url: `/cruise/agent/reconciliation/get?id=${id}` })
    ),
  createSettlement: (data: any) =>
    choose(
      () => createOne('settlements', data),
      () => request.post({ url: '/cruise/agent/settlement/create', data })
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
