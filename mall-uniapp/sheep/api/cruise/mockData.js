const mockData = {
  "routes": [
    {
      "id": 1,
      "shipId": 11,
      "departurePortId": 21,
      "routeCode": "RT-SH-JP-05",
      "routeName": "上海出发日本五晚六日",
      "shipName": "海洋赞礼号",
      "departurePort": "上海吴淞口",
      "destination": "福冈 / 长崎",
      "days": 6,
      "nights": 5,
      "minPrice": 389900,
      "tags": ["亲子", "阳台舱", "日本"],
      "summary": "适合亲子家庭的日本经典邮轮航线。",
      "coverImageUrl": "/static/cruise/cruise-summer-hero.png"
    },
    {
      "id": 2,
      "shipId": 12,
      "departurePortId": 22,
      "routeCode": "RT-TJ-KR-04",
      "routeName": "天津出发韩国济州四晚五日",
      "shipName": "地中海荣耀号",
      "departurePort": "天津国际邮轮母港",
      "destination": "济州 / 仁川",
      "days": 5,
      "nights": 4,
      "minPrice": 269900,
      "tags": ["短途假期", "韩国", "高性价比"],
      "summary": "适合华北出发的短途轻度假航线。",
      "coverImageUrl": "/static/cruise/route-korea-tram.png"
    },
    {
      "id": 3,
      "shipId": 13,
      "departurePortId": 23,
      "routeCode": "RT-SZ-VN-06",
      "routeName": "深圳出发越南海岸六晚七日",
      "shipName": "星梦探索号",
      "departurePort": "深圳蛇口",
      "destination": "下龙湾 / 岘港",
      "days": 7,
      "nights": 6,
      "minPrice": 459900,
      "tags": ["海岛", "长线", "华南出发"],
      "summary": "覆盖海岛岸上观光的长线海上假期。",
      "coverImageUrl": "/static/cruise/route-seaside-town.png"
    }
  ],
  "schedules": [
    {
      "id": 101,
      "routeId": 1,
      "scheduleCode": "SC-20260812-SHJP",
      "departureDate": "2026-08-12",
      "returnDate": "2026-08-17",
      "availableCabins": 68,
      "minPrice": 389900
    },
    {
      "id": 102,
      "routeId": 1,
      "scheduleCode": "SC-20260903-SHJP",
      "departureDate": "2026-09-03",
      "returnDate": "2026-09-08",
      "availableCabins": 214,
      "minPrice": 359900
    },
    {
      "id": 103,
      "routeId": 2,
      "scheduleCode": "SC-20260821-TJKR",
      "departureDate": "2026-08-21",
      "returnDate": "2026-08-25",
      "availableCabins": 0,
      "minPrice": 269900
    },
    {
      "id": 104,
      "routeId": 3,
      "scheduleCode": "SC-20261002-SZVN",
      "departureDate": "2026-10-02",
      "returnDate": "2026-10-08",
      "availableCabins": 96,
      "minPrice": 459900
    }
  ],
  "cabins": [
    {
      "id": 201,
      "scheduleId": 101,
      "cabinTypeId": 301,
      "cabinTypeName": "海景阳台双人舱",
      "deck": "8-10层",
      "salePrice": 529900,
      "marketPrice": 599900,
      "totalInventory": 120,
      "availableInventory": 24,
      "capacity": 2,
      "rights": ["独立阳台", "双人入住", "基础餐饮"],
      "description": "适合首次体验邮轮的阳台舱。",
      "imageUrl": "/static/cruise/cabin-suite.png",
      "areaText": "11.7 ~ 22.6㎡",
      "balconyText": "阳台：无限台"
    },
    {
      "id": 202,
      "scheduleId": 101,
      "cabinTypeId": 302,
      "cabinTypeName": "内舱双人房",
      "deck": "5-7层",
      "salePrice": 389900,
      "marketPrice": 429900,
      "totalInventory": 180,
      "availableInventory": 38,
      "capacity": 2,
      "rights": ["高性价比", "双人入住", "临近娱乐区"],
      "description": "适合以船上活动为主的高性价比舱房。",
      "imageUrl": "/static/cruise/cabin-standard.png",
      "areaText": "11.7 ~ 15.9㎡",
      "balconyText": "阳台：无阳台"
    },
    {
      "id": 203,
      "scheduleId": 102,
      "cabinTypeId": 303,
      "cabinTypeName": "套房家庭舱",
      "deck": "11层",
      "salePrice": 899900,
      "marketPrice": 999900,
      "totalInventory": 28,
      "availableInventory": 12,
      "capacity": 4,
      "rights": ["家庭优先权益", "优先登船", "管家服务"],
      "description": "适合家庭出行的大空间套房。",
      "imageUrl": "/static/cruise/cabin-suite.png",
      "areaText": "22.6 ~ 36.8㎡",
      "balconyText": "阳台：独立阳台"
    },
    {
      "id": 204,
      "scheduleId": 103,
      "cabinTypeId": 302,
      "cabinTypeName": "内舱双人房",
      "deck": "5-7层",
      "salePrice": 269900,
      "marketPrice": 329900,
      "totalInventory": 160,
      "availableInventory": 0,
      "capacity": 2,
      "rights": ["短线航程", "双人入住"],
      "description": "售罄舱房示例。",
      "imageUrl": "/static/cruise/cabin-standard.png",
      "areaText": "11.7 ~ 15.9㎡",
      "balconyText": "阳台：无阳台"
    },
    {
      "id": 205,
      "scheduleId": 104,
      "cabinTypeId": 303,
      "cabinTypeName": "套房家庭舱",
      "deck": "11层",
      "salePrice": 899900,
      "marketPrice": 999900,
      "totalInventory": 32,
      "availableInventory": 12,
      "capacity": 4,
      "rights": ["家庭优先权益", "海岛航线", "管家服务"],
      "description": "适合海岛航线的家庭套房。",
      "imageUrl": "/static/cruise/cabin-suite.png",
      "areaText": "22.6 ~ 36.8㎡",
      "balconyText": "阳台：独立阳台"
    }
  ],
  "passengers": [
    {
      "id": 801,
      "name": "张天雅",
      "englishName": "ZHANG/TIYAN",
      "gender": 1,
      "birthday": "1990-06-04",
      "nationality": "中国",
      "certificateType": "护照",
      "certificateNo": "E06040001",
      "phone": "13806040001",
      "email": "demo@example.com"
    },
    {
      "id": 802,
      "name": "陈若琳",
      "englishName": "CHEN/RUOLIN",
      "gender": 2,
      "birthday": "1992-03-18",
      "nationality": "中国",
      "certificateType": "护照",
      "certificateNo": "E06040002",
      "phone": "13800005621",
      "email": "cruise@example.com"
    },
    {
      "id": 803,
      "name": "李牧",
      "englishName": "LI/MU",
      "gender": 1,
      "birthday": "1988-11-02",
      "nationality": "中国",
      "certificateType": "护照",
      "certificateNo": "E06050001",
      "phone": "13906050001",
      "email": "limu@example.com"
    }
  ],
  "memberPlans": [
    {
      "id": 701,
      "planName": "黑金邮轮年卡",
      "salePrice": 199900,
      "validDays": 365,
      "rights": ["专属客服", "舱型优先锁定", "生日礼遇", "退款优先"]
    },
    {
      "id": 702,
      "planName": "家庭畅游季卡",
      "salePrice": 69900,
      "validDays": 120,
      "rights": ["亲子活动", "证件提醒", "出行人档案"]
    }
  ],
  "orders": [
    {
      "id": 501,
      "orderNo": "CO202607060018",
      "orderType": "CRUISE_ROUTE",
      "orderTypeText": "邮轮航线订单",
      "routeId": 1,
      "scheduleId": 101,
      "cabinId": 201,
      "passengerIds": [801, 802],
      "routeName": "上海出发日本五晚六日",
      "shipName": "海洋赞礼号",
      "departurePort": "上海吴淞口",
      "destination": "福冈 / 长崎",
      "scheduleCode": "SC-20260812-SHJP",
      "cabinTypeName": "海景阳台双人舱",
      "departureDate": "2026-08-12",
      "returnDate": "2026-08-17",
      "passengerCount": 2,
      "totalAmount": 1059800,
      "paidAmount": 0,
      "refundAmount": 0,
      "status": "WAITING_CONFIRM",
      "statusText": "待客服确认",
      "createTime": "2026-07-06 09:18",
      "serviceNote": "客服正在核对舱位、名单和证件信息。",
      "customerServiceRemark": "已收到证件照片。",
      "passengers": [
        {
          "id": 801,
          "name": "张天雅",
          "englishName": "ZHANG/TIYAN",
          "certificateType": "护照",
          "certificateNo": "E06040001",
          "birthday": "1990-06-04"
        },
        {
          "id": 802,
          "name": "陈若琳",
          "englishName": "CHEN/RUOLIN",
          "certificateType": "护照",
          "certificateNo": "E06040002",
          "birthday": "1992-03-18"
        }
      ],
      "paymentRecords": [],
      "payments": [],
      "priceAdjustRecords": [],
      "priceAdjustOrders": [],
      "refundRecords": [],
      "statusLogs": [
        {
          "id": 1,
          "afterStatus": "TENTATIVE",
          "actionType": "BOOKING_SUBMIT",
          "operatorType": "APP",
          "operatorName": "张天雅",
          "actionTime": "2026-07-06 09:18",
          "remark": "用户提交暂定订单。"
        }
      ]
    },
    {
      "id": 502,
      "orderNo": "CO202607050079",
      "orderType": "CRUISE_ROUTE",
      "orderTypeText": "邮轮航线订单",
      "routeId": 2,
      "scheduleId": 103,
      "cabinId": 204,
      "passengerIds": [803],
      "routeName": "天津出发韩国济州四晚五日",
      "shipName": "地中海荣耀号",
      "departurePort": "天津国际邮轮母港",
      "destination": "济州 / 仁川",
      "scheduleCode": "SC-20260821-TJKR",
      "cabinTypeName": "内舱双人房",
      "departureDate": "2026-08-21",
      "returnDate": "2026-08-25",
      "passengerCount": 1,
      "totalAmount": 269900,
      "paidAmount": 269900,
      "refundAmount": 0,
      "status": "PRICE_ADJUST_PENDING",
      "statusText": "补差待支付",
      "createTime": "2026-07-05 14:22",
      "serviceNote": "升舱补差待支付。",
      "customerServiceRemark": "补差需在 24 小时内完成支付。",
      "boardingInfo": {
        "boardingPlace": "天津邮轮母港 3 号门",
        "boardingTime": "2026-08-21 12:30",
        "requiredDocuments": ["护照", "订单确认短信"],
        "noticeContent": "补差支付完成后，订单进入待出行状态。"
      },
      "passengers": [
        {
          "id": 803,
          "name": "李牧",
          "englishName": "LI/MU",
          "certificateType": "护照",
          "certificateNo": "E06050001",
          "birthday": "1988-11-02"
        }
      ],
      "paymentRecords": [
        {
          "id": 6101,
          "paymentNo": "PAY20260705007901",
          "bizType": "ORDER_CONFIRM",
          "amount": 269900,
          "status": "PAID",
          "payChannel": "微信支付",
          "paidTime": "2026-07-05 14:31"
        },
        {
          "id": 6102,
          "paymentNo": "PAY20260705007902",
          "bizType": "PRICE_ADJUST",
          "amount": 60000,
          "status": "UNPAID",
          "payChannel": "待支付",
          "paidTime": "-"
        }
      ],
      "payments": [],
      "priceAdjustRecords": [
        {
          "id": 7101,
          "adjustNo": "PA202607050012",
          "amount": 60000,
          "status": "待处理",
          "createTime": "2026-07-06 10:10",
          "expireTime": "2026-07-07 10:10",
          "reason": "升舱补差。"
        }
      ],
      "priceAdjustOrders": [],
      "refundRecords": [],
      "statusLogs": [
        {
          "id": 3,
          "afterStatus": "TENTATIVE",
          "actionType": "BOOKING_SUBMIT",
          "operatorType": "APP",
          "operatorName": "李牧",
          "actionTime": "2026-07-05 14:22",
          "remark": "用户提交订单。"
        }
      ]
    },
    {
      "id": 503,
      "orderNo": "MO202607040026",
      "orderType": "MEMBER",
      "orderTypeText": "会员订单",
      "routeName": "黑金邮轮年卡",
      "shipName": "-",
      "departurePort": "-",
      "destination": "会员权益",
      "scheduleCode": "MEMBER-365",
      "cabinTypeName": "黑金权益",
      "departureDate": "2026-07-04",
      "returnDate": "2027-07-03",
      "passengerCount": 1,
      "passengerIds": [],
      "totalAmount": 199900,
      "paidAmount": 199900,
      "refundAmount": 0,
      "status": "COMPLETED",
      "statusText": "已完成",
      "createTime": "2026-07-04 20:08",
      "serviceNote": "会员权益已开通。",
      "customerServiceRemark": "会员订单无需出行人。",
      "passengers": [],
      "paymentRecords": [
        {
          "id": 6201,
          "paymentNo": "PAY20260704002601",
          "bizType": "MEMBER_ORDER",
          "amount": 199900,
          "status": "PAID",
          "payChannel": "支付宝",
          "paidTime": "2026-07-04 20:10"
        }
      ],
      "priceAdjustRecords": [],
      "refundRecords": [],
      "statusLogs": []
    },
    {
      "id": 504,
      "orderNo": "CC202607030061",
      "orderType": "CULTURE",
      "orderTypeText": "文创商品订单",
      "routeName": "海洋赞礼号限定船模",
      "shipName": "海洋赞礼号",
      "departurePort": "-",
      "destination": "文创商品",
      "scheduleCode": "CULTURE-SHIP-MODEL",
      "cabinTypeName": "1:400 合金船模",
      "departureDate": "2026-07-03",
      "returnDate": "-",
      "passengerCount": 1,
      "passengerIds": [],
      "totalAmount": 36900,
      "paidAmount": 36900,
      "refundAmount": 36900,
      "status": "REFUNDING",
      "statusText": "退款中",
      "createTime": "2026-07-03 11:34",
      "serviceNote": "退款已通过，等待原路退回。",
      "customerServiceRemark": "预计 2026-07-09 前到账。",
      "passengers": [],
      "paymentRecords": [
        {
          "id": 6301,
          "paymentNo": "PAY20260703006101",
          "bizType": "CULTURE_ORDER",
          "amount": 36900,
          "status": "REFUNDING",
          "payChannel": "微信支付",
          "paidTime": "2026-07-03 11:36"
        }
      ],
      "priceAdjustRecords": [],
      "refundRecords": [
        {
          "id": 7301,
          "refundNo": "RF202607060017",
          "orderId": 504,
          "orderNo": "CC202607030061",
          "paymentOrderId": 6301,
          "refundType": "FULL",
          "amount": 36900,
          "reason": "船模规格选错。",
          "status": "APPROVED",
          "applyTime": "2026-07-06 12:20",
          "approveTime": "2026-07-06 15:40",
          "expectedArrivalTime": "预计 2026-07-09 前到账"
        }
      ],
      "statusLogs": []
    }
  ],
  "messages": [
    {
      "id": 9001,
      "type": "PRICE_DIFF",
      "title": "补差价支付通知",
      "summary": "天津出发韩国济州四晚五日升舱补差 600 元，请在截止时间前完成支付。",
      "orderId": 502,
      "orderNo": "CO202607050079",
      "routeName": "天津出发韩国济州四晚五日",
      "amount": 60000,
      "deadline": "2026-07-07 10:10",
      "createTime": "2026-07-06 10:12",
      "status": "UNREAD",
      "paymentOrderId": 6102,
      "reason": "升舱补差。",
      "originalAmount": 269900,
      "adjustedAmount": 329900
    },
    {
      "id": 9002,
      "type": "PRICE_DIFF",
      "title": "改期差价待支付",
      "summary": "上海出发日本五晚六日改期后产生差价 1,196 元，请确认并支付。",
      "orderId": 501,
      "orderNo": "CO202607060018",
      "routeName": "上海出发日本五晚六日",
      "amount": 119600,
      "deadline": "2026-07-20 18:00",
      "createTime": "2026-07-08 16:40",
      "status": "UNREAD",
      "paymentOrderId": 6103,
      "reason": "改期后航期价格变化。",
      "originalAmount": 1059800,
      "adjustedAmount": 1179400
    },
    {
      "id": 9003,
      "type": "PRICE_DIFF",
      "title": "舱型调整差价提醒",
      "summary": "客服已为您保留阳台舱，差价 2,000 元，超时未支付将自动关闭。",
      "orderId": 501,
      "orderNo": "CO202607060018",
      "routeName": "上海出发日本五晚六日",
      "amount": 200000,
      "deadline": "2026-07-21 12:00",
      "createTime": "2026-07-09 09:30",
      "status": "READ",
      "paymentOrderId": 6104,
      "reason": "舱型调整产生差价。",
      "originalAmount": 1059800,
      "adjustedAmount": 1259800
    }
  ],  "profile": {
    "nickname": "演示用户",
    "mobile": "138****5621",
    "memberLevel": "黑金会员",
    "agentName": "华东渠道 A"
  },
  "home": {
    "banners": [
      {
        "id": "banner-1",
        "title": "暑期亲子邮轮季",
        "imageUrl": "/static/cruise/cruise-summer-hero.png",
        "targetType": "MINIAPP_PAGE",
        "targetValue": "/pages/cruise/routes?cruiseFilterReset=1",
        "sort": 1
      }
    ],
    "entries": ["航线预订", "会员权益"],
    "hotRouteIds": [1, 2, 3]
  },
  "customerServices": [
    {
      "id": 1,
      "name": "预订咨询",
      "time": "09:00-22:00",
      "phone": "400-0604-001",
      "onlineUrl": "https://static.cruise.local/mock-customer-service/booking",
      "contact": "在线客服"
    },
    {
      "id": 2,
      "name": "退改服务",
      "time": "09:30-18:30",
      "phone": "400-0604-003",
      "onlineUrl": "https://static.cruise.local/mock-customer-service/refund",
      "contact": "售后专员"
    }
  ]
};

const includesKeyword = (source, keyword) =>
  !keyword || String(source || '').toLowerCase().includes(String(keyword).trim().toLowerCase());

const clone = (value) => JSON.parse(JSON.stringify(value));

const routeSeeds = clone(mockData.routes || []);
const routeById = new Map(routeSeeds.map((route) => [Number(route.id), route]));

export const mockSchedules = (mockData.schedules || []).map((schedule) => {
  const route = routeById.get(Number(schedule.routeId)) || {};
  return {
    ...schedule,
    routeName: schedule.routeName || route.routeName,
    shipName: schedule.shipName || route.shipName,
    departurePort: schedule.departurePort || route.departurePort,
    destination: schedule.destination || route.destination,
  };
});

const scheduleById = new Map(mockSchedules.map((schedule) => [Number(schedule.id), schedule]));

export const mockCabins = (mockData.cabins || []).map((cabin) => {
  const schedule = scheduleById.get(Number(cabin.scheduleId)) || {};
  const route = routeById.get(Number(schedule.routeId)) || {};
  return {
    ...cabin,
    routeId: cabin.routeId || schedule.routeId,
    routeName: cabin.routeName || route.routeName,
    shipName: cabin.shipName || route.shipName,
    scheduleCode: cabin.scheduleCode || schedule.scheduleCode,
    departureDate: cabin.departureDate || schedule.departureDate,
    returnDate: cabin.returnDate || schedule.returnDate,
  };
});

export const mockPassengers = clone(mockData.passengers || []);
export const mockMemberPlans = clone(mockData.memberPlans || []);
export const mockOrders = clone(mockData.orders || []);
export const mockProfile = clone(mockData.profile || {});
export const mockCustomerServices = clone(mockData.customerServices || []);
export const mockMessages = clone(mockData.messages || []);

export const mockRoutes = routeSeeds.map((route) => {
  const schedules = mockSchedules.filter((schedule) => Number(schedule.routeId) === Number(route.id));
  const scheduleIds = new Set(schedules.map((schedule) => Number(schedule.id)));
  const scheduleCabins = mockCabins.filter((cabin) => scheduleIds.has(Number(cabin.scheduleId)));
  return {
    ...route,
    departureDates: schedules.map((schedule) => schedule.departureDate),
    schedules,
    scheduleCabins,
  };
});

export const mockHome = {
  ...(mockData.home || {}),
  hotRoutes: (mockData.home?.hotRouteIds || mockRoutes.map((route) => route.id))
    .map((id) => mockRoutes.find((route) => Number(route.id) === Number(id)))
    .filter(Boolean),
};

export const cruiseMockData = {
  routes: mockRoutes,
  schedules: mockSchedules,
  cabins: mockCabins,
  orders: mockOrders,
  memberPlans: mockMemberPlans,
  passengers: mockPassengers,
  profile: mockProfile,
  home: mockHome,
  customerServices: mockCustomerServices,
  messages: mockMessages,
};

export const getMockRoute = (id) =>
  mockRoutes.find((item) => Number(item.id) === Number(id)) || mockRoutes[0];

export const getMockSchedule = (id) =>
  mockSchedules.find((item) => Number(item.id) === Number(id)) || mockSchedules[0];

export const getMockCabin = (id) =>
  mockCabins.find((item) => Number(item.id) === Number(id)) || mockCabins[0];

export const getMockPassenger = (id) =>
  mockPassengers.find((item) => Number(item.id) === Number(id)) || mockPassengers[0];

export const getMockOrder = (id) =>
  mockOrders.find((item) => Number(item.id) === Number(id)) || mockOrders[0];

export const getMockMessage = (id) =>
  mockMessages.find((item) => Number(item.id) === Number(id)) || mockMessages[0];

export const getMockRouteSchedules = (routeId) =>
  mockSchedules.filter((item) => Number(item.routeId) === Number(routeId));

export const getMockScheduleCabins = (scheduleId) =>
  mockCabins.filter((item) => Number(item.scheduleId) === Number(scheduleId));

const getMockRouteText = (route = {}) =>
  [
    route.routeName,
    route.name,
    route.routeNo,
    route.routeCode,
    route.shipName,
    route.departurePort,
    route.destination,
    ...(route.tags || []),
  ]
    .filter(Boolean)
    .join(' ');

const getMockRouteDates = (routeId) =>
  getMockRouteSchedules(routeId)
    .map((item) => item.departureDate)
    .filter(Boolean);

export const filterMockRoutes = (params = {}) =>
  mockRoutes.filter((route) => {
    const routeText = getMockRouteText(route);
    if (params.keyword && !includesKeyword(routeText, params.keyword)) return false;
    if (params.departurePortId && String(route.departurePortId) !== String(params.departurePortId)) {
      return false;
    }
    if (
      !params.departurePortId &&
      params.departurePortName &&
      !includesKeyword(route.departurePort, params.departurePortName)
    ) {
      return false;
    }
    if (params.destinationKeyword && !includesKeyword(route.destination, params.destinationKeyword)) {
      return false;
    }
    if (params.shipId && String(route.shipId) !== String(params.shipId)) return false;
    if (!params.shipId && params.shipName && !includesKeyword(route.shipName, params.shipName)) {
      return false;
    }
    if (params.departureDate && !getMockRouteDates(route.id).includes(params.departureDate)) {
      return false;
    }
    return true;
  });