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

  <el-drawer v-model="detailVisible" size="90%" :title="`${currentUser?.name || ''} 用户订单记录`">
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

        <el-descriptions-item label="会员到期">{{ currentUser.memberExpireTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="累计订单">{{ currentUser.orderCount }} 单</el-descriptions-item>
        <el-descriptions-item label="累计消费">{{ formatMoney(currentUser.totalAmount) }}</el-descriptions-item>
      </el-descriptions>

      <div class="section-title">用户订单记录</div>
      <el-table :data="currentUser.orderRecords" border stripe empty-text="暂无订单记录">
        <el-table-column label="订单号" prop="orderNo" fixed min-width="170" show-overflow-tooltip />
        <el-table-column label="订单类型" prop="orderType" align="center" width="110">
          <template #default="{ row }">
            <el-tag :type="orderTypeMeta[row.orderType]?.type || 'info'" effect="plain">
              {{ orderTypeMeta[row.orderType]?.label || row.orderType || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="下单时间" prop="createTime" width="160" />
        <el-table-column label="上一次操作时间" prop="lastOperationTime" width="170" />
        <el-table-column label="完成时间" width="160">
          <template #default="{ row }">{{ row.completionTime || '-' }}</template>
        </el-table-column>
        <el-table-column label="用户ID" prop="userId" align="center" width="100" />
        <el-table-column label="代理商" prop="agentName" min-width="130" show-overflow-tooltip />
        <el-table-column label="订单内容" prop="orderContent" min-width="220" show-overflow-tooltip />
        <el-table-column label="邮轮" prop="shipName" min-width="130" show-overflow-tooltip />
        <el-table-column label="出发日期" prop="departureDate" width="120" />
        <el-table-column label="舱型" prop="cabinName" min-width="150" show-overflow-tooltip />
        <el-table-column label="人数" prop="passengerCount" align="center" width="80" />
        <el-table-column label="订单金额" prop="totalAmount" align="right" width="120">
          <template #default="{ row }"><span class="money">{{ formatMoney(row.totalAmount) }}</span></template>
        </el-table-column>
        <el-table-column label="会员卡抵扣金额" prop="memberDiscountAmount" align="right" width="140">
          <template #default="{ row }">{{ formatMoney(row.memberDiscountAmount) }}</template>
        </el-table-column>
        <el-table-column label="支付金额" prop="paymentAmount" align="right" width="130">
          <template #default="{ row }">{{ formatMoney(row.paymentAmount) }}</template>
        </el-table-column>
        <el-table-column label="差价金额" prop="priceAdjustAmount" align="right" width="120">
          <template #default="{ row }">{{ formatMoney(row.priceAdjustAmount) }}</template>
        </el-table-column>
        <el-table-column label="退款金额" prop="refundAmount" align="right" width="120">
          <template #default="{ row }">{{ formatMoney(row.refundAmount) }}</template>
        </el-table-column>
        <el-table-column label="确认提醒" prop="confirmReminder" min-width="150" show-overflow-tooltip />
        <el-table-column label="客服备注" prop="serviceRemark" min-width="220" show-overflow-tooltip />
        <el-table-column label="订单状态" prop="status" align="center" width="150">
          <template #default="{ row }">
            <el-tag :type="orderStatusMeta[row.status]?.type || 'info'">
              {{ orderStatusMeta[row.status]?.label || row.status || '-' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>


    </div>
  </el-drawer>
</template>

<script setup lang="ts">
defineOptions({ name: 'CruiseUserList' })

type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

interface OrderRecord {
  orderNo: string
  orderType: string
  createTime: string
  lastOperationTime: string
  completionTime?: string
  userId: number
  agentName: string
  orderContent: string
  shipName: string
  departureDate: string
  cabinName: string
  passengerCount: number | string
  totalAmount: number
  memberDiscountAmount: number
  paymentAmount: number
  priceAdjustAmount: number
  refundAmount: number
  confirmReminder: string
  serviceRemark: string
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

const orderTypeMeta: Record<string, { label: string; type: TagType }> = {
  CRUISE_ORDER: { label: '航线订单', type: 'primary' },
  MEMBER_ORDER: { label: '会员卡订单', type: 'success' }
}

const orderStatusMeta: Record<string, { label: string; type: TagType }> = {
  PENDING_PAYMENT: { label: '待支付', type: 'info' },
  TENTATIVE: { label: '暂定成功', type: 'primary' },
  WAITING_CONFIRM: { label: '待客服确认', type: 'warning' },
  PRICE_ADJUST_PENDING: { label: '待补差价', type: 'danger' },
  CONFIRMED: { label: '已确认', type: 'success' },
  BOARDING: { label: '出发登船', type: 'primary' },
  COMPLETED: { label: '订单完成', type: 'success' },
  CANCELLED: { label: '已取消', type: 'info' },
  REFUNDED: { label: '已退款', type: 'success' }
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
        orderType: 'CRUISE_ORDER',
        createTime: '2026-07-06 14:22',
        lastOperationTime: '2026-07-07 10:10',
        completionTime: '',
        userId: 81001,
        agentName: '代理商A',
        orderContent: '上海出发日本五晚六日',
        shipName: '海洋赞礼号',
        departureDate: '2026-07-18',
        cabinName: '海景阳台双人舱',
        passengerCount: 2,
        totalAmount: 1059800,
        memberDiscountAmount: 0,
        paymentAmount: 1059800,
        priceAdjustAmount: 0,
        refundAmount: 0,
        confirmReminder: '待客服确认',
        serviceRemark: '用户已上传护照首页，待客服确认名单。',
        status: 'WAITING_CONFIRM'
      },
      {
        orderNo: 'CO202606180039',
        orderType: 'CRUISE_ORDER',
        createTime: '2026-06-18 10:34',
        lastOperationTime: '2026-06-19 09:20',
        completionTime: '',
        userId: 81001,
        agentName: '代理商A',
        orderContent: '厦门出发海岛三晚四日',
        shipName: '蓝梦之星号',
        departureDate: '2026-08-03',
        cabinName: '标准海景房',
        passengerCount: 2,
        totalAmount: 729800,
        memberDiscountAmount: 0,
        paymentAmount: 729800,
        priceAdjustAmount: 0,
        refundAmount: 0,
        confirmReminder: '已确认',
        serviceRemark: '用户确认如期出行。',
        status: 'CONFIRMED'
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
        orderType: 'CRUISE_ORDER',
        createTime: '2026-07-05 14:22',
        lastOperationTime: '2026-07-07 11:02',
        completionTime: '',
        userId: 81002,
        agentName: '无',
        orderContent: '天津出发韩国济州四晚五日',
        shipName: '地中海荣耀号',
        departureDate: '2026-07-20',
        cabinName: '套房家庭舱',
        passengerCount: 3,
        totalAmount: 809700,
        memberDiscountAmount: 0,
        paymentAmount: 809700,
        priceAdjustAmount: 30000,
        refundAmount: 0,
        confirmReminder: '待补差价',
        serviceRemark: '改期产生差价，待用户支付。',
        status: 'PRICE_ADJUST_PENDING'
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
        orderType: 'CRUISE_ORDER',
        createTime: '2026-07-03 11:04',
        lastOperationTime: '2026-07-07 15:22',
        completionTime: '',
        userId: 81003,
        agentName: '代理商B',
        orderContent: '上海出发日本五晚六日',
        shipName: '海洋光谱号',
        departureDate: '2026-09-03',
        cabinName: '阳台亲子三人舱',
        passengerCount: 4,
        totalAmount: 3599600,
        memberDiscountAmount: 50000,
        paymentAmount: 3549600,
        priceAdjustAmount: 0,
        refundAmount: 0,
        confirmReminder: '已确认',
        serviceRemark: '用户确认如期出行。',
        status: 'CONFIRMED'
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
