export type CruiseStatus =
  | 'DRAFT'
  | 'ON_SALE'
  | 'OFF_SALE'
  | 'LOW_STOCK'
  | 'SOLD_OUT'
  | 'PENDING_PAYMENT'
  | 'TENTATIVE'
  | 'WAITING_CONFIRM'
  | 'PRICE_ADJUST_PENDING'
  | 'CONFIRMED'
  | 'BOARDING'
  | 'TRAVELING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PRICE_DIFF_TIMEOUT_CLOSED'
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
  coverImageUrl?: string
  routeImageUrl?: string
  routeImageUrls?: string[]
  routeTags?: string
  shipImageUrl?: string
  shipImageUrls?: string[]
  shipDescription?: string
  shipFacilities?: string
  itineraryContent?: string
  feeDescription?: string
  bookingNotice?: string
}

export interface CruiseScheduleMock {
  id: number
  scheduleCode: string
  routeName: string
  shipName: string
  departureDate: string
  returnDate: string
  bookingDeadline?: string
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
  cabinImageUrls?: string[]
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
  orderType?: string
  userName: string
  mobile: string
  routeName: string
  scheduleCode: string
  cabinTypeName: string
  passengerCount: number
  totalAmount: number
  priceAdjustAmount: number
  memberDiscountAmount?: number
  priceAdjustPaidAmount?: number
  status: CruiseStatus
  agentName: string
  createTime: string
  updateTime?: string
  lastOperationTime?: string
  serviceRemark: string
  userId?: number
  routeId?: number
  scheduleId?: number
  agentId?: number
  routeNameSnapshot?: string
  shipNameSnapshot?: string
  departurePortNameSnapshot?: string
  destinationNameSnapshot?: string
  departureDate?: string
  returnDate?: string
  cabinNameSnapshot?: string
  cabinTypeNameSnapshot?: string
  memberPlanName?: string
  paidAmount?: number
  refundAmount?: number
  serviceConfirmTime?: string
  passengers?: Record<string, any>[]
  payments?: Record<string, any>[]
  priceAdjustOrders?: Record<string, any>[]
  changeRequests?: Record<string, any>[]
  communicationLogs?: Record<string, any>[]
  boardingInfo?: Record<string, any>
  statusLogs?: Record<string, any>[]
}

export interface CruiseRefundMock {
  id: number
  refundNo: string
  orderNo: string
  orderType?: string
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
  code: string
  recordType: string
  agentName: string
  contactName: string
  mobile: string
  levelName: string
  commissionMode?: string
  commissionRate: number
  commissionRule?: Record<string, any>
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
  { label: '待支付', value: 'PENDING_PAYMENT' },
  { label: '暂定成功', value: 'TENTATIVE' },
  { label: '待客服确认', value: 'WAITING_CONFIRM' },
  { label: '待补差价', value: 'PRICE_ADJUST_PENDING' },
  { label: '已确认', value: 'CONFIRMED' },
  { label: '出发登船', value: 'BOARDING' },
  { label: '已完成', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' },
  { label: '已退款', value: 'REFUNDED' },
  { label: '差价超时关闭', value: 'PRICE_DIFF_TIMEOUT_CLOSED' },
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
  },
  {
    id: 4,
    routeCode: 'RT-SH-OKA-04',
    routeName: '上海出发冲绳四晚五日',
    shipName: '海洋光谱号',
    departurePort: '上海吴淞口',
    destination: '冲绳 / 那霸',
    days: 5,
    nights: 4,
    minPrice: 329900,
    status: 'ON_SALE',
    saleCount: 128,
    sort: 40,
    updateTime: '2026-07-06 11:20:00',
    coverImageUrl:
      'https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80',
    routeImageUrls: [
      'https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80'
    ],
    routeTags: '短途爆款，亲子友好，免操心',
    shipImageUrl:
      'https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?auto=format&fit=crop&w=1200&q=80',
    shipImageUrls: [
      'https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?auto=format&fit=crop&w=1200&q=80'
    ],
    shipDescription: '海洋光谱号主打家庭娱乐和海上休闲，船上餐饮、剧场和亲子设施丰富。',
    shipFacilities: '主餐厅 / 剧场 / 儿童俱乐部 / 甲板泳池 / 健身中心',
    itineraryContent:
      '第1天 上海登船\n第2天 海上巡游\n第3天 冲绳那霸自由活动\n第4天 海上巡游\n第5天 上海离船',
    feeDescription: '费用包含船票、港务费、指定餐厅餐食和船上基础娱乐项目；不含岸上观光和个人消费。',
    bookingNotice: '出行人需持有效护照，建议开航前15天完成证件信息提交。'
  },
  {
    id: 5,
    routeCode: 'RT-XM-PH-05',
    routeName: '厦门出发菲律宾海岛五晚六日',
    shipName: '蓝梦之星号',
    departurePort: '厦门国际邮轮中心',
    destination: '马尼拉 / 长滩岛',
    days: 6,
    nights: 5,
    minPrice: 359900,
    status: 'ON_SALE',
    saleCount: 76,
    sort: 50,
    updateTime: '2026-07-06 14:05:00',
    coverImageUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    routeImageUrls: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80'
    ],
    routeTags: '海岛度假，情侣精选，暑期推荐',
    shipImageUrl:
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    shipImageUrls: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80'
    ],
    shipDescription: '蓝梦之星号适合轻度假客群，整体节奏轻松，公共空间更偏休闲度假风格。',
    shipFacilities: '海景酒廊 / 自助餐厅 / SPA / 露天影院 / 海上运动课堂',
    itineraryContent:
      '第1天 厦门登船\n第2天 海上休闲\n第3天 马尼拉城市观光\n第4天 长滩岛海岛体验\n第5天 海上巡游\n第6天 厦门离船',
    feeDescription: '费用包含邮轮舱位、基础餐饮、船上公共娱乐和港务税费；签证及岸上项目另计。',
    bookingNotice: '菲律宾航线需提前确认签证/入境材料，订单确认后请尽快提交旅客资料。'
  },
  {
    id: 6,
    routeCode: 'RT-HK-JP-07',
    routeName: '香港出发日本南九州七晚八日',
    shipName: '名胜世界壹号',
    departurePort: '香港启德邮轮码头',
    destination: '鹿儿岛 / 宫崎 / 福冈',
    days: 8,
    nights: 7,
    minPrice: 629900,
    status: 'ON_SALE',
    saleCount: 52,
    sort: 60,
    updateTime: '2026-07-07 09:40:00',
    coverImageUrl:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    routeImageUrls: [
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?auto=format&fit=crop&w=1200&q=80'
    ],
    routeTags: '深度日本，长线度假，高客单',
    shipImageUrl:
      'https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&w=1200&q=80',
    shipImageUrls: [
      'https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&w=1200&q=80'
    ],
    shipDescription: '名胜世界壹号定位舒适长线度假，适合希望一次游览多个日本港口的客人。',
    shipFacilities: '特色餐厅 / 观景酒吧 / 免税店 / 亲子活动中心 / 海上剧院',
    itineraryContent:
      '第1天 香港登船\n第2天 海上巡游\n第3天 鹿儿岛\n第4天 宫崎\n第5天 福冈\n第6天 海上巡游\n第7天 海上休闲\n第8天 香港离船',
    feeDescription: '费用包含指定舱位、港务税、船上基础餐饮和娱乐；不含日本岸上观光及个人消费。',
    bookingNotice: '长线航次建议提前20天提交证件信息，儿童及老人出行请备注特殊照护需求。'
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
  },
  {
    id: 104,
    scheduleCode: 'SC-20260818-SHOKA',
    routeName: '上海出发冲绳四晚五日',
    shipName: '海洋光谱号',
    departureDate: '2026-08-18',
    returnDate: '2026-08-22',
    bookingDeadline: '2026-08-03 18:00:00',
    serviceConfirmDaysBefore: 14,
    totalCabins: 390,
    availableCabins: 156,
    status: 'ON_SALE'
  },
  {
    id: 105,
    scheduleCode: 'SC-20260915-SHOKA',
    routeName: '上海出发冲绳四晚五日',
    shipName: '海洋光谱号',
    departureDate: '2026-09-15',
    returnDate: '2026-09-19',
    bookingDeadline: '2026-08-31 18:00:00',
    serviceConfirmDaysBefore: 14,
    totalCabins: 390,
    availableCabins: 82,
    status: 'LOW_STOCK'
  },
  {
    id: 106,
    scheduleCode: 'SC-20260829-XMPH',
    routeName: '厦门出发菲律宾海岛五晚六日',
    shipName: '蓝梦之星号',
    departureDate: '2026-08-29',
    returnDate: '2026-09-03',
    bookingDeadline: '2026-08-12 18:00:00',
    serviceConfirmDaysBefore: 16,
    totalCabins: 320,
    availableCabins: 118,
    status: 'ON_SALE'
  },
  {
    id: 107,
    scheduleCode: 'SC-20261002-XMPH',
    routeName: '厦门出发菲律宾海岛五晚六日',
    shipName: '蓝梦之星号',
    departureDate: '2026-10-02',
    returnDate: '2026-10-07',
    bookingDeadline: '2026-09-15 18:00:00',
    serviceConfirmDaysBefore: 16,
    totalCabins: 320,
    availableCabins: 46,
    status: 'LOW_STOCK'
  },
  {
    id: 108,
    scheduleCode: 'SC-20260920-HKJP',
    routeName: '香港出发日本南九州七晚八日',
    shipName: '名胜世界壹号',
    departureDate: '2026-09-20',
    returnDate: '2026-09-27',
    bookingDeadline: '2026-09-01 18:00:00',
    serviceConfirmDaysBefore: 20,
    totalCabins: 280,
    availableCabins: 64,
    status: 'ON_SALE'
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
  },
  {
    id: 204,
    scheduleCode: 'SC-20260818-SHOKA',
    cabinTypeName: '标准海景房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '带观景窗的经典海景舱型，适合首次体验邮轮的双人出行。',
    adultCapacity: 2,
    childCapacity: 1,
    deck: '6-8层',
    salePrice: 369900,
    marketPrice: 429900,
    totalInventory: 120,
    availableInventory: 48,
    lockedInventory: 6,
    status: 'ON_SALE'
  },
  {
    id: 205,
    scheduleCode: 'SC-20260818-SHOKA',
    cabinTypeName: '阳台亲子三人舱',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '独立阳台和加床空间，适合二大一小家庭短途度假。',
    adultCapacity: 2,
    childCapacity: 1,
    deck: '9-11层',
    salePrice: 469900,
    marketPrice: 539900,
    totalInventory: 96,
    availableInventory: 36,
    lockedInventory: 8,
    status: 'ON_SALE'
  },
  {
    id: 206,
    scheduleCode: 'SC-20260818-SHOKA',
    cabinTypeName: '豪华套房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '更宽敞的客厅和独立休息区，适合高端客群或纪念日出行。',
    adultCapacity: 2,
    childCapacity: 2,
    deck: '12层',
    salePrice: 769900,
    marketPrice: 869900,
    totalInventory: 32,
    availableInventory: 12,
    lockedInventory: 2,
    status: 'ON_SALE'
  },
  {
    id: 207,
    scheduleCode: 'SC-20260915-SHOKA',
    cabinTypeName: '内舱双人房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '基础舒适舱型，适合预算明确的短途出游用户。',
    adultCapacity: 2,
    childCapacity: 0,
    deck: '5-7层',
    salePrice: 329900,
    marketPrice: 379900,
    totalInventory: 150,
    availableInventory: 35,
    lockedInventory: 10,
    status: 'LOW_STOCK'
  },
  {
    id: 208,
    scheduleCode: 'SC-20260915-SHOKA',
    cabinTypeName: '海景阳台双人舱',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1615874694520-474822394e73?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1615874694520-474822394e73?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '阳台视野更开阔，适合情侣和亲子客群。',
    adultCapacity: 2,
    childCapacity: 1,
    deck: '9-10层',
    salePrice: 489900,
    marketPrice: 559900,
    totalInventory: 100,
    availableInventory: 18,
    lockedInventory: 5,
    status: 'LOW_STOCK'
  },
  {
    id: 209,
    scheduleCode: 'SC-20260829-XMPH',
    cabinTypeName: '海景双人舱',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '明亮海景窗和舒适双床配置，适合情侣或朋友结伴。',
    adultCapacity: 2,
    childCapacity: 0,
    deck: '6-8层',
    salePrice: 399900,
    marketPrice: 459900,
    totalInventory: 112,
    availableInventory: 42,
    lockedInventory: 7,
    status: 'ON_SALE'
  },
  {
    id: 210,
    scheduleCode: 'SC-20260829-XMPH',
    cabinTypeName: '阳台大床房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '大床和独立阳台配置，适合情侣海岛度假。',
    adultCapacity: 2,
    childCapacity: 1,
    deck: '9-10层',
    salePrice: 529900,
    marketPrice: 609900,
    totalInventory: 88,
    availableInventory: 31,
    lockedInventory: 5,
    status: 'ON_SALE'
  },
  {
    id: 211,
    scheduleCode: 'SC-20261002-XMPH',
    cabinTypeName: '家庭阳台四人舱',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '国庆热门家庭舱，支持二大二小入住，库存紧张。',
    adultCapacity: 2,
    childCapacity: 2,
    deck: '10-11层',
    salePrice: 629900,
    marketPrice: 729900,
    totalInventory: 64,
    availableInventory: 14,
    lockedInventory: 6,
    status: 'LOW_STOCK'
  },
  {
    id: 212,
    scheduleCode: 'SC-20261002-XMPH',
    cabinTypeName: '行政套房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '带独立客厅和更大阳台，适合高端家庭或小团体。',
    adultCapacity: 2,
    childCapacity: 2,
    deck: '12层',
    salePrice: 899900,
    marketPrice: 999900,
    totalInventory: 24,
    availableInventory: 6,
    lockedInventory: 2,
    status: 'LOW_STOCK'
  },
  {
    id: 213,
    scheduleCode: 'SC-20260920-HKJP',
    cabinTypeName: '精选内舱房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '长线航次入门舱型，性价比高，适合双人出行。',
    adultCapacity: 2,
    childCapacity: 0,
    deck: '5-7层',
    salePrice: 629900,
    marketPrice: 699900,
    totalInventory: 90,
    availableInventory: 26,
    lockedInventory: 4,
    status: 'ON_SALE'
  },
  {
    id: 214,
    scheduleCode: 'SC-20260920-HKJP',
    cabinTypeName: '全景阳台房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '全景阳台视野更佳，适合长线休闲度假。',
    adultCapacity: 2,
    childCapacity: 1,
    deck: '9-11层',
    salePrice: 789900,
    marketPrice: 899900,
    totalInventory: 72,
    availableInventory: 20,
    lockedInventory: 5,
    status: 'ON_SALE'
  },
  {
    id: 215,
    scheduleCode: 'SC-20260920-HKJP',
    cabinTypeName: '尊享套房',
    cabinImageUrl:
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80',
    cabinImageUrls: [
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80'
    ],
    cabinDescription: '长线尊享套房，独立客厅和更高楼层视野，适合高端客户。',
    adultCapacity: 2,
    childCapacity: 2,
    deck: '12层',
    salePrice: 1289900,
    marketPrice: 1459900,
    totalInventory: 18,
    availableInventory: 5,
    lockedInventory: 1,
    status: 'LOW_STOCK'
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
    orderNo: 'CO202607080001',
    orderType: 'CRUISE_ORDER',
    userId: 81001,
    userName: '陈若琳',
    mobile: '138****5621',
    routeId: 1,
    scheduleId: 101,
    agentId: 801,
    routeName: '上海出发日本五晚六日',
    routeNameSnapshot: '上海出发日本五晚六日',
    scheduleCode: 'SC-20260812-SHJP',
    shipNameSnapshot: '海洋赞礼号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-08-12',
    returnDate: '2026-08-17',
    cabinTypeName: '海景阳台双人舱',
    cabinNameSnapshot: '海景阳台双人舱',
    passengerCount: 2,
    totalAmount: 0,
    priceAdjustAmount: 0,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 0,
    status: 'PENDING_PAYMENT',
    agentName: '代理商A',
    createTime: '2026-07-08 09:06:12',
    updateTime: '2026-07-08 09:06:12',
    lastOperationTime: '2026-07-08 09:06:12',
    serviceConfirmTime: '',
    serviceRemark: '用户已提交订单，等待支付定金。',
    passengers: [
      { id: 1, name: '陈若琳', mobile: '138****5621', certificateNo: 'P E12345678', ageType: '成人' },
      { id: 2, name: '陈可欣', mobile: '138****5621', certificateNo: 'P E87654321', ageType: '儿童' }
    ],
    payments: [
      { id: 1, payNo: 'PAY202607080001', amount: 0, status: 10, payTime: '' }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [],
    boardingInfo: {},
    statusLogs: [
      {
        id: 1,
        beforeStatus: '-',
        afterStatus: 'PENDING_PAYMENT',
        operatorName: '用户',
        remark: '提交航线订单，待支付',
        createTime: '2026-07-08 09:06:12'
      }
    ]
  },
  {
    id: 502,
    orderNo: 'CO202607080018',
    orderType: 'MEMBER_ORDER',
    userId: 81002,
    userName: '赵婧涵',
    mobile: '136****4217',
    routeId: 0,
    scheduleId: 0,
    agentId: 802,
    routeName: '家庭畅游季卡',
    memberPlanName: '家庭畅游季卡',
    routeNameSnapshot: '-',
    scheduleCode: '-',
    shipNameSnapshot: '-',
    departurePortNameSnapshot: '-',
    destinationNameSnapshot: '-',
    departureDate: '',
    returnDate: '',
    cabinTypeName: '-',
    cabinNameSnapshot: '-',
    passengerCount: 0,
    totalAmount: 1000000,
    priceAdjustAmount: 0,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 0,
    status: 'COMPLETED',
    agentName: '代理商B',
    createTime: '2026-07-08 10:24:35',
    updateTime: '2026-07-08 10:29:10',
    lastOperationTime: '2026-07-08 10:29:10',
    serviceConfirmTime: '',
    serviceRemark: '用户订购家庭畅游季卡，储值卡余额已入账。',
    passengers: [],
    payments: [
      { id: 2, payNo: 'PAY202607080018', amount: 1000000, status: 30, payTime: '2026-07-08 10:29:10' }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [],
    boardingInfo: {},
    statusLogs: [
      {
        id: 2,
        beforeStatus: 'PENDING_PAYMENT',
        afterStatus: 'COMPLETED',
        operatorName: '支付系统',
        remark: '会员卡订单支付成功，余额入账',
        createTime: '2026-07-08 10:29:10'
      }
    ]
  },
  {
    id: 503,
    orderNo: 'CO202607070021',
    orderType: 'CRUISE_ORDER',
    userId: 81003,
    userName: '林嘉明',
    mobile: '139****8472',
    routeId: 2,
    scheduleId: 103,
    agentId: 801,
    routeName: '天津出发韩国济州四晚五日',
    routeNameSnapshot: '天津出发韩国济州四晚五日',
    scheduleCode: 'SC-20260821-TJKR',
    shipNameSnapshot: '地中海荣耀号',
    departurePortNameSnapshot: '天津国际邮轮母港',
    destinationNameSnapshot: '济州 / 仁川',
    departureDate: '2026-08-21',
    returnDate: '2026-08-25',
    cabinTypeName: '套房家庭舱',
    cabinNameSnapshot: '套房家庭舱',
    passengerCount: 3,
    totalAmount: 2699700,
    paidAmount: 699700,
    priceAdjustAmount: 0,
    memberDiscountAmount: 2000000,
    priceAdjustPaidAmount: 699700,
    status: 'TENTATIVE',
    agentName: '代理商A',
    createTime: '2026-07-07 09:18:11',
    updateTime: '2026-07-07 10:10:00',
    lastOperationTime: '2026-07-07 10:10:00',
    serviceConfirmTime: '',
    serviceRemark: '已上传护照首页，待确认名单。',
    passengers: [
      { id: 5, name: '林嘉明', mobile: '139****8472', certificateNo: 'P G22334455', ageType: '成人' },
      { id: 6, name: '林一诺', mobile: '139****8472', certificateNo: 'P G99887766', ageType: '儿童' },
      { id: 7, name: '周佳怡', mobile: '139****8472', certificateNo: 'P G55667788', ageType: '成人' }
    ],
    payments: [
      { id: 3, payNo: 'PAY202607070001', amount: 699700, status: 30, payTime: '2026-07-07 09:21:30' }
    ],
    priceAdjustOrders: [],
    changeRequests: [
      {
        id: 7201,
        requestNo: 'CH202607070001',
        status: 10,
        targetDepartureDate: '2026-09-03',
        targetRouteSnapshot: '上海出发日本五晚六日',
        targetCabinSnapshot: '海景阳台双人舱',
        reason: '用户希望更换出发日期'
      }
    ],
    communicationLogs: [
      {
        id: 1,
        contactType: 'PHONE',
        contactResult: 'CONNECTED',
        operatorName: '客服小陈',
        content: '已提醒用户补充儿童证件有效期，等待确认。',
        createTime: '2026-07-07 10:10:00'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 3,
        beforeStatus: 'TENTATIVE',
        afterStatus: 'WAITING_CONFIRM',
        operatorName: '系统定时触发',
        remark: '进入出发前客服确认队列',
        createTime: '2026-07-07 10:10:00'
      }
    ]
  },
  {
    id: 511,
    orderNo: 'CO202607090088',
    orderType: 'CRUISE_ORDER',
    userId: 81011,
    userName: '周雨晴',
    mobile: '135****9088',
    routeId: 1,
    scheduleId: 101,
    agentId: 803,
    routeName: '上海出发日本五晚六日',
    routeNameSnapshot: '上海出发日本五晚六日',
    scheduleCode: 'SC-20260812-SHJP',
    shipNameSnapshot: '海洋赞礼号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-08-12',
    returnDate: '2026-08-17',
    cabinTypeName: '海景阳台双人舱',
    cabinNameSnapshot: '海景阳台双人舱',
    passengerCount: 2,
    totalAmount: 1199800,
    paidAmount: 1199800,
    refundAmount: 0,
    priceAdjustAmount: 0,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 1199800,
    status: 'WAITING_CONFIRM',
    agentName: '代理商C',
    createTime: '2026-07-09 10:16:20',
    updateTime: '2026-07-09 10:28:36',
    lastOperationTime: '2026-07-09 10:28:36',
    serviceConfirmTime: '',
    serviceRemark: '用户已联系客服申请改到 8 月 21 日航期，待客服发起改期。',
    passengers: [
      { id: 31, name: '周雨晴', mobile: '135****9088', certificateNo: 'P K10293847', ageType: '成人' },
      { id: 32, name: '顾安然', mobile: '135****9088', certificateNo: 'P K56473829', ageType: '成人' }
    ],
    payments: [
      { id: 11, payNo: 'PAY202607090088', amount: 1199800, status: 30, payTime: '2026-07-09 10:20:12' }
    ],
    priceAdjustOrders: [],
    changeRequests: [
      {
        id: 7211,
        requestNo: 'CH202607090088',
        status: 10,
        targetDepartureDate: '2026-08-21',
        targetRouteSnapshot: '天津出发韩国济州四晚五日',
        targetCabinSnapshot: '套房家庭舱',
        reason: '用户临时调整假期，希望改到 8 月下旬航期。',
        createTime: '2026-07-09 10:28:36'
      }
    ],
    communicationLogs: [
      {
        id: 11,
        contactType: 'PHONE',
        contactResult: 'CONNECTED',
        operatorName: '客服小周',
        content: '用户申请改期，已确认可接受差价或退款处理。',
        createTime: '2026-07-09 10:28:36'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 11,
        beforeStatus: 'TENTATIVE',
        afterStatus: 'WAITING_CONFIRM',
        operatorName: '客服小周',
        remark: '用户提交改期申请，待客服发起改期',
        createTime: '2026-07-09 10:28:36'
      }
    ]
  },  {
    id: 504,
    orderNo: 'CO202607060079',
    orderType: 'CRUISE_ORDER',
    userId: 81004,
    userName: '王诗涵',
    mobile: '137****7309',
    routeId: 1,
    scheduleId: 101,
    agentId: 802,
    routeName: '上海出发日本五晚六日',
    routeNameSnapshot: '上海出发日本五晚六日',
    scheduleCode: 'SC-20260812-SHJP',
    shipNameSnapshot: '海洋赞礼号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-07-24',
    returnDate: '2026-07-29',
    cabinTypeName: '海景阳台双人舱',
    cabinNameSnapshot: '海景阳台双人舱',
    passengerCount: 4,
    totalAmount: 2119600,
    paidAmount: 119600,
    priceAdjustAmount: 12000,
    memberDiscountAmount: 2000000,
    priceAdjustPaidAmount: 119600,
    status: 'WAITING_CONFIRM',
    agentName: '代理商B',
    createTime: '2026-07-06 14:22:30',
    updateTime: '2026-07-07 11:02:00',
    lastOperationTime: '2026-07-07 11:02:00',
    serviceConfirmTime: '2026-07-07 11:02:00',
    serviceRemark: '儿童年龄信息待确认，已生成差价订单。',
    passengers: [
      { id: 8, name: '王诗涵', mobile: '137****7309', certificateNo: 'P H12345678', ageType: '成人' },
      { id: 9, name: '王予安', mobile: '137****7309', certificateNo: 'P H87654321', ageType: '儿童' },
      { id: 10, name: '李沐辰', mobile: '137****7309', certificateNo: 'P H33445566', ageType: '儿童' },
      { id: 11, name: '李然', mobile: '137****7309', certificateNo: 'P H66778899', ageType: '成人' }
    ],
    payments: [
      { id: 4, payNo: 'PAY202607060011', amount: 119600, status: 30, payTime: '2026-07-06 14:29:12' }
    ],
    priceAdjustOrders: [
      { id: 1, adjustNo: 'PD202607070001', amount: 12000, status: 10, expireTime: '2026-07-08 20:00:00' }
    ],
    changeRequests: [],
    communicationLogs: [
      {
        id: 2,
        contactType: 'WECHAT',
        contactResult: 'CONNECTED',
        operatorName: '客服小林',
        content: '已说明儿童补差原因，等待用户确认支付。',
        createTime: '2026-07-07 11:02:00'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 4,
        beforeStatus: 'WAITING_CONFIRM',
        afterStatus: 'PRICE_ADJUST_PENDING',
        operatorName: '客服小林',
        remark: '差价录入，待用户补差支付',
        createTime: '2026-07-07 11:02:00'
      }
    ]
  },
  {
    id: 505,
    orderNo: 'CO202607050112',
    orderType: 'CRUISE_ORDER',
    userId: 81005,
    userName: '许星辰',
    mobile: '135****8861',
    routeId: 5,
    scheduleId: 105,
    agentId: 803,
    routeName: '上海出发冲绳四晚五日',
    routeNameSnapshot: '上海出发冲绳四晚五日',
    scheduleCode: 'SC-20260915-SHOKA',
    shipNameSnapshot: '海洋光谱号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '冲绳 / 那霸',
    departureDate: '2026-09-15',
    returnDate: '2026-09-19',
    cabinTypeName: '阳台亲子三人舱',
    cabinNameSnapshot: '阳台亲子三人舱',
    passengerCount: 3,
    totalAmount: 1409700,
    priceAdjustAmount: 60000,
    memberDiscountAmount: 50000,
    priceAdjustPaidAmount: 1359700,
    status: 'PRICE_ADJUST_PENDING',
    agentName: '代理商C',
    createTime: '2026-07-05 11:04:56',
    updateTime: '2026-07-09 03:06:00',
    lastOperationTime: '2026-07-09 03:06:00',
    serviceConfirmTime: '2026-07-09 03:06:00',
    serviceRemark: '用户确认如期出行。',
    passengers: [
      { id: 12, name: '许星辰', mobile: '135****8861', certificateNo: 'P K12345678', ageType: '成人' },
      { id: 13, name: '许安安', mobile: '135****8861', certificateNo: 'P K87654321', ageType: '儿童' },
      { id: 14, name: '程砚', mobile: '135****8861', certificateNo: 'P K45678901', ageType: '成人' }
    ],
    payments: [
      { id: 5, payNo: 'PAY202607050025', amount: 1409700, status: 30, payTime: '2026-07-05 11:12:48' }
    ],
    priceAdjustOrders: [
      {
        id: 3,
        adjustNo: 'PD202607090001',
        createTime: '2026-07-09 03:06:00',
        originalRouteName: '上海出发冲绳四晚五日',
        targetRouteName: '上海出发福冈五晚六日',
        originalDepartureDate: '2026-09-15',
        targetDepartureDate: '2026-09-20',
        originalCabinName: '阳台亲子三人舱',
        targetCabinName: '阳台亲子三人舱',
        originalAmount: 1409700,
        modifiedAmount: 1469700,
        amount: 60000,
        expireTime: '2026-07-10 23:59:00',
        remark: '改期后目标航线价格变化，需补差价。',
        status: 10
      }
    ],
    changeRequests: [],
    communicationLogs: [
      {
        id: 3,
        contactType: 'PHONE',
        contactResult: 'CONNECTED',
        operatorName: '客服小陈',
        content: '用户确认如期出行，后续可更新为出发登船状态。',
        createTime: '2026-07-07 15:22:00'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 5,
        beforeStatus: 'WAITING_CONFIRM',
        afterStatus: 'CONFIRMED',
        operatorName: '客服小陈',
        remark: '客服确认如期出行',
        createTime: '2026-07-07 15:22:00'
      }
    ]
  },
  {
    id: 506,
    orderNo: 'CO202607040216',
    orderType: 'CRUISE_ORDER',
    userId: 81006,
    userName: '周柏安',
    mobile: '133****6280',
    routeId: 6,
    scheduleId: 106,
    agentId: 801,
    routeName: '厦门出发菲律宾海岛五晚六日',
    routeNameSnapshot: '厦门出发菲律宾海岛五晚六日',
    scheduleCode: 'SC-20260829-XMPH',
    shipNameSnapshot: '蓝梦之星号',
    departurePortNameSnapshot: '厦门国际邮轮中心',
    destinationNameSnapshot: '马尼拉 / 长滩岛',
    departureDate: '2026-08-29',
    returnDate: '2026-09-03',
    cabinTypeName: '标准海景房',
    cabinNameSnapshot: '标准海景房',
    passengerCount: 2,
    totalAmount: 839800,
    priceAdjustAmount: 0,
    memberDiscountAmount: 20000,
    priceAdjustPaidAmount: 819800,
    status: 'CONFIRMED',
    agentName: '代理商A',
    createTime: '2026-07-04 16:33:21',
    updateTime: '2026-07-06 12:20:00',
    lastOperationTime: '2026-07-06 12:20:00',
    serviceConfirmTime: '2026-07-06 12:20:00',
    serviceRemark: '客服确认如期出行。',
    passengers: [
      { id: 15, name: '周柏安', mobile: '133****6280', certificateNo: 'P L13572468', ageType: '成人' },
      { id: 16, name: '沈雨薇', mobile: '133****6280', certificateNo: 'P L24681357', ageType: '成人' }
    ],
    payments: [
      { id: 6, payNo: 'PAY202607040216', amount: 839800, status: 30, payTime: '2026-07-04 16:45:12' }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [
      {
        id: 4,
        contactType: 'SMS',
        contactResult: 'SENT',
        operatorName: '客服小周',
        content: '订单已更新为出发登船状态。',
        createTime: '2026-07-06 12:20:00'
      }
    ],
    boardingInfo: {
      boardingPlace: '厦门国际邮轮中心 2 号门',
      boardingTime: '2026-08-29 13:30:00',
      requiredDocuments: ['护照原件', '订单确认单', '儿童出生证明'],
      noticeContent: '请于开船前 3 小时抵达码头办理登船。'
    },
    statusLogs: [
      {
        id: 6,
        beforeStatus: 'WAITING_CONFIRM',
        afterStatus: 'CONFIRMED',
        operatorName: '客服小周',
        remark: '客服确认如期出行',
        createTime: '2026-07-06 12:20:00'
      }
    ]
  },
  {
    id: 507,
    orderNo: 'CO202607010086',
    orderType: 'CRUISE_ORDER',
    userId: 81007,
    userName: '顾清扬',
    mobile: '132****7739',
    routeId: 8,
    scheduleId: 108,
    agentId: 802,
    routeName: '香港出发日本南九州七晚八日',
    routeNameSnapshot: '香港出发日本南九州七晚八日',
    scheduleCode: 'SC-20260920-HKJP',
    shipNameSnapshot: '名胜世界壹号',
    departurePortNameSnapshot: '香港启德码头',
    destinationNameSnapshot: '鹿儿岛 / 宫崎 / 福冈',
    departureDate: '2026-09-20',
    returnDate: '2026-09-27',
    cabinTypeName: '海景阳台双人舱',
    cabinNameSnapshot: '海景阳台双人舱',
    passengerCount: 2,
    totalAmount: 1589600,
    priceAdjustAmount: 0,
    memberDiscountAmount: 60000,
    priceAdjustPaidAmount: 1529600,
    status: 'BOARDING',
    agentName: '代理商B',
    createTime: '2026-07-01 08:30:18',
    updateTime: '2026-07-08 18:12:00',
    lastOperationTime: '2026-07-08 18:12:00',
    serviceConfirmTime: '2026-07-03 09:15:00',
    serviceRemark: '订单状态更新为出发登船。',
    passengers: [
      { id: 17, name: '顾清扬', mobile: '132****7739', certificateNo: 'P M12344321', ageType: '成人' },
      { id: 18, name: '顾晓棠', mobile: '132****7739', certificateNo: 'P M99881234', ageType: '成人' }
    ],
    payments: [
      { id: 7, payNo: 'PAY202607010086', amount: 1589600, status: 30, payTime: '2026-07-01 08:42:08' }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [
      {
        id: 5,
        contactType: 'SYSTEM',
        contactResult: 'CONNECTED',
        operatorName: '客服小顾',
        content: '订单状态更新为出发登船。',
        createTime: '2026-07-08 18:12:00'
      }
    ],
    boardingInfo: {
      boardingPlace: '香港启德码头 B 区',
      boardingTime: '2026-09-20 12:00:00',
      requiredDocuments: ['护照原件', '港澳通行证', '订单确认单'],
      noticeContent: '请于开船前 3 小时抵达码头办理登船。'
    },
    statusLogs: [
      {
        id: 7,
        beforeStatus: 'CONFIRMED',
        afterStatus: 'BOARDING',
        operatorName: '客服小顾',
        remark: '订单状态更新为出发登船',
        createTime: '2026-07-08 18:12:00'
      }
    ]
  },
  {
    id: 508,
    orderNo: 'CO202607030027',
    orderType: 'MEMBER_ORDER',
    userId: 81008,
    userName: '何念瑶',
    mobile: '131****9902',
    routeId: 0,
    scheduleId: 0,
    agentId: 803,
    routeName: '体验会员月卡',
    memberPlanName: '体验会员月卡',
    routeNameSnapshot: '-',
    scheduleCode: '-',
    shipNameSnapshot: '-',
    departurePortNameSnapshot: '-',
    destinationNameSnapshot: '-',
    departureDate: '',
    returnDate: '',
    cabinTypeName: '-',
    cabinNameSnapshot: '-',
    passengerCount: 0,
    totalAmount: 200000,
    priceAdjustAmount: 0,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 0,
    status: 'CANCELLED',
    agentName: '代理商C',
    createTime: '2026-07-03 10:02:15',
    updateTime: '2026-07-04 09:12:00',
    lastOperationTime: '2026-07-04 09:12:00',
    serviceConfirmTime: '',
    serviceRemark: '用户取消体验储值卡订购。',
    paidAmount: 0,
    refundAmount: 0,
    passengers: [],
    payments: [
      { id: 8, payNo: 'PAY202607030027', amount: 0, status: 30, payTime: '2026-07-03 10:10:00' }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [
      {
        id: 6,
        contactType: 'PHONE',
        contactResult: 'CANCELLED',
        operatorName: '客服小许',
        content: '用户确认取消订单。',
        createTime: '2026-07-04 09:12:00'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 8,
        beforeStatus: 'TENTATIVE',
        afterStatus: 'CANCELLED',
        operatorName: '客服小许',
        remark: '用户主动取消',
        createTime: '2026-07-04 09:12:00'
      }
    ]
  },
  {
    id: 509,
    orderNo: 'CO202607020058',
    orderType: 'CRUISE_ORDER',
    userId: 81009,
    userName: '孙予墨',
    mobile: '130****8156',
    routeId: 6,
    scheduleId: 106,
    agentId: 801,
    routeName: '厦门出发菲律宾海岛五晚六日',
    routeNameSnapshot: '厦门出发菲律宾海岛五晚六日',
    scheduleCode: 'SC-20260829-XMPH',
    shipNameSnapshot: '蓝梦之星号',
    departurePortNameSnapshot: '厦门国际邮轮中心',
    destinationNameSnapshot: '马尼拉 / 长滩岛',
    departureDate: '2026-08-29',
    returnDate: '2026-09-03',
    cabinTypeName: '标准海景房',
    cabinNameSnapshot: '标准海景房',
    passengerCount: 2,
    totalAmount: 839800,
    priceAdjustAmount: 0,
    memberDiscountAmount: 20000,
    priceAdjustPaidAmount: 819800,
    status: 'REFUNDED',
    agentName: '代理商A',
    createTime: '2026-07-02 13:18:48',
    updateTime: '2026-07-05 16:45:00',
    lastOperationTime: '2026-07-05 16:45:00',
    serviceConfirmTime: '2026-07-03 11:20:00',
    serviceRemark: '航期调整，用户申请退款，退款已完成。',
    paidAmount: 839800,
    refundAmount: 839800,
    passengers: [
      { id: 20, name: '孙予墨', mobile: '130****8156', certificateNo: 'P P18273645', ageType: '成人' },
      { id: 21, name: '孙可乐', mobile: '130****8156', certificateNo: 'P P56473829', ageType: '儿童' }
    ],
    payments: [
      { id: 9, payNo: 'PAY202607020058', amount: 839800, status: 60, payTime: '2026-07-02 13:30:00' }
    ],
    priceAdjustOrders: [],
    changeRequests: [],
    communicationLogs: [
      {
        id: 7,
        contactType: 'WECHAT',
        contactResult: 'REFUNDED',
        operatorName: '财务小唐',
        content: '退款已原路退回。',
        createTime: '2026-07-05 16:45:00'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 9,
        beforeStatus: 'CANCELLED',
        afterStatus: 'REFUNDED',
        operatorName: '财务小唐',
        remark: '退款执行完成',
        createTime: '2026-07-05 16:45:00'
      }
    ]
  },
  {
    id: 510,
    orderNo: 'CO202607060131',
    orderType: 'CRUISE_ORDER',
    userId: 81010,
    userName: '唐语桐',
    mobile: '134****3088',
    routeId: 1,
    scheduleId: 101,
    agentId: 802,
    routeName: '上海出发日本五晚六日',
    routeNameSnapshot: '上海出发日本五晚六日',
    scheduleCode: 'SC-20260812-SHJP',
    shipNameSnapshot: '海洋赞礼号',
    departurePortNameSnapshot: '上海吴淞口',
    destinationNameSnapshot: '福冈 / 长崎',
    departureDate: '2026-08-12',
    returnDate: '2026-08-17',
    cabinTypeName: '内舱双人房',
    cabinNameSnapshot: '内舱双人房',
    passengerCount: 2,
    totalAmount: 779800,
    priceAdjustAmount: 8000,
    memberDiscountAmount: 0,
    priceAdjustPaidAmount: 779800,
    status: 'PRICE_DIFF_TIMEOUT_CLOSED',
    agentName: '代理商B',
    createTime: '2026-07-06 15:48:20',
    updateTime: '2026-07-08 20:00:00',
    lastOperationTime: '2026-07-08 20:00:00',
    serviceConfirmTime: '2026-07-07 13:08:00',
    serviceRemark: '补差价订单超时未支付，已关闭。',
    paidAmount: 779800,
    refundAmount: 0,
    passengers: [
      { id: 22, name: '唐语桐', mobile: '134****3088', certificateNo: 'P Q12003456', ageType: '成人' },
      { id: 23, name: '唐小满', mobile: '134****3088', certificateNo: 'P Q65430021', ageType: '儿童' }
    ],
    payments: [
      { id: 10, payNo: 'PAY202607060131', amount: 779800, status: 30, payTime: '2026-07-06 16:01:12' }
    ],
    priceAdjustOrders: [
      { id: 2, adjustNo: 'PD202607070002', amount: 8000, status: 30, expireTime: '2026-07-08 20:00:00' }
    ],
    changeRequests: [],
    communicationLogs: [
      {
        id: 8,
        contactType: 'SYSTEM',
        contactResult: 'TIMEOUT',
        operatorName: '系统',
        content: '差价支付超时，补差价订单关闭。',
        createTime: '2026-07-08 20:00:00'
      }
    ],
    boardingInfo: {},
    statusLogs: [
      {
        id: 10,
        beforeStatus: 'PRICE_ADJUST_PENDING',
        afterStatus: 'PRICE_DIFF_TIMEOUT_CLOSED',
        operatorName: '系统',
        remark: '差价支付超时关闭',
        createTime: '2026-07-08 20:00:00'
      }
    ]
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
    code: 'AGT-A-001',
    recordType: '代理',
    agentName: '代理商A',
    contactName: '许经理',
    mobile: '136****9012',
    levelName: '一级代理',
    commissionMode: 'PERCENT',
    commissionRate: 8,
    commissionRule: {
      name: '代理商A比例佣金',
      commissionType: 'PERCENT',
      commissionValue: 8,
      startTime: '2026-07-01 00:00:00',
      endTime: '2026-12-31 23:59:59'
    },
    amount: 1865000,
    status: 'ENABLED',
    updateTime: '2026-07-05 18:22:10'
  },
  {
    id: 802,
    code: 'AGT-B-002',
    recordType: '佣金',
    agentName: '代理商B',
    contactName: '李然',
    mobile: '135****7781',
    levelName: '二级代理',
    commissionMode: 'FIXED_AMOUNT',
    commissionRate: 5,
    commissionRule: {
      name: '代理商B固定佣金',
      commissionType: 'FIXED_AMOUNT',
      commissionValue: 20000,
      startTime: '2026-07-08 00:00:00',
      endTime: '2026-09-30 23:59:59'
    },
    amount: 179980,
    status: 'DISABLED',
    updateTime: '2026-07-05 10:18:30'
  },
  {
    id: 803,
    code: 'AGT-C-003',
    recordType: '对账',
    agentName: '代理商C',
    contactName: '梁琪',
    mobile: '138****6630',
    levelName: '一级代理',
    commissionMode: 'PERCENT',
    commissionRate: 7,
    commissionRule: {
      name: '华南顾问组比例佣金',
      commissionType: 'PERCENT',
      commissionValue: 7,
      startTime: '2026-06-15 00:00:00',
      endTime: '2026-12-15 23:59:59'
    },
    amount: 426800,
    status: 'ENABLED',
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
