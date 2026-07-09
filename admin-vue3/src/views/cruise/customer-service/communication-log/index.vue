<template>
  <ContentWrap>
    <div class="page-head">
      <div>
        <h2>沟通记录</h2>
        <p>记录每次与用户的沟通内容，关联对应订单，支持按订单/用户查询。</p>
      </div>
      <el-button type="primary" @click="openCreate">
        <Icon icon="ep:plus" class="mr-5px" />新增沟通记录
      </el-button>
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
    <el-form :inline="true" label-width="116px" class="-mb-15px">
      <el-form-item label="按订单/用户查询">
        <el-input
          v-model="queryKeyword"
          clearable
          placeholder="订单号 / 用户名 / 手机号"
          class="!w-280px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="沟通方式">
        <el-select v-model="queryContactType" clearable placeholder="全部方式" class="!w-170px">
          <el-option label="电话" value="PHONE" />
          <el-option label="微信" value="WECHAT" />
          <el-option label="短信" value="SMS" />
          <el-option label="线下" value="OFFLINE" />
        </el-select>
      </el-form-item>
      <el-form-item label="联系结果">
        <el-select v-model="queryContactResult" clearable placeholder="全部结果" class="!w-170px">
          <el-option label="已接通" value="CONNECTED" />
          <el-option label="未联系到" value="NO_ANSWER" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table :data="filteredCommunicationRows" border stripe empty-text="暂无沟通记录">
      <el-table-column label="关联订单" prop="orderNo" fixed min-width="170">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">{{ row.orderNo }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="用户" prop="userName" width="110" />
      <el-table-column label="手机号" prop="mobile" min-width="140" />
      <el-table-column label="确认提醒" min-width="150">
        <template #default="{ row }">
          <el-tag :type="reminderTagType(row)" effect="plain">{{ serviceReminderText(row) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="沟通方式" prop="contactType" width="110">
        <template #default="{ row }">{{ contactTypeText(row.contactType) }}</template>
      </el-table-column>
      <el-table-column label="联系结果" prop="contactResult" width="120">
        <template #default="{ row }">
          <el-tag :type="contactResultMeta[row.contactResult]?.type || 'info'" effect="plain">
            {{ contactResultMeta[row.contactResult]?.label || row.contactResult }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="沟通内容" prop="content" min-width="260" show-overflow-tooltip />
      <el-table-column label="沟通时间" prop="contactTime" width="170" />
      <el-table-column label="操作人" prop="operatorName" width="120" />
      <el-table-column label="操作" fixed="right" align="center" width="180">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          <el-button link type="primary" @click="openEdit(row)">修改</el-button>
          <el-button link type="danger" @click="deleteLog(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <el-dialog v-model="createVisible" :title="editingLogId ? '修改沟通记录' : '新增沟通记录'" width="620px">
    <el-form ref="addFormRef" :model="addForm" :rules="addRules" label-width="112px">
      <el-form-item label="关联订单" prop="orderNo">
        <el-input v-model="addForm.orderNo" placeholder="请输入订单号" />
      </el-form-item>
      <el-form-item label="用户姓名" prop="userName">
        <el-input v-model="addForm.userName" placeholder="请输入用户姓名" />
      </el-form-item>
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="addForm.mobile" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item label="沟通方式" prop="contactType">
        <el-select v-model="addForm.contactType" class="!w-full">
          <el-option label="电话" value="PHONE" />
          <el-option label="微信" value="WECHAT" />
          <el-option label="短信" value="SMS" />
          <el-option label="线下" value="OFFLINE" />
        </el-select>
      </el-form-item>
      <el-form-item label="联系结果" prop="contactResult">
        <el-select v-model="addForm.contactResult" class="!w-full">
          <el-option label="已接通" value="CONNECTED" />
          <el-option label="未联系到" value="NO_ANSWER" />
        </el-select>
      </el-form-item>
      <el-form-item label="沟通内容" prop="content">
        <el-input v-model="addForm.content" type="textarea" :rows="4" placeholder="请输入沟通内容" />
      </el-form-item>
      <el-form-item label="操作人" prop="operatorName">
        <el-input v-model="addForm.operatorName" placeholder="请输入操作人" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="createVisible = false">取消</el-button>
      <el-button type="primary" @click="submitLog">保存</el-button>
    </template>
  </el-dialog>

  <el-drawer v-model="detailVisible" size="52%" :title="`沟通记录 ${currentLog?.orderNo || ''}`">
    <div v-if="currentLog">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="关联订单">{{ currentLog.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentLog.userName }} / {{ currentLog.mobile }}</el-descriptions-item>
        <el-descriptions-item label="沟通方式">{{ contactTypeText(currentLog.contactType) }}</el-descriptions-item>
        <el-descriptions-item label="联系结果">
          {{ contactResultMeta[currentLog.contactResult]?.label || currentLog.contactResult }}
        </el-descriptions-item>
        <el-descriptions-item label="确认提醒">{{ serviceReminderText(currentLog) }}</el-descriptions-item>
        <el-descriptions-item label="沟通时间">{{ currentLog.contactTime }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentLog.operatorName }}</el-descriptions-item>
        <el-descriptions-item label="沟通内容">{{ currentLog.content }}</el-descriptions-item>
      </el-descriptions>
    </div>
  </el-drawer>

</template>

<script setup lang="ts">
import dayjs from 'dayjs'

defineOptions({ name: 'CruiseCommunicationLog' })

type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

interface CommunicationRow {
  id: number
  orderNo: string
  userName: string
  mobile: string
  status: string
  departureDate: string
  contactType: string
  contactResult: string
  content: string
  contactTime: string
  operatorName: string
}

const contactTypeMap: Record<string, string> = {
  PHONE: '电话',
  WECHAT: '微信',
  SMS: '短信',
  OFFLINE: '线下'
}

const message = useMessage()

const contactResultMeta: Record<string, { label: string; type: TagType }> = {
  CONNECTED: { label: '已接通', type: 'success' },
  NO_ANSWER: { label: '未联系到', type: 'warning' }
}

const communicationRows = ref<CommunicationRow[]>([
  {
    id: 1,
    orderNo: 'CO202607060018',
    userName: '陈若琳',
    mobile: '138****5621',
    status: 'CONFIRMED',
    departureDate: '2026-07-18',
    contactType: 'PHONE',
    contactResult: 'CONNECTED',
    content: '用户确认如期出行，护照资料已补齐，提醒集合地点待最终通知。',
    contactTime: '2026-07-07 10:18',
    operatorName: '客服小周'
  },
  {
    id: 2,
    orderNo: 'CO202607050079',
    userName: '林嘉明',
    mobile: '139****8472',
    status: 'PRICE_ADJUST_PENDING',
    departureDate: '2026-07-20',
    contactType: 'WECHAT',
    contactResult: 'CONNECTED',
    content: '儿童年龄信息待用户确认，需根据确认结果决定是否生成补差价订单。',
    contactTime: '2026-07-07 11:02',
    operatorName: '客服小林'
  },
  {
    id: 3,
    orderNo: 'CO202607030112',
    userName: '王诗涵',
    mobile: '137****7309',
    status: 'WAITING_CONFIRM',
    departureDate: '2026-07-24',
    contactType: 'PHONE',
    contactResult: 'NO_ANSWER',
    content: '第一次电话未联系到，已安排下午二次跟进。',
    contactTime: '2026-07-07 09:36',
    operatorName: '客服小陈'
  }
])

const queryKeyword = ref('')
const queryContactType = ref('')
const queryContactResult = ref('')

const filteredCommunicationRows = computed(() => {
  const keyword = queryKeyword.value.trim()
  return communicationRows.value.filter((row) => {
    const inKeyword =
      !keyword ||
      row.orderNo.includes(keyword) ||
      row.userName.includes(keyword) ||
      row.mobile.includes(keyword)
    const inContactType = !queryContactType.value || row.contactType === queryContactType.value
    const inContactResult = !queryContactResult.value || row.contactResult === queryContactResult.value
    return inKeyword && inContactType && inContactResult
  })
})

const metricItems = computed(() => [
  { label: '沟通记录', value: `${filteredCommunicationRows.value.length} 条`, icon: 'ep:chat-dot-round', className: 'blue' },
  {
    label: '已接通',
    value: `${filteredCommunicationRows.value.filter((row) => row.contactResult === 'CONNECTED').length} 条`,
    icon: 'ep:checked',
    className: 'green'
  },
  {
    label: '未联系到',
    value: `${filteredCommunicationRows.value.filter((row) => row.contactResult === 'NO_ANSWER').length} 条`,
    icon: 'ep:bell',
    className: 'orange'
  }
])

const contactTypeText = (value: string) => contactTypeMap[value] || value

const orderStatusAliasMap: Record<string, string> = {
  '10': 'WAITING_CONFIRM',
  '20': 'TENTATIVE',
  '30': 'WAITING_CONFIRM',
  '40': 'WAITING_CONFIRM',
  '50': 'PRICE_ADJUST_PENDING',
  '60': 'CONFIRMED',
  WAITING_CUSTOMER_CONFIRM: 'WAITING_CONFIRM',
  TENTATIVE_SUCCESS: 'TENTATIVE',
  PRICE_DIFF_PENDING: 'PRICE_ADJUST_PENDING'
}

const normalizeOrderStatusValue = (status: unknown) => {
  const key = String(status || '')
  return orderStatusAliasMap[key] || key
}

const serviceReminderText = (row?: Pick<CommunicationRow, 'status' | 'departureDate'>) => {
  const status = normalizeOrderStatusValue(row?.status)
  if (!row?.departureDate) return status === 'WAITING_CONFIRM' ? '待客服确认列表' : '-'
  const departure = dayjs(row.departureDate)
  if (!departure.isValid()) return status === 'WAITING_CONFIRM' ? '待客服确认列表' : '-'
  const days = departure.startOf('day').diff(dayjs().startOf('day'), 'day')
  if (days >= 0 && days <= 15) return `待出发${days}天`
  if (status === 'WAITING_CONFIRM') return '待客服确认列表'
  return days > 15 ? `距出发${days}日` : '已过出发日'
}

const reminderTagType = (row: CommunicationRow): TagType => {
  const text = serviceReminderText(row)
  if (text === '-') return 'info'
  return normalizeOrderStatusValue(row.status) === 'WAITING_CONFIRM' ? 'warning' : 'primary'
}

const handleQuery = () => undefined

const resetQuery = () => {
  queryKeyword.value = ''
  queryContactType.value = ''
  queryContactResult.value = ''
}

const createVisible = ref(false)
const editingLogId = ref<number>()
const addFormRef = ref()
const addForm = reactive({
  orderNo: '',
  userName: '',
  mobile: '',
  contactType: 'PHONE',
  contactResult: 'CONNECTED',
  content: '',
  operatorName: ''
})

const addRules = {
  orderNo: [{ required: true, message: '请输入订单号', trigger: 'blur' }],
  userName: [{ required: true, message: '请输入用户姓名', trigger: 'blur' }],
  content: [{ required: true, message: '请输入沟通内容', trigger: 'blur' }]
}

const resetAddForm = () => {
  editingLogId.value = undefined
  addForm.orderNo = ''
  addForm.userName = ''
  addForm.mobile = ''
  addForm.contactType = 'PHONE'
  addForm.contactResult = 'CONNECTED'
  addForm.content = ''
  addForm.operatorName = ''
}

const fillAddForm = (row: CommunicationRow) => {
  addForm.orderNo = row.orderNo
  addForm.userName = row.userName
  addForm.mobile = row.mobile
  addForm.contactType = row.contactType
  addForm.contactResult = row.contactResult
  addForm.content = row.content
  addForm.operatorName = row.operatorName
}

const openCreate = () => {
  resetAddForm()
  createVisible.value = true
  nextTick(() => addFormRef.value?.clearValidate?.())
}

const openEdit = (row: CommunicationRow) => {
  editingLogId.value = row.id
  fillAddForm(row)
  createVisible.value = true
  nextTick(() => addFormRef.value?.clearValidate?.())
}

const submitLog = async () => {
  await addFormRef.value?.validate?.()
  if (editingLogId.value) {
    const index = communicationRows.value.findIndex((row) => row.id === editingLogId.value)
    if (index >= 0) {
      const updated = {
        ...communicationRows.value[index],
        orderNo: addForm.orderNo,
        userName: addForm.userName,
        mobile: addForm.mobile,
        contactType: addForm.contactType,
        contactResult: addForm.contactResult,
        content: addForm.content,
        operatorName: addForm.operatorName || '当前客服'
      }
      communicationRows.value.splice(index, 1, updated)
      if (currentLog.value?.id === updated.id) currentLog.value = updated
      message.success('沟通记录已更新')
    }
    createVisible.value = false
    editingLogId.value = undefined
    return
  }

  communicationRows.value.unshift({
    id: Date.now(),
    orderNo: addForm.orderNo,
    userName: addForm.userName,
    mobile: addForm.mobile,
    status: 'WAITING_CONFIRM',
    departureDate: '',
    contactType: addForm.contactType,
    contactResult: addForm.contactResult,
    content: addForm.content,
    contactTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    operatorName: addForm.operatorName || '当前客服'
  })
  createVisible.value = false
  message.success('沟通记录已新增')
}

const detailVisible = ref(false)
const currentLog = ref<CommunicationRow>()

const openDetail = (row: CommunicationRow) => {
  currentLog.value = row
  detailVisible.value = true
}

const deleteLog = async (row: CommunicationRow) => {
  await message.confirm(`确认删除订单 ${row.orderNo} 的沟通记录吗？`)
  const index = communicationRows.value.findIndex((item) => item.id === row.id)
  if (index < 0) return
  communicationRows.value.splice(index, 1)
  if (currentLog.value?.id === row.id) {
    currentLog.value = undefined
    detailVisible.value = false
  }
  message.success('沟通记录已删除')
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
  grid-template-columns: repeat(3, minmax(0, 1fr));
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
  &.orange { color: #d97706; background: #fff7ed; }
  &.green { color: #059669; background: #ecfdf5; }
}

@media (max-width: 960px) {
  .metric-grid {
    grid-template-columns: 1fr;
  }

  .page-head {
    display: block;
  }

  .page-head :deep(.el-button) {
    margin-top: 12px;
  }
}
</style>
