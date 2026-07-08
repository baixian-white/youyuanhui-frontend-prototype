import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const loadJavaScriptModule = async (relativePath) => {
  const source = await readFile(new URL(relativePath, import.meta.url), 'utf8')
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
  return import(moduleUrl)
}

const route = {
  id: 1,
  routeName: '上海出发日本五晚六日',
  shipName: '海洋赞礼号',
  departurePort: '上海吴淞口',
  destination: '福冈 / 长崎',
}

const schedules = [
  {
    id: 101,
    scheduleCode: 'SC-101',
    departureDate: '2026-08-12',
    returnDate: '2026-08-17',
    minPrice: 389900,
    availableCabins: 68,
  },
  {
    id: 102,
    scheduleCode: 'SC-102',
    departureDate: '2026-09-03',
    returnDate: '2026-09-08',
    minPrice: 359900,
    availableCabins: 0,
  },
]

const cabins = [
  {
    id: 201,
    scheduleId: 101,
    cabinTypeName: '内舱双人房',
    salePrice: 389900,
    availableInventory: 38,
    capacity: 2,
  },
  {
    id: 202,
    scheduleId: 101,
    cabinTypeName: '海景阳台双人舱',
    salePrice: 529900,
    availableInventory: 24,
    capacity: 2,
  },
]

const passengers = [
  {
    id: 801,
    name: '张体验',
    phone: '13806040001',
    certificateType: '护照',
    certificateNo: 'E06040001',
    birthday: '1990-06-04',
    nationality: '中国',
  },
]

test('departure date cards expose live price, inventory and sold-out disabled state', async () => {
  const { buildDateOptions } = await loadJavaScriptModule('../pages/cruise/bookingFlow.js')

  assert.deepEqual(buildDateOptions(schedules), [
    {
      id: 101,
      scheduleCode: 'SC-101',
      departureDate: '2026-08-12',
      returnDate: '2026-08-17',
      minPrice: 389900,
      availableInventory: 68,
      disabled: false,
    },
    {
      id: 102,
      scheduleCode: 'SC-102',
      departureDate: '2026-09-03',
      returnDate: '2026-09-08',
      minPrice: 359900,
      availableInventory: 0,
      disabled: true,
    },
  ])
})

test('cabin cards show inventory, pricing and the difference from standard cabin', async () => {
  const { buildCabinOptions } = await loadJavaScriptModule('../pages/cruise/bookingFlow.js')

  assert.deepEqual(
    buildCabinOptions(cabins, 101).map((item) => ({
      id: item.id,
      differenceText: item.differenceText,
      disabled: item.disabled,
    })),
    [
      { id: 201, differenceText: '标准舱价', disabled: false },
      { id: 202, differenceText: '较标准舱 +¥1,400', disabled: false },
    ],
  )
})

test('booking validation blocks incomplete date, cabin, passenger and contact steps', async () => {
  const { validateBookingDraft } = await loadJavaScriptModule('../pages/cruise/bookingFlow.js')

  assert.deepEqual(
    validateBookingDraft({
      contact: { contactName: '', mobile: '' },
      selectedPassengers: [],
    }),
    ['请选择出发日期', '请选择舱型', '请选择登船人', '请填写联系人姓名', '请填写联系人手机号'],
  )
})

test('booking payload creates a tentative success result for customer communication', async () => {
  const { buildTentativeOrder } = await loadJavaScriptModule('../pages/cruise/bookingFlow.js')

  assert.deepEqual(
    buildTentativeOrder({
      route,
      schedule: schedules[0],
      cabin: cabins[1],
      selectedPassengers: passengers,
      contact: { contactName: '陈若琳', mobile: '13800005621' },
      remark: '需要儿童餐',
      orderNoSeed: '202607070001',
    }),
    {
      id: 501,
      orderNo: 'CR202607070001',
      priceDiffOrderNo: 'PD202607070001',
      status: 'TENTATIVE',
      statusText: '暂定成功',
      nextStatusText: '等待客服确认',
      orderTypeText: '航线订单',
      priceDiffStatusText: '客服确认后如有差价再通知支付',
      routeName: '上海出发日本五晚六日',
      shipName: '海洋赞礼号',
      departureDate: '2026-08-12',
      returnDate: '2026-08-17',
      cabinTypeName: '海景阳台双人舱',
      passengerCount: 1,
      passengerNames: ['张体验'],
      contactName: '陈若琳',
      mobile: '13800005621',
      totalAmount: 529900,
      priceDiffAmount: 0,
      remark: '需要儿童餐',
      customerServiceTip: '客服将在 2 小时内确认舱位、价格和登船材料。',
    },
  )
})

test('booking page presents the required route reservation workflow copy', async () => {
  const source = await readFile(new URL('../pages/cruise/booking.vue', import.meta.url), 'utf8')

  for (const label of ['选择日期', '选择舱型', '选择登船人', '提交预定', '暂定成功']) {
    assert.match(source, new RegExp(label))
  }
  assert.match(source, /添加登船人/)
  assert.match(source, /\/pages\/cruise\/passengers/)
  assert.match(source, /补差订单/)
  assert.match(source, /订单详情/)
  assert.match(source, /等待客服确认/)
  assert.match(source, /客服将在 2 小时内确认/)
  assert.doesNotMatch(source, /请输入乘客姓名/)
  assert.doesNotMatch(source, /fillPassengerDraft/)
})

test('boarding passenger page exposes add form fields and booking return action', async () => {
  const source = await readFile(new URL('../pages/cruise/passengers.vue', import.meta.url), 'utf8')

  for (const label of ['登船人管理', '添加登船人', '姓名', '手机号', '证件类型', '证件号码', '性别', '出生日期', '国籍', '证件附件']) {
    assert.match(source, new RegExp(label))
  }
  assert.match(source, /返回预定选择/)
  assert.match(source, /chooseCertificateAttachment/)
})

test('route detail starts reservation from the booking workflow', async () => {
  const source = await readFile(new URL('../pages/cruise/detail.vue', import.meta.url), 'utf8')

  assert.match(source, /立即抢购/)
  assert.match(source, /AR看房/)
  assert.match(source, /选择每舱入住人数/)
  assert.match(source, /\/pages\/cruise\/booking/)
})
