<template>
  <ContentWrap>
    <div class="schedule-header">
      <div>
        <div class="schedule-eyebrow">
          <Icon icon="ep:calendar" />
          前端暂存
        </div>
        <h2>航期管理</h2>
        <p>按航线维护多个出发日期，每个日期独立设置价格、库存、余位和销售状态。</p>
      </div>
      <div class="schedule-actions">
        <el-tag type="info" effect="plain">后端接口待接入</el-tag>
        <el-button @click="resetDraft">
          <Icon icon="ep:refresh-left" class="mr-5px" />
          重置草稿
        </el-button>
        <el-button @click="openImportDialog">
          <Icon icon="ep:upload" class="mr-5px" />
          批量导入
        </el-button>
        <el-button type="primary" @click="addFirstVisibleSchedule">
          <Icon icon="ep:plus" class="mr-5px" />
          新增日期
        </el-button>
      </div>
    </div>

    <el-row :gutter="12" class="schedule-stats">
      <el-col :xs="12" :sm="6">
        <div class="schedule-stat">
          <span>航线数</span>
          <strong>{{ summary.routeCount }}</strong>
        </div>
      </el-col>
      <el-col :xs="12" :sm="6">
        <div class="schedule-stat">
          <span>出发日期</span>
          <strong>{{ summary.scheduleCount }}</strong>
        </div>
      </el-col>
      <el-col :xs="12" :sm="6">
        <div class="schedule-stat">
          <span>已上架</span>
          <strong>{{ summary.onShelfCount }}</strong>
        </div>
      </el-col>
      <el-col :xs="12" :sm="6">
        <div class="schedule-stat">
          <span>最低起售价</span>
          <strong>{{ summary.minPrice ? formatMoney(summary.minPrice) : '-' }}</strong>
        </div>
      </el-col>
    </el-row>

    <el-form :model="queryParams" :inline="true" class="schedule-filter" label-width="88px">
      <el-form-item label="关键词">
        <el-input
          v-model="queryParams.keyword"
          placeholder="航线编号 / 名称 / 邮轮 / 目的地"
          clearable
          class="!w-280px"
        />
      </el-form-item>
      <el-form-item label="出发日期">
        <el-date-picker
          v-model="queryParams.departureRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-260px"
        />
      </el-form-item>
      <el-form-item label="销售状态">
        <el-select v-model="queryParams.shelfState" clearable class="!w-160px">
          <el-option label="已上架" value="on" />
          <el-option label="未上架" value="off" />
          <el-option label="库存紧张" value="low" />
        </el-select>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <div class="route-list">
      <div
        v-for="route in filteredRoutes"
        :key="route.routeId"
        class="route-panel"
      >
        <div class="route-panel__head">
          <div class="route-title">
            <div class="route-name">{{ route.routeName }}</div>
            <div class="route-meta">
              <span>{{ route.routeNo }}</span>
              <span>{{ route.shipName }}</span>
              <span>{{ route.departurePortName }} → {{ route.destinationName }}</span>
            </div>
          </div>
          <div class="route-tools">
            <el-tag effect="plain">{{ route.visibleSchedules.length }} / {{ route.schedules.length }} 个日期</el-tag>
            <el-button link type="primary" @click="addScheduleDate(route.routeId)">
              <Icon icon="ep:plus" class="mr-4px" />
              日期
            </el-button>
            <el-button link type="success" @click="publishAllSchedules(route.routeId)">
              <Icon icon="ep:check" class="mr-4px" />
              全部上架
            </el-button>
          </div>
        </div>

        <el-table
          :data="route.visibleSchedules"
          border
          stripe
          class="schedule-table"
          empty-text="暂无出发日期"
        >
          <el-table-column label="航期编号" min-width="190" fixed>
            <template #default="{ row }">
              <el-input v-model="row.scheduleNo" placeholder="航期编号" />
            </template>
          </el-table-column>
          <el-table-column label="出发日期" width="154">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.departureDate"
                type="date"
                value-format="YYYY-MM-DD"
                class="schedule-date-picker"
              />
            </template>
          </el-table-column>
          <el-table-column label="返程日期" width="154">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.returnDate"
                type="date"
                value-format="YYYY-MM-DD"
                class="schedule-date-picker"
              />
            </template>
          </el-table-column>
          <el-table-column label="起售价(元)" width="150" align="right">
            <template #default="{ row }">
              <el-input-number
                :model-value="getPriceYuan(row)"
                :min="0"
                :precision="2"
                :step="100"
                controls-position="right"
                class="schedule-number"
                @update:model-value="(value) => setPriceYuan(row, value)"
              />
            </template>
          </el-table-column>
          <el-table-column label="总库存" width="128" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.totalSeats"
                :min="0"
                :precision="0"
                controls-position="right"
                class="schedule-number"
                @change="() => normalizeInventory(row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="剩余库存" width="128" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.remainingSeats"
                :min="0"
                :max="row.totalSeats"
                :precision="0"
                controls-position="right"
                class="schedule-number"
                @change="() => normalizeInventory(row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="销售进度" min-width="160">
            <template #default="{ row }">
              <div class="sale-progress">
                <el-progress
                  :percentage="getSoldPercent(row)"
                  :stroke-width="8"
                  :show-text="false"
                />
                <span>{{ row.soldSeats }} / {{ row.totalSeats }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="上架" width="88" align="center">
            <template #default="{ row }">
              <el-switch v-model="row.onShelf" />
            </template>
          </el-table-column>
          <el-table-column label="状态" width="110" align="center">
            <template #default="{ row }">
              <CruiseStatusTag :status="row.status" status-type="common" />
            </template>
          </el-table-column>
          <el-table-column label="预订截止" width="180">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.bookingDeadline"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                class="schedule-datetime-picker"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="132" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="copySchedule(route.routeId, row)">复制</el-button>
              <el-button link type="danger" @click="removeSchedule(route.routeId, row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <el-empty v-if="filteredRoutes.length === 0" description="暂无符合条件的航线" />
  </ContentWrap>

  <el-dialog v-model="importVisible" title="批量导入航期日期" width="960px">
    <div class="import-dialog">
      <div class="import-editor">
        <el-upload
          drag
          accept=".csv,.txt"
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleImportFileChange"
        >
          <Icon icon="ep:upload-filled" class="import-upload-icon" />
          <div class="el-upload__text">上传 CSV / TXT 文件</div>
        </el-upload>
        <div class="import-toolbar">
          <el-button text type="primary" @click="fillImportExample">填入示例</el-button>
          <el-button text type="primary" @click="downloadTemplate">下载模板</el-button>
        </div>
        <el-input
          v-model="importText"
          type="textarea"
          :rows="12"
          placeholder="航线编号,航期编号,出发日期,返程日期,起售价,总库存,剩余库存,是否上架,状态"
        />
      </div>

      <div class="import-preview">
        <div class="preview-title">
          <strong>导入预览</strong>
          <span>{{ importResult.validRows.length }} 条可导入，{{ importResult.invalidRows.length }} 条需修正</span>
        </div>
        <el-table :data="importResult.validRows" height="230" border size="small">
          <el-table-column prop="routeId" label="航线编号" width="92" />
          <el-table-column prop="scheduleNo" label="航期编号" min-width="156" />
          <el-table-column prop="departureDate" label="出发" width="104" />
          <el-table-column prop="returnDate" label="返程" width="104" />
          <el-table-column label="起售价" width="112" align="right">
            <template #default="{ row }">{{ formatMoney(row.salePrice) }}</template>
          </el-table-column>
          <el-table-column prop="totalSeats" label="总库存" width="82" />
          <el-table-column prop="remainingSeats" label="剩余" width="76" />
        </el-table>
        <el-alert
          v-if="importResult.invalidRows.length"
          class="mt-12px"
          type="warning"
          :closable="false"
          show-icon
          title="部分行未通过校验"
        />
        <el-table
          v-if="importResult.invalidRows.length"
          :data="importResult.invalidRows"
          height="140"
          border
          size="small"
          class="mt-8px"
        >
          <el-table-column prop="lineNo" label="行号" width="72" />
          <el-table-column prop="reason" label="原因" width="150" />
          <el-table-column prop="raw" label="原始内容" min-width="220" show-overflow-tooltip />
        </el-table>
      </div>
    </div>
    <template #footer>
      <el-button @click="importVisible = false">取消</el-button>
      <el-button
        type="primary"
        :disabled="importResult.validRows.length === 0"
        @click="confirmImport"
      >
        确认导入
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import CruiseStatusTag from '../components/CruiseStatusTag.vue'
import { formatMoney } from '../utils'
import {
  appendScheduleDates,
  buildScheduleSummary,
  cloneScheduleRouteGroups,
  defaultScheduleRouteGroups,
  parseScheduleImportText,
  publishRouteSchedules,
  scheduleImportExample,
  scheduleImportTemplate,
  type ScheduleDateRow,
  type ScheduleRouteGroup
} from './scheduleData'

defineOptions({ name: 'CruiseSchedule' })

interface ScheduleRouteView extends ScheduleRouteGroup {
  visibleSchedules: ScheduleDateRow[]
}

const message = useMessage()
const routes = ref<ScheduleRouteGroup[]>(cloneScheduleRouteGroups(defaultScheduleRouteGroups))
const queryParams = reactive({
  keyword: '',
  departureRange: [] as string[],
  shelfState: ''
})
const importVisible = ref(false)
const importText = ref(scheduleImportExample)

const isLowStock = (row: ScheduleDateRow) => row.remainingSeats > 0 && row.remainingSeats <= 10

const matchesScheduleFilters = (row: ScheduleDateRow) => {
  const [startDate, endDate] = queryParams.departureRange || []
  if (startDate && row.departureDate < startDate) return false
  if (endDate && row.departureDate > endDate) return false
  if (queryParams.shelfState === 'on') return row.onShelf
  if (queryParams.shelfState === 'off') return !row.onShelf
  if (queryParams.shelfState === 'low') return isLowStock(row)
  return true
}

const matchesRouteKeyword = (route: ScheduleRouteGroup) => {
  const keyword = queryParams.keyword.trim().toLowerCase()
  if (!keyword) return true
  return [
    route.routeNo,
    route.routeName,
    route.shipName,
    route.departurePortName,
    route.destinationName
  ].some((value) => value.toLowerCase().includes(keyword))
}

const hasScheduleFilter = computed(
  () => Boolean(queryParams.shelfState) || Boolean(queryParams.departureRange?.length)
)

const filteredRoutes = computed<ScheduleRouteView[]>(() =>
  routes.value
    .map((route) => ({
      ...route,
      visibleSchedules: route.schedules.filter(matchesScheduleFilters)
    }))
    .filter(
      (route) =>
        matchesRouteKeyword(route) && (route.visibleSchedules.length > 0 || !hasScheduleFilter.value)
    )
)

const summary = computed(() => buildScheduleSummary(routes.value))
const importResult = computed(() => parseScheduleImportText(importText.value))

const findRoute = (routeId: number) => routes.value.find((route) => route.routeId === routeId)

const getPriceYuan = (row: ScheduleDateRow) => Number((row.salePrice / 100).toFixed(2))

const setPriceYuan = (row: ScheduleDateRow, value: number | undefined) => {
  row.salePrice = Math.round(Number(value || 0) * 100)
}

const normalizeInventory = (row: ScheduleDateRow) => {
  row.totalSeats = Math.max(0, Math.trunc(Number(row.totalSeats || 0)))
  row.remainingSeats = Math.min(
    row.totalSeats,
    Math.max(0, Math.trunc(Number(row.remainingSeats || 0)))
  )
  row.soldSeats = Math.max(0, row.totalSeats - row.remainingSeats)
}

const getSoldPercent = (row: ScheduleDateRow) => {
  if (!row.totalSeats) return 0
  return Math.min(100, Math.round((row.soldSeats / row.totalSeats) * 100))
}

const buildDraftSchedule = (route: ScheduleRouteGroup): ScheduleDateRow => ({
  id: `${route.routeId}-draft-${Date.now()}`,
  routeId: route.routeId,
  scheduleNo: `${route.routeNo}-${String(route.schedules.length + 1).padStart(2, '0')}`,
  departureDate: '',
  returnDate: '',
  bookingDeadline: '',
  salePrice: 0,
  totalSeats: 0,
  remainingSeats: 0,
  soldSeats: 0,
  onShelf: false,
  status: 0,
  serviceConfirmDaysBefore: 15
})

const addScheduleDate = (routeId: number) => {
  const route = findRoute(routeId)
  if (!route) return
  route.schedules.push(buildDraftSchedule(route))
}

const addFirstVisibleSchedule = () => {
  const route = filteredRoutes.value[0] || routes.value[0]
  if (!route) return
  addScheduleDate(route.routeId)
}

const copySchedule = (routeId: number, row: ScheduleDateRow) => {
  const route = findRoute(routeId)
  if (!route) return
  route.schedules.push({
    ...row,
    id: `${routeId}-${row.scheduleNo}-copy-${Date.now()}`,
    scheduleNo: `${row.scheduleNo}-COPY`,
    onShelf: false,
    status: 0
  })
}

const removeSchedule = (routeId: number, row: ScheduleDateRow) => {
  const route = findRoute(routeId)
  if (!route) return
  route.schedules = route.schedules.filter((schedule) => schedule.id !== row.id)
}

const openImportDialog = () => {
  importVisible.value = true
}

const fillImportExample = () => {
  importText.value = scheduleImportExample
}

const downloadTemplate = () => {
  const blob = new Blob([`${scheduleImportTemplate}\n`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'cruise-schedule-import-template.csv'
  link.click()
  URL.revokeObjectURL(url)
}

const handleImportFileChange = (uploadFile: { raw?: File }) => {
  if (!uploadFile.raw) return
  const reader = new FileReader()
  reader.onload = () => {
    importText.value = String(reader.result || '')
  }
  reader.readAsText(uploadFile.raw, 'utf-8')
}

const confirmImport = () => {
  const result = importResult.value
  if (result.validRows.length === 0) return
  routes.value = appendScheduleDates(routes.value, result.validRows)
  importVisible.value = false
  message.success(`已导入 ${result.validRows.length} 个出发日期`)
}

const publishAllSchedules = (routeId: number) => {
  const route = findRoute(routeId)
  if (!route) return
  routes.value = publishRouteSchedules(routes.value, routeId)
  message.success(`${route.routeName || '航线'} 已全部上架`)
}

const resetDraft = async () => {
  await message.confirm('确认重置当前航期草稿？')
  routes.value = cloneScheduleRouteGroups(defaultScheduleRouteGroups)
  message.success('航期草稿已重置')
}
</script>

<style scoped lang="scss">
.schedule-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;

  h2 {
    margin: 6px 0 8px;
    font-size: 20px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  p {
    margin: 0;
    color: var(--el-text-color-secondary);
  }
}

.schedule-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--el-color-primary);
  font-size: 13px;
  font-weight: 600;
}

.schedule-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.schedule-stats {
  margin-bottom: 16px;
}

.schedule-stat {
  min-height: 74px;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);

  span {
    display: block;
    color: var(--el-text-color-secondary);
  }

  strong {
    display: block;
    margin-top: 8px;
    font-size: 22px;
    font-weight: 700;
    color: var(--el-text-color-primary);
  }
}

.schedule-filter {
  margin-bottom: -18px;
}

.route-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.route-panel {
  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-fill-color-blank);
}

.route-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-light);
}

.route-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.route-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin-top: 6px;
  color: var(--el-text-color-secondary);
}

.route-tools {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  min-width: 220px;
}

.schedule-table {
  width: 100%;
}

.schedule-date-picker,
.schedule-datetime-picker,
.schedule-number {
  width: 100%;
}

.sale-progress {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 10px;

  span {
    color: var(--el-text-color-secondary);
    white-space: nowrap;
  }
}

.import-dialog {
  display: grid;
  grid-template-columns: minmax(280px, 0.9fr) minmax(360px, 1.1fr);
  gap: 16px;
}

.import-editor {
  min-width: 0;
}

.import-upload-icon {
  display: block;
  margin: 0 auto 8px;
  font-size: 28px;
  color: var(--el-color-primary);
}

.import-toolbar {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin: 8px 0;
}

.import-preview {
  min-width: 0;
}

.preview-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;

  span {
    color: var(--el-text-color-secondary);
  }
}

@media (max-width: 900px) {
  .schedule-header,
  .route-panel__head {
    flex-direction: column;
  }

  .schedule-actions,
  .route-tools {
    justify-content: flex-start;
    min-width: 0;
  }

  .import-dialog {
    grid-template-columns: 1fr;
  }
}
</style>
