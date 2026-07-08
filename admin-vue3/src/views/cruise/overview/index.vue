<template>
  <ContentWrap>
    <div class="overview-head">
      <div>
        <h2>邮轮运营概览</h2>
        <p>聚合订单确认、航期库存、退款和代理佣金等一期运营关键指标。</p>
      </div>
      <div class="mode-actions">
        <el-tag :type="isDemoMode ? 'warning' : 'success'" effect="plain">
          {{ isDemoMode ? '演示模式' : '后端模式' }}
        </el-tag>
        <div class="mode-switch">
          <span>演示</span>
          <el-switch
            v-model="backendModeEnabled"
            :disabled="!modeSwitchEnabled"
            inline-prompt
            active-text="后端"
            inactive-text="演示"
            @change="reloadAfterModeChange"
          />
          <span>后端</span>
        </div>
      </div>
    </div>
    <el-row :gutter="12">
      <el-col v-for="metric in metrics" :key="metric.label" :xs="24" :sm="12" :lg="6">
        <div class="metric-card">
          <div class="metric-icon"><Icon :icon="metric.icon" /></div>
          <div>
            <div class="metric-label">{{ metric.label }}</div>
            <div class="metric-value">{{ metric.value }}</div>
            <div class="metric-extra">{{ metric.extra }}</div>
          </div>
        </div>
      </el-col>
    </el-row>
  </ContentWrap>

  <el-row :gutter="12">
    <el-col :xs="24" :lg="14">
      <ContentWrap>
        <div class="section-title">待处理订单</div>
        <el-table v-loading="loading" :data="orders" stripe>
          <el-table-column label="订单号" prop="orderNo" min-width="150" />
          <el-table-column label="用户ID" prop="userId" width="90" />
          <el-table-column label="路线" prop="routeNameSnapshot" min-width="190" show-overflow-tooltip />
          <el-table-column label="金额" prop="totalAmount" width="120">
            <template #default="{ row }">{{ formatMoney(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column label="状态" prop="status" width="130">
            <template #default="{ row }"><CruiseStatusTag :status="row.status" status-type="order" /></template>
          </el-table-column>
        </el-table>
      </ContentWrap>
    </el-col>
    <el-col :xs="24" :lg="10">
      <ContentWrap>
        <div class="section-title">航期库存预警</div>
        <div v-for="item in schedules" :key="item.id" class="inventory-item">
          <div class="inventory-row">
            <span>{{ item.scheduleNo }}</span>
            <CruiseStatusTag :status="item.status" status-type="common" />
          </div>
          <div class="inventory-route">路线 ID：{{ item.routeId }}</div>
          <el-progress
            :percentage="getSchedulePercent(item)"
            :status="item.remainingSeats === 0 ? 'exception' : item.remainingSeats < 80 ? 'warning' : 'success'"
          />
        </div>
      </ContentWrap>
    </el-col>
  </el-row>

  <ContentWrap>
    <div class="section-title">热门路线表现</div>
    <el-table v-loading="loading" :data="routes" border stripe>
      <el-table-column label="路线" prop="name" min-width="220" />
      <el-table-column label="邮轮名称" prop="shipName" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ row.shipName || row.shipNameSnapshot || '-' }}</template>
      </el-table-column>
      <el-table-column label="出发港名称" prop="departurePortName" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ row.departurePortName || row.departurePortNameSnapshot || '-' }}</template>
      </el-table-column>
      <el-table-column label="目的地" prop="destinationName" min-width="150" />
      <el-table-column label="起售价" prop="minPrice" width="120">
        <template #default="{ row }">{{ formatMoney(row.minPrice) }}</template>
      </el-table-column>
      <el-table-column label="上架" prop="onShelf" width="90">
        <template #default="{ row }">{{ row.onShelf ? '是' : '否' }}</template>
      </el-table-column>
      <el-table-column label="状态" prop="status" width="120">
        <template #default="{ row }"><CruiseStatusTag :status="row.status" status-type="common" /></template>
      </el-table-column>
    </el-table>
  </ContentWrap>
</template>

<script setup lang="ts">
import {
  CruiseOrderApi,
  CruiseReportApi,
  CruiseRouteApi,
  CruiseScheduleApi,
  getCruiseDataMode,
  isCruiseModeSwitchEnabled,
  setCruiseDataMode
} from '@/api/cruise'
import CruiseStatusTag from '../components/CruiseStatusTag.vue'
import { formatMoney } from '../utils'

defineOptions({ name: 'CruiseOverview' })

const loading = ref(false)
const orderSummary = ref<Record<string, any>>({})
const agentSummary = ref<Record<string, any>>({})
const orders = ref<Record<string, any>[]>([])
const schedules = ref<Record<string, any>[]>([])
const routes = ref<Record<string, any>[]>([])
const dataMode = ref(getCruiseDataMode())
const isDemoMode = computed(() => dataMode.value === 'demo')
const modeSwitchEnabled = isCruiseModeSwitchEnabled()
const backendModeEnabled = computed({
  get: () => dataMode.value === 'backend',
  set: (enabled: boolean) => {
    dataMode.value = enabled ? 'backend' : 'demo'
  }
})

const metrics = computed(() => [
  {
    label: '订单金额',
    value: formatMoney(orderSummary.value.orderAmount),
    extra: `订单 ${orderSummary.value.count || 0} 单`,
    icon: 'ep:trend-charts'
  },
  {
    label: '退款金额',
    value: formatMoney(orderSummary.value.refundAmount),
    extra: '来自 /cruise/reports/orders',
    icon: 'ep:wallet'
  },
  {
    label: '佣金金额',
    value: formatMoney(agentSummary.value.commissionAmount),
    extra: `佣金记录 ${agentSummary.value.count || 0} 条`,
    icon: 'ep:coin'
  },
  {
    label: '佣金关联订单',
    value: formatMoney(agentSummary.value.orderAmount),
    extra: '来自 /cruise/reports/agents',
    icon: 'ep:tickets'
  }
])

const getSchedulePercent = (item: Record<string, any>) => {
  const total = Number(item.totalSeats || 0)
  if (!total) return 0
  return Math.round((Number(item.remainingSeats || 0) / total) * 100)
}

const reloadAfterModeChange = async (enabled: string | number | boolean) => {
  dataMode.value = setCruiseDataMode(Boolean(enabled) ? 'backend' : 'demo')
  await loadData()
}

const loadData = async () => {
  loading.value = true
  try {
    const [orderReport, agentReport, orderPage, schedulePage, routePage] = await Promise.all([
      CruiseReportApi.getOrders(),
      CruiseReportApi.getAgents(),
      CruiseOrderApi.getPage({ pageNo: 1, pageSize: 5 }),
      CruiseScheduleApi.getPage({ pageNo: 1, pageSize: 5 }),
      CruiseRouteApi.getPage({ pageNo: 1, pageSize: 5 })
    ])
    orderSummary.value = orderReport || {}
    agentSummary.value = agentReport || {}
    orders.value = orderPage?.list || []
    schedules.value = schedulePage?.list || []
    routes.value = routePage?.list || []
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.overview-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;

  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
  }

  p {
    margin: 8px 0 0;
    color: var(--el-text-color-secondary);
  }
}

.mode-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.mode-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}

.metric-card {
  display: flex;
  gap: 14px;
  min-height: 104px;
  padding: 18px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
}

.metric-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-radius: 6px;
}

.metric-label,
.metric-extra,
.inventory-route {
  color: var(--el-text-color-secondary);
}

.metric-value {
  margin: 8px 0 6px;
  font-size: 22px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.section-title {
  margin-bottom: 14px;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.inventory-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);

  &:last-child {
    border-bottom: 0;
  }
}

.inventory-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-weight: 600;
}
</style>
