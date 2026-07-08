const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')
const readSource = (relativePath) => readFileSync(path.join(projectRoot, relativePath), 'utf8')

test('admin demo mode can complete login without backend auth endpoints', () => {
  const cruiseConfigSource = readSource('src/config/cruise.ts')
  const loginApiSource = readSource('src/api/login/index.ts')
  const loginMockSource = readSource('src/api/login/mock.ts')

  assert.match(cruiseConfigSource, /export const getCruiseDataMode/)
  assert.match(cruiseConfigSource, /export const isCruiseDemoMode/)
  assert.match(loginApiSource, /isCruiseDemoMode/)
  assert.match(loginApiSource, /mockLogin/)
  assert.match(loginApiSource, /mockGetTenantIdByName/)
  assert.match(loginApiSource, /mockGetTenantByWebsite/)
  assert.match(loginApiSource, /mockGetInfo/)
  assert.match(loginMockSource, /accessToken/)
  assert.match(loginMockSource, /refreshToken/)
  assert.match(loginMockSource, /'\*:\*:\*'/)
  assert.match(loginMockSource, /menus:\s*\[\]/)
})

test('admin demo mode skips backend dict bootstrap during prototype login', () => {
  const dictApiSource = readSource('src/api/system/dict/dict.data.ts')

  assert.match(dictApiSource, /isCruiseDemoMode/)
  assert.match(dictApiSource, /return Promise\.resolve\(\[\]\)/)
})

test('admin demo mode mocks login shell bootstrap requests', () => {
  const tenantApiSource = readSource('src/api/system/tenant/index.ts')
  const notifyApiSource = readSource('src/api/system/notify/message/index.ts')
  const loginFormSource = readSource('src/views/Login/components/LoginForm.vue')

  assert.match(tenantApiSource, /isCruiseDemoMode/)
  assert.match(tenantApiSource, /Promise\.resolve\(\[\{ id: 1, name: '游园荟' \}\]\)/)
  assert.match(notifyApiSource, /isCruiseDemoMode/)
  assert.match(notifyApiSource, /getUnreadNotifyMessageList[\s\S]*Promise\.resolve\(\[\]\)/)
  assert.match(notifyApiSource, /getUnreadNotifyMessageCount[\s\S]*Promise\.resolve\(0\)/)
  assert.match(notifyApiSource, /getMyNotifyMessagePage[\s\S]*Promise\.resolve\(\{ list: \[\], total: 0 \}\)/)
  assert.match(loginFormSource, /isCruiseDemoMode\(\) \? '\/cruise\/overview' : '\/'/)
})
test('admin login page exposes the mode switch before authentication', () => {
  const loginFormSource = readSource('src/views/Login/components/LoginForm.vue')

  assert.match(loginFormSource, /getCruiseDataMode/)
  assert.match(loginFormSource, /setCruiseDataMode/)
  assert.match(loginFormSource, /isCruiseModeSwitchEnabled/)
  assert.match(loginFormSource, /演示模式/)
  assert.match(loginFormSource, /后端模式/)
})