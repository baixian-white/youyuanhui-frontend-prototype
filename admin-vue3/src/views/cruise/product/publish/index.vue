<template>
  <ContentWrap>
    <div class="publish-header">
      <div>
        <h2>发布管理</h2>
        <p>航线、航期、舱型关联生成产品，统一维护销售价、划线价和库存。</p>
      </div>
      <el-tag type="warning" effect="plain">前端先行</el-tag>
    </div>

    <div class="publish-flow">
      <div
        v-for="step in flowSteps"
        :key="step.key"
        :class="['flow-step', { 'is-active': step.active, 'is-done': step.done }]"
      >
        <div class="flow-step-index">{{ step.index }}</div>
        <div>
          <div class="flow-step-title">{{ step.title }}</div>
          <div class="flow-step-value">{{ step.value }}</div>
        </div>
      </div>
    </div>

    <el-form :inline="true" label-width="88px" class="publish-cascade-form">
      <el-form-item label="航线">
        <el-select
          v-model="selectedRouteId"
          :loading="routeLoading"
          clearable
          filterable
          class="cascade-select"
          placeholder="请选择航线"
        >
          <el-option
            v-for="route in routes"
            :key="String(route.id)"
            :label="route.routeName || route.name"
            :value="route.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="航期">
        <el-select
          v-model="selectedScheduleId"
          :loading="scheduleLoading"
          :disabled="!selectedRouteId"
          clearable
          filterable
          class="cascade-select"
          placeholder="请选择航期"
        >
          <el-option
            v-for="schedule in availableSchedules"
            :key="String(schedule.id)"
            :label="formatScheduleOption(schedule)"
            :value="schedule.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          :disabled="!canGenerateRows"
          @click="syncPublishRowsFromSelectedCabins"
        >
          <Icon icon="ep:plus" class="mr-5px" />
          生成产品
        </el-button>
        <el-button @click="resetCascade">
          <Icon icon="ep:refresh" class="mr-5px" />
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <div v-if="selectedScheduleId" v-loading="cabinLoading" class="cabin-picker">
      <div class="cabin-picker-header">
        <div>
          <strong>选择舱型</strong>
          <span>{{ cabinPickerSubtitle }}</span>
        </div>
        <div class="cabin-picker-actions">
          <el-button
            link
            type="primary"
            :disabled="!availableCabins.length"
            @click="selectAllCabins"
          >
            全选
          </el-button>
          <el-button link :disabled="!selectedCabinIds.length" @click="clearSelectedCabins">
            清空
          </el-button>
        </div>
      </div>

      <div v-if="availableCabins.length" class="cabin-card-grid">
        <div
          v-for="cabin in availableCabins"
          :key="String(cabin.id)"
          :class="['cabin-card', { 'is-selected': isCabinSelected(cabin.id) }]"
          role="checkbox"
          :aria-checked="isCabinSelected(cabin.id)"
          tabindex="0"
          @click="toggleCabinSelection(cabin.id)"
          @keydown.enter.prevent="toggleCabinSelection(cabin.id)"
          @keydown.space.prevent="toggleCabinSelection(cabin.id)"
        >
          <div class="cabin-card-title">
            <div>
              <strong>{{ getCabinName(cabin) }}</strong>
              <span>{{ getCabinProductUniqueId(cabin) }}</span>
            </div>
            <el-checkbox
              class="cabin-card-check"
              :model-value="isCabinSelected(cabin.id)"
              @click.stop
              @change="toggleCabinSelection(cabin.id)"
            />
          </div>
          <div class="cabin-card-meta">
            <span>销售价 {{ formatCabinPrice(cabin.salePrice) }}</span>
            <span>库存 {{ getCabinStockText(cabin) }}</span>
            <el-tag
              size="small"
              :type="isCabinPublished(cabin) ? 'success' : 'info'"
              effect="plain"
            >
              {{ isCabinPublished(cabin) ? '已发布' : '未发布' }}
            </el-tag>
          </div>
        </div>
      </div>

      <el-empty v-else :image-size="72" description="当前航期暂无舱型" />
    </div>
  </ContentWrap>

  <ContentWrap>
    <div class="publish-toolbar">
      <div class="toolbar-title">
        <strong>批量设置</strong>
        <span>{{ batchTargetText }}</span>
      </div>
      <el-form :inline="true" label-width="84px" class="batch-form">
        <el-form-item label="销售价">
          <el-input-number
            v-model="batchForm.salePrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item label="差价规则">
          <el-segmented v-model="batchForm.priceRuleMode" :options="priceRuleOptions" />
        </el-form-item>
        <el-form-item v-if="batchForm.priceRuleMode === 'FIXED_DIFF'" label="固定差价">
          <el-input-number
            v-model="batchForm.singleRoomDiffPrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item v-else label="比例差价(%)">
          <div class="percent-input">
            <el-input-number
              v-model="batchForm.percentDiff"
              :min="0"
              :precision="2"
              :step="1"
              controls-position="right"
              class="percent-number"
            />
            <span class="percent-symbol">%</span>
          </div>
        </el-form-item>
        <el-form-item label="总库存">
          <el-input-number
            v-model="batchForm.totalSeats"
            :min="0"
            :step="1"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item label="可售库存">
          <el-input-number
            v-model="batchForm.remainingSeats"
            :min="0"
            :step="1"
            controls-position="right"
            class="batch-number"
          />
        </el-form-item>
        <el-form-item label="发布">
          <el-switch v-model="batchForm.onShelf" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" plain :disabled="!publishRows.length" @click="applyBatch">
            <Icon icon="ep:operation" class="mr-5px" />
            批量设置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="publish-summary">
      <div v-for="item in summaryItems" :key="item.label" class="summary-item">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </div>

    <el-table
      v-if="publishRows.length"
      v-loading="saveLoading"
      :data="publishRows"
      row-key="scheduleCabinId"
      border
      class="publish-table"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="46" fixed="left" />
      <el-table-column label="产品" min-width="320" fixed="left">
        <template #default="{ row }">
          <div class="product-cell">
            <el-input v-model="row.productName" maxlength="80" show-word-limit />
            <span>{{ row.productUniqueId }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="航期/舱型" min-width="220">
        <template #default="{ row }">
          <div class="relation-cell">
            <strong>{{ row.scheduleNo }}</strong>
            <span>{{ row.departureDate || '-' }} / {{ row.cabinName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="销售价(元)" width="150">
        <template #default="{ row }">
          <el-input-number
            v-model="row.salePrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="table-number"
            @change="refreshMarketPrice(row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="差价规则" width="140">
        <template #default="{ row }">
          <el-select v-model="row.priceRuleMode" class="!w-full" @change="refreshMarketPrice(row)">
            <el-option label="固定差价" value="FIXED_DIFF" />
            <el-option label="比例差价" value="PERCENT_DIFF" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="差价" width="150">
        <template #default="{ row }">
          <el-input-number
            v-if="row.priceRuleMode === 'FIXED_DIFF'"
            v-model="row.singleRoomDiffPrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="table-number"
            @change="refreshMarketPrice(row)"
          />
          <div v-else class="percent-input">
            <el-input-number
              v-model="row.percentDiff"
              :min="0"
              :precision="2"
              :step="1"
              controls-position="right"
              class="percent-number"
              @change="refreshMarketPrice(row)"
            />
            <span class="percent-symbol">%</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="划线价(元)" width="140">
        <template #default="{ row }">
          <el-input-number
            v-model="row.marketPrice"
            disabled
            :precision="2"
            controls-position="right"
            class="table-number"
          />
        </template>
      </el-table-column>
      <el-table-column label="总库存" width="120">
        <template #default="{ row }">
          <el-input-number
            v-model="row.totalSeats"
            :min="0"
            :step="1"
            controls-position="right"
            class="stock-number"
            @change="normalizeStock(row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="可售库存" width="120">
        <template #default="{ row }">
          <el-input-number
            v-model="row.remainingSeats"
            :min="0"
            :max="row.totalSeats"
            :step="1"
            controls-position="right"
            class="stock-number"
            @change="normalizeStock(row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="发布" width="96" align="center">
        <template #default="{ row }">
          <el-switch v-model="row.onShelf" />
        </template>
      </el-table-column>
      <el-table-column label="库存状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="row.remainingSeats > 0 ? 'success' : 'info'" effect="plain">
            {{ row.remainingSeats > 0 ? '可售' : '售罄' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right" align="center">
        <template #default="{ row }">
          <el-button link type="danger" @click="removePublishRow(row.scheduleCabinId)"
            >移除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-else description="请选择航线、航期和舱型" />

    <div class="publish-actions">
      <el-button :disabled="!publishRows.length" @click="syncPublishRowsFromSelectedCabins">
        <Icon icon="ep:refresh-right" class="mr-5px" />
        重新生成
      </el-button>
      <el-button
        type="primary"
        :loading="saveLoading"
        :disabled="!publishRows.length"
        @click="savePublishRows"
      >
        <Icon icon="ep:check" class="mr-5px" />
        保存发布
      </el-button>
    </div>
  </ContentWrap>
</template>

<script setup lang="ts">
import { CruiseRouteApi, CruiseScheduleApi, CruiseScheduleCabinApi } from '@/api/cruise'
import { buildProductPublishSubmitData, calculateMarketPriceYuan } from '../../config'

defineOptions({ name: 'CruiseProductPublish' })

type PriceRuleMode = 'FIXED_DIFF' | 'PERCENT_DIFF'

interface PublishRow {
  id: number | string
  routeId: number | string
  scheduleId: number | string
  scheduleCabinId: number | string
  productUniqueId: string
  productName: string
  routeName: string
  scheduleNo: string
  departureDate?: string
  returnDate?: string
  cabinName: string
  cabinNameSnapshot: string
  salePrice?: number
  marketPrice?: number
  priceRuleMode: PriceRuleMode
  singleRoomDiffPrice?: number
  percentDiff?: number
  totalSeats: number
  remainingSeats: number
  onShelf: boolean
  status: number | string
}

const message = useMessage()
const routes = ref<Record<string, any>[]>([])
const availableSchedules = ref<Record<string, any>[]>([])
const availableCabins = ref<Record<string, any>[]>([])
const selectedRouteId = ref<number | string>()
const selectedScheduleId = ref<number | string>()
const selectedCabinIds = ref<Array<number | string>>([])
const publishRows = ref<PublishRow[]>([])
const selectedTableRows = ref<PublishRow[]>([])
const routeLoading = ref(false)
const scheduleLoading = ref(false)
const cabinLoading = ref(false)
const saveLoading = ref(false)

const priceRuleOptions = [
  { label: '固定差价', value: 'FIXED_DIFF' },
  { label: '比例差价', value: 'PERCENT_DIFF' }
]

const batchForm = reactive<{
  salePrice?: number
  priceRuleMode: PriceRuleMode
  singleRoomDiffPrice?: number
  percentDiff?: number
  totalSeats?: number
  remainingSeats?: number
  onShelf: boolean
}>({
  priceRuleMode: 'FIXED_DIFF',
  onShelf: true
})

const canGenerateRows = computed(() =>
  Boolean(selectedRouteId.value && selectedScheduleId.value && selectedCabinIds.value.length)
)

const currentRoute = computed(() =>
  routes.value.find((item) => String(item.id) === String(selectedRouteId.value))
)
const currentSchedule = computed(() =>
  availableSchedules.value.find((item) => String(item.id) === String(selectedScheduleId.value))
)
const cabinPickerSubtitle = computed(() => {
  if (!availableCabins.value.length) return '当前航期暂无舱型'
  return `已选 ${selectedCabinIds.value.length} / 共 ${availableCabins.value.length} 个舱型`
})

const flowSteps = computed(() => [
  {
    key: 'route',
    index: 1,
    title: '选择航线',
    value: currentRoute.value?.routeName || currentRoute.value?.name || '未选择',
    active: Boolean(selectedRouteId.value),
    done: Boolean(selectedRouteId.value)
  },
  {
    key: 'schedule',
    index: 2,
    title: '选择航期',
    value: currentSchedule.value ? formatScheduleOption(currentSchedule.value) : '未选择',
    active: Boolean(selectedScheduleId.value),
    done: Boolean(selectedScheduleId.value)
  },
  {
    key: 'cabin',
    index: 3,
    title: '选择舱型',
    value: `${selectedCabinIds.value.length} 个舱型`,
    active: Boolean(selectedCabinIds.value.length),
    done: Boolean(publishRows.value.length)
  }
])

const batchTargetText = computed(() =>
  selectedTableRows.value.length
    ? `已选 ${selectedTableRows.value.length} 个产品`
    : `全部 ${publishRows.value.length} 个产品`
)

const summaryItems = computed(() => {
  const totalSeats = publishRows.value.reduce((sum, row) => sum + Number(row.totalSeats || 0), 0)
  const remainingSeats = publishRows.value.reduce(
    (sum, row) => sum + Number(row.remainingSeats || 0),
    0
  )
  const published = publishRows.value.filter((row) => row.onShelf).length
  return [
    { label: '产品数', value: publishRows.value.length },
    { label: '总库存', value: totalSeats },
    { label: '可售库存', value: remainingSeats },
    { label: '已发布', value: published }
  ]
})

const toFiniteNumber = (value: unknown) => {
  if (value === undefined || value === null || value === '') return undefined
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : undefined
}

const centsToYuan = (value: unknown) => {
  const numberValue = toFiniteNumber(value)
  return numberValue === undefined ? undefined : Math.round(numberValue) / 100
}

const toCents = (value: unknown) => {
  const numberValue = toFiniteNumber(value)
  return numberValue === undefined ? undefined : Math.round(numberValue * 100)
}

const buildProductUniqueId = (
  routeId: number | string,
  scheduleId: number | string,
  scheduleCabinId: number | string
) => `${routeId}_${scheduleId}_${scheduleCabinId}`

const formatScheduleOption = (schedule: Record<string, any>) =>
  [schedule.scheduleNo || schedule.scheduleCode, schedule.departureDate, schedule.returnDate]
    .filter(Boolean)
    .join(' / ')

const getCabinName = (cabin: Record<string, any>) =>
  cabin.cabinNameSnapshot || cabin.cabinTypeNameSnapshot || cabin.cabinTypeName || '-'

const getCabinProductUniqueId = (cabin: Record<string, any>) => {
  if (!selectedRouteId.value || !selectedScheduleId.value) return '-'
  return buildProductUniqueId(selectedRouteId.value, selectedScheduleId.value, cabin.id)
}

const formatCabinPrice = (value: unknown) => {
  const price = centsToYuan(value)
  return price === undefined ? '-' : `￥${price.toFixed(2)}`
}

const getCabinStockText = (cabin: Record<string, any>) => {
  const totalSeats = Math.max(0, Math.trunc(Number(cabin.totalSeats || 0)))
  const remainingSeats = Math.max(0, Math.trunc(Number(cabin.remainingSeats || 0)))
  return `${remainingSeats}/${totalSeats}`
}

const isCabinPublished = (cabin: Record<string, any>) => {
  if (typeof cabin.onShelf === 'boolean') return cabin.onShelf
  if (cabin.onShelf !== undefined) return Boolean(cabin.onShelf)
  return String(cabin.status ?? 0) === '0'
}

const isCabinSelected = (cabinId: number | string) =>
  selectedCabinIds.value.some((id) => String(id) === String(cabinId))

const toggleCabinSelection = (cabinId: number | string) => {
  selectedCabinIds.value = isCabinSelected(cabinId)
    ? selectedCabinIds.value.filter((id) => String(id) !== String(cabinId))
    : [...selectedCabinIds.value, cabinId]
}

const selectAllCabins = () => {
  selectedCabinIds.value = availableCabins.value.map((cabin) => cabin.id)
}

const clearSelectedCabins = () => {
  selectedCabinIds.value = []
}

const getRowsFromPage = (data: any) => (Array.isArray(data) ? data : data?.list || [])

const loadRoutes = async () => {
  routeLoading.value = true
  try {
    const data = await CruiseRouteApi.getPage({ pageNo: 1, pageSize: 100 })
    routes.value = getRowsFromPage(data)
  } finally {
    routeLoading.value = false
  }
}

const loadSchedules = async (routeId: number | string) => {
  scheduleLoading.value = true
  try {
    const data = await CruiseScheduleApi.getPage({ pageNo: 1, pageSize: 100, routeId })
    availableSchedules.value = getRowsFromPage(data)
  } finally {
    scheduleLoading.value = false
  }
}

const loadCabins = async (routeId: number | string, scheduleId: number | string) => {
  cabinLoading.value = true
  try {
    const data = await CruiseScheduleCabinApi.getPage({
      pageNo: 1,
      pageSize: 100,
      routeId,
      scheduleId
    })
    availableCabins.value = getRowsFromPage(data)
  } finally {
    cabinLoading.value = false
  }
}

const normalizeStock = (row: PublishRow) => {
  row.totalSeats = Math.max(0, Math.trunc(Number(row.totalSeats || 0)))
  row.remainingSeats = Math.max(0, Math.trunc(Number(row.remainingSeats || 0)))
  if (row.remainingSeats > row.totalSeats) row.remainingSeats = row.totalSeats
}

const refreshMarketPrice = (row: PublishRow) => {
  row.marketPrice = calculateMarketPriceYuan(row)
}

const buildPublishRow = (cabin: Record<string, any>): PublishRow => {
  const routeId = selectedRouteId.value!
  const scheduleId = selectedScheduleId.value!
  const scheduleCabinId = cabin.id
  const existing = publishRows.value.find(
    (row) => String(row.scheduleCabinId) === String(scheduleCabinId)
  )
  const routeName =
    currentRoute.value?.routeName || currentRoute.value?.name || cabin.routeName || '-'
  const schedule = currentSchedule.value || {}
  const scheduleNo =
    schedule.scheduleNo || schedule.scheduleCode || cabin.scheduleNo || cabin.scheduleCode
  const cabinName = getCabinName(cabin)
  const salePrice = existing?.salePrice ?? centsToYuan(cabin.salePrice)
  const priceRuleMode = (existing?.priceRuleMode ||
    cabin.priceRuleMode ||
    'FIXED_DIFF') as PriceRuleMode
  const fixedDiff =
    existing?.singleRoomDiffPrice ??
    centsToYuan(cabin.singleRoomDiffPrice) ??
    centsToYuan(Number(cabin.marketPrice || 0) - Number(cabin.salePrice || 0))
  const percentDiff = existing?.percentDiff ?? cabin.percentDiff
  const productUniqueId = buildProductUniqueId(routeId, scheduleId, scheduleCabinId)
  const row: PublishRow = {
    id: scheduleCabinId,
    routeId,
    scheduleId,
    scheduleCabinId,
    productUniqueId,
    productName:
      existing?.productName ||
      cabin.productName ||
      [routeName, schedule.departureDate || scheduleNo, cabinName].filter(Boolean).join(' / '),
    routeName,
    scheduleNo,
    departureDate: schedule.departureDate || cabin.departureDate,
    returnDate: schedule.returnDate || cabin.returnDate,
    cabinName,
    cabinNameSnapshot: cabinName,
    salePrice,
    marketPrice: existing?.marketPrice ?? centsToYuan(cabin.marketPrice),
    priceRuleMode,
    singleRoomDiffPrice: fixedDiff,
    percentDiff,
    totalSeats: Number(existing?.totalSeats ?? cabin.totalSeats ?? 0),
    remainingSeats: Number(existing?.remainingSeats ?? cabin.remainingSeats ?? 0),
    onShelf: existing?.onShelf ?? Boolean(cabin.onShelf),
    status: existing?.status ?? cabin.status ?? 0
  }
  refreshMarketPrice(row)
  normalizeStock(row)
  return row
}

const syncPublishRowsFromSelectedCabins = () => {
  const selectedCabins = availableCabins.value.filter((cabin) =>
    selectedCabinIds.value.some((id) => String(id) === String(cabin.id))
  )
  publishRows.value = selectedCabins.map(buildPublishRow)
}

const resetCascade = () => {
  selectedRouteId.value = undefined
  selectedScheduleId.value = undefined
  selectedCabinIds.value = []
  availableSchedules.value = []
  availableCabins.value = []
  publishRows.value = []
  selectedTableRows.value = []
}

const handleSelectionChange = (rows: PublishRow[]) => {
  selectedTableRows.value = rows
}

const applyBatch = () => {
  const targetRows = selectedTableRows.value.length ? selectedTableRows.value : publishRows.value
  targetRows.forEach((row) => {
    if (batchForm.salePrice !== undefined) row.salePrice = batchForm.salePrice
    row.priceRuleMode = batchForm.priceRuleMode
    if (batchForm.priceRuleMode === 'FIXED_DIFF') {
      if (batchForm.singleRoomDiffPrice !== undefined) {
        row.singleRoomDiffPrice = batchForm.singleRoomDiffPrice
      }
      row.percentDiff = undefined
    } else {
      if (batchForm.percentDiff !== undefined) row.percentDiff = batchForm.percentDiff
      row.singleRoomDiffPrice = undefined
    }
    if (batchForm.totalSeats !== undefined) row.totalSeats = batchForm.totalSeats
    if (batchForm.remainingSeats !== undefined) row.remainingSeats = batchForm.remainingSeats
    row.onShelf = batchForm.onShelf
    normalizeStock(row)
    refreshMarketPrice(row)
  })
}

const removePublishRow = (scheduleCabinId: number | string) => {
  publishRows.value = publishRows.value.filter(
    (row) => String(row.scheduleCabinId) !== String(scheduleCabinId)
  )
  selectedCabinIds.value = selectedCabinIds.value.filter(
    (id) => String(id) !== String(scheduleCabinId)
  )
}

const validatePublishRows = () => {
  for (const row of publishRows.value) {
    if (!String(row.productName || '').trim()) return '请填写产品名称'
    if (toFiniteNumber(row.salePrice) === undefined) return `${row.productName} 缺少销售价`
    if (
      row.priceRuleMode === 'FIXED_DIFF' &&
      toFiniteNumber(row.singleRoomDiffPrice) === undefined
    ) {
      return `${row.productName} 缺少固定差价`
    }
    if (row.priceRuleMode === 'PERCENT_DIFF' && toFiniteNumber(row.percentDiff) === undefined) {
      return `${row.productName} 缺少比例差价`
    }
    normalizeStock(row)
  }
  return ''
}

const buildSavePayload = (row: PublishRow) => {
  const data = buildProductPublishSubmitData({
    ...row,
    id: row.scheduleCabinId,
    status: row.onShelf ? 0 : 1
  })
  return {
    ...data,
    salePrice: toCents(data.salePrice),
    marketPrice: toCents(data.marketPrice),
    singleRoomDiffPrice:
      row.priceRuleMode === 'FIXED_DIFF' ? toCents(data.singleRoomDiffPrice) : undefined
  }
}

const savePublishRows = async () => {
  const error = validatePublishRows()
  if (error) {
    message.warning(error)
    return
  }

  saveLoading.value = true
  try {
    for (const row of publishRows.value) {
      await CruiseScheduleCabinApi.update(buildSavePayload(row))
    }
    message.success(`已保存 ${publishRows.value.length} 个发布产品`)
  } finally {
    saveLoading.value = false
  }
}

watch(selectedRouteId, async (routeId) => {
  selectedScheduleId.value = undefined
  selectedCabinIds.value = []
  availableSchedules.value = []
  availableCabins.value = []
  publishRows.value = []
  if (routeId) await loadSchedules(routeId)
})

watch(selectedScheduleId, async (scheduleId) => {
  selectedCabinIds.value = []
  availableCabins.value = []
  publishRows.value = []
  if (selectedRouteId.value && scheduleId) await loadCabins(selectedRouteId.value, scheduleId)
})

watch(selectedCabinIds, () => {
  syncPublishRowsFromSelectedCabins()
})

onMounted(loadRoutes)
</script>

<style scoped lang="scss">
.publish-header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 18px;

  h2 {
    margin: 0;
    color: #1f2937;
    font-size: 20px;
    font-weight: 700;
  }

  p {
    margin: 6px 0 0;
    color: #667085;
    font-size: 13px;
  }
}

.publish-flow {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.flow-step {
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 70px;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f8fafc;
  transition:
    border-color 0.2s ease,
    background 0.2s ease;

  &.is-active {
    border-color: #409eff;
    background: #eef6ff;
  }

  &.is-done .flow-step-index {
    color: #fff;
    background: #10b981;
  }
}

.flow-step-index {
  display: grid;
  width: 32px;
  height: 32px;
  color: #475467;
  font-weight: 700;
  background: #e5e7eb;
  border-radius: 50%;
  place-items: center;
}

.flow-step-title {
  color: #101828;
  font-weight: 700;
}

.flow-step-value {
  max-width: 260px;
  margin-top: 4px;
  overflow: hidden;
  color: #667085;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.publish-cascade-form {
  margin-bottom: 2px;
}

.cascade-select {
  width: 260px;
}

.cabin-picker {
  min-height: 126px;
  padding: 14px;
  margin-top: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fbfcfe;
}

.cabin-picker-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;

  strong {
    display: block;
    color: #101828;
    font-size: 14px;
  }

  span {
    display: block;
    margin-top: 4px;
    color: #667085;
    font-size: 12px;
  }
}

.cabin-picker-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.cabin-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}

.cabin-card {
  min-height: 116px;
  padding: 12px;
  cursor: pointer;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #fff;
  outline: none;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;

  &:hover,
  &:focus-visible {
    border-color: #79bbff;
    box-shadow: 0 6px 16px rgb(64 158 255 / 10%);
  }

  &.is-selected {
    border-color: #409eff;
    background: #eef6ff;
    box-shadow: 0 8px 20px rgb(64 158 255 / 14%);
  }
}

.cabin-card-title {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  justify-content: space-between;

  strong {
    display: block;
    color: #101828;
    font-size: 14px;
  }

  span {
    display: block;
    margin-top: 5px;
    color: #667085;
    font-size: 12px;
    word-break: break-all;
  }
}

.cabin-card-check {
  flex: 0 0 auto;
}

.cabin-card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 14px;

  span {
    padding: 3px 8px;
    color: #475467;
    font-size: 12px;
    line-height: 20px;
    background: #f2f4f7;
    border-radius: 6px;
  }
}

.publish-toolbar {
  padding: 14px 14px 0;
  margin-bottom: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fbfcfe;
}

.toolbar-title {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;

  strong {
    color: #101828;
  }

  span {
    color: #667085;
    font-size: 12px;
  }
}

.batch-form {
  margin-bottom: -4px;
}

.batch-number {
  width: 132px;
}

.percent-input {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  width: 132px;
}

.percent-number {
  flex: 1;
  width: 100%;
  min-width: 0;
}

.percent-symbol {
  flex: 0 0 auto;
  color: #475467;
  font-size: 13px;
  font-weight: 600;
}

.publish-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.summary-item {
  padding: 12px 14px;
  border: 1px solid #eaecf0;
  border-radius: 8px;
  background: #fff;

  span {
    display: block;
    color: #667085;
    font-size: 12px;
  }

  strong {
    display: block;
    margin-top: 6px;
    color: #111827;
    font-size: 20px;
  }
}

.publish-table {
  width: 100%;
}

.product-cell,
.relation-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;

  span {
    color: #667085;
    font-size: 12px;
  }
}

.relation-cell strong {
  color: #101828;
}

.table-number {
  width: 128px;
}

.stock-number {
  width: 96px;
}

.publish-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}

@media (max-width: 960px) {
  .publish-header,
  .publish-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .publish-flow,
  .publish-summary {
    grid-template-columns: 1fr;
  }

  .cascade-select,
  .batch-number,
  .percent-input {
    width: 100%;
  }

  .cabin-picker-header,
  .cabin-picker-actions {
    align-items: stretch;
  }

  .cabin-picker-header {
    flex-direction: column;
  }

  .cabin-card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
