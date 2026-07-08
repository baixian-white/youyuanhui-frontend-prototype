import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8')

test('mall cruise api can switch between demo mock data and backend request mode', async () => {
  const apiSource = await readSource('../sheep/api/cruise/index.js')
  const configSource = await readSource('../sheep/config/cruise.js')
  const mockDataSource = await readSource('../sheep/api/cruise/mockData.js')

  assert.match(apiSource, /@\/sheep\/request/, 'backend mode should keep the request client')
  assert.match(apiSource, /@\/sheep\/config\/cruise/, 'data mode should be driven by cruise config')
  assert.match(apiSource, /from ['"]\.\/mockData['"]/, 'demo mode should use JS mockData module')
  assert.doesNotMatch(mockDataSource, /mockData\.json/, 'mock data should live in mockData.js for prototype display')
  assert.match(apiSource, /CRUISE_DATA_MODE_STORAGE_KEY/)
  assert.match(apiSource, /CRUISE_DATA_MODE_CONFIG/)
  assert.match(configSource, /SHOPRO_CRUISE_DATA_MODE/)
  assert.match(configSource, /SHOPRO_CRUISE_MODE_SWITCH_ENABLED/)
  assert.match(configSource, /defaultMode/)
  assert.match(configSource, /allowRuntimeSwitch/)
  assert.match(apiSource, /getDataMode/)
  assert.match(apiSource, /setDataMode/)
  assert.match(apiSource, /isModeSwitchEnabled/)
  assert.match(apiSource, /isMockEnabled/)
  assert.match(apiSource, /request\s*\(/, 'backend APIs should still call request(config)')
})

test('mall cruise home exposes a demo/backend config switch', async () => {
  const source = await readSource('../pages/cruise/home.vue')

  assert.match(source, /演示模式/)
  assert.match(source, /后端模式/)
  assert.match(source, /switch/)
  assert.match(source, /backendModeEnabled/)
  assert.match(source, /CruiseApi\.isModeSwitchEnabled/)
  assert.match(source, /toggleDataMode/)
  assert.match(source, /CruiseApi\.setUseMock/)
})