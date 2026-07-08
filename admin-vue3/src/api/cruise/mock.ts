export type CruiseStatus =
  | 'DRAFT'
  | 'ON_SALE'
  | 'OFF_SALE'
  | 'LOW_STOCK'
  | 'SOLD_OUT'
  | 'TENTATIVE'
  | 'WAITING_CONFIRM'
  | 'PRICE_ADJUST_PENDING'
  | 'CONFIRMED'
  | 'TRAVELING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUND_APPLIED'
  | 'REFUND_APPROVED'
  | 'REFUND_EXECUTED'
  | 'ENABLED'
  | 'DISABLED'
  | 'PENDING'
  | 'SETTLED'

export interface CruiseRouteMock {
  id: number
  routeCode: string
  routeName: string
  shipName: string
  departurePort: string
  destination: string
  days: number
  nights: number
  minPrice: number
  status: CruiseStatus
  saleCount: number
  sort: number
  updateTime: string
}

export interface CruiseScheduleMock {
  id: number
  scheduleCode: string
  routeName: string
  shipName: string
  departureDate: string
  returnDate: string
  serviceConfirmDaysBefore: number
  totalCabins: number
  availableCabins: number
  status: CruiseStatus
}

export interface CruiseCabinMock {
  id: number
  scheduleCode: string
  cabinTypeName: string
  cabinImageUrl?: string
  cabinDescription?: string
  adultCapacity?: number
  childCapacity?: number
  deck: string
  salePrice: number
  marketPrice: number
  totalInventory: number
  availableInventory: number
  lockedInventory: number
  status: CruiseStatus
}

export interface CruiseInventoryLogMock {
  id: number
  logNo: string
  scheduleCode: string
  cabinTypeName: string
  changeType: string
  changeQuantity: number
  beforeQuantity: number
  afterQuantity: number
  bizNo: string
  operator: string
  createTime: string
}

export interface CruiseHomeConfigMock {
  id: number
  configType: string
  title: string
  position: string
  target: string
  visible: CruiseStatus
  sort: number
  startTime: string
  endTime: string
}

export interface CruiseOrderMock {
  id: number
  orderNo: string
  userName: string
  mobile: string
  routeName: string
  scheduleCode: string
  cabinTypeName: string
  passengerCount: number
  totalAmount: number
  priceAdjustAmount: number
  status: CruiseStatus
  agentName: string
  createTime: string
  serviceRemark: string
}

export interface CruiseRefundMock {
  id: number
  refundNo: string
  orderNo: string
  userName: string
  refundType: string
  refundAmount: number
  reason: string
  status: CruiseStatus
  applyTime: string
}

export interface CruiseMemberPlanMock {
  id: number
  planName: string
  levelName: string
  salePrice: number
  validDays: number
  rightsSummary: string
  soldCount: number
  status: CruiseStatus
  sort: number
}

export interface CruiseAgentMock {
  id: number
  recordType: string
  agentName: string
  contactName: string
  mobile: string
  levelName: string
  commissionRate: number
  amount: number
  status: CruiseStatus
  updateTime: string
}

export const statusOptions = [
  { label: '草稿', value: 'DRAFT' },
  { label: '已上架', value: 'ON_SALE' },
  { label: '已下架', value: 'OFF_SALE' },
  { label: '库存紧张', value: 'LOW_STOCK' },
  { label: '售罄', value: 'SOLD_OUT' },
  { label: '待确认', value: 'WAITING_CONFIRM' },
  { label: '补差待支付', value: 'PRICE_ADJUST_PENDING' },
  { label: '已确认', value: 'CONFIRMED' },
  { label: '已完成', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' },
  { label: '启用', value: 'ENABLED' },
  { label: '停用', value: 'DISABLED' },
  { label: '待处理', value: 'PENDING' },
  { label: '已结算', value: 'SETTLED' }
]

export const routeRows: CruiseRouteMock[] = [
  {
    id: 1,
    routeCode: 'RT-SH-JP-05',
    routeName: '上海出发日本五晚六日',
    shipName: '海洋赞礼号',
    departurePort: '上海吴淞口',
    destination: '福冈 / 长崎',
    days: 6,
    nights: 5,
    minPrice: 389900,
    status: 'ON_SALE',
    saleCount: 186,
    sort: 10,
    updateTime: '2026-07-04 10:12:00'
  },
  {
    id: 2,
    routeCode: 'RT-TJ-KR-04',
    routeName: '天津出发韩国济州四晚五日',
    shipName: '地中海荣耀号',
    departurePort: '天津国际邮轮母港',
    destination: '济州 / 仁川',
    days: 5,
    nights: 4,
    minPrice: 269900,
    status: 'ON_SALE',
    saleCount: 94,
    sort: 20,
    updateTime: '2026-07-03 16:30:00'
  },
  {
    id: 3,
    routeCode: 'RT-SZ-VN-06',
    routeName: '深圳出发越南海岸六晚七日',
    shipName: '星梦探索号',
    departurePort: '深圳蛇口',
    destination: '岘港 / 下龙湾',
    days: 7,
    nights: 6,
    minPrice: 459900,
    status: 'DRAFT',
    saleCount: 0,
    sort: 30,
    updateTime: '2026-07-01 09:18:00'
  }
]

export const scheduleRows: CruiseScheduleMock[] = [
  {
    id: 101,
    scheduleCode: 'SC-20260812-SHJP',
    routeName: '上海出发日本五晚六日',
    shipName: '海洋赞礼号',
    departureDate: '2026-08-12',
    returnDate: '2026-08-17',
    serviceConfirmDaysBefore: 15,
    totalCabins: 420,
    availableCabins: 68,
    status: 'LOW_STOCK'
  },
  {
    id: 102,
    scheduleCode: 'SC-20260903-SHJP',
    routeName: '上海出发日本五晚六日',
    shipName: '海洋赞礼号',
    departureDate: '2026-09-03',
    returnDate: '2026-09-08',
    serviceConfirmDaysBefore: 15,
    totalCabins: 420,
    availableCabins: 214,
    status: 'ON_SALE'
  },
  {
    id: 103,
    scheduleCode: 'SC-20260821-TJKR',
    routeName: '天津出发韩国济州四晚五日',
    shipName: '地中海荣耀号',
    departureDate: '2026-08-21',
    returnDate: '2026-08-25',
    serviceConfirmDaysBefore: 12,
    totalCabins: 360,
    availableCabins: 0,
    status: 'SOLD_OUT'
  }
]

export const cabinRows: CruiseCabinMock[] = [
  {
    id: 201,
    scheduleCode: 'SC-20260812-SHJP',
    cabinTypeName: '海景阳台双人舱',
    cabinDescription: '带独立阳台和海景休息区，适合双人或亲子入住。',
    adultCapacity: 2,
    childCapacity: 1,
    deck: '8-10层',
    salePrice: 529900,
    marketPrice: 599900,
    totalInventory: 120,
    availableInventory: 24,
    lockedInventory: 8,
    status: 'LOW_STOCK'
  },
  {
    id: 202,
    scheduleCode: 'SC-20260812-SHJP',
    cabinTypeName: '内舱双人房',
    cabinDescription: '紧凑舒适的基础舱型，适合预算友好的双人出行。',
    adultCapacity: 2,
    childCapacity: 0,
    deck: '5-7层',
    salePrice: 389900,
    marketPrice: 429900,
    totalInventory: 180,
    availableInventory: 38,
    lockedInventory: 12,
    status: 'ON_SALE'
  },
  {
    id: 203,
    scheduleCode: 'SC-20260821-TJKR',
    cabinTypeName: '套房家庭舱',
    cabinDescription: '套房空间更宽敞，含家庭休息区，适合多人家庭入住。',
    adultCapacity: 2,
    childCapacity: 2,
    deck: '11层',
    salePrice: 899900,
    marketPrice: 999900,
    totalInventory: 28,
    availableInventory: 0,
    lockedInventory: 0,
    status: 'SOLD_OUT'
  }
]

export const inventoryLogRows: CruiseInventoryLogMock[] = [
  {
    id: 301,
    logNo: 'IL20260706001',
    scheduleCode: 'SC-20260812-SHJP',
    cabinTypeName: '海景阳台双人舱',
    changeType: '客服确认占用',
    changeQuantity: -2,
    beforeQuantity: 26,
    afterQuantity: 24,
    bizNo: 'CO202607060018',
    operator: '客服-林晓',
    createTime: '2026-07-06 09:42:12'
  },
  {
    id: 302,
    logNo: 'IL20260705013',
    scheduleCode: 'SC-20260812-SHJP',
    cabinTypeName: '内舱双人房',
    changeType: '后台调增',
    changeQuantity: 10,
    beforeQuantity: 28,
    afterQuantity: 38,
    bizNo: 'ADJ20260705003',
    operator: '运营-周宁',
    createTime: '2026-07-05 17:20:08'
  },
  {
    id: 303,
    logNo: 'IL20260705009',
    scheduleCode: 'SC-20260821-TJKR',
    cabinTypeName: '套房家庭舱',
    changeType: '订单取消释放',
    changeQuantity: 1,
    beforeQuantity: 0,
    afterQuantity: 1,
    bizNo: 'CO202607030112',
    operator: '系统',
    createTime: '2026-07-05 10:33:45'
  }
]

export const homeConfigRows: CruiseHomeConfigMock[] = [
  {
    id: 401,
    configType: '轮播图',
    title: '暑期亲子邮轮季',
    position: '首页顶部',
    target: '上海日本航线详情',
    visible: 'ENABLED',
    sort: 1,
    startTime: '2026-07-01 00:00:00',
    endTime: '2026-08-31 23:59:59'
  },
  {
    id: 402,
    configType: '首页入口',
    title: '热门航线',
    position: '一期入口',
    target: '航线列表',
    visible: 'ENABLED',
    sort: 2,
    startTime: '2026-07-01 00:00:00',
    endTime: '2026-12-31 23:59:59'
  },
  {
    id: 403,
    configType: '热门路线',
    title: '上海出发日本五晚六日',
    position: '热门推荐',
    target: 'RT-SH-JP-05',
    visible: 'ENABLED',
    sort: 3,
    startTime: '2026-07-01 00:00:00',
    endTime: '2026-09-30 23:59:59'
  }
]

export const orderRows: CruiseOrderMock[] = [
  {
    id: 501,
    orderNo: 'CO202607060018',
    userName: '陈若琳',
    mobile: '138****5621',
    routeName: '上海出发日本五晚六日',
    scheduleCode: 'SC-20260812-SHJP',
    cabinTypeName: '海景阳台双人舱',
    passengerCount: 2,
    totalAmount: 1059800,
    priceAdjustAmount: 0,
    status: 'WAITING_CONFIRM',
    agentName: '华东渠道 A',
    createTime: '2026-07-06 09:18:11',
    serviceRemark: '已上传护照首页，待确认名单。'
  },
  {
    id: 502,
    orderNo: 'CO202607050079',
    userName: '林嘉明',
    mobile: '139****8472',
    routeName: '天津出发韩国济州四晚五日',
    scheduleCode: 'SC-20260821-TJKR',
    cabinTypeName: '内舱双人房',
    passengerCount: 3,
    totalAmount: 809700,
    priceAdjustAmount: 12000,
    status: 'PRICE_ADJUST_PENDING',
    agentName: '直营',
    createTime: '2026-07-05 14:22:30',
    serviceRemark: '儿童补差待支付。'
  },
  {
    id: 503,
    orderNo: 'CO202607030112',
    userName: '王诗涵',
    mobile: '137****7309',
    routeName: '上海出发日本五晚六日',
    scheduleCode: 'SC-20260903-SHJP',
    cabinTypeName: '套房家庭舱',
    passengerCount: 4,
    totalAmount: 3599600,
    priceAdjustAmount: 0,
    status: 'CONFIRMED',
    agentName: '亲子旅行社',
    createTime: '2026-07-03 11:04:56',
    serviceRemark: '已确认，等待出行。'
  }
]

export const refundRows: CruiseRefundMock[] = [
  {
    id: 601,
    refundNo: 'RF202607060003',
    orderNo: 'CO202607050079',
    userName: '林嘉明',
    refundType: '补差退款',
    refundAmount: 12000,
    reason: '儿童年龄信息修正，无需补差',
    status: 'REFUND_APPLIED',
    applyTime: '2026-07-06 10:02:10'
  },
  {
    id: 602,
    refundNo: 'RF202607040009',
    orderNo: 'CO202607010027',
    userName: '赵婧涵',
    refundType: '部分退款',
    refundAmount: 30000,
    reason: '同行人证件审核未通过，扣除手续费',
    status: 'REFUND_APPROVED',
    applyTime: '2026-07-04 16:15:32'
  },
  {
    id: 603,
    refundNo: 'RF202607020001',
    orderNo: 'CO202606290086',
    userName: '周柏安',
    refundType: '全额退款',
    refundAmount: 779800,
    reason: '航期调整，用户申请取消',
    status: 'REFUND_EXECUTED',
    applyTime: '2026-07-02 08:30:18'
  }
]

export const memberPlanRows: CruiseMemberPlanMock[] = [
  {
    id: 701,
    planName: '黑金邮轮年卡',
    levelName: '黑金会员',
    salePrice: 199900,
    validDays: 365,
    rightsSummary: '专属客服 / 舱型优先锁定 / 生日礼遇',
    soldCount: 128,
    status: 'ENABLED',
    sort: 1
  },
  {
    id: 702,
    planName: '家庭畅游季卡',
    levelName: '家庭会员',
    salePrice: 69900,
    validDays: 120,
    rightsSummary: '亲子活动报名 / 证件代办提醒 / 优先退款',
    soldCount: 86,
    status: 'ENABLED',
    sort: 2
  },
  {
    id: 703,
    planName: '体验会员月卡',
    levelName: '体验会员',
    salePrice: 19900,
    validDays: 30,
    rightsSummary: '新人礼包 / 航线收藏提醒',
    soldCount: 312,
    status: 'DISABLED',
    sort: 3
  }
]

export const agentRows: CruiseAgentMock[] = [
  {
    id: 801,
    recordType: '代理',
    agentName: '华东渠道 A',
    contactName: '许经理',
    mobile: '136****9012',
    levelName: '一级代理',
    commissionRate: 8,
    amount: 1865000,
    status: 'ENABLED',
    updateTime: '2026-07-05 18:22:10'
  },
  {
    id: 802,
    recordType: '佣金',
    agentName: '亲子旅行社',
    contactName: '李然',
    mobile: '135****7781',
    levelName: '二级代理',
    commissionRate: 5,
    amount: 179980,
    status: 'PENDING',
    updateTime: '2026-07-05 10:18:30'
  },
  {
    id: 803,
    recordType: '对账',
    agentName: '华南邮轮顾问组',
    contactName: '梁琪',
    mobile: '138****6630',
    levelName: '一级代理',
    commissionRate: 7,
    amount: 426800,
    status: 'SETTLED',
    updateTime: '2026-07-04 14:45:00'
  }
]

export const reportOrderSummary = {
  orderCount: 468,
  bookingAmount: 183620000,
  confirmedAmount: 128540000,
  refundAmount: 2460000,
  waitingConfirmCount: 34,
  conversionRate: 72
}

export const reportAgentSummary = {
  agentCount: 42,
  commissionAmount: 9682000,
  pendingSettlementAmount: 1286000,
  settledAmount: 8396000
}

export const reportRouteRanks = [
  { name: '上海出发日本五晚六日', amount: 76280000, count: 186, percent: 86 },
  { name: '天津出发韩国济州四晚五日', amount: 31860000, count: 94, percent: 48 },
  { name: '深圳出发越南海岸六晚七日', amount: 14200000, count: 31, percent: 28 }
]

export const cloneRows = <T>(rows: T[]): T[] => rows.map((row) => ({ ...row }))

export const formatMoney = (value?: number) => {
  if (value === undefined || value === null) return '-'
  return `￥${(value / 100).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}
