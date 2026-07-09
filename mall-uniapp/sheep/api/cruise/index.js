import request from '@/sheep/request';
import {
  CRUISE_DATA_MODE_CONFIG,
  CRUISE_DATA_MODE_STORAGE_KEY,
  DATA_MODE_BACKEND,
  DATA_MODE_DEMO,
  normalizeCruiseDataMode,
} from '@/sheep/config/cruise';
export { CRUISE_DATA_MODE_CONFIG, CRUISE_DATA_MODE_STORAGE_KEY } from '@/sheep/config/cruise';
import {
  cruiseMockData,
  filterMockRoutes,
  getMockCabin,
  getMockOrder,
  getMockMessage,
  getMockPassenger,
  getMockRoute,
  getMockSchedule,
  getMockRouteSchedules,
  getMockScheduleCabins,
} from './mockData';

const CRUISE_USER_ID_KEY = 'cruise-user-id';
const DEFAULT_USER_ID = 9001;
const DEFAULT_LOGIN_PAYLOAD = {
  code: 'cruise-local-dev',
  nickname: '演示用户',
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const getUni = () => (typeof uni === 'undefined' ? undefined : uni);

const getStorageValue = (key) => {
  try {
    return getUni()?.getStorageSync(key);
  } catch (e) {
    return undefined;
  }
};

const setStorageValue = (key, value) => {
  try {
    getUni()?.setStorageSync(key, value);
  } catch (e) {}
};

const removeStorageValue = (key) => {
  try {
    getUni()?.removeStorageSync(key);
  } catch (e) {}
};

export const getDataMode = () => {
  if (!CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch) return CRUISE_DATA_MODE_CONFIG.defaultMode;
  return normalizeCruiseDataMode(
    getStorageValue(CRUISE_DATA_MODE_STORAGE_KEY),
    CRUISE_DATA_MODE_CONFIG.defaultMode,
  );
};

export const setDataMode = (mode = CRUISE_DATA_MODE_CONFIG.defaultMode) => {
  const nextMode = normalizeCruiseDataMode(mode, CRUISE_DATA_MODE_CONFIG.defaultMode);
  if (!CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch) return CRUISE_DATA_MODE_CONFIG.defaultMode;
  setStorageValue(CRUISE_DATA_MODE_STORAGE_KEY, nextMode);
  return nextMode;
};

const isDemoMode = () => getDataMode() === DATA_MODE_DEMO;
const isModeSwitchEnabled = () => CRUISE_DATA_MODE_CONFIG.allowRuntimeSwitch;
const setUseMockMode = (enabled = true) =>
  setDataMode(enabled ? DATA_MODE_DEMO : DATA_MODE_BACKEND) === DATA_MODE_DEMO;

const backendRequest = (config) =>
  request({
    ...config,
    custom: {
      showLoading: false,
      showError: true,
      ...(config.custom || {}),
    },
  });

const rememberUserId = (data) => {
  if (data?.userId) {
    setStorageValue(CRUISE_USER_ID_KEY, data.userId);
  }
  return data;
};

const getStoredUserId = () => getStorageValue(CRUISE_USER_ID_KEY) || DEFAULT_USER_ID;

const ensureCruiseUserId = async () => getStoredUserId();

const withUserId = async (params = {}) => ({
  ...params,
  userId: params.userId || (await ensureCruiseUserId()),
});

const mockRoutes = cruiseMockData.routes;
const mockSchedules = cruiseMockData.schedules;
const mockCabins = cruiseMockData.cabins;
const mockOrders = cruiseMockData.orders;
const mockMemberPlans = cruiseMockData.memberPlans;
const mockPassengers = cruiseMockData.passengers;
const mockProfile = cruiseMockData.profile;
const mockHome = cruiseMockData.home;
const mockCustomerServices = cruiseMockData.customerServices;
const mockMessages = cruiseMockData.messages || [];
const mockActivityPages = mockHome.activityPages ||
  mockHome.activities || [
    {
      id: 401,
      title: '暑期亲子邮轮季',
      imageUrl: '/static/cruise/cruise-summer-hero.png',
      content: '亲子家庭暑期出行专题，覆盖热门邮轮航线、亲子活动与客服协助预订服务。',
      startTime: '2026-07-01 00:00:00',
      endTime: '2026-08-31 23:59:59',
      status: 0,
    },
  ];

const mockResult = (data) =>
  Promise.resolve({
    code: 0,
    data: clone(data),
    msg: '成功',
  });

const errorResult = (msg, data = {}) =>
  Promise.resolve({
    code: -1,
    msg,
    data,
  });

const paginate = (list, params = {}) => {
  const pageNo = Math.max(1, Number(params.pageNo || 1));
  const pageSize = Math.max(1, Number(params.pageSize || list.length || 10));
  const start = (pageNo - 1) * pageSize;
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
  };
};

const normalizePassenger = (item = {}) => ({
  ...item,
  displayName: item.name || '-',
  displayCertificate: [item.certificateType, item.certificateNo].filter(Boolean).join(' '),
});

const getRoute = getMockRoute;
const getCabin = getMockCabin;
const getSchedule = getMockSchedule;
const getOrder = getMockOrder;
const getMessage = getMockMessage;
const getActivityPage = (id) =>
  mockActivityPages.find((item) => String(item.id) === String(id)) || {
    id,
    title: '活动专题页',
    imageUrl: '/static/cruise/cruise-summer-hero.png',
    content: '活动内容由后台活动页配置维护，保存后通过系统生成的相对路径访问。',
    status: 0,
  };

const nextId = (rows) => rows.reduce((max, row) => Math.max(max, Number(row.id || 0)), 0) + 1;
const nowOrderNo = (prefix) => `${prefix}${Date.now()}`;

const findOrderByPaymentId = (paymentOrderId) =>
  mockOrders.find((order) =>
    (order.paymentRecords || order.payments || []).some(
      (payment) => Number(payment.id) === Number(paymentOrderId),
    ),
  );

const getOrderPayments = (order) => order?.paymentRecords || order?.payments || [];

const DemoCruiseApi = {
  mock: {
    routes: mockRoutes,
    schedules: mockSchedules,
    cabins: mockCabins,
    orders: mockOrders,
    memberPlans: mockMemberPlans,
    passengers: mockPassengers,
    messages: mockMessages,
  },
  isMockEnabled: () => true,
  isMockAllowed: () => true,
  setUseMock: (enabled = true) => {
    if (enabled) {
      setStorageValue('cruise-use-mock', true);
    } else {
      removeStorageValue('cruise-use-mock');
    }
    return true;
  },
  getCruiseUserId: getStoredUserId,
  authMockLogin: (data = DEFAULT_LOGIN_PAYLOAD) =>
    mockResult(
      rememberUserId({
        userId: DEFAULT_USER_ID,
        nickname: data.nickname || DEFAULT_LOGIN_PAYLOAD.nickname,
      }),
    ),
  getProfile: () => mockResult(mockProfile),
  getHome: () =>
    mockResult({
      ...mockHome,
      hotRoutes: mockHome.hotRoutes?.length ? mockHome.hotRoutes : mockRoutes,
    }),
  getCustomerServices: () => mockResult(mockCustomerServices),
  getActivityPage: (id) => mockResult(getActivityPage(id)),
  getRoutePage: (params = {}) => {
    const list = filterMockRoutes(params);
    return mockResult(paginate(list, params));
  },
  getRoute: (id) =>
    mockResult({
      ...getRoute(id),
      daysPlan: [
        { day: 1, title: '登船集合', content: '抵达港口办理登船手续。' },
        { day: 2, title: '海上巡游', content: '体验船上活动和特色餐饮。' },
        { day: 3, title: '岸上观光', content: '可选择城市观光或自由活动。' },
      ],
      detailContent: '先提交暂定订单，客服确认舱位、价格和出行证件后再完成尾款支付。',
      sections: [
        {
          sectionType: 'SHIP_INTRO',
          title: '邮轮介绍',
          content: '原型演示邮轮配备剧场、泳池、亲子活动区和免税商店。',
        },
        {
          sectionType: 'BOOKING_NOTICE',
          title: '预订须知',
          content: '提交预订后，客服会确认舱型和库存。',
        },
      ],
    }),
  getSchedules: (routeId) => mockResult(getMockRouteSchedules(routeId)),
  getScheduleCabins: (scheduleId) => mockResult(getMockScheduleCabins(scheduleId)),
  getBookingContext: ({ routeId, scheduleId, cabinId }) =>
    mockResult({
      route: getRoute(routeId),
      schedule: getSchedule(scheduleId),
      cabin: getCabin(cabinId),
    }),
  getPassengers: async () => {
    await withUserId();
    return mockResult(mockPassengers.map(normalizePassenger));
  },
  getPassenger: async (id) => {
    await withUserId({ id });
    return mockResult(normalizePassenger(getMockPassenger(id)));
  },
  createPassenger: async (data = {}) => {
    await withUserId(data);
    const row = { ...data, id: nextId(mockPassengers) };
    mockPassengers.unshift(row);
    return mockResult({ id: row.id });
  },
  updatePassenger: async (data = {}) => {
    await withUserId(data);
    const index = mockPassengers.findIndex((item) => Number(item.id) === Number(data.id));
    if (index >= 0) {
      mockPassengers[index] = { ...mockPassengers[index], ...data };
    }
    return mockResult(true);
  },
  deletePassenger: async (id) => {
    await withUserId({ id });
    const index = mockPassengers.findIndex((item) => Number(item.id) === Number(id));
    if (index >= 0) mockPassengers.splice(index, 1);
    return mockResult(true);
  },
  submitBooking: async (data = {}) => {
    const passengerIds = (data.passengerIds || []).filter(Boolean);
    if (!passengerIds.length) {
      return errorResult('请先维护出行人后再预订。', {
        blocked: true,
        reason: 'MISSING_PASSENGERS',
      });
    }
    const cabin = getCabin(data.scheduleCabinId || data.cabinId);
    const schedule = getSchedule(data.scheduleId || cabin.scheduleId);
    const route = getRoute(data.routeId || schedule.routeId);
    const passengers = passengerIds
      .map((id) => mockPassengers.find((item) => Number(item.id) === Number(id)))
      .filter(Boolean);
    const order = {
      id: nextId(mockOrders),
      orderNo: nowOrderNo('CO'),
      orderType: 'CRUISE_ROUTE',
      orderTypeText: '邮轮航线订单',
      routeId: route.id,
      scheduleId: schedule.id,
      cabinId: cabin.id,
      passengerIds,
      routeName: route.routeName,
      shipName: route.shipName,
      departurePort: route.departurePort,
      destination: route.destination,
      scheduleCode: schedule.scheduleCode,
      cabinTypeName: cabin.cabinTypeName,
      departureDate: schedule.departureDate,
      returnDate: schedule.returnDate,
      passengerCount: passengers.length,
      totalAmount: passengers.length * Number(cabin.salePrice || 0),
      paidAmount: 0,
      refundAmount: 0,
      status: 'TENTATIVE',
      statusText: '暂定成功',
      createTime: new Date().toISOString(),
      serviceNote: '等待客服确认舱位与证件信息。',
      customerServiceRemark: data.remark || '',
      passengers,
      paymentRecords: [],
      priceAdjustRecords: [],
      refundRecords: [],
      statusLogs: [],
    };
    mockOrders.unshift(order);
    return mockResult({ id: order.id, orderNo: order.orderNo, status: order.status, ...data });
  },
  getOrderPage: async (params = {}) => {
    await withUserId(params);
    const list = mockOrders.filter((order) => {
      if (params.orderType && order.orderType !== params.orderType) return false;
      if (params.status && String(order.status) !== String(params.status)) return false;
      return true;
    });
    return mockResult(paginate(list, params));
  },
  getOrder: async (id) => {
    await withUserId({ id });
    return mockResult(getOrder(id));
  },
  getMessagePage: async (params = {}) => {
    await withUserId(params);
    const list = [...mockMessages]
      .filter((message) => {
        if (params.type && message.type !== params.type) return false;
        if (params.status && message.status !== params.status) return false;
        return true;
      })
      .sort((a, b) => String(b.createTime || '').localeCompare(String(a.createTime || '')));
    return mockResult(paginate(list, params));
  },
  getMessage: async (id) => {
    await withUserId({ id });
    return mockResult(getMessage(id));
  },
  markMessageRead: async (id) => {
    await withUserId({ id });
    const message = mockMessages.find((item) => Number(item.id) === Number(id));
    if (message) message.status = 'READ';
    return mockResult(true);
  },
  applyRefund: async (data = {}) => {
    await withUserId(data);
    const order = getOrder(data.orderId);
    const refund = {
      id: Date.now(),
      refundNo: nowOrderNo('RF'),
      orderId: data.orderId,
      orderNo: order.orderNo,
      paymentOrderId: data.paymentOrderId,
      refundType: data.refundType || 'FULL',
      amount: Number(data.amount || order.paidAmount || 0),
      reason: data.reason,
      status: 'APPLIED',
      applyTime: new Date().toISOString(),
      expectedArrivalTime: '审核通过后 1-3 个工作日到账',
    };
    order.status = 'REFUNDING';
    order.statusText = '退款中';
    order.refundRecords = [refund, ...(order.refundRecords || [])];
    order.refundAmount = Number(order.refundAmount || 0) + refund.amount;
    return mockResult({ refundNo: refund.refundNo, status: 'REFUND_APPLIED' });
  },
  submitChangeRequest: async (data = {}) => {
    await withUserId(data);
    const order = getOrder(data.orderId);
    order.status = 'CHANGE_REQUESTED';
    order.statusText = '已提交变更申请';
    order.changeRequest = data;
    return mockResult({ id: Date.now(), status: 'CHANGE_REQUESTED' });
  },
  getMemberPlans: () => mockResult(mockMemberPlans),
  getMemberRights: async () => {
    await withUserId();
    return mockResult(mockMemberPlans.flatMap((plan) => plan.rights || []));
  },
  createMemberOrder: async (data = {}) => {
    await withUserId(data);
    const plan = mockMemberPlans.find(
      (item) => Number(item.id) === Number(data.memberPlanId || data.planId),
    );
    const paymentOrderId = Date.now();
    mockOrders.unshift({
      id: nextId(mockOrders),
      orderNo: nowOrderNo('MO'),
      orderType: 'MEMBER',
      orderTypeText: '会员订单',
      routeName: plan?.planName || '会员套餐',
      totalAmount: plan?.salePrice || 0,
      paidAmount: 0,
      status: 'WAIT_PAY',
      paymentRecords: [{ id: paymentOrderId, amount: plan?.salePrice || 0, status: 'UNPAID' }],
      refundRecords: [],
      statusLogs: [],
    });
    return mockResult({ payOrderId: paymentOrderId, status: 'WAIT_PAY' });
  },
  getMemberOrder: async (id) => {
    await withUserId({ id });
    return mockResult({ id, paymentOrderId: Number(id) || Date.now(), payStatus: 0, status: 0 });
  },
  mockPaySuccess: (data = {}) => {
    const paymentOrderId = data.paymentOrderId || data.payOrderId;
    const order = findOrderByPaymentId(paymentOrderId);
    const payment = getOrderPayments(order).find(
      (item) => Number(item.id) === Number(paymentOrderId),
    );
    if (payment) {
      payment.status = 'PAID';
      payment.paidTime = new Date().toISOString();
      order.paidAmount = Number(order.paidAmount || 0) + Number(payment.amount || 0);
      order.status = order.orderType === 'MEMBER' ? 'COMPLETED' : 'CONFIRMED';
      order.statusText = order.orderType === 'MEMBER' ? '已完成' : '已确认';
    }
    return mockResult(true);
  },
  bindAgentScene: (data) => mockResult({ id: Date.now(), ...data }),
};

const BackendCruiseApi = {
  authMockLogin: (data = DEFAULT_LOGIN_PAYLOAD) =>
    backendRequest({ url: '/cruise/auth/mock-login', method: 'POST', data }),
  getProfile: () => backendRequest({ url: '/cruise/profile', method: 'GET' }),
  getHome: () => backendRequest({ url: '/cruise/home', method: 'GET' }),
  getCustomerServices: () =>
    backendRequest({ url: '/cruise/customer-service/list', method: 'GET' }),
  getActivityPage: (id) =>
    backendRequest({ url: '/cruise/activity-page/get', method: 'GET', params: { id } }),
  getRoutePage: (params = {}) =>
    backendRequest({ url: '/cruise/route/page', method: 'GET', params }),
  getRoute: (id) => backendRequest({ url: '/cruise/route/get', method: 'GET', params: { id } }),
  getSchedules: (routeId) =>
    backendRequest({ url: '/cruise/schedule/list-by-route', method: 'GET', params: { routeId } }),
  getScheduleCabins: (scheduleId) =>
    backendRequest({
      url: '/cruise/schedule-cabin/list-by-schedule',
      method: 'GET',
      params: { scheduleId },
    }),
  getBookingContext: (params = {}) =>
    backendRequest({ url: '/cruise/booking/context', method: 'GET', params }),
  getPassengers: (params = {}) =>
    backendRequest({ url: '/cruise/passenger/list', method: 'GET', params }),
  getPassenger: (id) =>
    backendRequest({ url: '/cruise/passenger/get', method: 'GET', params: { id } }),
  createPassenger: (data = {}) =>
    backendRequest({ url: '/cruise/passenger/create', method: 'POST', data }),
  updatePassenger: (data = {}) =>
    backendRequest({ url: '/cruise/passenger/update', method: 'PUT', data }),
  deletePassenger: (id) =>
    backendRequest({ url: '/cruise/passenger/delete', method: 'DELETE', params: { id } }),
  submitBooking: (data = {}) =>
    backendRequest({ url: '/cruise/booking/submit', method: 'POST', data }),
  getOrderPage: (params = {}) =>
    backendRequest({ url: '/cruise/order/page', method: 'GET', params }),
  getOrder: (id) => backendRequest({ url: '/cruise/order/get', method: 'GET', params: { id } }),
  getMessagePage: (params = {}) =>
    backendRequest({ url: '/cruise/message/page', method: 'GET', params }),
  getMessage: (id) =>
    backendRequest({ url: '/cruise/message/get', method: 'GET', params: { id } }),
  markMessageRead: (id) =>
    backendRequest({ url: '/cruise/message/read', method: 'POST', data: { id } }),
  applyRefund: (data = {}) => backendRequest({ url: '/cruise/refund/apply', method: 'POST', data }),
  submitChangeRequest: (data = {}) =>
    backendRequest({ url: '/cruise/order/change-request', method: 'POST', data }),
  getMemberPlans: (params = {}) =>
    backendRequest({ url: '/cruise/member/plan/list', method: 'GET', params }),
  getMemberRights: (params = {}) =>
    backendRequest({ url: '/cruise/member/right/list', method: 'GET', params }),
  createMemberOrder: (data = {}) =>
    backendRequest({ url: '/cruise/member/order/create', method: 'POST', data }),
  getMemberOrder: (id) =>
    backendRequest({ url: '/cruise/member/order/get', method: 'GET', params: { id } }),
  mockPaySuccess: (data = {}) =>
    backendRequest({ url: '/cruise/payment/mock-pay-success', method: 'POST', data }),
  bindAgentScene: (data = {}) =>
    backendRequest({ url: '/cruise/agent/bind-scene', method: 'POST', data }),
};

const activeApi = () => (isDemoMode() ? DemoCruiseApi : BackendCruiseApi);
const callActiveApi = (method, ...args) => activeApi()[method](...args);

const CruiseApi = {
  mock: DemoCruiseApi.mock,
  isMockEnabled: isDemoMode,
  isMockAllowed: () => true,
  isModeSwitchEnabled,
  getDataMode,
  setDataMode,
  setUseMock: setUseMockMode,
  getCruiseUserId: getStoredUserId,
  authMockLogin: (...args) => callActiveApi('authMockLogin', ...args),
  getProfile: (...args) => callActiveApi('getProfile', ...args),
  getHome: (...args) => callActiveApi('getHome', ...args),
  getCustomerServices: (...args) => callActiveApi('getCustomerServices', ...args),
  getActivityPage: (...args) => callActiveApi('getActivityPage', ...args),
  getRoutePage: (...args) => callActiveApi('getRoutePage', ...args),
  getRoute: (...args) => callActiveApi('getRoute', ...args),
  getSchedules: (...args) => callActiveApi('getSchedules', ...args),
  getScheduleCabins: (...args) => callActiveApi('getScheduleCabins', ...args),
  getBookingContext: (...args) => callActiveApi('getBookingContext', ...args),
  getPassengers: (...args) => callActiveApi('getPassengers', ...args),
  getPassenger: (...args) => callActiveApi('getPassenger', ...args),
  createPassenger: (...args) => callActiveApi('createPassenger', ...args),
  updatePassenger: (...args) => callActiveApi('updatePassenger', ...args),
  deletePassenger: (...args) => callActiveApi('deletePassenger', ...args),
  submitBooking: (...args) => callActiveApi('submitBooking', ...args),
  getOrderPage: (...args) => callActiveApi('getOrderPage', ...args),
  getOrder: (...args) => callActiveApi('getOrder', ...args),
  getMessagePage: (...args) => callActiveApi('getMessagePage', ...args),
  getMessage: (...args) => callActiveApi('getMessage', ...args),
  markMessageRead: (...args) => callActiveApi('markMessageRead', ...args),
  applyRefund: (...args) => callActiveApi('applyRefund', ...args),
  submitChangeRequest: (...args) => callActiveApi('submitChangeRequest', ...args),
  getMemberPlans: (...args) => callActiveApi('getMemberPlans', ...args),
  getMemberRights: (...args) => callActiveApi('getMemberRights', ...args),
  createMemberOrder: (...args) => callActiveApi('createMemberOrder', ...args),
  getMemberOrder: (...args) => callActiveApi('getMemberOrder', ...args),
  mockPaySuccess: (...args) => callActiveApi('mockPaySuccess', ...args),
  bindAgentScene: (...args) => callActiveApi('bindAgentScene', ...args),
};

export default CruiseApi;
