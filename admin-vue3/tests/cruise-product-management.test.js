const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')
const configSource = fs.readFileSync(path.join(projectRoot, 'src/views/cruise/config.ts'), 'utf8')
const routerSource = fs.readFileSync(
  path.join(projectRoot, 'src/router/modules/remaining.ts'),
  'utf8'
)
const homeSource = fs.readFileSync(path.join(projectRoot, 'src/views/Home/Index.vue'), 'utf8')
const apiSource = fs.readFileSync(path.join(projectRoot, 'src/api/cruise/index.ts'), 'utf8')

const readView = (relativePath) => fs.readFileSync(path.join(projectRoot, relativePath), 'utf8')

const getConfigBlock = (key) => {
  const marker = `  ${key}: {`
  const markerIndex = configSource.indexOf(marker)
  assert.notEqual(markerIndex, -1, `${key} config should exist`)
  const start = configSource.indexOf('{', markerIndex)
  let depth = 0
  for (let index = start; index < configSource.length; index += 1) {
    const char = configSource[index]
    if (char === '{') depth += 1
    if (char === '}') depth -= 1
    if (depth === 0) {
      return configSource.slice(markerIndex, index + 1)
    }
  }
  throw new Error(`${key} config block is not closed`)
}

const getArrayBlock = (source, property) => {
  const marker = `${property}: [`
  const markerIndex = source.indexOf(marker)
  assert.notEqual(markerIndex, -1, `${property} array should exist`)
  const start = source.indexOf('[', markerIndex)
  let depth = 0
  for (let index = start; index < source.length; index += 1) {
    const char = source[index]
    if (char === '[') depth += 1
    if (char === ']') depth -= 1
    if (depth === 0) {
      return source.slice(markerIndex, index + 1)
    }
  }
  throw new Error(`${property} array block is not closed`)
}

test('product management menu groups the cruise product setup pages and adds publish management', () => {
  assert.match(routerSource, /path:\s*'product'[\s\S]{0,240}name:\s*'CruiseProductManagement'/)
  assert.match(routerSource, /redirect:\s*'\/cruise\/product\/port'/)
  assert.match(
    routerSource,
    /meta:\s*\{[\s\S]{0,120}title:\s*'产品管理'[\s\S]{0,120}alwaysShow:\s*true/
  )

  const expectedSubmenus = [
    ['port', 'CruiseProductPort', '港口/目的地管理', '@/views/cruise/port/index.vue'],
    ['ship', 'CruiseProductShip', '邮轮管理', '@/views/cruise/ship/index.vue'],
    ['route', 'CruiseProductRoute', '航线管理', '@/views/cruise/route/index.vue'],
    ['schedule', 'CruiseProductSchedule', '航期管理', '@/views/cruise/product/schedule/index.vue'],
    ['cabin', 'CruiseProductCabin', '舱型管理', '@/views/cruise/inventory/cabin/index.vue'],
    ['publish', 'CruiseProductPublish', '发布管理', '@/views/cruise/product/publish/index.vue']
  ]

  expectedSubmenus.forEach(([pathValue, routeName, title, importPath]) => {
    assert.match(routerSource, new RegExp(`path:\\s*'${pathValue}'`))
    assert.match(routerSource, new RegExp(`name:\\s*'${routeName}'`))
    assert.match(routerSource, new RegExp(`title:\\s*'${title}'`))
    assert.ok(routerSource.includes(importPath), `${importPath} should be imported by product menu`)
  })
})

test('schedule management no longer owns inventory while product publish does', () => {
  const scheduleConfig = getConfigBlock('schedule')
  const publishConfig = getConfigBlock('productPublish')
  const publishView = readView('src/views/cruise/product/publish/index.vue')

  assert.doesNotMatch(scheduleConfig, /totalSeats|remainingSeats|总席位|剩余席位|总库存|剩余库存/)
  assert.match(publishConfig, /title:\s*'发布管理'/)
  assert.match(publishConfig, /航线\+航期\+舱型/)
  assert.match(publishConfig, /库存/)
  assert.match(publishConfig, /划线价/)
  assert.match(publishConfig, /canCreate:\s*\(\)\s*=>\s*false/)
  assert.match(publishConfig, /prop:\s*'totalSeats'[\s\S]{0,80}label:\s*'总库存'/)
  assert.match(publishConfig, /prop:\s*'remainingSeats'[\s\S]{0,80}label:\s*'可售库存'/)
  assert.match(publishConfig, /prop:\s*'onShelf'[\s\S]{0,80}label:\s*'发布到用户端'/)
  assert.match(publishConfig, /label:\s*'上架'/)
  assert.match(publishConfig, /label:\s*'下架'/)
  assert.doesNotMatch(publishConfig, /costPrice|成本价/)
  assert.match(publishView, /totalSeats/)
  assert.match(publishView, /remainingSeats/)
  assert.match(publishView, /marketPrice/)
  assert.doesNotMatch(publishView, /costPrice|成本价/)
})

test('ship, port destination, and schedule pages expose shelf management controls', () => {
  const shipConfig = getConfigBlock('ship')
  const portDestinationConfig = getConfigBlock('portDestination')
  const scheduleConfig = getConfigBlock('schedule')

  const assertShelfActions = (configBlock, label, options = {}) => {
    const visibleOnPattern =
      options.useShelfEnabled === false
        ? /visible:\s*\(\{\s*row\s*\}\)\s*=>\s*row\.onShelf\s*!==\s*true/
        : /visible:\s*\(\{\s*row\s*\}\)\s*=>\s*!isShelfEnabled\(row\.onShelf\)/
    const visibleOffPattern =
      options.useShelfEnabled === false
        ? /visible:\s*\(\{\s*row\s*\}\)\s*=>\s*row\.onShelf\s*===\s*true/
        : /visible:\s*\(\{\s*row\s*\}\)\s*=>\s*isShelfEnabled\(row\.onShelf\)/

    assert.match(
      configBlock,
      new RegExp(
        `label:\\s*'上架'[\\s\\S]{0,360}successText:\\s*'[^']*已上架'[\\s\\S]{0,360}${visibleOnPattern.source}[\\s\\S]{0,360}onShelf:\\s*true`
      ),
      `${label} should provide a row publish action`
    )
    assert.match(
      configBlock,
      new RegExp(
        `label:\\s*'下架'[\\s\\S]{0,360}successText:\\s*'[^']*已下架'[\\s\\S]{0,360}${visibleOffPattern.source}[\\s\\S]{0,360}onShelf:\\s*false`
      ),
      `${label} should provide a row unpublish action`
    )
  }

  const assertBooleanShelfControls = (configBlock, label) => {
    assert.match(
      configBlock,
      /prop:\s*'onShelf'[\s\S]{0,100}label:\s*'上架'[\s\S]{0,100}type:\s*'select'[\s\S]{0,100}options:\s*yesNoOptions/,
      `${label} should provide an on-shelf search filter`
    )
    assert.match(
      configBlock,
      /prop:\s*'onShelf'[\s\S]{0,100}label:\s*'是否上架'[\s\S]{0,100}type:\s*'switch'/,
      `${label} should provide an on-shelf form switch`
    )
    assert.match(
      getArrayBlock(configBlock, 'columns'),
      /prop:\s*'onShelf'[\s\S]{0,100}label:\s*'上架'[\s\S]{0,100}type:\s*'boolean'/,
      `${label} should show shelf status in the table`
    )
    assertShelfActions(configBlock, label, { useShelfEnabled: false })
  }

  const assertShelfStatusControls = (configBlock, label) => {
    assert.match(
      configBlock,
      /prop:\s*'onShelf'[\s\S]{0,100}label:\s*'状态'[\s\S]{0,100}type:\s*'select'[\s\S]{0,100}options:\s*shelfStatusOptions/,
      `${label} should filter shelf state as status`
    )
    assert.match(
      configBlock,
      /prop:\s*'onShelf'[\s\S]{0,100}label:\s*'状态'[\s\S]{0,100}type:\s*'select'[\s\S]{0,100}options:\s*shelfStatusOptions[\s\S]{0,100}required:\s*true[\s\S]{0,100}defaultValue:\s*true/,
      `${label} should edit shelf state as status`
    )
    const columns = getArrayBlock(configBlock, 'columns')
    assert.doesNotMatch(
      columns,
      /prop:\s*'onShelf'[\s\S]{0,80}label:\s*'上架'/,
      `${label} should not show a separate shelf column`
    )
    assert.match(
      columns,
      /prop:\s*'onShelf'[\s\S]{0,100}label:\s*'状态'[\s\S]{0,100}type:\s*'status'[\s\S]{0,100}statusType:\s*'shelf'/,
      `${label} should show shelf state as the status column`
    )
    assert.doesNotMatch(columns, /prop:\s*'status'[\s\S]{0,100}type:\s*'status'/)
    assertShelfActions(configBlock, label)
  }

  assertShelfStatusControls(shipConfig, 'ship management')
  assert.match(shipConfig, /permission:\s*'cruise:ship:update'/)
  assert.match(shipConfig, /CruiseShipApi\.update\(\{[\s\S]{0,80}onShelf:\s*true/)
  assert.match(shipConfig, /CruiseShipApi\.update\(\{[\s\S]{0,80}onShelf:\s*false/)

  assertShelfStatusControls(portDestinationConfig, 'port destination management')
  assert.match(portDestinationConfig, /pick\(formData,\s*\[[\s\S]{0,120}'onShelf'/)
  assert.match(
    portDestinationConfig,
    /portDestinationPermissionMap\[resolvePortDestinationResource\(queryParams\)\][\s\S]{0,40}:update/
  )
  assert.match(
    portDestinationConfig,
    /portDestinationApiMap\[resolvePortDestinationResource\(queryParams\)\]\.update/
  )

  assertBooleanShelfControls(scheduleConfig, 'schedule management')
  assert.match(scheduleConfig, /permission:\s*'cruise:schedule:update'/)
  assert.match(scheduleConfig, /CruiseScheduleApi\.update\(\{[\s\S]{0,80}onShelf:\s*true/)
  assert.match(scheduleConfig, /CruiseScheduleApi\.update\(\{[\s\S]{0,80}onShelf:\s*false/)
})

test('new product wrapper pages bind to dedicated page configs', () => {
  const scheduleView = readView('src/views/cruise/product/schedule/index.vue')
  const publishView = readView('src/views/cruise/product/publish/index.vue')

  assert.match(scheduleView, /page-key="schedule"/)
  assert.match(scheduleView, /from '\.\.\/\.\.\/components\/CruiseCrudPage.vue'/)
  assert.doesNotMatch(publishView, /CruiseCrudPage/)
  assert.doesNotMatch(publishView, /page-key="productPublish"/)
})

test('publish management page is a cascade SKU publish matrix', () => {
  const publishView = readView('src/views/cruise/product/publish/index.vue')
  const requiredState = [
    'selectedRouteId',
    'selectedScheduleId',
    'selectedCabinIds',
    'availableSchedules',
    'availableCabins',
    'publishRows',
    'productUniqueId',
    'productName',
    'batchForm',
    'applyBatch',
    'calculateMarketPriceYuan',
    'salePrice',
    'priceRuleMode',
    'singleRoomDiffPrice',
    'percentDiff',
    'marketPrice',
    'totalSeats',
    'remainingSeats',
    'onShelf',
    'cabin-picker',
    'cabin-card',
    'toggleCabinSelection',
    'isCabinSelected'
  ]

  requiredState.forEach((token) => {
    assert.match(publishView, new RegExp(token), `${token} should exist in publish page`)
  })

  assert.match(publishView, /CruiseRouteApi\.getPage/)
  assert.match(publishView, /CruiseScheduleApi\.getPage\(\{[\s\S]{0,120}routeId/)
  assert.match(
    publishView,
    /CruiseScheduleCabinApi\.getPage\(\{[\s\S]{0,160}routeId[\s\S]{0,80}scheduleId/
  )
  assert.match(publishView, /`\$\{routeId\}_\$\{scheduleId\}_\$\{scheduleCabinId\}`/)
  assert.match(publishView, /销售价/)
  assert.match(publishView, /划线价/)
  assert.match(publishView, /固定差价/)
  assert.match(publishView, /比例差价/)
  assert.doesNotMatch(publishView, /collapse-tags/)
  assert.doesNotMatch(publishView, /collapse-tags-tooltip/)
  assert.doesNotMatch(publishView, /成本价/)
})

test('publish management renders percent diff as a percentage input', () => {
  const publishView = readView('src/views/cruise/product/publish/index.vue')
  const percentInputCount = (publishView.match(/class="percent-input"/g) || []).length
  const percentSymbolCount = (publishView.match(/class="percent-symbol">%<\/span>/g) || []).length

  assert.match(publishView, /label="比例差价\(%\)"/)
  assert.equal(percentInputCount, 2)
  assert.equal(percentSymbolCount, 2)
  assert.match(
    publishView,
    /v-model="batchForm\.percentDiff"[\s\S]{0,260}<span class="percent-symbol">%<\/span>/
  )
  assert.match(
    publishView,
    /v-model="row\.percentDiff"[\s\S]{0,260}<span class="percent-symbol">%<\/span>/
  )
})

test('mock schedule cabin products carry route schedule cabin relations for cascading publish', () => {
  assert.match(apiSource, /const scheduleByCodeMap = new Map/)
  assert.match(apiSource, /const schedule = scheduleByCodeMap\.get\(row\.scheduleCode\)/)
  assert.match(apiSource, /routeId: schedule\?\.routeId/)
  assert.match(apiSource, /routeName: schedule\?\.routeName/)
  assert.match(apiSource, /scheduleNo: row\.scheduleCode/)
  assert.match(
    apiSource,
    /productUniqueId: `\$\{schedule\?\.routeId\}_\$\{scheduleId\}_\$\{row\.id\}`/
  )
  assert.match(apiSource, /productName:\s*\[\s*schedule\?\.routeName/)
})

test('commission rule targets a concrete cruise product instead of only a route', () => {
  const ruleConfig = getConfigBlock('agentCommissionRule')

  assert.match(ruleConfig, /prop:\s*'scheduleCabinId'/)
  assert.match(ruleConfig, /label:\s*'产品（航线\+航期\+舱型）'/)
  assert.match(ruleConfig, /optionsApi:\s*loadScheduleCabinProductOptions/)
  assert.doesNotMatch(ruleConfig, /prop:\s*'routeId'/)
  assert.match(ruleConfig, /label:\s*'固定金额（分）'[\s\S]{0,80}value:\s*'FIXED_AMOUNT'/)
  assert.match(ruleConfig, /label:\s*'比例（万分比）'[\s\S]{0,80}value:\s*'PERCENT'/)
})

test('product shortcuts point to product management pages', () => {
  assert.match(homeSource, /name:\s*'航线管理'[\s\S]{0,160}url:\s*'\/cruise\/product\/route'/)
  assert.match(homeSource, /name:\s*'航期管理'[\s\S]{0,160}url:\s*'\/cruise\/product\/schedule'/)
  assert.match(homeSource, /name:\s*'舱型配置'[\s\S]{0,160}url:\s*'\/cruise\/product\/cabin'/)
  assert.match(homeSource, /name:\s*'发布管理'[\s\S]{0,160}url:\s*'\/cruise\/product\/publish'/)
})
