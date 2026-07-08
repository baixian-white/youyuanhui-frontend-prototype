const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const requiredOrderSubpageRoutes = [
  { path: 'list', name: 'CruiseOrderList' },
  { path: 'detail/:id?', name: 'CruiseOrderDetail' },
  { path: 'status', name: 'CruiseOrderStatusOperation' },
  { path: 'price-diff', name: 'CruiseOrderPriceDiff' },
  { path: 'refund/audit', name: 'CruiseRefundAudit' },
  { path: 'refund/execute', name: 'CruiseRefundExecute' }
]

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const projectRoot = path.resolve(__dirname, '..')
const orderPageSource = fs.readFileSync(
  path.join(projectRoot, 'src/views/cruise/order/confirm/index.vue'),
  'utf8'
)
const refundPageSource = fs.readFileSync(
  path.join(projectRoot, 'src/views/cruise/refund/index.vue'),
  'utf8'
)
const routerSource = fs.readFileSync(
  path.join(projectRoot, 'src/router/modules/remaining.ts'),
  'utf8'
)

test('admin order management exposes the six required subpage entries', () => {
  assert.match(
    routerSource,
    /path:\s*'order'[\s\S]*name:\s*'CruiseOrderManagement'[\s\S]*redirect:\s*'\/cruise\/order\/list'/
  )

  for (const route of requiredOrderSubpageRoutes) {
    assert.match(
      routerSource,
      new RegExp(
        `path:\\s*'${escapeRegExp(route.path)}'[\\s\\S]*name:\\s*'${route.name}'`
      )
    )
  }
})

test('order and refund pages switch behavior by subpage route mode', () => {
  assert.match(orderPageSource, /orderPageMode/)
  assert.match(orderPageSource, /isOrderStatusPage/)
  assert.match(orderPageSource, /isOrderPriceDiffPage/)
  assert.match(orderPageSource, /servicePhase:\s*'PRICE_DIFF'/)

  assert.match(refundPageSource, /refundPageMode/)
  assert.match(refundPageSource, /isRefundExecutePage/)
  assert.match(refundPageSource, /defaultRefundStatus/)
  assert.match(refundPageSource, /currentRefundBusiness\.value\.defaultStatus/)
})

test('order subpages centralize business responsibilities instead of repeating every action', () => {
  assert.match(orderPageSource, /orderBusinessModeConfig/)
  assert.match(orderPageSource, /visibleWorkflowSteps/)
  assert.match(orderPageSource, /hasOrderTableAction\('confirm'\)/)
  assert.match(orderPageSource, /hasOrderTableAction\('priceDiff'\)/)
  assert.match(orderPageSource, /hasOrderTableAction\('noDiff'\)/)
  assert.match(orderPageSource, /hasOrderTableAction\('boarding'\)/)
  assert.match(orderPageSource, /orderOperationColumnWidth/)

  assert.match(
    orderPageSource,
    /list:[\s\S]*businessScope:\s*'全量检索'[\s\S]*tableActions:\s*\['detail'\]/
  )
  assert.match(
    orderPageSource,
    /statusOperation:[\s\S]*businessScope:\s*'状态流转'[\s\S]*tableActions:\s*\[[^\]]*'confirm'[^\]]*'change'[^\]]*'boarding'[^\]]*'cancel'[^\]]*\]/
  )
  assert.match(
    orderPageSource,
    /priceDiff:[\s\S]*businessScope:\s*'差价处理'[\s\S]*tableActions:\s*\[[^\]]*'priceDiff'[^\]]*'noDiff'[^\]]*\]/
  )
})

test('refund audit and execution pages expose only their own business actions', () => {
  assert.match(refundPageSource, /refundBusinessModeConfig/)
  assert.match(refundPageSource, /showRefundAuditActions/)
  assert.match(refundPageSource, /showRefundExecuteActions/)
  assert.match(refundPageSource, /refundOperationColumnWidth/)
  assert.match(
    refundPageSource,
    /audit:[\s\S]*businessScope:\s*'审核退款申请'[\s\S]*actions:\s*\[[^\]]*'approve'[^\]]*'reject'[^\]]*\]/
  )
  assert.match(
    refundPageSource,
    /execute:[\s\S]*businessScope:\s*'执行已审退款'[\s\S]*actions:\s*\[[^\]]*'execute'[^\]]*\]/
  )
})

test('admin order entry is presented as order list management with required filters', () => {
  assert.match(routerSource, /path:\s*'order\/confirm'[\s\S]*title:\s*'订单列表'/)
  assert.match(orderPageSource, /pageTitle/)
  assert.match(orderPageSource, /'订单管理'/)
  assert.match(orderPageSource, /'出行确认列表'/)
  assert.match(orderPageSource, /查看全部订单/)

  for (const copy of ['订单类型', '状态', '下单时间', '代理商', '航线']) {
    assert.match(orderPageSource, new RegExp(copy))
  }
})

test('admin order detail groups complete order data and exposes status operations from detail', () => {
  for (const copy of [
    '订单详情',
    '订单信息',
    '支付记录',
    '差价记录',
    '登船人',
    '客服备注',
    '状态日志',
    '确认订单',
    '发起改期',
    '录入差价',
    '取消订单',
    '操作自动记录'
  ]) {
    assert.match(orderPageSource, new RegExp(copy))
  }
})

test('price difference operation records amount and notification intent', () => {
  assert.match(orderPageSource, /label="差价金额"/)
  assert.match(orderPageSource, /priceDiffAmountYuan/)
  assert.match(orderPageSource, /priceDiffExpireTime/)
  assert.match(orderPageSource, /生成差价订单并通知用户/)
})

test('refund approval supports partial amount and refund execution keeps method plus flow record', () => {
  for (const copy of [
    '部分退款金额',
    'approvedAmountYuan',
    '审核结果自动通知用户',
    '微信原路退回',
    '线下退款登记',
    '退款流水',
    'refundMethod',
    'remark'
  ]) {
    assert.match(refundPageSource, new RegExp(copy))
  }

  assert.match(refundPageSource, /approvedAmount:\s*yuanToCent\(approveForm\.approvedAmountYuan\)/)
  assert.match(refundPageSource, /refundMethod:\s*executeForm\.refundMethod/)
  assert.match(refundPageSource, /remark:\s*executeForm\.remark/)
})
