import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const loadJavaScriptModule = async (relativePath) => {
  const source = await readFile(new URL(relativePath, import.meta.url), 'utf8')
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
  return import(moduleUrl)
}
test('cruise mock data uses one consistent route schedule cabin graph', async () => {
  const { cruiseMockData } = await loadJavaScriptModule('../sheep/api/cruise/mockData.js')
  const routeIds = new Set(cruiseMockData.routes.map((item) => Number(item.id)))
  const scheduleIds = new Set(cruiseMockData.schedules.map((item) => Number(item.id)))
  const cabinIds = new Set(cruiseMockData.cabins.map((item) => Number(item.id)))
  const passengerIds = new Set(cruiseMockData.passengers.map((item) => Number(item.id)))

  assert.ok(cruiseMockData.routes.length >= 3)
  assert.ok(cruiseMockData.orders.length >= 3)

  for (const schedule of cruiseMockData.schedules) {
    const route = cruiseMockData.routes.find((item) => Number(item.id) === Number(schedule.routeId))
    assert.ok(route, `schedule ${schedule.id} references an existing route`)
    assert.equal(schedule.routeName, route.routeName)
    assert.equal(schedule.shipName, route.shipName)
  }

  for (const cabin of cruiseMockData.cabins) {
    const schedule = cruiseMockData.schedules.find((item) => Number(item.id) === Number(cabin.scheduleId))
    assert.ok(schedule, `cabin ${cabin.id} references an existing schedule`)
    assert.ok(routeIds.has(Number(cabin.routeId)), `cabin ${cabin.id} references an existing route`)
    assert.equal(cabin.routeId, schedule.routeId)
  }

  for (const route of cruiseMockData.routes) {
    assert.deepEqual(
      route.departureDates,
      cruiseMockData.schedules
        .filter((item) => Number(item.routeId) === Number(route.id))
        .map((item) => item.departureDate),
    )
    assert.deepEqual(
      route.scheduleCabins.map((item) => item.id).sort((a, b) => a - b),
      cruiseMockData.cabins
        .filter((item) => Number(item.routeId) === Number(route.id))
        .map((item) => item.id)
        .sort((a, b) => a - b),
    )
  }

  for (const order of cruiseMockData.orders.filter((item) => item.orderType === 'CRUISE_ROUTE')) {
    assert.ok(routeIds.has(Number(order.routeId)), `order ${order.id} references an existing route`)
    assert.ok(scheduleIds.has(Number(order.scheduleId)), `order ${order.id} references an existing schedule`)
    assert.ok(cabinIds.has(Number(order.cabinId)), `order ${order.id} references an existing cabin`)

    const route = cruiseMockData.routes.find((item) => Number(item.id) === Number(order.routeId))
    const schedule = cruiseMockData.schedules.find((item) => Number(item.id) === Number(order.scheduleId))
    const cabin = cruiseMockData.cabins.find((item) => Number(item.id) === Number(order.cabinId))

    assert.equal(order.routeName, route.routeName)
    assert.equal(order.shipName, route.shipName)
    assert.equal(order.departureDate, schedule.departureDate)
    assert.equal(order.returnDate, schedule.returnDate)
    assert.equal(order.scheduleCode, schedule.scheduleCode)
    assert.equal(order.cabinTypeName, cabin.cabinTypeName)
    assert.equal(order.passengerCount, order.passengerIds.length)
    for (const passengerId of order.passengerIds) {
      assert.ok(passengerIds.has(Number(passengerId)), `order ${order.id} passenger ${passengerId} exists`)
    }
  }
})

test('booking page does not keep a second hardcoded route fallback', async () => {
  const source = await readFile(new URL('../pages/cruise/booking.vue', import.meta.url), 'utf8')

  assert.doesNotMatch(source, /routeName:\s*'上海出发日本五晚六日'/)
  assert.doesNotMatch(source, /shipName:\s*'海洋赞礼号'/)
})

test('cruise mock presentation data is localized for Chinese prototype demo', async () => {
  const mockSource = await readFile(new URL('../sheep/api/cruise/mockData.js', import.meta.url), 'utf8')
  const apiSource = await readFile(new URL('../sheep/api/cruise/index.js', import.meta.url), 'utf8')

  for (const phrase of [
    'Shanghai Japan 5 Nights 6 Days',
    'Ocean Gift',
    'Sea View Balcony Twin',
    'Cruise Demo User',
    'Cruise Route Order',
    'Route Booking',
    'Booking Support'
  ]) {
    assert.equal(mockSource.includes(phrase), false, `${phrase} should not appear in mockData.js`)
  }

  for (const phrase of ['Boarding', 'Ship Introduction', 'Please maintain passengers before booking.']) {
    assert.equal(apiSource.includes(phrase), false, `${phrase} should not appear in index.js`)
  }

  assert.match(mockSource, /上海出发日本五晚六日/)
  assert.match(mockSource, /海景阳台双人舱/)
  assert.match(mockSource, /暑期亲子邮轮季/)
  assert.match(apiSource, /登船集合/)
  assert.match(apiSource, /请先维护出行人后再预订/)
})