const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')
const routerSource = fs.readFileSync(
  path.join(projectRoot, 'src/router/modules/remaining.ts'),
  'utf8'
)

const readSource = (relativePath) =>
  fs.readFileSync(path.join(projectRoot, relativePath), 'utf8')

test('cruise admin exposes the customer management entries from the requirement sheet', () => {
  assert.match(routerSource, /path:\s*'user\/list'[\s\S]*title:\s*'用户列表'/)
  assert.match(
    routerSource,
    /path:\s*'customer-service\/communication-log'[\s\S]*title:\s*'沟通记录'/
  )
})

test('user list page supports member state, bound agent and order history inspection', () => {
  const source = readSource('src/views/cruise/user/list/index.vue')

  for (const copy of [
    '用户列表',
    '手机号',
    '注册时间',
    '会员状态',
    '绑定代理商',
    '用户订单记录',
    '查看订单记录'
  ]) {
    assert.match(source, new RegExp(copy))
  }

  for (const token of ['userRows', 'orderRecords', 'memberStatusOptions', 'boundAgentName']) {
    assert.match(source, new RegExp(token))
  }
})

test('communication log page records content and can query by order or user', () => {
  const source = readSource('src/views/cruise/customer-service/communication-log/index.vue')

  for (const copy of [
    '沟通记录',
    '按订单/用户查询',
    '关联订单',
    '沟通内容',
    '新增沟通记录'
  ]) {
    assert.match(source, new RegExp(copy))
  }

  for (const token of ['communicationRows', 'queryKeyword', 'orderNo', 'userName', 'mobile', 'content']) {
    assert.match(source, new RegExp(token))
  }
})

