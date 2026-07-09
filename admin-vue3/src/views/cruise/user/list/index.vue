<template>
  <ContentWrap>
    <div class="page-head">
      <div>
        <h2>用户列表</h2>
        <p>按手机号、注册时间、会员状态和绑定代理商筛选用户，并查看用户订单记录。</p>
      </div>
      <el-tag effect="plain" type="warning">前端演示数据</el-tag>
    </div>

    <div class="metric-grid">
      <div v-for="item in metricItems" :key="item.label" class="metric-card">
        <span class="metric-icon" :class="item.className"><Icon :icon="item.icon" /></span>
        <span>
          <b>{{ item.value }}</b>
          <em>{{ item.label }}</em>
        </span>
      </div>
    </div>
  </ContentWrap>

  <ContentWrap>
    <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="92px" class="-mb-15px">
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="queryParams.mobile" clearable placeholder="请输入手机号" class="!w-210px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="注册时间" prop="registerTime">
        <el-date-picker
          v-model="queryParams.registerTime"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-280px"
        />
      </el-form-item>
      <el-form-item label="会员状态" prop="memberStatus">
        <el-select v-model="queryParams.memberStatus" clearable placeholder="全部状态" class="!w-170px">
          <el-option v-for="item in memberStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="绑定代理商" prop="agentKeyword">
        <el-input v-model="queryParams.agentKeyword" clearable placeholder="代理商名称/编码" class="!w-210px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table :data="filteredUsers" border stripe empty-text="暂无用户">
      <el-table-column label="用户" min-width="160" fixed>
        <template #default="{ row }">
          <div class="user-cell">
            <strong>{{ row.name }}</strong>
            <span>ID {{ row.id }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="手机号" prop="mobile" min-width="140" />
      <el-table-column label="注册时间" prop="registerTime" width="170" />
      <el-table-column label="会员状态" prop="memberStatus" align="center" width="130">
        <template #default="{ row }">
          <el-tag :type="memberStatusMeta[row.memberStatus]?.type || 'info'" effect="plain">
            {{ memberStatusMeta[row.memberStatus]?.label || row.memberStatus }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="会员余额" prop="memberBalance" align="right" width="130">
        <template #default="{ row }"><span class="money">{{ formatMoney(row.memberBalance) }}</span></template>
      </el-table-column>
      <el-table-column label="代理商编码" prop="boundAgentCode" width="130" />
      <el-table-column label="绑定代理商" prop="boundAgentName" min-width="150" show-overflow-tooltip />
      <el-table-column label="累计订单" prop="orderCount" align="center" width="100" />
      <el-table-column label="累计消费" prop="totalAmount" align="right" width="130">
        <template #default="{ row }"><span class="money">{{ formatMoney(row.totalAmount) }}</span></template>
      </el-table-column>
      <el-table-column label="最近订单" min-width="180" show-overflow-tooltip>
        <template #default="{ row }">{{ row.orderRecords[0]?.orderNo || '-' }}</template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="150">
        <template #default="{ row }">
          <el-button link type="primary" @click="openOrders(row)">查看订单记录</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <el-drawer v-model="detailVisible" size="62%" :title="`${currentUser?.name || ''} 用户订单记录`">
    <div v-if="currentUser" class="drawer-body">
      <div class="profile-strip">
        <div>
          <b>{{ currentUser.name }}</b>
          <span>{{ currentUser.mobile }} / 注册时间 {{ currentUser.registerTime }}</span>
        </div>
        <el-tag :type="memberStatusMeta[currentUser.memberStatus]?.type || 'info'" effect="plain">
          {{ memberStatusMeta[currentUser.memberStatus]?.label || currentUser.memberStatus }}
        </el-tag>
      </div>

      <el-descriptions :column="2" border class="mt-16px">
        <el-descriptions-item label="会员状态">{{ memberStatusMeta[currentUser.memberStatus]?.label || '-' }}</el-descriptions-item>
        <el-descriptions-item label="绑定代理商">{{ currentUser.boundAgentName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="会员等级">{{ currentUser.levelName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="会员到期">{{ currentUser.memberExpireTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="累计订单">{{ currentUser.orderCount }} 单</el-descriptions-item>
        <el-descriptions-item label="累计消费">{{ formatMoney(currentUser.totalAmount) }}</el-descriptions-item>
      </el-descriptions>

      <div class="section-title">用户订单记录</div>
      <el-table :data="currentUser.orderRecords" border stripe empty-text="暂无订单记录">
        <el-table-column label="订单号" prop="orderNo" min-width="160" />
        <el-table-column label="航线" prop="routeName" min-width="190" show-overflow-tooltip />
        <el-table-column label="出发日期" prop="departureDate" width="120" />
        <el-table-column label="订单金额" prop="amount" align="right" width="120">
          <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
        </el-table-column>
        <el-table-column label="订单状态" prop="status" width="120" />
      </el-table>

      <div class="section-title">会员状态流转</div>
      <el-timeline>
        <el-timeline-item
          v-for="item in currentUser.memberLogs"
          :key="`${item.time}-${item.content}`"
          :timestamp="item.time"
          placement="top"
        >
          {{ item.content }}
        </el-timeline-item>
      </el-timeline>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
defineOptions({ name: 'CruiseUserList' })

type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

interface OrderRecord {
  orderNo: string
  routeName: string
  departureDate: string
  amount: number
  status: string
}

interface CruiseUserRow {
  id: number
  name: string
  mobile: string
  registerTime: string
  memberStatus: string
  levelName: string
  memberExpireTime: string
  boundAgentName: string
  boundAgentCode: string
  orderCount: number
  totalAmount: number
  memberBalance: number
  orderRecords: OrderRecord[]
  memberLogs: Array<{ time: string; content: string }>
}

const memberStatusOptions = [
  { label: '普通用户', value: 'NORMAL' },
  { label: '会员有效', value: 'ACTIVE' },
  { label: '即将到期', value: 'EXPIRING' },
  { label: '已停用', value: 'DISABLED' }
]

const memberStatusMeta: Record<string, { label: string; type: TagType }> = {
  NORMAL: { label: '普通用户', type: 'info' },
  ACTIVE: { label: '会员有效', type: 'success' },
  EXPIRING: { label: '即将到期', type: 'warning' },
  DISABLED: { label: '已停用', type: 'danger' }
}

const userRows = ref<CruiseUserRow[]>([
  {
    id: 81001,
    name: '陈若琳',
    mobile: '138****5621',
    registerTime: '2026-05-18 09:21',
    memberStatus: 'ACTIVE',
    levelName: '黑金会员',
    memberExpireTime: '2027-05-17',
    boundAgentName: '代理商A',
    boundAgentCode: 'AGT-A-001',
    orderCount: 4,
    totalAmount: 2589600,
    memberBalance: 1260000,
    orderRecords: [
      {
        orderNo: 'CO202607060018',
        routeName: '上海出发日本五晚六日',
        departureDate: '2026-07-18',
        amount: 1059800,
        status: '待客服确认'
      },
      {
        orderNo: 'CO202606180039',
        routeName: '厦门出发海岛三晚四日',
        departureDate: '2026-08-03',
        amount: 729800,
        status: '已确认'
      }
    ],
    memberLogs: [
      { time: '2026-05-18 09:21', content: '注册账号' },
      { time: '2026-06-01 10:08', content: '购买黑金邮轮年卡，会员状态更新为有效' },
      { time: '2026-07-06 09:18', content: '提交邮轮订单，关联代理商A' }
    ]
  },
  {
    id: 81002,
    name: '林嘉明',
    mobile: '139****8472',
    registerTime: '2026-04-02 13:40',
    memberStatus: 'NORMAL',
    levelName: '普通用户',
    memberExpireTime: '-',
    boundAgentName: '无',
    boundAgentCode: '-',
    orderCount: 2,
    totalAmount: 1139700,
    memberBalance: 0,
    orderRecords: [
      {
        orderNo: 'CO202607050079',
        routeName: '天津出发韩国济州四晚五日',
        departureDate: '2026-07-20',
        amount: 809700,
        status: '待补差支付'
      }
    ],
    memberLogs: [
      { time: '2026-04-02 13:40', content: '注册账号' },
      { time: '2026-07-05 14:22', content: '提交订单并进入客服确认流程' }
    ]
  },
  {
    id: 81003,
    name: '王诗涵',
    mobile: '137****7309',
    registerTime: '2026-03-21 18:12',
    memberStatus: 'EXPIRING',
    levelName: '家庭会员',
    memberExpireTime: '2026-07-31',
    boundAgentName: '代理商B',
    boundAgentCode: 'AGT-B-002',
    orderCount: 7,
    totalAmount: 6238800,
    memberBalance: 385000,
    orderRecords: [
      {
        orderNo: 'CO202607030112',
        routeName: '上海出发日本五晚六日',
        departureDate: '2026-09-03',
        amount: 3599600,
        status: '已确认'
      }
    ],
    memberLogs: [
      { time: '2026-03-21 18:12', content: '注册账号' },
      { time: '2026-04-10 11:30', content: '开通家庭会员' },
      { time: '2026-07-03 11:04', content: '用户订单状态更新为已确认' }
    ]
  }
])

const queryFormRef = ref()
const queryParams = reactive({
  mobile: '',
  registerTime: [] as string[],
  memberStatus: '',
  agentKeyword: ''
})

const filteredUsers = computed(() => {
  const mobile = queryParams.mobile.trim()
  const agentKeyword = queryParams.agentKeyword.trim()
  return userRows.value.filter((row) => {
    const inMobile = !mobile || row.mobile.includes(mobile)
    const inMemberStatus = !queryParams.memberStatus || row.memberStatus === queryParams.memberStatus
    const inAgent =
      !agentKeyword ||
      row.boundAgentName.includes(agentKeyword) ||
      row.boundAgentCode.includes(agentKeyword)
    const inRegisterTime =
      queryParams.registerTime.length !== 2 ||
      (row.registerTime.slice(0, 10) >= queryParams.registerTime[0] &&
        row.registerTime.slice(0, 10) <= queryParams.registerTime[1])
    return inMobile && inMemberStatus && inAgent && inRegisterTime
  })
})

const metricItems = computed(() => [
  { label: '当前用户', value: `${filteredUsers.value.length} 人`, icon: 'ep:user', className: 'blue' },
  {
    label: '有效会员',
    value: `${filteredUsers.value.filter((row) => row.memberStatus === 'ACTIVE').length} 人`,
    icon: 'ep:medal',
    className: 'green'
  },
  {
    label: '绑定代理商',
    value: `${new Set(filteredUsers.value.map((row) => row.boundAgentName)).size} 个`,
    icon: 'ep:connection',
    className: 'orange'
  },
  {
    label: '累计订单',
    value: `${filteredUsers.value.reduce((sum, row) => sum + row.orderCount, 0)} 单`,
    icon: 'ep:tickets',
    className: 'red'
  }
])

const formatMoney = (value?: number) =>
  typeof value === 'number'
    ? `¥${(value / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '-'

const handleQuery = () => undefined

const resetQuery = () => {
  queryFormRef.value?.resetFields?.()
  queryParams.registerTime = []
}

const detailVisible = ref(false)
const currentUser = ref<CruiseUserRow>()

const openOrders = (row: CruiseUserRow) => {
  currentUser.value = row
  detailVisible.value = true
}
</script>

<style scoped lang="scss">
.page-head {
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

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);

  b,
  em {
    display: block;
    font-style: normal;
  }

  b {
    font-size: 18px;
    color: var(--el-text-color-primary);
  }

  em {
    margin-top: 4px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
}

.metric-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 6px;

  &.blue { color: #2563eb; background: #eff6ff; }
  &.green { color: #059669; background: #ecfdf5; }
  &.orange { color: #d97706; background: #fff7ed; }
  &.red { color: #dc2626; background: #fef2f2; }
}

.user-cell {
  strong,
  span {
    display: block;
  }

  span {
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}

.money {
  font-weight: 600;
  color: #047857;
}

.drawer-body {
  min-width: 0;
}

.profile-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-light);

  b,
  span {
    display: block;
  }

  b {
    color: var(--el-text-color-primary);
  }

  span {
    margin-top: 6px;
    color: var(--el-text-color-secondary);
  }
}

.section-title {
  margin: 18px 0 10px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

@media (max-width: 960px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .page-head,
  .profile-strip {
    display: block;
  }

  .metric-grid {
    grid-template-columns: 1fr;
  }
}
</style>
