import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const readProjectFile = (relativePath) => readFile(new URL(`../${relativePath}`, import.meta.url), 'utf8')

const loadCruiseMockData = async () => {
  const source = await readProjectFile('sheep/api/cruise/mockData.js')
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
  return import(moduleUrl)
}

test('cruise order list exposes order category, status filters and payment/refund summaries', async () => {
  const source = await readProjectFile('pages/cruise/orders.vue')

  for (const label of ['全部订单', '航线订单', '会员订单', '文创订单', '待支付', '暂定成功', '退款中']) {
    assert.match(source, new RegExp(label))
  }

  for (const copy of ['支付记录', '退款进度', '按创建时间倒序', '查看详情']) {
    assert.match(source, new RegExp(copy))
  }
})

test('cruise order detail presents full order, payment, status and refund workflows', async () => {
  const source = await readProjectFile('pages/cruise/order-detail.vue')

  for (const section of [
    '订单完整信息',
    '登船人',
    '支付记录',
    '差价记录',
    '状态流转',
    '客服备注',
    '退款进度',
  ]) {
    assert.match(source, new RegExp(section))
  }

  for (const action of ['申请退款', '差价支付', '申请改期']) {
    assert.match(source, new RegExp(action))
  }
})

test('cruise order detail shows price-difference notice and boarding information required by service confirmation', async () => {
  const source = await readProjectFile('pages/cruise/order-detail.vue')

  for (const copy of [
    '补差价通知',
    '差价订单超时将自动关闭',
    '出发登船信息',
    '集合地点',
    '集合时间',
    '所需证件',
    '登船通知',
  ]) {
    assert.match(source, new RegExp(copy))
  }
})

test('cruise refund page shows refund progress states and arrival notice', async () => {
  const source = await readProjectFile('pages/cruise/refunds.vue')

  for (const copy of ['审核中', '已通过', '已驳回', '已退款', '预计到账', '退款到账通知']) {
    assert.match(source, new RegExp(copy))
  }
})

test('cruise mock order data includes multiple order types, payments, logs and refund records', async () => {
  const { cruiseMockData } = await loadCruiseMockData()
  const orderTypes = new Set(cruiseMockData.orders.map((order) => order.orderType))

  assert.ok(orderTypes.has('CRUISE_ROUTE'))
  assert.ok(orderTypes.has('MEMBER'))
  assert.ok(orderTypes.has('CULTURE'))
  assert.ok(cruiseMockData.orders.some((order) => Array.isArray(order.paymentRecords)))
  assert.ok(cruiseMockData.orders.some((order) => Array.isArray(order.refundRecords) && order.refundRecords.length))
  assert.ok(cruiseMockData.orders.some((order) => Array.isArray(order.statusLogs)))
  assert.ok(cruiseMockData.orders.some((order) => Array.isArray(order.priceAdjustRecords) && order.priceAdjustRecords.length))
})

test('cruise mock order data includes price diff deadline and boarding notice samples', async () => {
  const { cruiseMockData } = await loadCruiseMockData()

  assert.ok(cruiseMockData.orders.some((order) => order.priceAdjustRecords?.some((item) => item.expireTime)))
  assert.ok(cruiseMockData.orders.some((order) => order.boardingInfo?.boardingPlace))
  assert.ok(cruiseMockData.orders.some((order) => order.boardingInfo?.boardingTime))
  assert.ok(cruiseMockData.orders.some((order) => order.boardingInfo?.requiredDocuments?.length))
  assert.ok(cruiseMockData.orders.some((order) => order.status === 'BOARDING' || order.status === 'PRICE_ADJUST_PENDING'))
})
