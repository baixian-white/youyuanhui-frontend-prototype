const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')
const readSource = (relativePath) =>
  fs.readFileSync(path.join(projectRoot, relativePath), 'utf8')

const configSource = readSource('src/views/cruise/config.ts')
const routerSource = readSource('src/router/modules/remaining.ts')
const crudSource = readSource('src/views/cruise/components/CruiseCrudPage.vue')
const apiSource = readSource('src/api/cruise/index.ts')

test('home page management exposes four dedicated admin entries from the requirement sheet', () => {
  assert.match(routerSource, /path:\s*'home'[\s\S]*title:\s*'首页管理'/)

  for (const [routePath, title, componentName] of [
    ['banner', 'Banner配置', 'CruiseHomeBanner'],
    ['navigation-target', '页面路径管理', 'CruiseNavigationTarget'],
    ['activity-page', '活动页管理', 'CruiseActivityPage'],
    ['hot-route', '热门航线配置', 'CruiseHotRoute']
  ]) {
    assert.match(routerSource, new RegExp(`path:\\s*'${routePath}'[\\s\\S]*name:\\s*'${componentName}'`))
    assert.match(routerSource, new RegExp(`path:\\s*'${routePath}'[\\s\\S]*title:\\s*'${title}'`))
  }
})

test('banner config requires image, title, target binding, sort and shelf status', () => {
  assert.match(configSource, /homeBanner:\s*\{[\s\S]*title:\s*'Banner配置'/)
  assert.match(configSource, /homeBanner:[\s\S]*subtitle:\s*'[^']*每个 Banner 必须绑定跳转目标/)
  assert.match(configSource, /homeBanner:[\s\S]*api:\s*CruiseBannerApi/)
  assert.match(configSource, /homeBanner:[\s\S]*prop:\s*'imageUrls'[\s\S]*required:\s*true/)
  assert.match(configSource, /homeBanner:[\s\S]*prop:\s*'targetId'[\s\S]*required:\s*true/)
  assert.match(configSource, /homeBanner:[\s\S]*prop:\s*'status'[\s\S]*defaultValue:\s*0/)
  assert.match(configSource, /homeBanner:[\s\S]*prop:\s*'sort'[\s\S]*defaultValue:\s*0/)
})

test('navigation target config is the shared source for banner and activity jumps', () => {
  assert.match(configSource, /navigationTarget:\s*\{[\s\S]*title:\s*'页面路径管理'/)
  assert.match(configSource, /navigationTarget:[\s\S]*subtitle:\s*'[^']*内部页面用相对路径/)
  assert.match(configSource, /navigationTarget:[\s\S]*api:\s*CruiseNavigationTargetApi/)
  assert.match(configSource, /const navigationTargetTypeOptions = \[[\s\S]*label:\s*'航线详情'[\s\S]*value:\s*'ROUTE'/)
  assert.match(configSource, /const navigationTargetTypeOptions = \[[\s\S]*label:\s*'活动页'[\s\S]*value:\s*'ACTIVITY_PAGE'/)
  assert.match(configSource, /const navigationTargetTypeOptions = \[[\s\S]*label:\s*'H5链接'[\s\S]*value:\s*'H5_URL'/)
  assert.match(configSource, /navigationTarget:[\s\S]*options:\s*navigationTargetTypeOptions/)
  assert.match(configSource, /navigationTarget:[\s\S]*remark:[\s\S]*活动页保存后会自动生成/)
  assert.match(configSource, /homeBanner:[\s\S]*optionsApi:\s*loadNavigationTargetOptions/)
})

test('activity page form uses the lightweight publish layout with preview', () => {
  assert.match(crudSource, /isActivityPublishDialog[\s\S]*props\.pageKey === 'activityPage'/)
  assert.match(crudSource, /activity-publish-shell/)
  assert.match(crudSource, /activity-preview-panel/)
  assert.match(crudSource, /activityPreviewImage/)
  assert.match(crudSource, /系统生成路径/)
  assert.match(crudSource, /activityGeneratedPath/)
  assert.match(crudSource, /cruise-field-remark/)
  assert.match(crudSource, /submitButtonText/)
})
test('activity page and hot route configs cover expiry, tags, sorting and route linkage', () => {
  assert.match(configSource, /activityPage:\s*\{[\s\S]*title:\s*'活动页管理'/)
  assert.match(configSource, /activityPage:[\s\S]*subtitle:\s*'[^']*有效时间[^']*过期自动下架[^']*自动生成前台相对路径/)
  assert.match(configSource, /activityPage:[\s\S]*prop:\s*'targetUrl'/)
  assert.match(configSource, /buildActivityPageSubmitData[\s\S]*autoCreateNavigationTarget:\s*true/)
  assert.match(configSource, /activityPage:[\s\S]*prop:\s*'startTime'/)
  assert.match(configSource, /activityPage:[\s\S]*prop:\s*'endTime'/)

  assert.match(configSource, /hotRoute:\s*\{[\s\S]*title:\s*'热门航线配置'/)
  assert.match(configSource, /hotRoute:[\s\S]*prop:\s*'routeId'[\s\S]*optionsApi:\s*loadRouteOptions/)
  assert.match(configSource, /hotRoute:[\s\S]*prop:\s*'tag'[\s\S]*label:\s*'标签'/)
  assert.match(configSource, /const hotRouteTagOptions = \[[\s\S]*label:\s*'推荐'[\s\S]*label:\s*'爆款'[\s\S]*label:\s*'新线'/)
})

test('activity page save auto-generates a navigation target in demo mode', () => {
  assert.match(apiSource, /const ACTIVITY_PAGE_FRONT_PATH = '\/pages\/cruise\/activity'/)
  assert.match(apiSource, /upsertActivityNavigationTarget/)
  assert.match(apiSource, /targetType:\s*'ACTIVITY_PAGE'/)
  assert.match(apiSource, /sourceType:\s*'ACTIVITY_PAGE'/)
  assert.match(apiSource, /autoCreateNavigationTarget:\s*true/)
})

test('hot route cover image can reuse the selected route cover image', () => {
  assert.match(configSource, /interface CruiseOption[\s\S]*meta\?:\s*Record<string,\s*any>/)
  assert.match(configSource, /const loadNameOptions[\s\S]*meta:\s*row/)
  assert.match(crudSource, /showUseRouteCoverButton[\s\S]*props\.pageKey === 'hotRoute'[\s\S]*coverImageUrl/)
  assert.match(crudSource, /selectedRouteCoverImageUrl[\s\S]*meta\?\.coverImageUrl/)
  assert.match(crudSource, /applyRouteCoverImage[\s\S]*formData\.coverImageUrl = selectedRouteCoverImageUrl\.value/)
  assert.match(crudSource, /沿用线路封面图/)
})
