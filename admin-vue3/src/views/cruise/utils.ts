export type CruiseStatusType =
  | 'common'
  | 'shelf'
  | 'order'
  | 'refund'
  | 'member'
  | 'agent'
  | 'commission'
  | 'notification'

export interface CruiseStatusMeta {
  label: string
  type: 'primary' | 'success' | 'warning' | 'danger' | 'info'
}

export const formatMoney = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') return '-'
  const amount = Number(value)
  if (Number.isNaN(amount)) return '-'
  return `¥${(amount / 100).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

const statusMaps: Record<CruiseStatusType, Record<string, CruiseStatusMeta>> = {
  common: {
    '0': { label: '启用', type: 'success' },
    '1': { label: '停用', type: 'info' },
    ENABLE: { label: '启用', type: 'success' },
    ENABLED: { label: '启用', type: 'success' },
    DISABLE: { label: '停用', type: 'info' },
    DISABLED: { label: '停用', type: 'info' },
    DRAFT: { label: '草稿', type: 'info' },
    ON_SALE: { label: '已上架', type: 'success' },
    OFF_SALE: { label: '已下架', type: 'info' },
    LOW_STOCK: { label: '库存紧张', type: 'warning' },
    SOLD_OUT: { label: '售罄', type: 'danger' },
    PENDING: { label: '待处理', type: 'warning' },
    SETTLED: { label: '已结算', type: 'success' }
  },
  shelf: {
    '0': { label: '上架', type: 'success' },
    '1': { label: '下架', type: 'info' },
    'true': { label: '上架', type: 'success' },
    'false': { label: '下架', type: 'info' },
    ENABLE: { label: '上架', type: 'success' },
    ENABLED: { label: '上架', type: 'success' },
    DISABLE: { label: '下架', type: 'info' },
    DISABLED: { label: '下架', type: 'info' },
    ON_SALE: { label: '上架', type: 'success' },
    OFF_SALE: { label: '下架', type: 'info' }
  },
  order: {
    '10': { label: '待客服确认', type: 'info' },
    '20': { label: '等待确认', type: 'primary' },
    '30': { label: '用户申请变更', type: 'warning' },
    '40': { label: '变更处理中', type: 'warning' },
    '50': { label: '待补差支付', type: 'danger' },
    '60': { label: '已确认', type: 'success' },
    '70': { label: '出行中', type: 'primary' },
    '80': { label: '已完成', type: 'success' },
    '90': { label: '已取消', type: 'info' },
    '100': { label: '退款中', type: 'warning' },
    '110': { label: '已退款', type: 'success' },
    TENTATIVE: { label: '待客服确认', type: 'info' },
    WAITING_CONFIRM: { label: '等待确认', type: 'primary' },
    CHANGE_REQUESTED: { label: '用户申请变更', type: 'warning' },
    CHANGE_PENDING: { label: '变更处理中', type: 'warning' },
    PRICE_ADJUST_PENDING: { label: '待补差支付', type: 'danger' },
    PRICE_DIFF_PENDING: { label: '待补差支付', type: 'danger' },
    CONFIRMED: { label: '已确认', type: 'success' },
    TRAVELING: { label: '出行中', type: 'primary' },
    BOARDING: { label: '出行中', type: 'primary' },
    COMPLETED: { label: '已完成', type: 'success' },
    CANCELLED: { label: '已取消', type: 'info' },
    REFUNDING: { label: '退款中', type: 'warning' },
    REFUNDED: { label: '已退款', type: 'success' }
  },
  refund: {
    '10': { label: '已申请', type: 'info' },
    '20': { label: '已批准', type: 'primary' },
    '30': { label: '已拒绝', type: 'danger' },
    '40': { label: '退款执行中', type: 'warning' },
    '50': { label: '退款成功', type: 'success' },
    '60': { label: '退款失败', type: 'danger' },
    REFUND_APPLIED: { label: '已申请', type: 'info' },
    REFUND_APPROVED: { label: '已批准', type: 'primary' },
    REFUND_EXECUTED: { label: '退款成功', type: 'success' },
    APPLIED: { label: '已申请', type: 'info' },
    APPROVED: { label: '已批准', type: 'primary' },
    REJECTED: { label: '已拒绝', type: 'danger' },
    EXECUTING: { label: '退款执行中', type: 'warning' },
    REFUNDED: { label: '退款成功', type: 'success' },
    FAILED: { label: '退款失败', type: 'danger' }
  },
  member: {
    '0': { label: '未激活', type: 'info' },
    '10': { label: '生效中', type: 'success' },
    '20': { label: '已过期', type: 'info' },
    INACTIVE: { label: '未激活', type: 'info' },
    ACTIVE: { label: '生效中', type: 'success' },
    EXPIRED: { label: '已过期', type: 'info' }
  },
  agent: {
    '0': { label: '启用', type: 'success' },
    '1': { label: '停用', type: 'info' },
    ENABLE: { label: '启用', type: 'success' },
    DISABLE: { label: '停用', type: 'info' }
  },
  commission: {
    '10': { label: '待对账', type: 'warning' },
    '20': { label: '已对账', type: 'primary' },
    '30': { label: '已结算', type: 'success' },
    '40': { label: '已取消', type: 'danger' },
    PENDING_RECONCILIATION: { label: '待对账', type: 'warning' },
    RECONCILED: { label: '已对账', type: 'primary' },
    SETTLED: { label: '已结算', type: 'success' },
    CANCELLED: { label: '已取消', type: 'danger' }
  },
  notification: {
    '10': { label: '待发送', type: 'info' },
    '20': { label: '已发送', type: 'success' },
    '30': { label: '发送失败', type: 'danger' }
  }
}

export const getCruiseStatusMeta = (
  status?: string | number | boolean | null,
  statusType: CruiseStatusType = 'common'
): CruiseStatusMeta => {
  if (status === undefined || status === null || status === '') {
    return { label: '-', type: 'info' }
  }
  if (typeof status === 'boolean' && statusType !== 'shelf') {
    return status ? { label: '是', type: 'success' } : { label: '否', type: 'info' }
  }
  const key = String(status)
  return statusMaps[statusType]?.[key] || statusMaps.common[key] || { label: key, type: 'info' }
}

export const commonStatusOptions = [
  { label: '启用', value: 0 },
  { label: '停用', value: 1 }
]

export const orderStatusOptions = [
  { label: '待客服确认', value: 10 },
  { label: '等待确认', value: 20 },
  { label: '用户申请变更', value: 30 },
  { label: '变更处理中', value: 40 },
  { label: '待补差支付', value: 50 },
  { label: '已确认', value: 60 },
  { label: '出行中', value: 70 },
  { label: '已完成', value: 80 },
  { label: '已取消', value: 90 },
  { label: '退款中', value: 100 },
  { label: '已退款', value: 110 }
]

export const refundStatusOptions = [
  { label: '已申请', value: 10 },
  { label: '已批准', value: 20 },
  { label: '已拒绝', value: 30 },
  { label: '退款执行中', value: 40 },
  { label: '退款成功', value: 50 },
  { label: '退款失败', value: 60 }
]

export const commissionStatusOptions = [
  { label: '待对账', value: 10 },
  { label: '已对账', value: 20 },
  { label: '已结算', value: 30 },
  { label: '已取消', value: 40 }
]

export const yesNoOptions = [
  { label: '是', value: true },
  { label: '否', value: false }
]

export const filterEmptyParams = (params: Record<string, any>) =>
  Object.entries(params).reduce((result, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      result[key] = value
    }
    return result
  }, {} as Record<string, any>)
