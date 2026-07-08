const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')
const ts = require(path.join(projectRoot, 'node_modules', 'typescript'))
const configSource = fs.readFileSync(
  path.join(projectRoot, 'src/views/cruise/config.ts'),
  'utf8'
)
const apiSource = fs.readFileSync(path.join(projectRoot, 'src/api/cruise/index.ts'), 'utf8')
const routerSource = fs.readFileSync(
  path.join(projectRoot, 'src/router/modules/remaining.ts'),
  'utf8'
)
const homeSource = fs.readFileSync(path.join(projectRoot, 'src/views/Home/Index.vue'), 'utf8')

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

test('member plan page is presented as member management', () => {
  assert.match(configSource, /memberPlan:\s*\{[\s\S]*title:\s*'会员管理'/)
  assert.doesNotMatch(configSource, /memberPlan:\s*\{[\s\S]*title:\s*'权益套餐配置'/)
  assert.match(
    configSource,
    /subtitle:\s*'[^']*套餐名称[^']*价格[^']*权益内容[^']*有效期[^']*上下架/
  )
  assert.match(configSource, /addButtonText:\s*'新增套餐'/)
  assert.match(configSource, /prop:\s*'name'[\s\S]{0,80}label:\s*'套餐名称'/)
  assert.match(configSource, /prop:\s*'price'[\s\S]{0,100}label:\s*'价格\(元\)'/)
  assert.match(configSource, /prop:\s*'validDays'[\s\S]{0,100}label:\s*'有效期\(天\)'/)
  assert.match(configSource, /prop:\s*'rightsContent'[\s\S]{0,100}label:\s*'权益内容'/)
  assert.match(configSource, /prop:\s*'status'[\s\S]{0,100}label:\s*'上架状态'/)
})

test('member plan page supports multiple package management and shelf control actions', () => {
  assert.match(configSource, /searchFields:\s*\[[\s\S]*label:\s*'套餐名称'/)
  assert.match(configSource, /columns:\s*\[[\s\S]*label:\s*'套餐名称'/)
  assert.match(configSource, /columns:\s*\[[\s\S]*label:\s*'权益内容'/)
  assert.match(configSource, /columns:\s*\[[\s\S]*label:\s*'有效期'/)
  assert.match(configSource, /columns:\s*\[[\s\S]*label:\s*'上架状态'/)
  assert.match(configSource, /label:\s*'上架'[\s\S]*CruiseMemberPlanApi\.updateStatus/)
  assert.match(configSource, /label:\s*'下架'[\s\S]*CruiseMemberPlanApi\.updateStatus/)
  assert.match(apiSource, /CruiseMemberPlanApi\s*=\s*\{[\s\S]*updateStatus:/)
})

test('member benefit package entry is exposed in admin navigation shortcuts', () => {
  assert.match(routerSource, /path:\s*'member\/plan'[\s\S]*title:\s*'会员管理'/)
  assert.doesNotMatch(routerSource, /path:\s*'member\/plan'[\s\S]*title:\s*'权益套餐配置'/)
  assert.match(homeSource, /name:\s*'会员管理'[\s\S]*url:\s*'\/cruise\/member\/plan'/)
  assert.doesNotMatch(homeSource, /name:\s*'权益套餐配置'[\s\S]*url:\s*'\/cruise\/member\/plan'/)
})

test('shelf status labels boolean values as shelf state', () => {
  const { getCruiseStatusMeta } = loadTsModule('src/views/cruise/utils.ts')

  assert.deepEqual(getCruiseStatusMeta(true, 'shelf'), { label: '上架', type: 'success' })
  assert.deepEqual(getCruiseStatusMeta(false, 'shelf'), { label: '下架', type: 'info' })
})
