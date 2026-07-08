<template>
  <ContentWrap>
    <div class="report-head">
      <div>
        <h2>报表看板</h2>
        <p>按订单、航线和代理维度查询一期经营汇总，接口来自 `/cruise/reports/*`。</p>
      </div>
      <div class="report-actions">
        <el-date-picker
          v-model="dateRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-300px"
        />
        <el-button type="primary" :loading="loading" @click="loadData">
          <Icon icon="ep:search" class="mr-5px" /> 查询
        </el-button>
      </div>
    </div>
    <el-row :gutter="12">
      <el-col v-for="item in summaryCards" :key="item.label" :xs="24" :sm="12" :lg="6">
        <div class="summary-card">
          <div class="summary-label">{{ item.label }}</div>
          <div class="summary-value">{{ item.value }}</div>
          <div class="summary-extra">{{ item.extra }}</div>
        </div>
      </el-col>
    </el-row>
  </ContentWrap>

  <el-row :gutter="12">
    <el-col :xs="24" :lg="12">
      <ContentWrap>
        <div class="section-title">订单经营汇总</div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="订单数量">{{ orderSummary.count || 0 }}</el-descriptions-item>
          <el-descriptions-item label="订单金额">{{ formatMoney(orderSummary.orderAmount) }}</el-descriptions-item>
          <el-descriptions-item label="退款金额">{{ formatMoney(orderSummary.refundAmount) }}</el-descriptions-item>
          <el-descriptions-item label="佣金金额">{{ formatMoney(orderSummary.commissionAmount) }}</el-descriptions-item>
        </el-descriptions>
      </ContentWrap>
    </el-col>
    <el-col :xs="24" :lg="12">
      <ContentWrap>
        <div class="section-title">代理佣金汇总</div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="记录数量">{{ agentSummary.count || 0 }}</el-descriptions-item>
          <el-descriptions-item label="关联订单金额">{{ formatMoney(agentSummary.orderAmount) }}</el-descriptions-item>
          <el-descriptions-item label="佣金金额">{{ formatMoney(agentSummary.commissionAmount) }}</el-descriptions-item>
          <el-descriptions-item label="退款金额">{{ formatMoney(agentSummary.refundAmount) }}</el-descriptions-item>
        </el-descriptions>
      </ContentWrap>
    </el-col>
  </el-row>

  <ContentWrap>
    <el-alert
      title="后端当前仅提供订单汇总和代理佣金汇总，未提供路线排行、趋势明细、对账/结算分页报表接口。"
      type="info"
      show-icon
      :closable="false"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { CruiseReportApi } from '@/api/cruise'
import { formatMoney } from '../utils'

defineOptions({ name: 'CruiseReport' })

const loading = ref(false)
const dateRange = ref<[string, string] | []>([])
const orderSummary = ref<Record<string, any>>({})
const agentSummary = ref<Record<string, any>>({})

const reportParams = computed(() => {
  const [startDate, endDate] = dateRange.value || []
  return {
    startDate,
    endDate
  }
})

const summaryCards = computed(() => [
  {
    label: '订单数量',
    value: `${orderSummary.value.count || 0} 单`,
    extra: '订单经营汇总'
  },
  {
    label: '订单金额',
    value: formatMoney(orderSummary.value.orderAmount),
    extra: '按出发日期过滤'
  },
  {
    label: '退款金额',
    value: formatMoney(orderSummary.value.refundAmount),
    extra: '来自订单汇总'
  },
  {
    label: '佣金金额',
    value: formatMoney(agentSummary.value.commissionAmount),
    extra: '来自代理佣金汇总'
  }
])

const loadData = async () => {
  loading.value = true
  try {
    const [orders, agents] = await Promise.all([
      CruiseReportApi.getOrders(reportParams.value),
      CruiseReportApi.getAgents(reportParams.value)
    ])
    orderSummary.value = orders || {}
    agentSummary.value = agents || {}
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.report-head {
  display: flex;
  align-items: flex-start;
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

.report-actions {
  display: flex;
  gap: 10px;
}

.summary-card {
  padding: 18px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
}

.summary-label,
.summary-extra {
  color: var(--el-text-color-secondary);
}

.summary-value {
  margin: 8px 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.section-title {
  margin-bottom: 14px;
  font-size: 16px;
  font-weight: 600;
}
</style>
