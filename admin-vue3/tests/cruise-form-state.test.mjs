import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { Buffer } from 'node:buffer'
import test from 'node:test'
import ts from 'typescript'

const loadTypeScriptModule = async (relativePath, transformSource = (source) => source) => {
  const source = transformSource(await readFile(new URL(relativePath, import.meta.url), 'utf8'))
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022
    }
  })
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
  return import(moduleUrl)
}

const loadCruiseConfigModule = async () =>
  loadTypeScriptModule('../src/views/cruise/config.ts', (source) => {
    const mockApiNames = [
      'CruiseActivityPageApi',
      'CruiseAgentApi',
      'CruiseBannerApi',
      'CruiseHomeEntryApi',
      'CruiseHotRouteApi',
      'CruiseInventoryLogApi',
      'CruiseMemberPlanApi',
      'CruiseNavigationTargetApi',
      'CruiseOrderApi',
      'CruisePortApi',
      'CruiseRefundApi',
      'CruiseRouteApi',
      'CruiseScheduleApi',
      'CruiseScheduleCabinApi',
      'CruiseDestinationApi',
      'CruiseShipApi'
    ]
    const mocks = `
const mockApi = {}
${mockApiNames.map((name) => `const ${name} = mockApi`).join('\n')}
const commonStatusOptions = []
const commissionStatusOptions = []
const orderStatusOptions = []
const refundStatusOptions = []
const yesNoOptions = []
const filterEmptyParams = (params) => params
`

    return `${mocks}\n${source
      .replace(/import\s*\{[\s\S]*?\}\s*from\s+['"]@\/api\/cruise['"]\s*/, '')
      .replace(/import\s*\{[\s\S]*?\}\s*from\s+['"]\.\/utils['"]\s*/, '')}`
  })

test('route edit form keeps existing row values when the form ref is already mounted', async () => {
  const { resetCruiseFormData } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )
  const formData = {
    routeNo: '',
    name: '',
    status: undefined,
    id: undefined
  }
  const formRef = {
    resetFields() {
      formData.routeNo = ''
      formData.name = ''
      formData.status = undefined
      formData.id = undefined
    },
    clearValidateCalled: 0,
    clearValidate() {
      this.clearValidateCalled += 1
    }
  }

  resetCruiseFormData({
    formData,
    fields: [
      { prop: 'routeNo' },
      { prop: 'name' },
      { prop: 'status', defaultValue: 0 },
      { prop: 'onShelf', defaultValue: false }
    ],
    row: {
      id: 7,
      routeNo: 'CRUISE-SAMPLE-ROUTE',
      name: 'Shanghai Okinawa 5 days 4 nights',
      status: 0,
      onShelf: true
    },
    formRef
  })

  assert.equal(formData.id, 7)
  assert.equal(formData.routeNo, 'CRUISE-SAMPLE-ROUTE')
  assert.equal(formData.name, 'Shanghai Okinawa 5 days 4 nights')
  assert.equal(formData.status, 0)
  assert.equal(formData.onShelf, true)
  assert.equal(formRef.clearValidateCalled, 1)
})

test('create form starts from configured defaults and removes stale row fields', async () => {
  const { resetCruiseFormData } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )
  const formData = {
    id: 7,
    routeNo: 'CRUISE-SAMPLE-ROUTE',
    status: 0
  }

  resetCruiseFormData({
    formData,
    fields: [
      { prop: 'routeNo' },
      { prop: 'status', defaultValue: 0 },
      { prop: 'onShelf', defaultValue: false }
    ]
  })

  assert.deepEqual(formData, {
    routeNo: undefined,
    status: 0,
    onShelf: false
  })
})

test('home banner config sets demo-ready defaults and target requirements', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const bannerFields = cruisePageConfigs.homeConfig.formFields
  const getField = (prop) => bannerFields.find((field) => field.prop === prop)
  const bannerContext = { queryParams: { resourceType: 'banner' }, formData: {} }
  const homeEntryContext = { queryParams: { resourceType: 'homeEntry' }, formData: {} }

  assert.equal(getField('status').defaultValue, 0)
  assert.equal(getField('sort').defaultValue, 0)
  assert.equal(getField('imageUrls').type, 'uploadImages')
  assert.equal(getField('imageUrls').limit, 6)
  assert.deepEqual(getField('imageUrls').defaultValue, [])
  assert.equal(getField('imageUrls').required(bannerContext), true)
  assert.equal(getField('imageUrls').show(bannerContext), true)
  assert.equal(getField('imageUrls').show(homeEntryContext), false)
  assert.equal(getField('imageUrl').show(bannerContext), false)
  assert.equal(getField('targetType').type, 'select')
  assert.deepEqual(
    getField('targetType').options.map((option) => option.value),
    ['ROUTE', 'MINIAPP_PAGE', 'URL']
  )
  assert.equal(getField('targetType').required(bannerContext), true)
  assert.equal(getField('targetType').required(homeEntryContext), false)
  assert.equal(getField('targetValue').required(bannerContext), true)
  assert.equal(getField('targetValue').show(bannerContext), true)
  assert.equal(getField('targetValue').show(homeEntryContext), false)
})

test('route management exposes ship and port names instead of raw ids', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const routeConfig = cruisePageConfigs.route
  const formField = (prop) => routeConfig.formFields.find((field) => field.prop === prop)
  const column = (prop) => routeConfig.columns.find((item) => item.prop === prop)
  const upShelfAction = routeConfig.actions.find((action) => action.label === '上架')
  const downShelfAction = routeConfig.actions.find((action) => action.label === '下架')

  assert.equal(routeConfig.title, '航线管理')
  assert.equal(routeConfig.addButtonText, '新增航线')
  assert.equal(formField('shipId')?.label, '邮轮名称')
  assert.equal(formField('shipId')?.type, 'select')
  assert.equal(formField('departurePortId')?.label, '出发港名称')
  assert.equal(formField('departurePortId')?.type, 'select')
  assert.equal(formField('destinationIds'), undefined)
  assert.equal(formField('destinationName')?.label, '目的地名称')
  assert.equal(formField('coverImageUrl')?.type, 'uploadImage')
  assert.equal(formField('minPrice'), undefined)
  assert.equal(formField('sort'), undefined)
  assert.equal(column('shipId'), undefined)
  assert.equal(column('departurePortId'), undefined)
  assert.equal(column('shipName')?.label, '邮轮名称')
  assert.equal(column('departurePortName')?.label, '港口')
  assert.equal(column('durationDays')?.label, '天数')
  assert.equal(column('coverImageUrl')?.type, 'image')
  assert.equal(column('itineraryContent')?.label, '行程安排')
  assert.equal(column('itineraryContent')?.type, 'textarea')
  assert.equal(column('feeDescription')?.label, '费用说明')
  assert.equal(column('feeDescription')?.type, 'textarea')
  assert.equal(column('bookingNotice')?.label, '预定须知')
  assert.equal(column('bookingNotice')?.type, 'textarea')
  assert.equal(column('onShelf'), undefined)
  assert.equal(column('minPrice'), undefined)
  assert.equal(column('sort'), undefined)
  assert.equal(routeConfig.statCards.some((card) => card.prop === 'lowestPrice'), false)
  assert.ok(upShelfAction)
  assert.ok(downShelfAction)
  assert.match(String(upShelfAction.api), /status:\s*['"]ON_SALE['"]/)
  assert.match(String(downShelfAction.api), /status:\s*['"]OFF_SALE['"]/)
})

test('route management keeps duration in the basic form area', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const routeFields = cruisePageConfigs.route.formFields
  const indexOf = (prop) => routeFields.findIndex((field) => field.prop === prop)

  assert.ok(indexOf('durationDays') > indexOf('destinationName'))
  assert.ok(indexOf('durationNights') > indexOf('durationDays'))
  assert.equal(indexOf('minPrice'), -1)
  assert.ok(indexOf('coverImageUrl') < indexOf('itineraryContent'))
})

test('schedule management uses status as shelf state', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const config = cruisePageConfigs.schedule
  const searchField = (prop) => config.searchFields.find((field) => field.prop === prop)
  const formField = (prop) => config.formFields.find((field) => field.prop === prop)
  const column = (prop) => config.columns.find((item) => item.prop === prop)
  const upShelfAction = config.actions.find((action) => action.label === '上架')
  const downShelfAction = config.actions.find((action) => action.label === '下架')

  assert.equal(searchField('routeId')?.label, '航线名称')
  assert.equal(searchField('routeId')?.type, 'select')
  assert.equal(searchField('onShelf'), undefined)
  assert.doesNotMatch(config.subtitle, /起售价/)
  assert.doesNotMatch(config.subtitle, /预订截止|提前确认天数/)
  assert.deepEqual(
    searchField('status')?.options.map((option) => option.label),
    ['上架', '下架']
  )
  assert.equal(formField('routeSelector')?.label, '航线名称')
  assert.equal(formField('routeSelector')?.type, 'select')
  assert.equal(formField('routeId')?.label, '航线编号')
  assert.equal(formField('routeId')?.disabled, true)
  assert.equal(formField('onShelf'), undefined)
  assert.equal(formField('bookingDeadline'), undefined)
  assert.equal(formField('serviceConfirmDaysBefore'), undefined)
  assert.deepEqual(
    formField('status')?.options.map((option) => option.value),
    ['ON_SALE', 'OFF_SALE']
  )
  assert.equal(column('onShelf'), undefined)
  assert.equal(column('bookingDeadline'), undefined)
  assert.equal(column('serviceConfirmDaysBefore'), undefined)
  assert.equal(column('routeId')?.label, '航线编号')
  assert.equal(column('routeName')?.label, '航线名称')
  assert.equal(formField('minPrice'), undefined)
  assert.equal(column('minPrice'), undefined)
  assert.equal(column('status')?.statusType, 'shelf')
  assert.match(String(upShelfAction.api), /status:\s*['"]ON_SALE['"]/)
  assert.match(String(downShelfAction.api), /status:\s*['"]OFF_SALE['"]/)

  const selectedFormData = { routeId: undefined }
  formField('routeSelector')?.onChange({
    value: 8,
    option: { label: '上海日本航线', value: 8 },
    options: [],
    queryParams: {},
    formData: selectedFormData
  })
  assert.equal(selectedFormData.routeId, 8)
  assert.equal(selectedFormData.routeNameSnapshot, '上海日本航线')

  const submitData = config.buildSubmitData({
    routeSelector: 8,
    routeId: 8,
    routeNameSnapshot: '上海日本航线',
    scheduleNo: 'SC-SAMPLE',
    status: 'ON_SALE'
  })
  assert.equal(submitData.routeSelector, undefined)
  assert.equal(submitData.routeId, 8)
  assert.equal(submitData.routeNameSnapshot, '上海日本航线')
  assert.equal(submitData.onShelf, true)
})

test('route form separates itinerary fee and booking notice while keeping backend detailContent', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const routeConfig = cruisePageConfigs.route
  const formField = (prop) => routeConfig.formFields.find((field) => field.prop === prop)
  const detailContent = [
    '\u884c\u7a0b\u5b89\u6392:\nDay 1 boarding\nDay 2 sea day',
    '\u8d39\u7528\u8bf4\u660e:\nPort fee included',
    '\u9884\u5b9a\u987b\u77e5:\nPassport required'
  ].join('\n\n')

  assert.equal(formField('detailContent'), undefined)
  assert.equal(formField('itineraryContent')?.label, '\u884c\u7a0b\u5b89\u6392')
  assert.equal(formField('feeDescription')?.label, '\u8d39\u7528\u8bf4\u660e')
  assert.equal(formField('bookingNotice')?.label, '\u9884\u5b9a\u987b\u77e5')
  assert.equal(formField('itineraryContent')?.type, 'itineraryDays')
  assert.equal(formField('feeDescription')?.type, 'textarea')
  assert.equal(formField('bookingNotice')?.type, 'textarea')
  assert.equal(formField('itineraryContent')?.span, 24)
  assert.equal(formField('feeDescription')?.span, 24)
  assert.equal(formField('bookingNotice')?.span, 24)

  assert.deepEqual(formField('itineraryContent')?.valueFrom({ detailContent }), [
    { day: 1, imageUrl: '', content: 'boarding' },
    { day: 2, imageUrl: '', content: 'sea day' }
  ])
  assert.equal(formField('feeDescription')?.valueFrom({ detailContent }), 'Port fee included')
  assert.equal(formField('bookingNotice')?.valueFrom({ detailContent }), 'Passport required')

  const submitData = routeConfig.buildSubmitData(
    {
      routeNo: 'R001',
      name: 'Sample route',
      itineraryContent: [
        {
          day: 1,
          imageUrl: 'https://example.com/day-1.jpg',
          content: '登船集合，办理入住'
        },
        {
          day: 2,
          imageUrl: 'https://example.com/day-2.jpg',
          content: '海上巡游，参加甲板活动'
        }
      ],
      feeDescription: 'Port fee included',
      bookingNotice: 'Passport required',
      status: 0
    },
    'create',
    {}
  )

  assert.equal(submitData.itineraryContent, undefined)
  assert.equal(submitData.feeDescription, undefined)
  assert.equal(submitData.bookingNotice, undefined)
  assert.equal(
    submitData.detailContent,
    [
      [
        '\u884c\u7a0b\u5b89\u6392:',
        '\u7b2c1\u5929:',
        '\u56fe\u7247: https://example.com/day-1.jpg',
        '\u6587\u672c:\n\u767b\u8239\u96c6\u5408\uff0c\u529e\u7406\u5165\u4f4f',
        '',
        '\u7b2c2\u5929:',
        '\u56fe\u7247: https://example.com/day-2.jpg',
        '\u6587\u672c:\n\u6d77\u4e0a\u5de1\u6e38\uff0c\u53c2\u52a0\u7532\u677f\u6d3b\u52a8'
      ].join('\n'),
      '\u8d39\u7528\u8bf4\u660e:\nPort fee included',
      '\u9884\u5b9a\u987b\u77e5:\nPassport required'
    ].join('\n\n')
  )
  assert.deepEqual(formField('itineraryContent')?.defaultValue(), [
    { day: 1, imageUrl: '', content: '' },
    { day: 2, imageUrl: '', content: '' }
  ])
})

test('ship management config edits core ship profile fields', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const shipConfig = cruisePageConfigs.ship
  const formField = (prop) => shipConfig.formFields.find((field) => field.prop === prop)
  const column = (prop) => shipConfig.columns.find((item) => item.prop === prop)

  assert.equal(shipConfig.title, '邮轮管理')
  assert.equal(shipConfig.permissionPrefix, 'cruise:ship')
  assert.equal(shipConfig.addButtonText, '新增邮轮')
  assert.deepEqual(shipConfig.api, {})
  assert.equal(formField('name')?.required, true)
  assert.equal(formField('coverImageUrl')?.type, 'uploadImage')
  assert.equal(formField('description')?.type, 'textarea')
  assert.equal(formField('facilities')?.type, 'textarea')
  assert.equal(formField('sort'), undefined)
  assert.equal(column('name')?.label, '邮轮名称')
  assert.equal(column('coverImageUrl')?.label, '图片')
  assert.equal(column('description')?.label, '介绍')
  assert.equal(column('facilities')?.label, '设施说明')
  assert.equal(column('sort'), undefined)
})

test('port and destination management config switches base data fields', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const config = cruisePageConfigs.portDestination
  const formField = (prop) => config.formFields.find((field) => field.prop === prop)
  const searchField = (prop) => config.searchFields.find((field) => field.prop === prop)
  const column = (prop) => config.columns.find((item) => item.prop === prop)
  const portContext = { queryParams: { resourceType: 'port' }, formData: {} }
  const destinationContext = { queryParams: { resourceType: 'destination' }, formData: {} }

  assert.equal(config.title, '港口/目的地管理')
  assert.equal(config.defaultQuery.resourceType, 'port')
  assert.equal(config.permissionPrefix(portContext.queryParams), 'cruise:port')
  assert.equal(config.permissionPrefix(destinationContext.queryParams), 'cruise:destination')
  assert.equal(typeof config.api, 'function')
  assert.deepEqual(config.api(portContext.queryParams), {})
  assert.deepEqual(config.api(destinationContext.queryParams), {})
  assert.equal(searchField('resourceType')?.type, 'select')
  assert.deepEqual(
    searchField('resourceType')?.options.map((option) => option.value),
    ['port', 'destination']
  )
  assert.equal(formField('name')?.required, true)
  assert.equal(formField('longitude')?.show(portContext), true)
  assert.equal(formField('longitude')?.show(destinationContext), false)
  assert.equal(formField('latitude')?.show(portContext), true)
  assert.equal(formField('description')?.type, 'textarea')
  assert.equal(formField('description')?.show, undefined)
  assert.equal(column('resourceLabel')?.label, '类型')
  assert.equal(column('name')?.label, '名称')
  assert.equal(column('description')?.label, '介绍')
})

test('router exposes the ship management page under cruise operations', async () => {
  const routerSource = await readFile(
    new URL('../src/router/modules/remaining.ts', import.meta.url),
    'utf8'
  )

  assert.match(routerSource, /path:\s*'ship'/)
  assert.match(routerSource, /name:\s*'CruiseShip'/)
  assert.match(routerSource, /@\/views\/cruise\/ship\/index\.vue/)
  assert.match(routerSource, /title:\s*'邮轮管理'/)
})

test('router exposes the port and destination management page under cruise operations', async () => {
  const routerSource = await readFile(
    new URL('../src/router/modules/remaining.ts', import.meta.url),
    'utf8'
  )

  assert.match(routerSource, /path:\s*'port'/)
  assert.match(routerSource, /name:\s*'CruisePort'/)
  assert.match(routerSource, /@\/views\/cruise\/port\/index\.vue/)
  assert.match(routerSource, /title:\s*'港口\/目的地管理'/)
})

test('cruise router does not expose inventory management pages', async () => {
  const routerSource = await readFile(
    new URL('../src/router/modules/remaining.ts', import.meta.url),
    'utf8'
  )
  const { cruisePageConfigs } = await loadCruiseConfigModule()

  assert.doesNotMatch(routerSource, /path:\s*'inventory\/log'/)
  assert.doesNotMatch(routerSource, /name:\s*'CruiseInventoryLog'/)
  assert.doesNotMatch(routerSource, /title:\s*'库存流水'/)
  assert.doesNotMatch(routerSource, /@\/views\/cruise\/inventory\/log\/index\.vue/)
  assert.equal(cruisePageConfigs.inventoryLog, undefined)
})

test('cruise router imports existing view files', async () => {
  const routerSource = await readFile(
    new URL('../src/router/modules/remaining.ts', import.meta.url),
    'utf8'
  )
  const viewImports = [...routerSource.matchAll(/@\/views\/cruise\/([^'"]+\.vue)/g)].map(
    (match) => match[1]
  )

  assert.ok(viewImports.includes('port/index.vue'))

  await Promise.all(
    viewImports.map(async (viewPath) => {
      await access(new URL(`../src/views/cruise/${viewPath}`, import.meta.url))
    })
  )
})

test('home banner submit keeps backend imageUrl compatible with multiple uploads', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const submitData = cruisePageConfigs.homeConfig.buildSubmitData(
    {
      title: 'Summer banner',
      imageUrls: ['https://static.example.com/a.jpg', 'https://static.example.com/b.jpg'],
      targetType: 'ROUTE',
      targetValue: '101',
      status: 0,
      sort: 0
    },
    'create',
    { resourceType: 'banner' }
  )

  assert.equal(submitData.length, 2)
  assert.equal(submitData[0].imageUrl, 'https://static.example.com/a.jpg')
  assert.equal(submitData[1].imageUrl, 'https://static.example.com/b.jpg')
  assert.equal(submitData[0].imageUrls, undefined)
  assert.equal(submitData[0].targetType, 'ROUTE')
  assert.equal(submitData[0].sort, 0)
  assert.equal(submitData[1].sort, 1)
})

test('banner edit form derives upload image list from backend image fields', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const imageField = cruisePageConfigs.homeConfig.formFields.find(
    (field) => field.prop === 'imageUrls'
  )

  assert.deepEqual(imageField.valueFrom({ imageUrl: 'https://static.example.com/a.jpg' }), [
    'https://static.example.com/a.jpg'
  ])
  assert.deepEqual(imageField.valueFrom({ imageUrls: ['https://static.example.com/a.jpg'] }), [
    'https://static.example.com/a.jpg'
  ])
})

test('admin price inputs are configured in yuan instead of cents', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const yuanFields = [
    ['productPublish', 'salePrice'],
    ['productPublish', 'marketPrice'],
    ['productPublish', 'singleRoomDiffPrice'],
    ['homeConfig', 'minPrice'],
    ['memberPlan', 'price'],
    ['memberPlan', 'marketPrice']
  ]

  yuanFields.forEach(([pageKey, prop]) => {
    const field = cruisePageConfigs[pageKey].formFields.find((item) => item.prop === prop)
    assert.equal(field?.unit, 'yuan', `${pageKey}.${prop} should be a yuan input`)
    assert.match(field?.label || '', /元/)
    assert.doesNotMatch(field?.label || '', /分/)
  })

  const serviceConfirm = cruisePageConfigs.orderConfirm.actions.find(
    (action) => action.label === '客服确认'
  )
  const priceDiffAmount = serviceConfirm.fields.find((field) => field.prop === 'priceDiffAmount')
  assert.equal(priceDiffAmount?.unit, 'yuan')
  assert.match(priceDiffAmount?.label || '', /元/)
  assert.doesNotMatch(priceDiffAmount?.label || '', /分/)
})

test('schedule cabin form keeps only cabin relation and base fields', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const config = cruisePageConfigs.scheduleCabin
  const field = (prop) => config.formFields.find((item) => item.prop === prop)
  const searchField = (prop) => config.searchFields.find((item) => item.prop === prop)
  const column = (prop) => config.columns.find((item) => item.prop === prop)
  const upShelfAction = config.actions.find((action) => action.label === '上架')
  const downShelfAction = config.actions.find((action) => action.label === '下架')

  assert.match(config.subtitle, /航线.*航期.*舱型/)
  assert.doesNotMatch(config.subtitle, /价格|差价|划线价|库存/)
  assert.doesNotMatch(config.subtitle, /库存/)
  assert.equal(searchField('scheduleId')?.label, '航期编号')
  assert.deepEqual(
    searchField('status')?.options.map((option) => option.label),
    ['上架', '下架']
  )
  assert.equal(searchField('cabinTypeId'), undefined)
  assert.equal(field('cabinTypeId'), undefined)
  assert.equal(field('scheduleId')?.label, '航期编号')
  assert.equal(field('cabinNameSnapshot')?.label, '舱型名称')
  assert.deepEqual(
    field('status')?.options.map((option) => option.value),
    ['ON_SALE', 'OFF_SALE']
  )
  assert.deepEqual(
    config.columns.map((item) => item.prop),
    [
      'routeNo',
      'routeName',
      'scheduleNo',
      'departureDate',
      'returnDate',
      'cabinNo',
      'cabinNameSnapshot',
      'status'
    ]
  )
  assert.equal(column('routeNo')?.label, '航线编号')
  assert.equal(column('routeName')?.label, '航线名称')
  assert.equal(column('scheduleNo')?.label, '航期编号')
  assert.equal(column('departureDate')?.label, '出发日期')
  assert.equal(column('returnDate')?.label, '返程日期')
  assert.equal(column('scheduleName'), undefined)
  assert.equal(column('cabinNo')?.label, '舱型编号')
  assert.equal(column('cabinNameSnapshot')?.label, '舱型名称')
  assert.equal(column('status')?.statusType, 'shelf')
  assert.equal(column('scheduleId'), undefined)
  assert.equal(column('cabinProductKey'), undefined)
  assert.equal(field('salePrice'), undefined)
  assert.equal(field('marketPrice'), undefined)
  assert.equal(field('priceRuleMode'), undefined)
  assert.equal(field('singleRoomDiffPrice'), undefined)
  assert.equal(field('percentDiff'), undefined)
  assert.equal(field('ruleRemark'), undefined)
  assert.equal(field('totalSeats'), undefined)
  assert.equal(field('remainingSeats'), undefined)
  assert.equal(column('totalSeats'), undefined)
  assert.equal(column('remainingSeats'), undefined)
  assert.equal(column('soldSeats'), undefined)
  assert.equal(field('childPrice'), undefined)
  assert.equal(field('soldSeats'), undefined)

  const normalizedRow = config.normalizeRow({
    routeId: 1,
    routeNameSnapshot: '上海出发日本五晚六日',
    scheduleId: 101,
    scheduleNo: 'SC-SAMPLE',
    departureDate: '2026-08-05',
    returnDate: '2026-08-11',
    cabinTypeId: 8,
    cabinTypeNameSnapshot: '海景阳台双人舱',
    onShelf: true,
    status: 'LOW_STOCK'
  })
  assert.equal(normalizedRow.routeNo, 1)
  assert.equal(normalizedRow.routeName, '上海出发日本五晚六日')
  assert.equal(normalizedRow.scheduleNo, 'SC-SAMPLE')
  assert.equal(normalizedRow.cabinNo, 8)
  assert.equal(normalizedRow.cabinNameSnapshot, '海景阳台双人舱')
  assert.equal(normalizedRow.status, 'ON_SALE')
  assert.equal(normalizedRow.onShelf, true)
  assert.equal(normalizedRow.cabinProductKey, undefined)
  assert.equal(normalizedRow.uniquePriceKey, undefined)
  assert.equal(Boolean(config.actions?.some((action) => action.label === '调整库存')), false)
  assert.match(String(upShelfAction.api), /status:\s*['"]ON_SALE['"]/)
  assert.match(String(downShelfAction.api), /status:\s*['"]OFF_SALE['"]/)
  assert.equal(config.buildSubmitData({ status: 'ON_SALE' }).onShelf, true)
  assert.deepEqual(
    config.statCards?.map((card) => card.prop),
    ['totalCabins', 'onShelfCabins']
  )
})

test('product publish price field explains the price hierarchy', async () => {
  const { cruisePageConfigs } = await loadCruiseConfigModule()
  const hierarchyPattern = /航线价格.*低于航期价格.*航期价格.*低于舱型价格/
  const routeMinPrice = cruisePageConfigs.route.formFields.find(
    (field) => field.prop === 'minPrice'
  )
  const scheduleMinPrice = cruisePageConfigs.schedule.formFields.find(
    (field) => field.prop === 'minPrice'
  )
  const cabinSalePrice = cruisePageConfigs.scheduleCabin.formFields.find(
    (field) => field.prop === 'salePrice'
  )
  const publishSalePrice = cruisePageConfigs.productPublish.formFields.find(
    (field) => field.prop === 'salePrice'
  )

  assert.equal(routeMinPrice, undefined)
  assert.equal(scheduleMinPrice, undefined)
  assert.equal(cabinSalePrice, undefined)
  assert.match(publishSalePrice?.remark || '', hierarchyPattern)
})

test('product publish submit data generates strike-through price and clamps inventory', async () => {
  const { calculateMarketPriceYuan, cruisePageConfigs } = await loadCruiseConfigModule()
  const config = cruisePageConfigs.productPublish
  const formField = (prop) => config.formFields.find((field) => field.prop === prop)
  const column = (prop) => config.columns.find((item) => item.prop === prop)

  assert.match(config.subtitle, /预订截止.*提前确认天数/)
  assert.equal(formField('bookingDeadline')?.label, '预订截止')
  assert.equal(formField('bookingDeadline')?.type, 'datetime')
  assert.equal(formField('serviceConfirmDaysBefore')?.label, '提前确认天数')
  assert.equal(formField('serviceConfirmDaysBefore')?.type, 'number')
  assert.equal(column('bookingDeadline')?.label, '预订截止')
  assert.equal(column('bookingDeadline')?.type, 'date')
  assert.equal(column('serviceConfirmDaysBefore')?.label, '提前确认天数')

  assert.equal(
    calculateMarketPriceYuan({
      salePrice: 3999,
      priceRuleMode: 'FIXED_DIFF',
      singleRoomDiffPrice: 600
    }),
    4599
  )
  assert.equal(
    calculateMarketPriceYuan({
      salePrice: 3999,
      priceRuleMode: 'PERCENT_DIFF',
      percentDiff: 20
    }),
    4798.8
  )

  const fixedSubmitData = config.buildSubmitData(
    {
      id: 5001,
      productName: '夏日冲绳 / 2026-08-05 / 海景阳台双人舱',
      productUniqueId: '1_101_5001',
      routeId: 1,
      scheduleId: 101,
      scheduleCabinId: 5001,
      cabinNameSnapshot: '海景阳台双人舱',
      salePrice: 3999,
      priceRuleMode: 'FIXED_DIFF',
      singleRoomDiffPrice: 600,
      totalSeats: 120,
      remainingSeats: 140,
      bookingDeadline: '2026-07-20 18:00:00',
      serviceConfirmDaysBefore: 3,
      onShelf: true,
      status: 0
    },
    'update',
    {}
  )

  assert.equal(fixedSubmitData.marketPrice, 4599)
  assert.equal(fixedSubmitData.totalSeats, 120)
  assert.equal(fixedSubmitData.remainingSeats, 120)
  assert.equal(fixedSubmitData.soldSeats, 0)
  assert.equal(fixedSubmitData.productUniqueId, '1_101_5001')
  assert.equal(fixedSubmitData.scheduleCabinId, 5001)
  assert.equal(fixedSubmitData.cabinTypeId, undefined)
  assert.equal(fixedSubmitData.childPrice, undefined)
  assert.equal(fixedSubmitData.bookingDeadline, '2026-07-20 18:00:00')
  assert.equal(fixedSubmitData.serviceConfirmDaysBefore, 3)
  assert.deepEqual(JSON.parse(fixedSubmitData.priceRuleSnapshot), {
    diffMode: 'FIXED_DIFF',
    fixedDiffPrice: 60000,
    salePrice: 399900,
    marketPrice: 459900,
    currency: 'CNY'
  })

  const percentSubmitData = config.buildSubmitData(
    {
      id: 5002,
      productName: '套房产品',
      productUniqueId: '1_101_5002',
      routeId: 1,
      scheduleId: 101,
      scheduleCabinId: 5002,
      cabinNameSnapshot: '套房家庭舱',
      salePrice: 8999,
      priceRuleMode: 'PERCENT_DIFF',
      percentDiff: 15,
      totalSeats: 28,
      remainingSeats: 12,
      onShelf: true,
      status: 0
    },
    'update',
    {}
  )

  assert.equal(percentSubmitData.marketPrice, 10348.85)
  assert.equal(percentSubmitData.totalSeats, 28)
  assert.equal(percentSubmitData.remainingSeats, 12)
  assert.equal(percentSubmitData.soldSeats, 16)
  assert.equal(percentSubmitData.singleRoomDiffPrice, undefined)
  assert.deepEqual(JSON.parse(percentSubmitData.priceRuleSnapshot), {
    diffMode: 'PERCENT_DIFF',
    percentDiff: 15,
    salePrice: 899900,
    marketPrice: 1034885,
    currency: 'CNY'
  })
})

test('schedule edit form converts backend date arrays into date-picker strings', async () => {
  const { resetCruiseFormData } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )
  const formData = {}

  resetCruiseFormData({
    formData,
    fields: [
      { prop: 'departureDate', type: 'date' },
      { prop: 'returnDate', type: 'date' },
      { prop: 'bookingDeadline', type: 'datetime' }
    ],
    row: {
      departureDate: [2026, 8, 5],
      returnDate: [2026, 8, 28],
      bookingDeadline: [2026, 7, 20, 18, 0, 0]
    }
  })

  assert.equal(formData.departureDate, '2026-08-05')
  assert.equal(formData.returnDate, '2026-08-28')
  assert.equal(formData.bookingDeadline, '2026-07-20 18:00:00')
})

test('schedule edit form converts backend datetime timestamps into picker strings', async () => {
  const { resetCruiseFormData } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )
  const formData = {}

  resetCruiseFormData({
    formData,
    fields: [{ prop: 'bookingDeadline', type: 'datetime' }],
    row: {
      bookingDeadline: new Date(2026, 6, 20, 18, 0, 0).getTime()
    }
  })

  assert.equal(formData.bookingDeadline, '2026-07-20 18:00:00')
})

test('edit form converts backend cent amounts into yuan inputs for yuan fields', async () => {
  const { resetCruiseFormData } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )
  const formData = {}

  resetCruiseFormData({
    formData,
    fields: [
      { prop: 'minPrice', type: 'number', unit: 'yuan' },
      { prop: 'salePrice', type: 'number', unit: 'yuan' },
      { prop: 'totalSeats', type: 'number' }
    ],
    row: {
      minPrice: 100000,
      salePrice: 399999,
      totalSeats: 128
    }
  })

  assert.equal(formData.minPrice, 1000)
  assert.equal(formData.salePrice, 3999.99)
  assert.equal(formData.totalSeats, 128)
})

test('date formatter displays backend date arrays as readable text', async () => {
  const { formatCruiseDateValue } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )

  assert.equal(formatCruiseDateValue([2026, 8, 5]), '2026-08-05')
  assert.equal(formatCruiseDateValue([2026, 7, 20, 18, 0, 0]), '2026-07-20 18:00:00')
})

test('submit data converts datetime picker strings to backend epoch milliseconds', async () => {
  const { normalizeCruiseSubmitData } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )

  const data = normalizeCruiseSubmitData(
    {
      departureDate: '2026-08-05',
      bookingDeadline: '2026-07-20 18:00:00'
    },
    [
      { prop: 'departureDate', type: 'date' },
      { prop: 'bookingDeadline', type: 'datetime' }
    ]
  )

  assert.equal(data.departureDate, '2026-08-05')
  assert.equal(data.bookingDeadline, new Date(2026, 6, 20, 18, 0, 0).getTime())
})

test('submit data converts yuan inputs back to backend cent amounts', async () => {
  const { normalizeCruiseSubmitData } = await loadTypeScriptModule(
    '../src/views/cruise/components/formState.ts'
  )

  const data = normalizeCruiseSubmitData(
    {
      minPrice: 1000,
      salePrice: 3999.99,
      totalSeats: 128
    },
    [
      { prop: 'minPrice', type: 'number', unit: 'yuan' },
      { prop: 'salePrice', type: 'number', unit: 'yuan' },
      { prop: 'totalSeats', type: 'number' }
    ]
  )

  assert.equal(data.minPrice, 100000)
  assert.equal(data.salePrice, 399999)
  assert.equal(data.totalSeats, 128)
})
