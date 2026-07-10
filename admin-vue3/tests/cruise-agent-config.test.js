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
const apiSource = fs.readFileSync(path.join(projectRoot, 'src/api/cruise/index.ts'), 'utf8')
const homeSource = fs.readFileSync(path.join(projectRoot, 'src/views/Home/Index.vue'), 'utf8')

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

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const labelPattern = (label) => new RegExp(`label:\\s*'${escapeRegExp(label)}'`)

test('agent management config is split into the five business modules from the requirement sheet', () => {
  const expectedTitles = [
    ['agentList', '代理商列表'],
    ['agentQrCode', '二维码操作'],
    ['agentCommissionRule', '佣金规则配置'],
    ['agentReconciliation', '对账管理'],
    ['agentSettlement', '结算操作']
  ]

  expectedTitles.forEach(([key, title]) => {
    const block = getConfigBlock(key)
    assert.match(block, new RegExp(`title:\\s*'${title}'`))
  })
})

test('agent submenu pages bind to their dedicated configs instead of duplicating one page', () => {
  const expectedPageKeys = [
    ['src/views/cruise/agent/list/index.vue', 'agentList'],
    ['src/views/cruise/agent/qrcode/index.vue', 'agentQrCode'],
    ['src/views/cruise/agent/commission-rule/index.vue', 'agentCommissionRule'],
    ['src/views/cruise/agent/reconciliation/index.vue', 'agentReconciliation'],
    ['src/views/cruise/agent/settlement/index.vue', 'agentSettlement']
  ]

  expectedPageKeys.forEach(([relativePath, pageKey]) => {
    const source = readView(relativePath)
    assert.match(source, new RegExp(`page-key="${pageKey}"`))
    assert.doesNotMatch(source, /page-key="agent"/)
  })
})

test('agent list hosts qrcode and commission rule actions', () => {
  const labels = {
    qrcode: '生成二维码',
    rule: '配置默认佣金规则',
    modifyCommissionRule: '修改佣金规则',
    reconciliation: '创建对账单',
    exportReconciliation: '导出对账单',
    generateSettlement: '生成结算单',
    addSettlement: '新增结算',
    settlement: '登记结算'
  }

  const listConfig = getConfigBlock('agentList')
  assert.match(listConfig, /operationWidth:\s*420/)
  ;[labels.qrcode, labels.rule].forEach((label) => assert.match(listConfig, labelPattern(label)))
  ;[labels.modifyCommissionRule, labels.reconciliation, labels.settlement].forEach((label) =>
    assert.doesNotMatch(listConfig, labelPattern(label))
  )

  const qrcodeConfig = getConfigBlock('agentQrCode')
  assert.match(qrcodeConfig, labelPattern(labels.qrcode))
  ;[labels.rule, labels.modifyCommissionRule, labels.reconciliation, labels.settlement].forEach(
    (label) => assert.doesNotMatch(qrcodeConfig, labelPattern(label))
  )

  const ruleConfig = getConfigBlock('agentCommissionRule')
  assert.match(ruleConfig, labelPattern(labels.rule))
  ;[labels.qrcode, labels.modifyCommissionRule, labels.reconciliation, labels.settlement].forEach(
    (label) => assert.doesNotMatch(ruleConfig, labelPattern(label))
  )

  const reconciliationConfig = getConfigBlock('agentReconciliation')
  assert.match(reconciliationConfig, labelPattern(labels.modifyCommissionRule))
  assert.match(reconciliationConfig, /label:\s*'总订单金额'[\s\S]{0,80}prop:\s*'totalOrderAmount'/)
  assert.match(reconciliationConfig, /label:\s*'总佣金金额'[\s\S]{0,80}prop:\s*'totalCommissionAmount'/)
  assert.match(reconciliationConfig, /prop:\s*'orderTypeLabel'[\s\S]{0,80}label:\s*'订单类型'/)
  assert.match(reconciliationConfig, /prop:\s*'cabinNameSnapshot'[\s\S]{0,80}label:\s*'仓型名称'/)
  assert.match(reconciliationConfig, /prop:\s*'commissionRuleMode'[\s\S]{0,360}defaultValue:\s*'DEFAULT'/)
  assert.match(reconciliationConfig, /使用代理商默认佣金规则/)
  assert.match(reconciliationConfig, /自定义本次佣金规则/)
  assert.match(reconciliationConfig, /prop:\s*'percentCommissionValue'/)
  assert.match(reconciliationConfig, /prop:\s*'fixedCommissionValue'/)
  assert.match(reconciliationConfig, labelPattern(labels.reconciliation))
  assert.match(reconciliationConfig, labelPattern(labels.generateSettlement))
  assert.match(reconciliationConfig, labelPattern(labels.exportReconciliation))
  ;[labels.qrcode, labels.rule, labels.settlement].forEach((label) =>
    assert.doesNotMatch(reconciliationConfig, labelPattern(label))
  )

  const settlementConfig = getConfigBlock('agentSettlement')
  assert.match(settlementConfig, /addButtonText:\s*'新增结算'/)
  assert.match(settlementConfig, /getPage:\s*CruiseAgentApi\.getSettlementPage/)
  assert.match(settlementConfig, labelPattern(labels.settlement))
  ;['结算单号', '代理商名称', '代理商编号', '结算时间', '结算金额'].forEach((label) =>
    assert.match(settlementConfig, labelPattern(label))
  )
  assert.match(configSource, /prop:\s*'settlementStatus'[\s\S]{0,120}label:\s*'结算状态'/)
  assert.match(configSource, /UNSETTLED:[\s\S]{0,80}label:\s*'未结算'/)
  assert.doesNotMatch(settlementConfig, labelPattern('默认佣金模式'))
  assert.doesNotMatch(settlementConfig, labelPattern('启动状态'))
  ;[labels.qrcode, labels.rule, labels.modifyCommissionRule, labels.reconciliation].forEach((label) =>
    assert.doesNotMatch(settlementConfig, labelPattern(label))
  )
})

test('qrcode action generates one agent-bound code from the selected row', () => {
  const qrcodeConfig = getConfigBlock('agentQrCode')

  assert.doesNotMatch(qrcodeConfig, /fields:\s*\[/)
  assert.match(qrcodeConfig, /prop:\s*'qrcodeUrl'[\s\S]{0,80}type:\s*'image'/)
  assert.match(qrcodeConfig, labelPattern('生成二维码'))
  assert.match(qrcodeConfig, labelPattern('重新生成二维码'))
  assert.match(qrcodeConfig, labelPattern('下载二维码'))
  assert.ok(qrcodeConfig.includes('visible: ({ row }) => !row.qrcodeUrl'))
  assert.ok(qrcodeConfig.includes('visible: ({ row }) => Boolean(row.qrcodeUrl)'))
  assert.ok(qrcodeConfig.includes('api: (row) => generateAgentQrCode(row)'))
  assert.ok(qrcodeConfig.includes('api: (row) => downloadAgentQrCode(row)'))
  assert.ok(configSource.includes("import { toDataURL } from 'qrcode'"))
  assert.ok(configSource.includes('qrcodeUrl = await toDataURL(pagePath'))
  assert.ok(configSource.includes('agentId: row.id'))
  assert.ok(
    configSource.includes('const pagePath = `/pages/cruise/home?agentId=${row.id}&scene=${scene}`')
  )
  assert.ok(apiSource.includes('qrcodeUrl: data.qrcodeUrl'))
})

test('commission rule form uses backend commission type constants', () => {
  assert.match(configSource, /label:\s*'固定金额（元）'[\s\S]{0,80}value:\s*'FIXED_AMOUNT'/)
  assert.match(configSource, /label:\s*'比例（百分比）'[\s\S]{0,80}value:\s*'PERCENT'/)
  assert.match(configSource, /prop:\s*'percentCommissionValue'[\s\S]{0,80}label:\s*'比例值\(%\)'/)
  assert.match(configSource, /prop:\s*'fixedCommissionValue'[\s\S]{0,100}label:\s*'固定值\(元\)'/)
  assert.doesNotMatch(configSource, /label:\s*'佣金值（固定金额填元，比例填%）'/)
  assert.doesNotMatch(configSource, /value:\s*'FIXED'(?!_AMOUNT)/)
  assert.doesNotMatch(configSource, /value:\s*'RATE'/)
})

test('agent management is exposed as a parent menu with merged list actions', () => {
  assert.match(routerSource, /path:\s*'agent'[\s\S]{0,220}name:\s*'CruiseAgentManagement'/)
  assert.match(routerSource, /redirect:\s*'\/cruise\/agent\/list'/)
  assert.match(
    routerSource,
    /meta:\s*\{[\s\S]{0,120}title:\s*'代理商管理'[\s\S]{0,120}alwaysShow:\s*true/
  )

  const expectedSubmenus = [
    ['list', 'CruiseAgentList', '代理商列表', '@/views/cruise/agent/list/index.vue'],
    [
      'reconciliation',
      'CruiseAgentReconciliation',
      '对账管理',
      '@/views/cruise/agent/reconciliation/index.vue'
    ],
    ['settlement', 'CruiseAgentSettlement', '结算操作', '@/views/cruise/agent/settlement/index.vue']
  ]

  expectedSubmenus.forEach(([pathValue, routeName, title, importPath]) => {
    assert.match(routerSource, new RegExp(`path:\\s*'${pathValue}'`))
    assert.match(routerSource, new RegExp(`name:\\s*'${routeName}'`))
    assert.match(routerSource, new RegExp(`title:\\s*'${title}'`))
    assert.ok(routerSource.includes(importPath), `${importPath} should be imported by the route`)
  })

  assert.doesNotMatch(routerSource, /path:\s*'qrcode'/)
  assert.doesNotMatch(routerSource, /path:\s*'commission-rule'/)
})

test('home shortcut enters the agent list submenu after the split', () => {
  assert.match(homeSource, /name:\s*'代理商管理'[\s\S]{0,160}url:\s*'\/cruise\/agent\/list'/)
})
