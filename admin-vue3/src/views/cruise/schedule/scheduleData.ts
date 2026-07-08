export interface ScheduleDateRow {
  id: string
  routeId: number
  scheduleNo: string
  departureDate: string
  returnDate: string
  bookingDeadline?: string
  salePrice: number
  totalSeats: number
  remainingSeats: number
  soldSeats: number
  onShelf: boolean
  status: number
  serviceConfirmDaysBefore?: number
}

export interface ScheduleRouteGroup {
  routeId: number
  routeNo: string
  routeName: string
  shipName: string
  departurePortName: string
  destinationName: string
  schedules: ScheduleDateRow[]
}

export type ScheduleImportRow = Omit<ScheduleDateRow, 'id' | 'soldSeats'> & {
  routeName?: string
}

export interface InvalidScheduleImportRow {
  lineNo: number
  raw: string
  reason: string
}

export interface ScheduleImportResult {
  validRows: ScheduleImportRow[]
  invalidRows: InvalidScheduleImportRow[]
}

export interface ScheduleSummary {
  routeCount: number
  scheduleCount: number
  onShelfCount: number
  lowStockCount: number
  totalSeats: number
  remainingSeats: number
  minPrice: number
}

const LOW_STOCK_THRESHOLD = 10

export const scheduleImportTemplate =
  '航线编号,航期编号,出发日期,返程日期,起售价,总库存,剩余库存,是否上架,状态'

export const scheduleImportExample = `${scheduleImportTemplate}
1,SC-20260805-SHJP,2026-08-05,2026-08-11,3999,120,86,是,启用
1,SC-20260918-SHJP,2026-09-18,2026-09-24,4299,120,34,是,启用
2,SC-20261002-TJKR,2026-10-02,2026-10-06,2999,80,80,否,停用`

export const defaultScheduleRouteGroups: ScheduleRouteGroup[] = [
  {
    routeId: 1,
    routeNo: 'RT-SH-JP-05',
    routeName: '上海出发日本五晚六日',
    shipName: '海洋赞礼号',
    departurePortName: '上海吴淞口',
    destinationName: '福冈 / 长崎',
    schedules: [
      {
        id: '1-SC-20260805-SHJP',
        routeId: 1,
        scheduleNo: 'SC-20260805-SHJP',
        departureDate: '2026-08-05',
        returnDate: '2026-08-11',
        bookingDeadline: '2026-07-21 18:00:00',
        salePrice: 399900,
        totalSeats: 120,
        remainingSeats: 42,
        soldSeats: 78,
        onShelf: true,
        status: 0,
        serviceConfirmDaysBefore: 15
      },
      {
        id: '1-SC-20260918-SHJP',
        routeId: 1,
        scheduleNo: 'SC-20260918-SHJP',
        departureDate: '2026-09-18',
        returnDate: '2026-09-24',
        bookingDeadline: '2026-09-03 18:00:00',
        salePrice: 429900,
        totalSeats: 120,
        remainingSeats: 9,
        soldSeats: 111,
        onShelf: true,
        status: 0,
        serviceConfirmDaysBefore: 15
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
        id: '2-SC-20260821-TJKR',
        routeId: 2,
        scheduleNo: 'SC-20260821-TJKR',
        departureDate: '2026-08-21',
        returnDate: '2026-08-25',
        bookingDeadline: '2026-08-09 18:00:00',
        salePrice: 299900,
        totalSeats: 80,
        remainingSeats: 0,
        soldSeats: 80,
        onShelf: false,
        status: 1,
        serviceConfirmDaysBefore: 12
      }
    ]
  },
  {
    routeId: 3,
    routeNo: 'RT-SZ-VN-06',
    routeName: '深圳出发越南海岸六晚七日',
    shipName: '星梦探索号',
    departurePortName: '深圳蛇口',
    destinationName: '岘港 / 下龙湾',
    schedules: []
  }
]

const cloneSchedule = (schedule: ScheduleDateRow): ScheduleDateRow => ({ ...schedule })

export const cloneScheduleRouteGroups = (routes: ScheduleRouteGroup[]) =>
  routes.map((route) => ({
    ...route,
    schedules: route.schedules.map(cloneSchedule)
  }))

const toNumber = (value: unknown, fallback = 0) => {
  if (value === undefined || value === null || value === '') return fallback
  const normalized = String(value).replace(/[¥￥,\s]/g, '')
  const amount = Number(normalized)
  return Number.isFinite(amount) ? amount : fallback
}

const yuanToCents = (value: unknown) => Math.round(toNumber(value) * 100)

const normalizeDateText = (value: unknown) => {
  const text = String(value ?? '').trim().replace(/\//g, '-')
  const match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (!match) return ''
  const [, year, month, day] = match
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

const normalizeBoolean = (value: unknown) => {
  const text = String(value ?? '').trim().toLowerCase()
  return ['1', 'true', 'yes', 'y', '是', '上架', '已上架', '启用'].includes(text)
}

const normalizeStatus = (value: unknown) => {
  const text = String(value ?? '').trim()
  if (['1', '停用', '禁用', '下架', '已下架'].includes(text)) return 1
  return 0
}

const splitLine = (line: string, delimiter: string) => {
  const cells: string[] = []
  let current = ''
  let inQuote = false

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    if (char === '"') {
      inQuote = !inQuote
      continue
    }
    if (char === delimiter && !inQuote) {
      cells.push(current.trim())
      current = ''
      continue
    }
    current += char
  }
  cells.push(current.trim())
  return cells
}

const detectDelimiter = (line: string) => (line.includes('\t') ? '\t' : ',')

const headerAliases: Record<keyof ScheduleImportRow, string[]> = {
  routeId: ['航线编号', '航线ID', '路线ID', 'routeId', 'route_id'],
  routeName: ['航线名称', '路线名称', 'routeName', 'route_name'],
  scheduleNo: ['航期编号', '航期号', 'scheduleNo', 'schedule_no'],
  departureDate: ['出发日期', 'departureDate', 'departure_date'],
  returnDate: ['返程日期', '返回日期', 'returnDate', 'return_date'],
  bookingDeadline: ['预订截止', '预订截止时间', 'bookingDeadline', 'booking_deadline'],
  salePrice: ['起售价', '价格', '销售价', '成人价', 'salePrice', 'minPrice', 'sale_price'],
  totalSeats: ['总库存', '总席位', '总座位', 'totalSeats', 'inventory', 'total_seats'],
  remainingSeats: ['剩余库存', '剩余席位', '余位', 'remainingSeats', 'stock', 'remaining_seats'],
  onShelf: ['是否上架', '上架', 'onShelf', 'on_shelf'],
  status: ['状态', 'status'],
  serviceConfirmDaysBefore: ['确认提前天数', '客服确认提前天数', 'serviceConfirmDaysBefore']
}

const fallbackHeaderOrder: (keyof ScheduleImportRow)[] = [
  'routeId',
  'scheduleNo',
  'departureDate',
  'returnDate',
  'salePrice',
  'totalSeats',
  'remainingSeats',
  'onShelf',
  'status'
]

const createHeaderIndex = (headers: string[]) =>
  Object.entries(headerAliases).reduce(
    (result, [prop, aliases]) => {
      const index = headers.findIndex((header) =>
        aliases.some((alias) => alias.toLowerCase() === header.trim().toLowerCase())
      )
      if (index >= 0) {
        result[prop as keyof ScheduleImportRow] = index
      }
      return result
    },
    {} as Partial<Record<keyof ScheduleImportRow, number>>
  )

const hasKnownHeader = (headers: string[]) => Object.keys(createHeaderIndex(headers)).length >= 3

const readCell = (
  cells: string[],
  headerIndex: Partial<Record<keyof ScheduleImportRow, number>>,
  prop: keyof ScheduleImportRow
) => {
  const index = headerIndex[prop]
  return index === undefined ? undefined : cells[index]
}

const validateImportRow = (row: ScheduleImportRow) => {
  if (!row.routeId) return '缺少航线编号'
  if (!row.scheduleNo) return '缺少航期编号'
  if (!row.departureDate) return '缺少出发日期'
  if (!row.returnDate) return '缺少返程日期'
  if (row.salePrice <= 0) return '起售价必须大于 0'
  if (row.totalSeats < 0 || row.remainingSeats < 0) return '库存不能为负数'
  if (row.remainingSeats > row.totalSeats) return '剩余库存不能大于总库存'
  return ''
}

export const parseScheduleImportText = (text: string): ScheduleImportResult => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    return { validRows: [], invalidRows: [] }
  }

  const delimiter = detectDelimiter(lines[0])
  const firstCells = splitLine(lines[0], delimiter)
  const hasHeader = hasKnownHeader(firstCells)
  const headerIndex = hasHeader
    ? createHeaderIndex(firstCells)
    : fallbackHeaderOrder.reduce(
        (result, prop, index) => {
          result[prop] = index
          return result
        },
        {} as Partial<Record<keyof ScheduleImportRow, number>>
      )
  const dataLines = hasHeader ? lines.slice(1) : lines
  const firstDataLineNo = hasHeader ? 2 : 1

  return dataLines.reduce(
    (result, line, index) => {
      const cells = splitLine(line, delimiter)
      const row: ScheduleImportRow = {
        routeId: Math.trunc(toNumber(readCell(cells, headerIndex, 'routeId'))),
        scheduleNo: String(readCell(cells, headerIndex, 'scheduleNo') || '').trim(),
        departureDate: normalizeDateText(readCell(cells, headerIndex, 'departureDate')),
        returnDate: normalizeDateText(readCell(cells, headerIndex, 'returnDate')),
        salePrice: yuanToCents(readCell(cells, headerIndex, 'salePrice')),
        totalSeats: Math.trunc(toNumber(readCell(cells, headerIndex, 'totalSeats'))),
        remainingSeats: Math.trunc(toNumber(readCell(cells, headerIndex, 'remainingSeats'))),
        onShelf: normalizeBoolean(readCell(cells, headerIndex, 'onShelf')),
        status: normalizeStatus(readCell(cells, headerIndex, 'status'))
      }
      const routeName = String(readCell(cells, headerIndex, 'routeName') || '').trim()
      const bookingDeadline = String(readCell(cells, headerIndex, 'bookingDeadline') || '').trim()
      const serviceConfirmDaysBefore = readCell(cells, headerIndex, 'serviceConfirmDaysBefore')
      if (routeName) row.routeName = routeName
      if (bookingDeadline) row.bookingDeadline = bookingDeadline
      if (serviceConfirmDaysBefore) {
        row.serviceConfirmDaysBefore = Math.trunc(toNumber(serviceConfirmDaysBefore))
      }
      const reason = validateImportRow(row)
      if (reason) {
        result.invalidRows.push({ lineNo: index + firstDataLineNo, raw: line, reason })
      } else {
        result.validRows.push(row)
      }
      return result
    },
    { validRows: [], invalidRows: [] } as ScheduleImportResult
  )
}

const toScheduleDateRow = (row: ScheduleImportRow): ScheduleDateRow => ({
  ...row,
  id: `${row.routeId}-${row.scheduleNo}-${Date.now().toString(36)}`,
  soldSeats: Math.max(0, row.totalSeats - row.remainingSeats)
})

export const appendScheduleDates = (
  routes: ScheduleRouteGroup[],
  rows: ScheduleImportRow[]
): ScheduleRouteGroup[] => {
  const nextRoutes = cloneScheduleRouteGroups(routes)
  rows.forEach((row) => {
    let route = nextRoutes.find((item) => item.routeId === row.routeId)
    if (!route) {
      route = {
        routeId: row.routeId,
        routeNo: `ROUTE-${row.routeId}`,
        routeName: row.routeName || `未绑定航线 #${row.routeId}`,
        shipName: '-',
        departurePortName: '-',
        destinationName: '-',
        schedules: []
      }
      nextRoutes.push(route)
    }
    route.schedules.push(toScheduleDateRow(row))
  })
  return nextRoutes
}

export const publishRouteSchedules = (
  routes: ScheduleRouteGroup[],
  routeId: number
): ScheduleRouteGroup[] =>
  cloneScheduleRouteGroups(routes).map((route) =>
    route.routeId === routeId
      ? {
          ...route,
          schedules: route.schedules.map((schedule) => ({
            ...schedule,
            onShelf: true,
            status: 0
          }))
        }
      : route
  )

export const buildScheduleSummary = (routes: ScheduleRouteGroup[]): ScheduleSummary => {
  const schedules = routes.flatMap((route) => route.schedules)
  const prices = schedules.map((schedule) => schedule.salePrice).filter((price) => price > 0)
  return {
    routeCount: routes.length,
    scheduleCount: schedules.length,
    onShelfCount: schedules.filter((schedule) => schedule.onShelf).length,
    lowStockCount: schedules.filter(
      (schedule) => schedule.remainingSeats > 0 && schedule.remainingSeats <= LOW_STOCK_THRESHOLD
    ).length,
    totalSeats: schedules.reduce((total, schedule) => total + schedule.totalSeats, 0),
    remainingSeats: schedules.reduce((total, schedule) => total + schedule.remainingSeats, 0),
    minPrice: prices.length ? Math.min(...prices) : 0
  }
}
