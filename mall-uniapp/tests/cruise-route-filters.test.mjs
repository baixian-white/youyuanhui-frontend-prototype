import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const loadJavaScriptModule = async (relativePath) => {
  const source = await readFile(new URL(relativePath, import.meta.url), 'utf8')
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
  return import(moduleUrl)
}

test('empty quick filters keep route list unfiltered and navigation query empty', async () => {
  const { buildRouteFilterQuery, filterRoutesForClient } = await loadJavaScriptModule(
    '../pages/cruise/routeFilters.js',
  )
  const routes = [{ id: 1 }, { id: 2 }]

  assert.equal(buildRouteFilterQuery({ departureDate: '', shipId: '', destinationKeyword: '' }), '')
  assert.deepEqual(filterRoutesForClient(routes, {}).map((route) => route.id), [1, 2])
})

test('client route filters combine date, ship, port and destination', async () => {
  const { filterRoutesForClient } = await loadJavaScriptModule('../pages/cruise/routeFilters.js')
  const routes = [
    {
      id: 1,
      routeName: '上海出发日本五晚六日',
      shipId: 11,
      shipName: '海洋赞礼号',
      departurePortId: 21,
      departurePort: '上海吴淞口',
      destination: '福冈 / 长崎',
      departureDates: ['2026-08-12', '2026-09-03'],
    },
    {
      id: 2,
      routeName: '天津出发韩国济州四晚五日',
      shipId: 12,
      shipName: '地中海荣耀号',
      departurePortId: 22,
      departurePort: '天津国际邮轮母港',
      destination: '济州 / 仁川',
      departureDates: ['2026-08-21'],
    },
  ]

  const result = filterRoutesForClient(routes, {
    departureDate: '2026-08-12',
    shipId: '11',
    departurePortId: '21',
    destinationKeyword: '福冈',
  })

  assert.deepEqual(result.map((route) => route.id), [1])
})

test('client route filters combine cabin type and price range with the existing filters', async () => {
  const { filterRoutesForClient } = await loadJavaScriptModule('../pages/cruise/routeFilters.js')
  const routes = [
    {
      id: 1,
      routeName: '上海出发日本五晚六日',
      shipId: 11,
      shipName: '海洋赞礼号',
      departurePortId: 21,
      departurePort: '上海吴淞口',
      destination: '福冈 / 长崎',
      departureDates: ['2026-08-12'],
      scheduleCabins: [
        { cabinTypeId: 301, cabinTypeName: '海景阳台双人舱', salePrice: 529900 },
        { cabinTypeId: 302, cabinTypeName: '内舱双人房', salePrice: 389900 },
      ],
    },
    {
      id: 2,
      routeName: '天津出发韩国济州四晚五日',
      shipId: 12,
      shipName: '地中海荣耀号',
      departurePortId: 22,
      departurePort: '天津国际邮轮母港',
      destination: '济州 / 仁川',
      departureDates: ['2026-08-21'],
      scheduleCabins: [{ cabinTypeId: 303, cabinTypeName: '套房家庭舱', salePrice: 899900 }],
    },
  ]

  const result = filterRoutesForClient(routes, {
    departureDate: '2026-08-12',
    shipId: '11',
    departurePortId: '21',
    destinationKeyword: '福冈',
    cabinTypeId: '301',
    priceMin: '500000',
    priceMax: '600000',
  })

  assert.deepEqual(result.map((route) => route.id), [1])
  assert.deepEqual(
    filterRoutesForClient(routes, { cabinTypeName: '阳台', priceMax: '400000' }).map((route) => route.id),
    [],
  )
})

test('server route params keep supported filters and mark client-only filters for wider fallback', async () => {
  const { buildRoutePageRequestParams } = await loadJavaScriptModule(
    '../pages/cruise/routeFilters.js',
  )

  assert.deepEqual(
    buildRoutePageRequestParams({
      keyword: '日本',
      departurePortId: '21',
      destinationKeyword: '福冈',
      shipId: '11',
      departureDate: '2026-08-12',
      cabinTypeId: '301',
      priceMin: '300000',
      priceMax: '600000',
    }),
    {
      pageNo: 1,
      pageSize: 100,
      keyword: '日本',
      departurePortId: '21',
      destinationKeyword: '福冈',
    },
  )
})

test('route filter options are derived without duplicate ships, ports, destinations or cabins', async () => {
  const { deriveRouteFilterOptions } = await loadJavaScriptModule('../pages/cruise/routeFilters.js')

  const options = deriveRouteFilterOptions([
    {
      shipId: 11,
      shipName: '海洋赞礼号',
      departurePortId: 21,
      departurePort: '上海吴淞口',
      destination: '福冈 / 长崎',
      scheduleCabins: [{ cabinTypeId: 301, cabinTypeName: '海景阳台双人舱', salePrice: 529900 }],
    },
    {
      shipId: 11,
      shipName: '海洋赞礼号',
      departurePortId: 21,
      departurePort: '上海吴淞口',
      destinationName: '福冈 / 长崎',
      scheduleCabins: [{ cabinTypeId: 301, cabinTypeName: '海景阳台双人舱', salePrice: 529900 }],
    },
    {
      shipName: '星梦探索号',
      departurePort: '深圳蛇口',
      destinationName: '岘港 / 下龙湾',
      cabins: [{ cabinTypeName: '套房家庭舱', salePrice: 899900 }],
    },
  ])

  assert.deepEqual(
    options.ships.map((item) => item.label),
    ['不限邮轮', '海洋赞礼号', '星梦探索号'],
  )
  assert.deepEqual(
    options.ports.map((item) => item.label),
    ['不限港口', '上海吴淞口', '深圳蛇口'],
  )
  assert.deepEqual(
    options.destinations.map((item) => item.label),
    ['不限目的地', '福冈 / 长崎', '岘港 / 下龙湾'],
  )
  assert.deepEqual(options.destinations[1], {
    label: '福冈 / 长崎',
    value: '福冈 / 长崎',
    filterKey: 'destinationKeyword',
  })
  assert.deepEqual(
    options.cabinTypes.map((item) => item.label),
    ['不限舱型', '海景阳台双人舱', '套房家庭舱'],
  )
  assert.deepEqual(options.cabinTypes[1], {
    label: '海景阳台双人舱',
    value: '301',
    filterKey: 'cabinTypeId',
  })
  assert.ok(options.priceRanges.some((item) => item.label === '3000-5000元'))
})

test('route availability summary exposes nearest sailing date and sold-out inventory', async () => {
  const { getRouteAvailabilitySummary } = await loadJavaScriptModule('../pages/cruise/routeFilters.js')
  const route = {
    departureDate: '-',
    departureDates: ['2026-08-12', '2026-09-03'],
    schedules: [
      { departureDate: '2026-09-03', availableCabins: 214 },
      { departureDate: '2026-08-12', remainingSeats: 0 },
    ],
  }

  assert.deepEqual(getRouteAvailabilitySummary(route), {
    nearestDate: '2026-08-12',
    remainingSeats: 0,
    availabilityText: '已售罄',
    isSoldOut: true,
  })
  assert.deepEqual(getRouteAvailabilitySummary(route, { departureDate: '2026-09-03' }), {
    nearestDate: '2026-09-03',
    remainingSeats: 214,
    availabilityText: '余位 214',
    isSoldOut: false,
  })
})

test('route search placeholder tells users cruise ship names are searchable', async () => {
  const source = await readFile(new URL('../pages/cruise/routes.vue', import.meta.url), 'utf8')

  assert.match(source, /placeholder="[^"]*邮轮名称[^"]*"/)
})

test('route list exposes all combination filter controls and refresh handlers', async () => {
  const source = await readFile(new URL('../pages/cruise/routes.vue', import.meta.url), 'utf8')

  for (const label of ['出发日期', '邮轮名称', '出发港口', '目的地', '舱型', '价格区间']) {
    assert.match(source, new RegExp(label))
  }
  for (const handler of [
    'handleDateChange',
    'handleShipChange',
    'handlePortChange',
    'handleDestinationChange',
    'handleCabinTypeChange',
    'handlePriceRangeChange',
  ]) {
    assert.match(source, new RegExp(`@change="${handler}"`))
  }
})

test('route list cards expose nearest departure date and sold-out availability', async () => {
  const source = await readFile(new URL('../pages/cruise/routes.vue', import.meta.url), 'utf8')

  assert.match(source, /最近日期/)
  assert.match(source, /剩余名额/)
  assert.match(source, /已售罄/)
  assert.match(source, /routeAvailability\(route\)/)
})

test('home quick destination filter is presented as a selector list', async () => {
  const source = await readFile(new URL('../pages/cruise/home.vue', import.meta.url), 'utf8')

  assert.match(source, /:range="destinationOptions"[\s\S]*@change="handleDestinationChange"/)
  assert.doesNotMatch(source, /quick-input/)
})

test('home quick filter submit button uses booking copy', async () => {
  const source = await readFile(new URL('../pages/cruise/home.vue', import.meta.url), 'utf8')

  assert.match(source, /<wd-button[\s\S]*custom-class="quick-submit"[\s\S]*立即预定[\s\S]*<\/wd-button>/)
  assert.doesNotMatch(source, /筛选航线/)
})

test('home function entries expose phase-one membership and route booking only', async () => {
  const source = await readFile(new URL('../pages/cruise/home.vue', import.meta.url), 'utf8')
  const entriesSource = source.match(/const entries = \[([\s\S]*?)\n  \];/)?.[1] || ''

  assert.match(entriesSource, /text: '购买会员权益'[\s\S]*\/pages\/cruise\/member/)
  assert.match(entriesSource, /text: '航线预定'[\s\S]*tap: \(\) => goRoutes\(\)/)
  assert.doesNotMatch(entriesSource, /文创/)
  assert.doesNotMatch(entriesSource, /我的订单|联系客服/)
})

test('bottom tab uses personal center as the fifth cruise tab', async () => {
  const pages = JSON.parse(await readFile(new URL('../pages.json', import.meta.url), 'utf8'))

  assert.equal(pages.tabBar.list.length, 5)
  assert.equal(pages.tabBar.list[3].pagePath, 'pages/cruise/service')
  assert.equal(pages.tabBar.list[4].pagePath, 'pages/cruise/me')
})

test('personal center exposes required cruise management entries', async () => {
  const source = await readFile(new URL('../pages/cruise/me.vue', import.meta.url), 'utf8')

  assert.match(source, /text: '我的订单'[\s\S]*\/pages\/cruise\/orders/)
  assert.match(source, /text: '订单退款'[\s\S]*\/pages\/cruise\/refunds/)
  assert.match(source, /text: '航线查询'[\s\S]*\/pages\/cruise\/routes/)
  assert.match(source, /text: '我的会员'[\s\S]*\/pages\/cruise\/member/)
  assert.match(source, /text: '实体卡激活'[\s\S]*\/pages\/cruise\/card-activation/)
  assert.match(source, /text: '常用登船人管理'[\s\S]*\/pages\/cruise\/passengers/)
})

test('personal center exposes demo login without hiding account login', async () => {
  const source = await readFile(new URL('../pages/cruise/me.vue', import.meta.url), 'utf8')

  assert.match(source, /演示登录/)
  assert.match(source, /账号登录/)
  assert.match(source, /function\s+handleDemoLogin\(/)
  assert.match(source, /CruiseApi\.setUseMock\(true\)/)
  assert.match(source, /CruiseApi\.authMockLogin/)
  assert.match(source, /setCruiseDemoLogin/)
  assert.match(source, /showAuthModal\('accountLogin'\)/)
})

test('cruise demo login skips real member data refresh', async () => {
  const source = await readFile(new URL('../sheep/store/user.js', import.meta.url), 'utf8')

  assert.match(source, /CRUISE_DEMO_TOKEN_PREFIX/)
  assert.match(source, /setCruiseDemoLogin/)
  assert.match(source, /isCruiseDemoLogin/)
  assert.match(source, /async\s+loginAfter\(\)[\s\S]*if \(this\.isCruiseDemoLogin\(\)\)/)
})

test('bottom tab registers personal center page and refund/card pages', async () => {
  const pages = JSON.parse(await readFile(new URL('../pages.json', import.meta.url), 'utf8'))
  const pagePaths = pages.pages.map((item) => item.path)

  assert.ok(pagePaths.includes('pages/cruise/refunds'))
  assert.ok(pagePaths.includes('pages/cruise/card-activation'))
  assert.ok(pagePaths.includes('pages/cruise/me'))
  assert.equal(pages.tabBar.list[3].pagePath, 'pages/cruise/service')
})

test('cruise fallback tabbar exposes personal center in the fifth position', async () => {
  const source = await readFile(new URL('../sheep/store/app.js', import.meta.url), 'utf8')
  const fallbackItems = source.match(/appTemplate\.basic\.tabbar = \{[\s\S]*?items: \[([\s\S]*?)\],[\s\S]*?\};/)?.[1] || ''

  assert.match(source, /pathname === 'pages\/index\/index'/)
  assert.match(source, /activeColor: '#43adf8'/)
  assert.match(fallbackItems, /text: '\u5ba2\u670d'[\s\S]*url: '\/pages\/cruise\/service'/)
  assert.match(fallbackItems, /text: '\u6211\u7684'[\s\S]*url: '\/pages\/cruise\/me'/)
})

test('legacy mall home redirects to cruise home when no preview or target page is requested', async () => {
  const source = await readFile(new URL('../pages/index/index.vue', import.meta.url), 'utf8')

  assert.match(source, /!options\.templateId && !options\.page/)
  assert.match(source, /sheep\.\$router\.go\('\/pages\/cruise\/home'\)/)
})

test('customer service tab page exposes online and phone service entries', async () => {
  const source = await readFile(new URL('../pages/cruise/service.vue', import.meta.url), 'utf8')

  assert.match(source, /<s-layout[^>]*tabbar="\/pages\/cruise\/service"/)
  assert.match(source, /\u5728\u7ebf\u5ba2\u670d/)
  assert.match(source, /\u5fae\u4fe1\u5ba2\u670d/)
  assert.match(source, /\u7535\u8bdd\u5ba2\u670d/)
  assert.match(source, /function\s+openOnlineService\(/)
  assert.match(source, /function\s+callPhoneService\(/)
  assert.match(source, /uni\.makePhoneCall\(\{[\s\S]*phoneNumber: item\.phone/)
})

test('customer service mock data keeps online url and phone entrances usable', async () => {
  const { cruiseMockData } = await loadJavaScriptModule('../sheep/api/cruise/mockData.js')

  assert.ok(cruiseMockData.customerServices.some((item) => item.onlineUrl))
  assert.ok(cruiseMockData.customerServices.some((item) => item.phone))
})
