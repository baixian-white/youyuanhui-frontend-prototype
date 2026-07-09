<template>
  <ContentWrap>
    <div class="publish-header">
      <div>
        <h2>发布管理</h2>
        <p>已发布产品会直接展示在这里，可继续编辑用户端快照内容。</p>
      </div>
      <el-tag type="warning" effect="plain">用户端快照</el-tag>
    </div>
  </ContentWrap>

  <ContentWrap>
    <div class="publish-workbench">
      <div class="publish-list-head">
        <div>
          <strong>已发布产品</strong>
          <span>新增后复用编辑页填写发布内容</span>
        </div>
        <el-button type="primary" @click="openCreatePublishRow">
          <Icon icon="ep:plus" class="mr-5px" />
          新增发布
        </el-button>
      </div>

      <div class="publish-summary">
        <div v-for="item in summaryItems" :key="item.label" class="summary-item">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </div>
      </div>

      <el-table
        v-if="publishRows.length"
        v-loading="saveLoading || publishedLoading"
        :data="publishRows"
        row-key="scheduleCabinId"
        border
        class="publish-table"
      >
      <el-table-column label="发布产品" min-width="300" fixed="left">
        <template #default="{ row }">
          <div class="product-cell">
            <div class="product-title-line">
              <el-input v-model="row.productName" maxlength="80" show-word-limit />
            </div>
            <div class="product-meta-line">
              <span>{{ row.productUniqueId }}</span>
              <el-tag size="small" :type="isPublishedRow(row) ? 'success' : 'info'" effect="plain">
                {{ publishStateDisplay(row) }}
              </el-tag>
            </div>
            <div v-if="getRowTags(row).length" class="tag-preview">
              <el-tag
                v-for="tag in getRowTags(row)"
                :key="tag"
                size="small"
                type="info"
                effect="plain"
              >
                {{ tag }}
              </el-tag>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="航线快照" min-width="240">
        <template #default="{ row }">
          <div class="relation-cell">
            <strong>{{ row.routeName }}</strong>
            <span>{{ row.routeNo || '-' }} / {{ row.shipName || '-' }}</span>
            <span>{{ row.departurePortName || '-' }} → {{ row.destinationName || '-' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="航期" min-width="210">
        <template #default="{ row }">
          <div class="relation-cell">
            <strong>{{ row.scheduleNo }}</strong>
            <span>{{ row.departureDate || '-' }} 至 {{ row.returnDate || '-' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="舱型" min-width="220">
        <template #default="{ row }">
          <div class="relation-cell">
            <strong>{{ row.cabinNameSnapshot }}</strong>
            <span>{{ row.cabinNo || '-' }}</span>
            <span>大人 {{ row.adultCapacity ?? '-' }} / 小孩 {{ row.childCapacity ?? '-' }}</span>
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
      <el-table-column label="划线价(元)" width="150">
        <template #default="{ row }">
          <el-input-number
            v-model="row.marketPrice"
            :min="0"
            :precision="2"
            :step="100"
            controls-position="right"
            class="table-number"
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
      <el-table-column label="用户端状态" width="136" align="center">
        <template #default="{ row }">
          <el-tag :type="isPublishedRow(row) ? 'success' : 'info'" effect="plain">
            {{ publishStateDisplay(row) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="库存状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="row.remainingSeats > 0 ? 'success' : 'info'" effect="plain">
            {{ row.remainingSeats > 0 ? '可售' : '售罄' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right" align="center">
        <template #default="{ row }">
          <div class="action-cell">
            <el-button link type="primary" @click="editPublishRow(row)">编辑发布内容</el-button>
            <el-button link type="warning" @click="reimportSourceSnapshot(row)">重新导入快照</el-button>
            <el-button link type="danger" @click="removePublishRow(row.scheduleCabinId)">
              移除
            </el-button>
          </div>
        </template>
      </el-table-column>
      </el-table>

      <el-empty v-else description="暂无已发布产品" />

      <div class="publish-actions">
        <el-button @click="loadPublishedRows">
          <Icon icon="ep:refresh-right" class="mr-5px" />
          刷新已发布列表
        </el-button>
        <el-button
          type="primary"
          :loading="saveLoading"
          :disabled="!publishRows.length"
          @click="savePublishRows"
        >
          <Icon icon="ep:check" class="mr-5px" />
          保存并发布
        </el-button>
      </div>
    </div>
  </ContentWrap>

  <el-drawer
    v-model="editorVisible"
    :title="editorTitle"
    size="760px"
    append-to-body
    destroy-on-close
  >
    <el-form v-if="editingRow" label-position="top" class="publish-editor">
      <section v-if="editorMode === 'create'" class="editor-section">
        <div class="editor-section-title">来源选择</div>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="航线">
              <el-select
                v-model="createSourceForm.routeId"
                :loading="routeOptionLoading"
                clearable
                filterable
                class="!w-full"
                placeholder="选择已上架航线"
                @change="handleCreateRouteChange"
              >
                <el-option
                  v-for="route in routeOptions"
                  :key="String(route.id)"
                  :label="getRouteOptionLabel(route)"
                  :value="route.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="航期">
              <el-select
                v-model="createSourceForm.scheduleId"
                :loading="scheduleOptionLoading"
                :disabled="!createSourceForm.routeId"
                clearable
                filterable
                class="!w-full"
                placeholder="选择已上架航期"
                @change="handleCreateScheduleChange"
              >
                <el-option
                  v-for="schedule in scheduleOptions"
                  :key="String(schedule.id)"
                  :label="getScheduleOptionLabel(schedule)"
                  :value="schedule.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="舱型">
              <el-select
                v-model="createSourceForm.cabinId"
                :loading="cabinOptionLoading"
                :disabled="!createSourceForm.scheduleId"
                clearable
                filterable
                class="!w-full"
                placeholder="选择已上架舱型"
                @change="handleCreateCabinChange"
              >
                <el-option
                  v-for="cabin in cabinOptions"
                  :key="String(cabin.id)"
                  :label="getCabinOptionLabel(cabin)"
                  :value="cabin.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">产品展示</div>
        <el-row :gutter="12">
          <el-col :span="24">
            <el-form-item label="产品名称">
              <el-input v-model="editingRow.productName" maxlength="80" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="产品唯一ID">
              <el-input v-model="editingRow.productUniqueId" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="标签">
              <el-input v-model="editingRow.routeTags" placeholder="多个标签用逗号或顿号分隔" />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">航线展示</div>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="航线编号">
              <el-input v-model="editingRow.routeNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航线名称">
              <el-input v-model="editingRow.routeName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮轮名称">
              <el-input v-model="editingRow.shipName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出发港">
              <el-input v-model="editingRow.departurePortName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目的地">
              <el-input v-model="editingRow.destinationName" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="天数">
              <el-input-number
                v-model="editingRow.durationDays"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="晚数">
              <el-input-number
                v-model="editingRow.durationNights"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="航线图片">
              <UploadImgs
                v-model="editingRow.routeImageUrls"
                :limit="8"
                width="118px"
                height="76px"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">邮轮介绍</div>
        <el-row :gutter="12">
          <el-col :span="24">
            <el-form-item label="邮轮图片">
              <UploadImgs
                v-model="editingRow.shipImageUrls"
                :limit="8"
                width="118px"
                height="76px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="邮轮介绍">
              <el-input
                v-model="editingRow.shipDescription"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="邮轮设施">
              <el-input
                v-model="editingRow.shipFacilities"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">航期信息</div>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="航期编号">
              <el-input v-model="editingRow.scheduleNo" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出发日期">
              <el-input v-model="editingRow.departureDate" placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="返程日期">
              <el-input v-model="editingRow.returnDate" placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预订截止">
              <el-input v-model="editingRow.bookingDeadline" placeholder="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提前确认天数">
              <el-input-number
                v-model="editingRow.serviceConfirmDaysBefore"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">舱型信息</div>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="舱型编号">
              <el-input v-model="editingRow.cabinNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="舱型名称">
              <el-input v-model="editingRow.cabinNameSnapshot" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="大人入住人数">
              <el-input-number
                v-model="editingRow.adultCapacity"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="小孩入住人数">
              <el-input-number
                v-model="editingRow.childCapacity"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="舱型图片">
              <UploadImgs
                v-model="editingRow.cabinImageUrls"
                :limit="8"
                width="118px"
                height="76px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="舱型介绍">
              <el-input
                v-model="editingRow.cabinDescription"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">用户端详情内容</div>
        <el-row :gutter="12">
          <el-col :span="24">
            <el-form-item label="行程安排">
              <el-input
                v-model="editingRow.itineraryContent"
                type="textarea"
                :autosize="{ minRows: 4, maxRows: 8 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="费用说明">
              <el-input
                v-model="editingRow.feeDescription"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="预定须知">
              <el-input
                v-model="editingRow.bookingNotice"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>

      <section class="editor-section">
        <div class="editor-section-title">销售与发布</div>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="销售价(元)">
              <el-input-number
                v-model="editingRow.salePrice"
                :min="0"
                :precision="2"
                :step="100"
                controls-position="right"
                class="editor-number"
                @change="refreshMarketPrice(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="划线价(元)">
              <el-input-number
                v-model="editingRow.marketPrice"
                :min="0"
                :precision="2"
                :step="100"
                controls-position="right"
                class="editor-number"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="差价规则">
              <el-select
                v-model="editingRow.priceRuleMode"
                class="!w-full"
                @change="refreshMarketPrice(editingRow)"
              >
                <el-option label="固定差价" value="FIXED_DIFF" />
                <el-option label="比例差价" value="PERCENT_DIFF" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col v-if="editingRow.priceRuleMode === 'FIXED_DIFF'" :span="8">
            <el-form-item label="固定差价(元)">
              <el-input-number
                v-model="editingRow.singleRoomDiffPrice"
                :min="0"
                :precision="2"
                :step="100"
                controls-position="right"
                class="editor-number"
                @change="refreshMarketPrice(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col v-else :span="8">
            <el-form-item label="比例差价(%)">
              <el-input-number
                v-model="editingRow.percentDiff"
                :min="0"
                :precision="2"
                :step="1"
                controls-position="right"
                class="editor-number"
                @change="refreshMarketPrice(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="总库存">
              <el-input-number
                v-model="editingRow.totalSeats"
                :min="0"
                :step="1"
                controls-position="right"
                class="editor-number"
                @change="normalizeStock(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="可售库存">
              <el-input-number
                v-model="editingRow.remainingSeats"
                :min="0"
                :max="editingRow.totalSeats"
                :step="1"
                controls-position="right"
                class="editor-number"
                @change="normalizeStock(editingRow)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="用户端展示">
              <el-switch v-model="editingRow.onShelf" active-text="上架" inactive-text="下架" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="发布备注">
              <el-input
                v-model="editingRow.publishRemark"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 4 }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </section>
    </el-form>

    <template #footer>
      <el-button @click="editorVisible = false">关闭</el-button>
      <el-button type="primary" @click="finishEditing">完成</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import {
  CruiseRouteApi,
  CruiseScheduleApi,
  CruiseScheduleCabinApi,
  CruiseShipApi
} from '@/api/cruise'
import { UploadImgs } from '@/components/UploadFile'
import { buildProductPublishSubmitData, calculateMarketPriceYuan } from '../../config'

defineOptions({ name: 'CruiseProductPublish' })

type PriceRuleMode = 'FIXED_DIFF' | 'PERCENT_DIFF'
type PublishStatus = 'PUBLISHED' | 'UNPUBLISHED'

interface PublishRow {
  id: number | string
  routeId: number | string
  scheduleId: number | string
  scheduleCabinId: number | string
  productUniqueId: string
  productName: string
  routeNo?: string
  routeName: string
  routeImageUrl?: string
  routeImageUrls?: string[]
  routeTags?: string
  shipId?: number | string
  shipName?: string
  shipImageUrl?: string
  shipImageUrls?: string[]
  shipDescription?: string
  shipFacilities?: string
  departurePortName?: string
  destinationName?: string
  durationDays?: number
  durationNights?: number
  itineraryContent?: string
  feeDescription?: string
  bookingNotice?: string
  scheduleNo: string
  departureDate?: string
  returnDate?: string
  bookingDeadline?: string
  serviceConfirmDaysBefore?: number
  cabinNo?: string
  cabinName: string
  cabinNameSnapshot: string
  cabinImageUrl?: string
  cabinImageUrls?: string[]
  cabinDescription?: string
  adultCapacity?: number
  childCapacity?: number
  salePrice?: number
  marketPrice?: number
  priceRuleMode: PriceRuleMode
  singleRoomDiffPrice?: number
  percentDiff?: number
  totalSeats: number
  remainingSeats: number
  onShelf: boolean
  publishStatus: PublishStatus
  status: number | string
  publishRemark?: string
  isLocalCreate?: boolean
}

const message = useMessage()
const ships = ref<Record<string, any>[]>([])
const routeOptions = ref<Record<string, any>[]>([])
const scheduleOptions = ref<Record<string, any>[]>([])
const cabinOptions = ref<Record<string, any>[]>([])
const publishRows = ref<PublishRow[]>([])
const routeOptionLoading = ref(false)
const scheduleOptionLoading = ref(false)
const cabinOptionLoading = ref(false)
const publishedLoading = ref(false)
const saveLoading = ref(false)
const editorVisible = ref(false)
const editingRow = ref<PublishRow>()
const editorMode = ref<'create' | 'edit'>('edit')
const createSourceForm = reactive<{
  routeId?: number | string
  scheduleId?: number | string
  cabinId?: number | string
}>({})

const enabledShelfStatusValues = new Set(['0', 'true', 'ENABLE', 'ENABLED', 'ON_SALE', 'LOW_STOCK'])

const isShelfEnabled = (value: unknown) =>
  value === true || enabledShelfStatusValues.has(String(value))

const editorTitle = computed(() =>
  editorMode.value === 'create' ? '新增发布产品' : '编辑发布内容'
)

const summaryItems = computed(() => {
  const totalSeats = publishRows.value.reduce((sum, row) => sum + Number(row.totalSeats || 0), 0)
  const remainingSeats = publishRows.value.reduce(
    (sum, row) => sum + Number(row.remainingSeats || 0),
    0
  )
  const published = publishRows.value.filter(isPublishedRow).length
  return [
    { label: '产品数', value: publishRows.value.length },
    { label: '总库存', value: totalSeats },
    { label: '可售库存', value: remainingSeats },
    { label: '已发布产品', value: published }
  ]
})

const trimText = (value: unknown) => String(value ?? '').trim()

const firstText = (...values: unknown[]) =>
  values.map(trimText).find((value) => value && value !== '-') || ''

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

const splitTags = (value: unknown) => {
  if (Array.isArray(value)) return value.map(trimText).filter(Boolean)
  return trimText(value)
    .split(/[，,、/|]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

const normalizeTagText = (value: unknown) => splitTags(value).join('，')

const getRowTags = (row: PublishRow) => splitTags(row.routeTags)

const normalizeImageList = (...values: unknown[]) => {
  const images = values.flatMap((value) => {
    if (Array.isArray(value)) return value
    const text = trimText(value)
    if (!text) return []
    if (text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text)
        return Array.isArray(parsed) ? parsed : []
      } catch {
        return []
      }
    }
    return text.split(/[，,]/)
  })
  return Array.from(new Set(images.map(trimText).filter(Boolean)))
}

const getRouteImages = (row: PublishRow) =>
  normalizeImageList(row.routeImageUrls, row.routeImageUrl)

const getShipImages = (row: PublishRow) =>
  normalizeImageList(row.shipImageUrls, row.shipImageUrl)

const getCabinImages = (row: PublishRow) =>
  normalizeImageList(row.cabinImageUrls, row.cabinImageUrl)

const syncRowImages = (row: PublishRow) => {
  row.routeImageUrls = getRouteImages(row)
  row.routeImageUrl = row.routeImageUrls[0] || ''
  row.shipImageUrls = getShipImages(row)
  row.shipImageUrl = row.shipImageUrls[0] || ''
  row.cabinImageUrls = getCabinImages(row)
  row.cabinImageUrl = row.cabinImageUrls[0] || ''
}

const normalizePublishStatus = (value: unknown, fallback = false): PublishStatus => {
  const text = String(value ?? '').toUpperCase()
  if (['PUBLISHED', '已发布'].includes(text)) return 'PUBLISHED'
  if (['UNPUBLISHED', '未发布'].includes(text)) return 'UNPUBLISHED'
  return fallback ? 'PUBLISHED' : 'UNPUBLISHED'
}

const isPublishedSource = (row: Record<string, any>) =>
  normalizePublishStatus(row.publishStatus ?? row.publishState) === 'PUBLISHED'

const isPublishedRow = (row: PublishRow) => row.publishStatus === 'PUBLISHED'

const publishStateDisplay = (row: PublishRow) => (isPublishedRow(row) ? '已发布' : '未发布')

const formatItineraryValue = (value: unknown) => {
  if (Array.isArray(value)) {
    return value
      .map((item, index) => {
        const day = item?.day || item?.dayIndex || index + 1
        const image = firstText(item?.imageUrl, item?.image, item?.pictureUrl)
        const content = firstText(item?.content, item?.text, item?.description)
        return [`第${day}天`, image ? `图片：${image}` : '', content].filter(Boolean).join('\n')
      })
      .filter(Boolean)
      .join('\n\n')
  }
  if (value && typeof value === 'object') {
    return formatItineraryValue((value as Record<string, any>).days || [])
  }
  return trimText(value)
}

const parseRouteDetailContent = (value: unknown) => {
  const result = {
    itineraryContent: '',
    feeDescription: '',
    bookingNotice: ''
  }
  const content = trimText(value)
  if (!content) return result
  const headingPattern = /^(行程安排|费用说明|预定须知|预订须知)[:：]\s*(.*)$/gm
  const matches = [...content.matchAll(headingPattern)]
  if (!matches.length) {
    result.itineraryContent = content
    return result
  }

  matches.forEach((match, index) => {
    const prop =
      match[1] === '行程安排'
        ? 'itineraryContent'
        : match[1] === '费用说明'
          ? 'feeDescription'
          : 'bookingNotice'
    const start = (match.index ?? 0) + match[0].length
    const end =
      index + 1 < matches.length ? (matches[index + 1].index ?? content.length) : content.length
    result[prop] = [trimText(match[2]), content.slice(start, end).trim()].filter(Boolean).join('\n')
  })
  return result
}

const buildProductUniqueId = (
  routeId: number | string,
  scheduleId: number | string,
  scheduleCabinId: number | string
) => `${routeId}_${scheduleId}_${scheduleCabinId}`

const getRouteOptionLabel = (route: Record<string, any>) =>
  firstText(route.routeName, route.name, route.routeNameSnapshot, route.routeNo, route.id)

const getScheduleOptionLabel = (schedule: Record<string, any>) =>
  [
    firstText(schedule.scheduleNo, schedule.scheduleCode, schedule.id),
    schedule.departureDate,
    schedule.returnDate
  ]
    .filter(Boolean)
    .join(' / ')

const getCabinOptionLabel = (cabin: Record<string, any>) =>
  [getCabinName(cabin), getCabinNo(cabin)].filter(Boolean).join(' / ')

const buildCreatePublishRow = (): PublishRow => {
  const now = Date.now()
  const id = `NEW_${now}`
  return {
    id,
    routeId: '',
    scheduleId: '',
    scheduleCabinId: id,
    productUniqueId: `PUBLISH_${now}`,
    productName: '新增发布产品',
    routeName: '待填写航线',
    scheduleNo: '待填写航期',
    cabinName: '待填写舱型',
    cabinNameSnapshot: '待填写舱型',
    salePrice: 0,
    marketPrice: 0,
    priceRuleMode: 'FIXED_DIFF',
    singleRoomDiffPrice: 0,
    totalSeats: 0,
    remainingSeats: 0,
    onShelf: true,
    publishStatus: 'UNPUBLISHED',
    status: 'ON_SALE',
    isLocalCreate: true
  }
}

const getCabinName = (cabin: Record<string, any>) =>
  firstText(cabin.cabinName, cabin.cabinNameSnapshot, cabin.cabinTypeNameSnapshot, cabin.cabinTypeName) || '-'

const getCabinNo = (cabin: Record<string, any>) =>
  firstText(
    cabin.cabinNo,
    cabin.cabinCode,
    cabin.cabinTypeNo,
    cabin.cabinTypeCode,
    cabin.cabinTypeId,
    cabin.id
  ) || '-'

const getCabinImage = (cabin: Record<string, any>) =>
  normalizeImageList(cabin.cabinImageUrls, cabin.imageUrls, cabin.cabinImageUrl, cabin.imageUrl, cabin.coverImageUrl)[0] ||
  ''

const getRowsFromPage = (data: any) => (Array.isArray(data) ? data : data?.list || [])

const getObjectValue = (value: unknown) =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, any>) : {}

const findShipForRoute = (route: Record<string, any> = {}, cabin: Record<string, any> = {}) => {
  const shipId = firstText(route.shipId, cabin.shipId)
  const shipName = firstText(
    route.shipName,
    route.shipNameSnapshot,
    cabin.shipName,
    cabin.shipNameSnapshot
  )
  return ships.value.find(
    (ship) =>
      (shipId && String(ship.id) === shipId) ||
      (shipName && firstText(ship.name, ship.shipName) === shipName)
  )
}

const buildSourceSnapshot = (cabin: Record<string, any>): Partial<PublishRow> => {
  const route = getObjectValue(cabin.route || cabin.routeInfo || cabin.routeSnapshot)
  const schedule = getObjectValue(cabin.schedule || cabin.scheduleInfo || cabin.scheduleSnapshot)
  const ship = findShipForRoute(route, cabin) || {}
  const detailSections = parseRouteDetailContent(route.detailContent)
  const routeName = firstText(route.routeName, route.name, cabin.routeName, cabin.routeNameSnapshot) || '-'
  const scheduleNo =
    firstText(schedule.scheduleNo, schedule.scheduleCode, cabin.scheduleNo, cabin.scheduleCode) || '-'
  const cabinName = getCabinName(cabin)

  return {
    routeNo: firstText(route.routeNo, route.routeCode, route.code, cabin.routeNo, cabin.routeCode),
    routeName,
    routeImageUrl: normalizeImageList(
      route.routeImageUrls,
      route.imageUrls,
      route.coverImageUrl,
      route.routeImageUrl,
      route.imageUrl,
      cabin.routeImageUrls,
      cabin.routeImageUrl
    )[0],
    routeImageUrls: normalizeImageList(
      route.routeImageUrls,
      route.imageUrls,
      route.coverImageUrl,
      route.routeImageUrl,
      route.imageUrl,
      cabin.routeImageUrls,
      cabin.routeImageUrl
    ),
    routeTags: normalizeTagText(route.routeTags || route.tags || route.tagList || cabin.routeTags),
    shipId: route.shipId || cabin.shipId,
    shipName: firstText(
      ship.shipName,
      ship.name,
      route.shipName,
      route.shipNameSnapshot,
      cabin.shipName,
      cabin.shipNameSnapshot
    ),
    shipImageUrl: firstText(
      ship.coverImageUrl,
      ship.shipImageUrl,
      ship.imageUrl,
      route.shipImageUrl,
      cabin.shipImageUrl
    ),
    shipImageUrls: normalizeImageList(
      ship.shipImageUrls,
      ship.imageUrls,
      ship.coverImageUrl,
      ship.shipImageUrl,
      ship.imageUrl,
      route.shipImageUrls,
      route.shipImageUrl,
      cabin.shipImageUrls,
      cabin.shipImageUrl
    ),
    shipDescription: firstText(ship.description, route.shipDescription, cabin.shipDescription),
    shipFacilities: firstText(ship.facilities, route.shipFacilities, cabin.shipFacilities),
    departurePortName: firstText(
      route.departurePortName,
      route.departurePortNameSnapshot,
      route.departurePort,
      cabin.departurePortName,
      cabin.departurePort
    ),
    destinationName: firstText(route.destinationName, route.destination, cabin.destinationName, cabin.destination),
    durationDays: toFiniteNumber(route.durationDays ?? route.days ?? cabin.durationDays),
    durationNights: toFiniteNumber(route.durationNights ?? route.nights ?? cabin.durationNights),
    itineraryContent:
      formatItineraryValue(route.itineraryContent || route.routeDays || route.itineraryDays) ||
      detailSections.itineraryContent,
    feeDescription: firstText(route.feeDescription, detailSections.feeDescription, cabin.feeDescription),
    bookingNotice: firstText(route.bookingNotice, detailSections.bookingNotice, cabin.bookingNotice),
    scheduleNo,
    departureDate: firstText(schedule.departureDate, cabin.departureDate),
    returnDate: firstText(schedule.returnDate, cabin.returnDate),
    bookingDeadline: firstText(schedule.bookingDeadline, cabin.bookingDeadline),
    serviceConfirmDaysBefore: toFiniteNumber(
      schedule.serviceConfirmDaysBefore ?? cabin.serviceConfirmDaysBefore
    ),
    cabinNo: getCabinNo(cabin),
    cabinName,
    cabinNameSnapshot: cabinName,
    cabinImageUrl: getCabinImage(cabin),
    cabinImageUrls: normalizeImageList(
      cabin.cabinImageUrls,
      cabin.imageUrls,
      cabin.cabinImageUrl,
      cabin.imageUrl,
      cabin.coverImageUrl
    ),
    cabinDescription: firstText(cabin.cabinDescription, cabin.description, cabin.introduction),
    adultCapacity: toFiniteNumber(cabin.adultCapacity ?? cabin.adultCount ?? cabin.adults),
    childCapacity: toFiniteNumber(cabin.childCapacity ?? cabin.childCount ?? cabin.children)
  }
}

const loadShips = async () => {
  const data = await CruiseShipApi.getPage({ pageNo: 1, pageSize: 100 })
  ships.value = getRowsFromPage(data)
}

const loadRouteOptions = async () => {
  routeOptionLoading.value = true
  try {
    const data = await CruiseRouteApi.getPage({ pageNo: 1, pageSize: 100 })
    routeOptions.value = getRowsFromPage(data).filter((row) =>
      isShelfEnabled(row.onShelf ?? row.status)
    )
  } finally {
    routeOptionLoading.value = false
  }
}

const loadScheduleOptions = async (routeId: number | string) => {
  scheduleOptionLoading.value = true
  try {
    const data = await CruiseScheduleApi.getPage({ pageNo: 1, pageSize: 100, routeId })
    scheduleOptions.value = getRowsFromPage(data).filter((row) =>
      isShelfEnabled(row.onShelf ?? row.status)
    )
  } finally {
    scheduleOptionLoading.value = false
  }
}

const loadCabinOptions = async (routeId: number | string, scheduleId: number | string) => {
  cabinOptionLoading.value = true
  try {
    const data = await CruiseScheduleCabinApi.getPage({
      pageNo: 1,
      pageSize: 100,
      routeId,
      scheduleId
    })
    cabinOptions.value = getRowsFromPage(data).filter((row) =>
      isShelfEnabled(row.onShelf ?? row.status)
    )
  } finally {
    cabinOptionLoading.value = false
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

const buildPublishRow = (cabin: Record<string, any>, forceSourceSnapshot = false): PublishRow => {
  const routeId = cabin.routeId ?? cabin.route?.id ?? ''
  const scheduleId = cabin.scheduleId ?? cabin.schedule?.id ?? ''
  const scheduleCabinId = cabin.id
  const existing = publishRows.value.find(
    (row) => String(row.scheduleCabinId) === String(scheduleCabinId)
  )
  const source = buildSourceSnapshot(cabin)
  const keep = <K extends keyof PublishRow>(key: K, fallback: PublishRow[K]) =>
    (forceSourceSnapshot ? fallback : (existing?.[key] ?? cabin[key as string] ?? fallback)) as PublishRow[K]
  const productUniqueId = firstText(
    cabin.productUniqueId,
    buildProductUniqueId(routeId, scheduleId, scheduleCabinId)
  )
  const salePrice = existing?.salePrice ?? centsToYuan(cabin.salePrice)
  const priceRuleMode = (existing?.priceRuleMode ||
    cabin.priceRuleMode ||
    'FIXED_DIFF') as PriceRuleMode
  const fixedDiff =
    existing?.singleRoomDiffPrice ??
    centsToYuan(cabin.singleRoomDiffPrice) ??
    centsToYuan(Number(cabin.marketPrice || 0) - Number(cabin.salePrice || 0))
  const row: PublishRow = {
    id: scheduleCabinId,
    routeId,
    scheduleId,
    scheduleCabinId,
    productUniqueId,
    productName: forceSourceSnapshot
      ? [source.routeName, source.departureDate || source.scheduleNo, source.cabinNameSnapshot]
          .filter(Boolean)
          .join(' / ')
      : existing?.productName ||
        cabin.productName ||
        [source.routeName, source.departureDate || source.scheduleNo, source.cabinNameSnapshot]
          .filter(Boolean)
          .join(' / '),
    routeNo: keep('routeNo', source.routeNo),
    routeName: keep('routeName', source.routeName || '-'),
    routeImageUrl: keep('routeImageUrl', source.routeImageUrl),
    routeImageUrls: keep('routeImageUrls', source.routeImageUrls || []),
    routeTags: keep('routeTags', source.routeTags),
    shipId: keep('shipId', source.shipId),
    shipName: keep('shipName', source.shipName),
    shipImageUrl: keep('shipImageUrl', source.shipImageUrl),
    shipImageUrls: keep('shipImageUrls', source.shipImageUrls || []),
    shipDescription: keep('shipDescription', source.shipDescription),
    shipFacilities: keep('shipFacilities', source.shipFacilities),
    departurePortName: keep('departurePortName', source.departurePortName),
    destinationName: keep('destinationName', source.destinationName),
    durationDays: keep('durationDays', source.durationDays),
    durationNights: keep('durationNights', source.durationNights),
    itineraryContent: keep('itineraryContent', source.itineraryContent),
    feeDescription: keep('feeDescription', source.feeDescription),
    bookingNotice: keep('bookingNotice', source.bookingNotice),
    scheduleNo: keep('scheduleNo', source.scheduleNo || '-'),
    departureDate: keep('departureDate', source.departureDate),
    returnDate: keep('returnDate', source.returnDate),
    bookingDeadline: keep('bookingDeadline', source.bookingDeadline),
    serviceConfirmDaysBefore: keep(
      'serviceConfirmDaysBefore',
      source.serviceConfirmDaysBefore
    ),
    cabinNo: keep('cabinNo', source.cabinNo),
    cabinName: keep('cabinName', source.cabinName || '-'),
    cabinNameSnapshot: keep('cabinNameSnapshot', source.cabinNameSnapshot || '-'),
    cabinImageUrl: keep('cabinImageUrl', source.cabinImageUrl),
    cabinImageUrls: keep('cabinImageUrls', source.cabinImageUrls || []),
    cabinDescription: keep('cabinDescription', source.cabinDescription),
    adultCapacity: keep('adultCapacity', source.adultCapacity),
    childCapacity: keep('childCapacity', source.childCapacity),
    salePrice,
    marketPrice: existing?.marketPrice ?? centsToYuan(cabin.marketPrice),
    priceRuleMode,
    singleRoomDiffPrice: fixedDiff,
    percentDiff: existing?.percentDiff ?? cabin.percentDiff,
    totalSeats: Number(existing?.totalSeats ?? cabin.totalSeats ?? cabin.totalInventory ?? 0),
    remainingSeats: Number(
      existing?.remainingSeats ?? cabin.remainingSeats ?? cabin.availableInventory ?? 0
    ),
    onShelf: existing?.onShelf ?? isShelfEnabled(cabin.onShelf ?? cabin.status),
    publishStatus:
      existing?.publishStatus ??
      normalizePublishStatus(cabin.publishStatus ?? cabin.publishState),
    status: existing?.status ?? cabin.status ?? 'ON_SALE',
    publishRemark: existing?.publishRemark ?? cabin.publishRemark
  }
  if (row.marketPrice === undefined) refreshMarketPrice(row)
  syncRowImages(row)
  normalizeStock(row)
  return row
}

const loadPublishedRows = async () => {
  publishedLoading.value = true
  try {
    const data = await CruiseScheduleCabinApi.getPage({ pageNo: 1, pageSize: 100 })
    const publishedCabins = getRowsFromPage(data).filter(isPublishedSource)
    publishRows.value = publishedCabins.map((cabin) => buildPublishRow(cabin))
  } finally {
    publishedLoading.value = false
  }
}

const resetCreateSourceForm = () => {
  createSourceForm.routeId = undefined
  createSourceForm.scheduleId = undefined
  createSourceForm.cabinId = undefined
  scheduleOptions.value = []
  cabinOptions.value = []
}

const resetCreateRowIdentity = (row: PublishRow) => {
  const now = Date.now()
  row.id = `NEW_${now}`
  row.scheduleCabinId = row.id
  row.productUniqueId = `PUBLISH_${now}`
  row.isLocalCreate = true
}

const getSelectedRoute = () =>
  routeOptions.value.find((route) => String(route.id) === String(createSourceForm.routeId))

const getSelectedSchedule = () =>
  scheduleOptions.value.find(
    (schedule) => String(schedule.id) === String(createSourceForm.scheduleId)
  )

const applySelectedSourceSnapshot = (cabin?: Record<string, any>) => {
  if (!editingRow.value) return
  const row = editingRow.value
  const route = getSelectedRoute()
  const schedule = getSelectedSchedule()
  const sourceRow = buildPublishRow(
    {
      ...row,
      ...(cabin || {}),
      id: cabin?.id ?? row.scheduleCabinId,
      routeId: route?.id ?? row.routeId,
      scheduleId: schedule?.id ?? row.scheduleId,
      route,
      schedule
    },
    true
  )
  Object.assign(row, {
    ...sourceRow,
    publishStatus: 'UNPUBLISHED',
    isLocalCreate: cabin ? false : row.isLocalCreate
  })
}

const handleCreateRouteChange = async (routeId?: number | string) => {
  if (!editingRow.value) return
  resetCreateRowIdentity(editingRow.value)
  createSourceForm.scheduleId = undefined
  createSourceForm.cabinId = undefined
  scheduleOptions.value = []
  cabinOptions.value = []
  editingRow.value.routeId = routeId || ''
  editingRow.value.scheduleId = ''
  editingRow.value.scheduleNo = '待填写航期'
  editingRow.value.departureDate = ''
  editingRow.value.returnDate = ''
  editingRow.value.cabinNo = ''
  editingRow.value.cabinName = '待填写舱型'
  editingRow.value.cabinNameSnapshot = '待填写舱型'
  if (!routeId) {
    editingRow.value.routeNo = ''
    editingRow.value.routeName = '待填写航线'
    editingRow.value.routeImageUrl = ''
    editingRow.value.routeImageUrls = []
    editingRow.value.shipName = ''
    editingRow.value.departurePortName = ''
    editingRow.value.destinationName = ''
    editingRow.value.productName = '新增发布产品'
  }
  if (routeId) {
    applySelectedSourceSnapshot()
    await loadScheduleOptions(routeId)
  }
}

const handleCreateScheduleChange = async (scheduleId?: number | string) => {
  if (!editingRow.value) return
  resetCreateRowIdentity(editingRow.value)
  createSourceForm.cabinId = undefined
  cabinOptions.value = []
  editingRow.value.scheduleId = scheduleId || ''
  if (!scheduleId) {
    editingRow.value.scheduleNo = '待填写航期'
    editingRow.value.departureDate = ''
    editingRow.value.returnDate = ''
  }
  editingRow.value.cabinNo = ''
  editingRow.value.cabinName = '待填写舱型'
  editingRow.value.cabinNameSnapshot = '待填写舱型'
  if (createSourceForm.routeId && scheduleId) {
    applySelectedSourceSnapshot()
    await loadCabinOptions(createSourceForm.routeId, scheduleId)
  }
}

const handleCreateCabinChange = (cabinId?: number | string) => {
  if (!editingRow.value) return
  if (!cabinId) {
    resetCreateRowIdentity(editingRow.value)
    applySelectedSourceSnapshot()
    return
  }
  const cabin = cabinOptions.value.find((item) => String(item.id) === String(cabinId))
  if (cabin) applySelectedSourceSnapshot(cabin)
}

const openCreatePublishRow = async () => {
  const row = buildCreatePublishRow()
  resetCreateSourceForm()
  publishRows.value = [row, ...publishRows.value]
  editPublishRow(row, 'create')
  if (!routeOptions.value.length) await loadRouteOptions()
}

const editPublishRow = (row: PublishRow, mode: 'create' | 'edit' = 'edit') => {
  syncRowImages(row)
  editorMode.value = mode
  editingRow.value = row
  editorVisible.value = true
}

const finishEditing = () => {
  if (editingRow.value) {
    syncRowImages(editingRow.value)
    normalizeStock(editingRow.value)
  }
  editorVisible.value = false
}

const reimportSourceSnapshot = (row: PublishRow) => {
  const sourceRow = buildPublishRow(row, true)
  Object.assign(row, {
    ...sourceRow,
    salePrice: row.salePrice,
    marketPrice: row.marketPrice,
    priceRuleMode: row.priceRuleMode,
    singleRoomDiffPrice: row.singleRoomDiffPrice,
    percentDiff: row.percentDiff,
    totalSeats: row.totalSeats,
    remainingSeats: row.remainingSeats,
    onShelf: row.onShelf,
    publishStatus: row.publishStatus,
    status: row.status,
    publishRemark: row.publishRemark
  })
  message.success('已重新导入来源快照，保存发布后生效')
}

const removePublishRow = (scheduleCabinId: number | string) => {
  publishRows.value = publishRows.value.filter(
    (row) => String(row.scheduleCabinId) !== String(scheduleCabinId)
  )
}

const validatePublishRows = () => {
  for (const row of publishRows.value) {
    if (!trimText(row.productName)) return '请填写产品名称'
    if (!trimText(row.routeName)) return `${row.productName} 缺少航线名称`
    if (!trimText(row.cabinNameSnapshot)) return `${row.productName} 缺少舱型名称`
    if (toFiniteNumber(row.salePrice) === undefined) return `${row.productName} 缺少销售价`
    if (toFiniteNumber(row.marketPrice) === undefined) return `${row.productName} 缺少划线价`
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
  syncRowImages(row)
  const data = buildProductPublishSubmitData({
    ...row,
    id: row.scheduleCabinId,
    publishStatus: 'PUBLISHED',
    status: row.onShelf ? 'ON_SALE' : 'OFF_SALE'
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
      const payload = buildSavePayload(row)
      const savedId = row.isLocalCreate
        ? await CruiseScheduleCabinApi.create(payload)
        : await CruiseScheduleCabinApi.update(payload)
      const nextId =
        savedId && typeof savedId === 'object'
          ? (savedId as Record<string, any>).id
          : savedId
      if (row.isLocalCreate && nextId) {
        row.id = nextId as number | string
        row.scheduleCabinId = nextId as number | string
      }
      row.isLocalCreate = false
      row.publishStatus = 'PUBLISHED'
    }
    message.success(`已保存 ${publishRows.value.length} 个发布产品`)
  } finally {
    saveLoading.value = false
  }
}

onMounted(() => {
  loadShips()
  loadPublishedRows()
})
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

.publish-workbench {
  display: grid;
  gap: 14px;
}

.publish-list-head {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;

  strong {
    display: block;
    color: #101828;
    font-size: 16px;
    line-height: 1.35;
  }

  span {
    display: block;
    margin-top: 3px;
    color: #667085;
    font-size: 12px;
  }
}

.publish-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.summary-item {
  position: relative;
  min-height: 72px;
  padding: 14px 16px;
  overflow: hidden;
  border: 1px solid #eaecf0;
  border-radius: 10px;
  background: #fff;

  &::before {
    position: absolute;
    top: 14px;
    right: 14px;
    width: 7px;
    height: 7px;
    content: '';
    background: #409eff;
    border-radius: 999px;
    opacity: 0.6;
  }

  span {
    display: block;
    color: #667085;
    font-size: 12px;
    font-weight: 600;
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
  overflow: hidden;
  border: 1px solid #e7edf5;
  border-radius: 10px;

  :deep(.el-table__header th) {
    height: 44px;
    color: #475467;
    font-size: 13px;
    font-weight: 700;
    background: #f8fafc !important;
  }

  :deep(.el-table__row) {
    background: #fff;
  }

  :deep(.el-table__body tr:hover > td.el-table__cell) {
    background: #f9fbff;
  }

  :deep(.el-table__expanded-cell) {
    padding: 0;
    background: #f6f8fb;
  }

  :deep(.el-table__expanded-cell:hover) {
    background: #f6f8fb !important;
  }

  :deep(.el-table__cell) {
    padding: 10px 0;
    vertical-align: middle;
  }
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

.product-title-line {
  min-width: 0;

  :deep(.el-input__wrapper) {
    background: #f8fafc;
    box-shadow: 0 0 0 1px #e4e7ed inset;
  }
}

.product-meta-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;

  > span {
    margin: 0;
  }
}

.tag-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.relation-cell strong {
  color: #101828;
  font-size: 14px;
  line-height: 1.35;
}

.table-number {
  width: 126px;
}

.stock-number {
  width: 96px;
}

.action-cell {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 10px;
  line-height: 1.2;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

.publish-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 4px;
}

.publish-editor {
  padding-right: 6px;
}

.editor-section {
  padding: 16px 0 4px;
  border-bottom: 1px solid #eaecf0;

  &:first-child {
    padding-top: 0;
  }
}

.editor-section-title {
  margin-bottom: 12px;
  color: #101828;
  font-size: 15px;
  font-weight: 700;
}

.editor-number {
  width: 100%;
}

@media (max-width: 960px) {
  .publish-header,
  .publish-list-head,
  .publish-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .publish-summary {
    grid-template-columns: 1fr;
  }

}
</style>
