const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')
const ts = require(path.join(projectRoot, 'node_modules', 'typescript'))

const loadTsModule = (relativePath) => {
  const filename = path.join(projectRoot, relativePath)
  const source = fs.readFileSync(filename, 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true
    },
    fileName: filename
  })
  const mod = { exports: {} }

  new Function('require', 'exports', 'module', '__filename', '__dirname', outputText)(
    require,
    mod.exports,
    mod,
    filename,
    path.dirname(filename)
  )
  return mod.exports
}

test('parseScheduleImportText accepts tabular pasted rows and normalizes money and shelf state', () => {
  const { parseScheduleImportText } = loadTsModule('src/views/cruise/schedule/scheduleData.ts')
  const result = parseScheduleImportText(`航线ID\t航期编号\t出发日期\t返程日期\t起售价\t总库存\t剩余库存\t是否上架\t状态
1\tSC-20260805-SHJP\t2026-08-05\t2026-08-11\t3999\t120\t86\t是\t启用`)

  assert.equal(result.validRows.length, 1)
  assert.equal(result.invalidRows.length, 0)
  assert.deepEqual(result.validRows[0], {
    routeId: 1,
    scheduleNo: 'SC-20260805-SHJP',
    departureDate: '2026-08-05',
    returnDate: '2026-08-11',
    salePrice: 399900,
    totalSeats: 120,
    remainingSeats: 86,
    onShelf: true,
    status: 0
  })
})

test('appendScheduleDates groups imported dates by route and buildScheduleSummary counts date-level stock', () => {
  const {
    appendScheduleDates,
    buildScheduleSummary,
    parseScheduleImportText
  } = loadTsModule('src/views/cruise/schedule/scheduleData.ts')
  const routes = [
    {
      routeId: 1,
      routeNo: 'RT-SH-JP-05',
      routeName: '上海出发日本五晚六日',
      shipName: '海洋赞礼号',
      departurePortName: '上海吴淞口',
      destinationName: '福冈 / 长崎',
      schedules: []
    }
  ]
  const importResult = parseScheduleImportText(`航线ID,航期编号,出发日期,返程日期,起售价,总库存,剩余库存,是否上架,状态
1,SC-20260805-SHJP,2026-08-05,2026-08-11,3999,120,9,是,启用
2,SC-20260901-TJKR,2026-09-01,2026-09-05,2999,80,80,否,停用`)

  const nextRoutes = appendScheduleDates(routes, importResult.validRows)
  const summary = buildScheduleSummary(nextRoutes)

  assert.equal(nextRoutes.length, 2)
  assert.equal(nextRoutes[0].schedules.length, 1)
  assert.equal(nextRoutes[1].routeName, '未绑定航线 #2')
  assert.deepEqual(summary, {
    routeCount: 2,
    scheduleCount: 2,
    onShelfCount: 1,
    lowStockCount: 1,
    totalSeats: 200,
    remainingSeats: 89,
    minPrice: 299900
  })
})

test('schedule route action publishes all schedules instead of saving a draft', () => {
  const source = fs.readFileSync(
    path.join(projectRoot, 'src/views/cruise/schedule/index.vue'),
    'utf8'
  )

  assert.match(source, /@click="publishAllSchedules\(route\.routeId\)"/)
  assert.match(source, />\s*全部上架\s*</)
  assert.doesNotMatch(source, />\s*保存草稿\s*</)
  assert.doesNotMatch(source, /saveDraft\(/)
})

test('publishRouteSchedules marks every schedule on the selected route as enabled and on shelf', () => {
  const { publishRouteSchedules } = loadTsModule('src/views/cruise/schedule/scheduleData.ts')
  const routes = [
    {
      routeId: 1,
      routeNo: 'RT-SH-JP-05',
      routeName: '上海出发日本五晚六日',
      shipName: '海洋赞礼号',
      departurePortName: '上海吴淞口',
      destinationName: '福冈 / 长崎',
      schedules: [
        {
          id: '1-a',
          routeId: 1,
          scheduleNo: 'SC-20260805-SHJP',
          departureDate: '2026-08-05',
          returnDate: '2026-08-11',
          salePrice: 399900,
          totalSeats: 120,
          remainingSeats: 42,
          soldSeats: 78,
          onShelf: false,
          status: 1
        },
        {
          id: '1-b',
          routeId: 1,
          scheduleNo: 'SC-20260918-SHJP',
          departureDate: '2026-09-18',
          returnDate: '2026-09-24',
          salePrice: 429900,
          totalSeats: 120,
          remainingSeats: 9,
          soldSeats: 111,
          onShelf: true,
          status: 1
        }
      ]
    },
    {
      routeId: 2,
      routeNo: 'RT-TJ-KR-04',
      routeName: '天津出发韩国济州四晚五日',
      shipName: '地中海荣耀号',
      departurePortName: '天津国际邮轮母港',
      destinationName: '济州 / 仁川',
      schedules: [
        {
          id: '2-a',
          routeId: 2,
          scheduleNo: 'SC-20260821-TJKR',
          departureDate: '2026-08-21',
          returnDate: '2026-08-25',
          salePrice: 299900,
          totalSeats: 80,
          remainingSeats: 0,
          soldSeats: 80,
          onShelf: false,
          status: 1
        }
      ]
    }
  ]

  const nextRoutes = publishRouteSchedules(routes, 1)

  assert.notEqual(nextRoutes, routes)
  assert.deepEqual(
    nextRoutes[0].schedules.map((schedule) => ({
      onShelf: schedule.onShelf,
      status: schedule.status
    })),
    [
      { onShelf: true, status: 0 },
      { onShelf: true, status: 0 }
    ]
  )
  assert.equal(nextRoutes[1].schedules[0].onShelf, false)
  assert.equal(nextRoutes[1].schedules[0].status, 1)
  assert.equal(routes[0].schedules[0].onShelf, false)
  assert.equal(routes[0].schedules[0].status, 1)
})
