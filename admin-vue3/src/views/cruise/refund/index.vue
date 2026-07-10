<template>
  <ContentWrap>
    <div class="refund-page-head">
      <div>
        <h2>{{ pageTitle }}</h2>
        <p>{{ pageSubtitle }}</p>
      </div>
      <el-tag effect="plain" :type="pageBadgeType">
        {{ pageBadge }}
      </el-tag>
    </div>

    <div class="refund-metrics">
      <div v-for="item in metricItems" :key="item.label" class="metric-item">
        <div class="metric-icon" :class="item.className">
          <Icon :icon="item.icon" />
        </div>
        <div>
          <div class="metric-label">{{ item.label }}</div>
          <div class="metric-value">{{ item.value }}</div>
        </div>
      </div>
    </div>
  </ContentWrap>

  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="84px"
    >
      <el-form-item label="退款单号" prop="refundNo">
        <el-input
          v-model="queryParams.refundNo"
          clearable
          class="!w-220px"
          placeholder="请输入退款单号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="订单号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          clearable
          class="!w-220px"
          placeholder="请输入订单号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="用户ID" prop="userId">
        <el-input-number
          v-model="queryParams.userId"
          :min="1"
          controls-position="right"
          class="!w-160px"
        />
      </el-form-item>
      <el-form-item label="退款类型" prop="refundType">
        <el-select v-model="queryParams.refundType" clearable class="!w-180px" placeholder="全部类型">
          <el-option label="全额退款" value="FULL" />
          <el-option label="部分退款" value="PARTIAL" />
        </el-select>
      </el-form-item>
      <el-form-item label="申请时间" prop="applyTime">
        <el-date-picker
          v-model="queryParams.applyTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />
          重置
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-tabs v-model="queryParams.status" @tab-change="handleStatusTabChange">
      <el-tab-pane
        v-for="item in refundStatusTabs"
        :key="item.value"
        :label="item.label"
        :name="item.value"
      />
    </el-tabs>

    <el-table
      v-loading="loading"
      :data="list"
      border
      stripe
      class="refund-table"
      empty-text="暂无退款申请"
    >
      <el-table-column label="退款单号" prop="refundNo" fixed min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">
            {{ row.refundNo || '-' }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="订单号" prop="orderNo" min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">
            {{ row.orderNo || '-' }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="订单类型" prop="orderType" align="center" width="110">
        <template #default="{ row }">
          <el-tag :type="orderTypeTagType(row.orderType)" effect="plain">
            {{ orderTypeText(row.orderType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="用户信息" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">{{ userInfoText(row) }}</template>
      </el-table-column>
      <el-table-column label="退款类型" prop="refundType" align="center" width="110">
        <template #default="{ row }">{{ refundTypeText(row.refundType) }}</template>
      </el-table-column>
      <el-table-column label="申请金额" prop="amount" align="right" width="130">
        <template #default="{ row }">
          <span class="money-text">{{ formatMoney(row.amount) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请原因" prop="reason" min-width="220" show-overflow-tooltip />
      <el-table-column label="状态" prop="status" align="center" width="130">
        <template #default="{ row }">
          <el-tag :type="statusMeta(row.status).type">
            {{ statusMeta(row.status).label }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="申请时间" prop="applyTime" width="170">
        <template #default="{ row }">{{ formatDate(row.applyTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" :width="refundOperationColumnWidth">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)" v-hasPermi="['cruise:refund:query']">
            详情
          </el-button>
          <el-button
            v-if="showRefundAuditActions"
            link
            type="success"
            :disabled="Number(row.status) !== 10"
            @click="openApprove(row, true)"
            v-hasPermi="['cruise:refund:approve']"
          >
            通过
          </el-button>
          <el-button
            v-if="showRefundAuditActions"
            link
            type="danger"
            :disabled="Number(row.status) !== 10"
            @click="openApprove(row, false)"
            v-hasPermi="['cruise:refund:approve']"
          >
            驳回
          </el-button>
          <el-button
            v-if="showRefundExecuteActions && Number(row.status) === 20"
            link
            type="warning"
            @click="openExecute(row)"
            v-hasPermi="['cruise:refund:execute']"
          >
            退款
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <el-drawer v-model="detailVisible" size="560px" :title="detailTitle">
    <div v-loading="detailLoading" class="refund-detail">
      <div class="detail-status-line">
        <div>
          <div class="detail-no">{{ currentRefund?.refundNo || '-' }}</div>
          <div class="detail-sub">订单 {{ currentRefund?.orderNo || '-' }}</div>
        </div>
        <el-tag :type="statusMeta(currentRefund?.status).type" effect="light">
          {{ statusMeta(currentRefund?.status).label }}
        </el-tag>
      </div>

      <el-descriptions :column="1" border class="mt-16px">
        <el-descriptions-item label="订单类型">
          {{ orderTypeText(currentRefund?.orderType) }}
        </el-descriptions-item>
        <el-descriptions-item label="退款类型">
          {{ refundTypeText(currentRefund?.refundType) }}
        </el-descriptions-item>
        <el-descriptions-item label="用户信息">{{ userInfoText(currentRefund) }}</el-descriptions-item>
        <el-descriptions-item label="支付单ID">
          {{ currentRefund?.paymentOrderId || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="退款金额">
          {{ formatMoney(currentRefund?.amount) }}
        </el-descriptions-item>
        <el-descriptions-item label="退款流水">
          {{ refundFlowNo(currentRefund) }}
        </el-descriptions-item>
        <el-descriptions-item label="申请原因">
          {{ currentRefund?.reason || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="驳回原因">
          {{ currentRefund?.rejectReason || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">
          {{ formatDate(currentRefund?.applyTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="审核时间">
          {{ formatDate(currentRefund?.approveTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="执行时间">
          {{ formatDate(currentRefund?.executeTime) }}
        </el-descriptions-item>
      </el-descriptions>

      <div class="detail-actions">
        <el-button
          v-if="showRefundAuditActions"
          type="success"
          plain
          :disabled="Number(currentRefund?.status) !== 10"
          @click="openApprove(currentRefund, true)"
          v-hasPermi="['cruise:refund:approve']"
        >
          <Icon icon="ep:check" class="mr-5px" />
          审核通过
        </el-button>
        <el-button
          v-if="showRefundAuditActions"
          type="danger"
          plain
          :disabled="Number(currentRefund?.status) !== 10"
          @click="openApprove(currentRefund, false)"
          v-hasPermi="['cruise:refund:approve']"
        >
          <Icon icon="ep:close" class="mr-5px" />
          驳回
        </el-button>
        <el-button
          v-if="showRefundExecuteActions && Number(currentRefund?.status) === 20"
          type="warning"
          plain
          @click="openExecute(currentRefund)"
          v-hasPermi="['cruise:refund:execute']"
        >
          <Icon icon="ep:money" class="mr-5px" />
          执行退款
        </el-button>
      </div>

      <el-timeline class="refund-flow">
        <el-timeline-item
          v-for="item in refundFlow"
          :key="item.label"
          :timestamp="item.time"
          :type="item.type"
        >
          {{ item.label }}
        </el-timeline-item>
      </el-timeline>
    </div>
  </el-drawer>

  <el-dialog v-model="approveDialogVisible" :title="approveForm.approved ? '审核通过' : '驳回退款'" width="560px">
    <el-form ref="approveFormRef" :model="approveForm" :rules="approveRules" label-width="112px">
      <el-form-item label="退款单号">
        <el-input :model-value="actionRefund?.refundNo" disabled />
      </el-form-item>
      <el-form-item label="申请金额">
        <el-input :model-value="formatMoney(actionRefund?.amount)" disabled />
      </el-form-item>
      <el-form-item label="审核结果" prop="approved">
        <el-radio-group v-model="approveForm.approved">
          <el-radio-button :label="true">通过</el-radio-button>
          <el-radio-button :label="false">驳回</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-alert
        v-if="approveForm.approved"
        title="审核结果自动通知用户，部分退款金额不填时默认按申请金额通过。"
        type="info"
        show-icon
        :closable="false"
        class="mb-14px"
      />
      <el-form-item v-if="approveForm.approved" label="部分退款金额" prop="approvedAmountYuan">
        <el-input-number
          v-model="approveForm.approvedAmountYuan"
          :min="0"
          :precision="2"
          :step="100"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item v-if="!approveForm.approved" label="驳回原因" prop="rejectReason">
        <el-input
          v-model="approveForm.rejectReason"
          type="textarea"
          :rows="4"
          placeholder="请输入驳回原因"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="approveDialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="actionLoading" @click="submitApprove">提交</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="executeDialogVisible" title="执行退款" width="580px">
    <el-form ref="executeFormRef" :model="executeForm" label-width="112px">
      <el-form-item label="退款单号">
        <el-input :model-value="actionRefund?.refundNo" disabled />
      </el-form-item>
      <el-form-item label="退款金额">
        <el-input :model-value="formatMoney(actionRefund?.amount)" disabled />
      </el-form-item>
      <el-form-item label="退款方式" prop="refundMethod">
        <el-select v-model="executeForm.refundMethod" class="!w-full">
          <el-option label="微信原路退回" value="WECHAT_ORIGINAL" />
          <el-option label="线下退款登记" value="OFFLINE" />
        </el-select>
      </el-form-item>
      <el-form-item label="退款流水号" prop="requestNo">
        <el-input v-model="executeForm.requestNo" placeholder="可留空，由后端退款适配器生成" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="executeForm.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="executeDialogVisible = false">取消</el-button>
      <el-button type="warning" :loading="actionLoading" @click="submitExecute">执行退款</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { FormInstance, FormRules } from 'element-plus'
import { CruiseRefundApi } from '@/api/cruise'

defineOptions({ name: 'CruiseRefund' })

type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'
type StatusMeta = { label: string; type: TagType }
type Row = Record<string, any>

const message = useMessage()
const route = useRoute()
type RefundPageMode = 'audit'
type RefundActionKey = 'detail' | 'approve' | 'reject' | 'execute'
type RefundBusinessModeConfig = {
  title: string
  subtitle: string
  badge: string
  badgeType: TagType
  businessScope: string
  defaultStatus: string
  actions: RefundActionKey[]
}

const refundBusinessModeConfig: Record<RefundPageMode, RefundBusinessModeConfig> = {
  audit: {
    title: '退款审核',
    subtitle: '审核退款申请并支持部分退款金额填写，审核通过后可在当前列表直接执行退款。',
    badge: '退款审核',
    badgeType: 'warning',
    businessScope: '审核退款申请',
    defaultStatus: '10',
    actions: ['detail', 'approve', 'reject', 'execute']
  }
}

const refundPageMode = computed<RefundPageMode>(() => 'audit')
const currentRefundBusiness = computed(() => refundBusinessModeConfig[refundPageMode.value])
const pageTitle = computed(() => currentRefundBusiness.value.title)
const pageSubtitle = computed(() => currentRefundBusiness.value.subtitle)
const pageBadge = computed(() => currentRefundBusiness.value.badge)
const pageBadgeType = computed(() => currentRefundBusiness.value.badgeType)
const showRefundAuditActions = computed(
  () =>
    currentRefundBusiness.value.actions.includes('approve') ||
    currentRefundBusiness.value.actions.includes('reject')
)
const showRefundExecuteActions = computed(() =>
  currentRefundBusiness.value.actions.includes('execute')
)
const refundOperationColumnWidth = computed(() =>
  Math.max(120, currentRefundBusiness.value.actions.length * 72 + 36)
)

const refundStatusTabs = [
  { label: '全部', value: 'ALL' },
  { label: '待审核', value: '10' },
  { label: '已通过', value: '20' },
  { label: '已驳回', value: '30' },
  { label: '执行中', value: '40' },
  { label: '已退款', value: '50' },
  { label: '退款失败', value: '60' }
]

const refundStatusMeta: Record<string, StatusMeta> = {
  10: { label: '待审核', type: 'warning' },
  20: { label: '已通过', type: 'primary' },
  30: { label: '已驳回', type: 'danger' },
  40: { label: '执行中', type: 'warning' },
  50: { label: '已退款', type: 'success' },
  60: { label: '退款失败', type: 'danger' }
}

const statusMeta = (status: unknown): StatusMeta => {
  if (status === undefined || status === null || status === '') return { label: '-', type: 'info' }
  return refundStatusMeta[String(status)] || { label: String(status), type: 'info' }
}

const orderTypeOptions = [
  { label: '航线订单', value: 'CRUISE_ORDER', type: 'primary' as const },
  { label: '会员订单', value: 'MEMBER_ORDER', type: 'success' as const },
  { label: '文创订单', value: 'CULTURE_ORDER', type: 'warning' as const }
]

const normalizeOrderType = (type?: string) => {
  const map: Record<string, string> = {
    CRUISE_ROUTE: 'CRUISE_ORDER',
    MEMBER: 'MEMBER_ORDER',
    CULTURE: 'CULTURE_ORDER'
  }
  return type ? map[type] || type : undefined
}

const orderTypeText = (type?: string) => {
  const normalizedType = normalizeOrderType(type)
  return orderTypeOptions.find((item) => item.value === normalizedType)?.label || type || '-'
}

const orderTypeTagType = (type?: string): TagType => {
  const normalizedType = normalizeOrderType(type)
  return orderTypeOptions.find((item) => item.value === normalizedType)?.type || 'info'
}

const userInfoText = (row?: Row) =>
  [row?.userName || row?.nickname, row?.mobile, row?.userId ? `ID:${row.userId}` : '']
    .filter(Boolean)
    .join(' / ') || '-'

const refundTypeText = (type?: string) => {
  if (!type) return '-'
  return ['FULL', 'ORDER', '全额退款', '整单退款'].includes(String(type).trim())
    ? '全额退款'
    : '部分退款'
}

const formatMoney = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') return '-'
  const amount = Number(value)
  if (Number.isNaN(amount)) return '-'
  return `¥${(amount / 100).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

const formatDate = (value?: string | number | Date | null, pattern = 'YYYY-MM-DD HH:mm') => {
  if (!value) return '-'
  const date = dayjs(value)
  return date.isValid() ? date.format(pattern) : '-'
}

const yuanToCent = (value?: number | null) =>
  value === undefined || value === null || Number.isNaN(Number(value))
    ? undefined
    : Math.round(Number(value) * 100)

const centToYuan = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') return undefined
  const amount = Number(value)
  return Number.isNaN(amount) ? undefined : Number((amount / 100).toFixed(2))
}

const refundFlowNo = (row?: Row) =>
  row?.requestNo || row?.externalRefundNo || row?.refundFlowNo || row?.transactionNo || '-'

const removeEmpty = (data: Row) =>
  Object.entries(data).reduce((result, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      result[key] = value
    }
    return result
  }, {} as Row)

const loading = ref(false)
const list = ref<Row[]>([])
const total = ref(0)
const queryFormRef = ref<FormInstance>()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  refundNo: undefined as string | undefined,
  orderNo: undefined as string | undefined,
  userId: undefined as number | undefined,
  refundType: undefined as string | undefined,
  applyTime: [] as string[],
  status: 'ALL'
})

const defaultRefundStatus = computed(() => currentRefundBusiness.value.defaultStatus)

const applyRefundRouteDefaults = () => {
  queryParams.status = defaultRefundStatus.value
}

const metricItems = computed(() => [
  {
    label: '当前页申请',
    value: `${list.value.length} 单`,
    icon: 'ep:document',
    className: 'is-blue'
  },
  {
    label: '待审核',
    value: `${list.value.filter((row) => Number(row.status) === 10).length} 单`,
    icon: 'ep:stamp',
    className: 'is-orange'
  },
  {
    label: '可执行退款',
    value: `${list.value.filter((row) => Number(row.status) === 20).length} 单`,
    icon: 'ep:wallet',
    className: 'is-purple'
  },
  {
    label: '申请金额',
    value: formatMoney(list.value.reduce((sum, row) => sum + Number(row.amount || 0), 0)),
    icon: 'ep:money',
    className: 'is-green'
  }
])

const buildQueryParams = () => {
  const params: Row = {
    pageNo: queryParams.pageNo,
    pageSize: queryParams.pageSize,
    refundNo: queryParams.refundNo,
    orderNo: queryParams.orderNo,
    userId: queryParams.userId,
    refundType: queryParams.refundType,
    status: queryParams.status !== 'ALL' ? Number(queryParams.status) : undefined
  }
  if (queryParams.applyTime?.length === 2) {
    params.applyTime = queryParams.applyTime
  }
  return removeEmpty(params)
}

const getList = async () => {
  loading.value = true
  try {
    const data = await CruiseRefundApi.getPage(buildQueryParams() as any)
    list.value = data?.list || []
    total.value = Number(data?.total || 0)
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.pageNo = 1
  queryParams.pageSize = 10
  queryParams.applyTime = []
  applyRefundRouteDefaults()
  getList()
}

const handleStatusTabChange = () => {
  handleQuery()
}

const detailVisible = ref(false)
const detailLoading = ref(false)
const currentRefund = ref<Row | undefined>()
const detailTitle = computed(() => `退款详情 ${currentRefund.value?.refundNo || ''}`)

type RefundFlowItem = {
  label: string
  time: string
  type: TagType
}

const refundFlow = computed(() => {
  const row = currentRefund.value || {}
  const items: RefundFlowItem[] = [
    { label: '用户申请退款', time: formatDate(row.applyTime), type: 'primary' as const }
  ]
  if (row.approveTime || Number(row.status) >= 20) {
    items.push({
      label: Number(row.status) === 30 ? '审核驳回' : '审核通过',
      time: formatDate(row.approveTime),
      type: Number(row.status) === 30 ? ('danger' as const) : ('success' as const)
    })
  }
  if (row.executeTime || Number(row.status) >= 50) {
    items.push({
      label: Number(row.status) === 60 ? '退款失败' : '退款到账',
      time: formatDate(row.executeTime),
      type: Number(row.status) === 60 ? ('danger' as const) : ('success' as const)
    })
  }
  return items
})

const fetchDetail = async (row: Row) => {
  if (!row?.id) return undefined
  detailLoading.value = true
  try {
    const data = await CruiseRefundApi.get(row.id)
    currentRefund.value = data || row
    return currentRefund.value
  } finally {
    detailLoading.value = false
  }
}

const openDetail = async (row: Row) => {
  currentRefund.value = row
  detailVisible.value = true
  await fetchDetail(row)
}

const refreshAfterAction = async () => {
  const row = currentRefund.value
  await getList()
  if (row?.id && detailVisible.value) {
    await fetchDetail(row)
  }
}

const actionRefund = ref<Row | undefined>()
const actionLoading = ref(false)

const approveDialogVisible = ref(false)
const approveFormRef = ref<FormInstance>()
const approveForm = reactive({
  approved: true,
  approvedAmountYuan: undefined as number | undefined,
  rejectReason: ''
})
const approveRules = computed<FormRules>(() => ({
  rejectReason: approveForm.approved
    ? []
    : [{ required: true, message: '请输入驳回原因', trigger: 'blur' }]
}))

const openApprove = (row: Row | undefined, approved: boolean) => {
  if (!row?.id) return
  actionRefund.value = row
  approveForm.approved = approved
  approveForm.approvedAmountYuan = approved ? centToYuan(row.amount) : undefined
  approveForm.rejectReason = ''
  approveDialogVisible.value = true
  nextTick(() => approveFormRef.value?.clearValidate())
}

const submitApprove = async () => {
  await approveFormRef.value?.validate()
  if (!actionRefund.value?.id) return
  actionLoading.value = true
  try {
    await CruiseRefundApi.approve(
        removeEmpty({
          refundOrderId: actionRefund.value.id,
          approved: approveForm.approved,
          approvedAmount: yuanToCent(approveForm.approvedAmountYuan),
          rejectReason: approveForm.rejectReason
        })
    )
    message.success(approveForm.approved ? '退款审核已通过' : '退款申请已驳回')
    approveDialogVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

const executeDialogVisible = ref(false)
const executeFormRef = ref<FormInstance>()
const executeForm = reactive({
  refundMethod: 'WECHAT_ORIGINAL',
  requestNo: '',
  remark: ''
})

const openExecute = (row: Row | undefined) => {
  if (!row?.id) return
  actionRefund.value = row
  executeForm.refundMethod = 'WECHAT_ORIGINAL'
  executeForm.requestNo = ''
  executeForm.remark = ''
  executeDialogVisible.value = true
}

const submitExecute = async () => {
  await executeFormRef.value?.validate()
  if (!actionRefund.value?.id) return
  await message.confirm('确认执行该笔退款吗？')
  actionLoading.value = true
  try {
    const requestNo =
      executeForm.requestNo ||
      `${executeForm.refundMethod}_${actionRefund.value.refundNo || actionRefund.value.id}`
    await CruiseRefundApi.execute({
      refundOrderId: actionRefund.value.id,
      requestNo,
      refundMethod: executeForm.refundMethod,
      remark: executeForm.remark
    })
    message.success('退款执行已提交')
    executeDialogVisible.value = false
    await refreshAfterAction()
  } finally {
    actionLoading.value = false
  }
}

watch(
  () => route.path,
  () => {
    applyRefundRouteDefaults()
    handleQuery()
  }
)

onMounted(() => {
  applyRefundRouteDefaults()
  getList()
})
</script>

<style scoped lang="scss">
.refund-page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  p {
    margin: 8px 0 0;
    color: var(--el-text-color-secondary);
  }
}

.refund-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
}

.metric-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 6px;

  &.is-blue {
    color: #2563eb;
    background: #eff6ff;
  }

  &.is-orange {
    color: #d97706;
    background: #fff7ed;
  }

  &.is-purple {
    color: #7c3aed;
    background: #f5f3ff;
  }

  &.is-green {
    color: #059669;
    background: #ecfdf5;
  }
}

.metric-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.metric-value {
  margin-top: 4px;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.money-text {
  font-weight: 600;
  color: #047857;
}

.detail-status-line {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.detail-no {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.detail-sub {
  margin-top: 6px;
  color: var(--el-text-color-secondary);
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.refund-flow {
  margin-top: 22px;
}

@media (max-width: 960px) {
  .refund-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .refund-page-head {
    display: block;
  }

  .refund-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
