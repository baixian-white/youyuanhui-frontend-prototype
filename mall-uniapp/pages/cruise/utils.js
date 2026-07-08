export const cruiseBg = {
  background: '#f4f8fb',
};

export function ensureCruiseTabbar() {
  uni.hideTabBar({
    fail: () => {},
  });
}

export function fen2yuan(value = 0) {
  return (Number(value || 0) / 100).toLocaleString('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function statusMeta(status) {
  const map = {
    WAIT_PAY: { text: '待支付', className: 'warning' },
    PENDING_PAY: { text: '待支付', className: 'warning' },
    WAITING_CONFIRM: { text: '待客服确认', className: 'warning' },
    CHANGE_REQUESTED: { text: '改期申请中', className: 'warning' },
    CHANGE_PENDING: { text: '待确认差价', className: 'warning' },
    PRICE_DIFF_PENDING: { text: '差价待支付', className: 'warning' },
    PRICE_ADJUST_PENDING: { text: '补差待支付', className: 'warning' },
    CONFIRMED: { text: '已确认', className: 'success' },
    BOARDING: { text: '出发登船', className: 'success' },
    TENTATIVE: { text: '预订提交', className: 'info' },
    REFUNDING: { text: '退款中', className: 'warning' },
    REFUNDED: { text: '已退款', className: 'info' },
    COMPLETED: { text: '已完成', className: 'success' },
    CANCELLED: { text: '已取消', className: 'info' },
  };
  return map[status] || { text: status || '-', className: 'info' };
}

export function orderTypeMeta(type) {
  const map = {
    CRUISE_ROUTE: { text: '航线订单', shortText: '航', className: 'route' },
    MEMBER: { text: '会员订单', shortText: '会', className: 'member' },
    CULTURE: { text: '文创订单', shortText: '文', className: 'culture' },
  };
  return map[type] || { text: '其他订单', shortText: '订', className: 'other' };
}

export function paymentStatusMeta(status) {
  const map = {
    10: { text: '待支付', className: 'warning' },
    20: { text: '支付中', className: 'warning' },
    30: { text: '已支付', className: 'success' },
    40: { text: '已关闭', className: 'info' },
    50: { text: '退款中', className: 'warning' },
    60: { text: '已退款', className: 'info' },
    UNPAID: { text: '待支付', className: 'warning' },
    PAYING: { text: '支付中', className: 'warning' },
    PAID: { text: '已支付', className: 'success' },
    CLOSED: { text: '已关闭', className: 'info' },
    REFUNDING: { text: '退款中', className: 'warning' },
    REFUNDED: { text: '已退款', className: 'info' },
  };
  return map[status] || { text: status || '-', className: 'info' };
}

export function refundStatusMeta(status) {
  const map = {
    10: { text: '审核中', className: 'warning' },
    20: { text: '已通过', className: 'success' },
    30: { text: '已驳回', className: 'danger' },
    40: { text: '退款执行中', className: 'warning' },
    50: { text: '已退款', className: 'success' },
    60: { text: '退款失败', className: 'danger' },
    APPLIED: { text: '审核中', className: 'warning' },
    APPROVED: { text: '已通过', className: 'success' },
    REJECTED: { text: '已驳回', className: 'danger' },
    EXECUTING: { text: '退款执行中', className: 'warning' },
    REFUNDED: { text: '已退款', className: 'success' },
    FAILED: { text: '退款失败', className: 'danger' },
    REFUND_APPLIED: { text: '审核中', className: 'warning' },
  };
  return map[status] || { text: status || '-', className: 'info' };
}

export function cruiseToast(title) {
  uni.showToast({
    title,
    icon: 'none',
  });
}
