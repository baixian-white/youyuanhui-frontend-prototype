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
  const localRequire = (id) => {
    if (id.startsWith('.')) {
      return require(path.resolve(path.dirname(filename), id))
    }
    return require(id)
  }

  new Function('require', 'exports', 'module', '__filename', '__dirname', outputText)(
    localRequire,
    mod.exports,
    mod,
    filename,
    path.dirname(filename)
  )
  return mod.exports
}

test('resetCruiseFormData resolves default values from the current row', () => {
  const { resetCruiseFormData } = loadTsModule('src/views/cruise/components/formState.ts')
  const formData = {}

  resetCruiseFormData({
    formData,
    row: { id: 10001, code: 'AGENT-SAMPLE-001' },
    fields: [
      {
        prop: 'scene',
        defaultValue: ({ row }) => `agent_${row.code}_${row.id}`
      }
    ]
  })

  assert.equal(formData.scene, 'agent_AGENT-SAMPLE-001_10001')
})

test('cruise action dialog form reset keeps the selected row available to field defaults', () => {
  const pageSource = fs.readFileSync(
    path.join(projectRoot, 'src/views/cruise/components/CruiseCrudPage.vue'),
    'utf8'
  )

  assert.match(pageSource, /resetCruiseFormData\(\{[\s\S]*row:\s*currentActionRow\.value/)
})

test('generic CRUD page no longer owns schedule cabin price synchronization', () => {
  const pageSource = fs.readFileSync(
    path.join(projectRoot, 'src/views/cruise/components/CruiseCrudPage.vue'),
    'utf8'
  )

  assert.doesNotMatch(pageSource, /syncScheduleCabinMarketPrice/)
  assert.doesNotMatch(pageSource, /calculateCabinMarketPriceYuan\(formData\)/)
  assert.doesNotMatch(pageSource, /formData\.marketPrice\s*=/)
})
