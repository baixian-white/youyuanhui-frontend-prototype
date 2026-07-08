const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')
const confirmPageSource = fs.readFileSync(
  path.join(projectRoot, 'src/views/cruise/order/confirm/index.vue'),
  'utf8'
)
const apiSource = fs.readFileSync(path.join(projectRoot, 'src/api/cruise/index.ts'), 'utf8')

test('service confirmation page exposes the customer-service confirmation workflow from the sheet', () => {
  for (const copy of [
    '出发前15日提醒',
    '待客服确认列表',
    '客服确认记录',
    '如期出行',
    '不出行',
    '未联系到',
    '更换日期/航线',
    '生成改期订单',
    '舱型差价确认',
    '补差价订单',
    '超时关闭',
    '手动降级',
    '出发登船',
    '集合地点',
    '集合时间',
    '所需证件'
  ]) {
    assert.match(confirmPageSource, new RegExp(copy))
  }
})

test('service confirmation forms keep structured fields for follow-up, price diff and boarding notice', () => {
  for (const token of [
    'confirmResult',
    'TRAVEL_AS_PLANNED',
    'NOT_TRAVELING',
    'UNREACHABLE',
    'targetDepartureDate',
    'targetRouteSnapshot',
    'targetCabinSnapshot',
    'generateChangeOrder',
    'priceDiffAmountYuan',
    'priceDiffExpireTime',
    'noDiffAction',
    'manualDowngrade',
    'boardingPlace',
    'boardingTime',
    'requiredDocuments'
  ]) {
    assert.match(confirmPageSource, new RegExp(token))
  }
})

test('service confirmation API wrapper contains frontend-only action handles for unsupported backend steps', () => {
  for (const apiName of ['closePriceDiff', 'manualDowngrade', 'publishBoardingNotice']) {
    assert.match(apiSource, new RegExp(`${apiName}:`))
  }
})
