<template>
  <div>
    <el-card shadow="never">
      <el-skeleton :loading="loading" animated>
        <el-row :gutter="16" justify="space-between">
          <el-col :xl="12" :lg="12" :md="12" :sm="24" :xs="24">
            <div class="flex items-center">
              <el-avatar :src="avatar" :size="70" class="mr-16px">
                <img src="@/assets/imgs/avatar.gif" alt="" />
              </el-avatar>
              <div>
                <div class="text-20px">
                  {{ t('workplace.welcome') }} {{ username }} {{ t('workplace.happyDay') }}
                </div>
                <div class="mt-10px text-14px text-gray-500">
                  {{ t('workplace.toady') }}，20℃ - 32℃！
                </div>
              </div>
            </div>
          </el-col>
          <el-col :xl="12" :lg="12" :md="12" :sm="24" :xs="24">
            <div class="h-70px flex items-center justify-end lt-sm:mt-10px">
              <div class="px-8px text-right">
                <div class="mb-16px text-14px text-gray-400">运营页面</div>
                <CountTo
                  class="text-20px"
                  :start-val="0"
                  :end-val="totalSate.project"
                  :duration="2600"
                />
              </div>
              <el-divider direction="vertical" />
              <div class="px-8px text-right">
                <div class="mb-16px text-14px text-gray-400">待确认订单</div>
                <CountTo
                  class="text-20px"
                  :start-val="0"
                  :end-val="totalSate.todo"
                  :duration="2600"
                />
              </div>
              <el-divider direction="vertical" border-style="dashed" />
              <div class="px-8px text-right">
                <div class="mb-16px text-14px text-gray-400">本月订单</div>
                <CountTo
                  class="text-20px"
                  :start-val="0"
                  :end-val="totalSate.access"
                  :duration="2600"
                />
              </div>
            </div>
          </el-col>
        </el-row>
      </el-skeleton>
    </el-card>
  </div>

  <el-row class="mt-8px" :gutter="8" justify="space-between">
    <el-col :xl="16" :lg="16" :md="24" :sm="24" :xs="24" class="mb-8px">
      <el-card shadow="never">
        <template #header>
          <div class="h-3 flex justify-between">
            <span>邮轮运营入口</span>
            <el-link
              type="primary"
              :underline="false"
              @click="handleShortcutClick('/cruise/overview')"
            >
              进入概览
            </el-link>
          </div>
        </template>
        <el-skeleton :loading="loading" animated>
          <el-row :gutter="8" class="gap-y-8px">
            <el-col
              v-for="(item, index) in projects"
              :key="`card-${index}`"
              :xl="8"
              :lg="8"
              :md="8"
              :sm="24"
              :xs="24"
              class="!flex"
            >
              <el-card
                shadow="hover"
                class="flex-1 cursor-pointer"
                body-class="flex h-full flex-col"
                @click="handleProjectClick(item.url)"
              >
                <div class="flex items-center">
                  <Icon
                    :icon="item.icon"
                    :size="25"
                    class="mr-8px flex-none"
                    :style="{ color: item.color }"
                  />
                  <span class="min-w-0 line-clamp-2 text-16px" :title="item.name">{{
                    item.name
                  }}</span>
                </div>
                <div
                  class="mt-12px break-all line-clamp-2 text-12px text-gray-400"
                  :title="item.message"
                >
                  {{ item.message }}
                </div>
                <div
                  class="mt-auto flex items-center justify-between gap-8px pt-12px text-12px text-gray-400"
                >
                  <span class="min-w-0 truncate" :title="item.personal">{{ item.personal }}</span>
                  <span class="shrink-0 whitespace-nowrap">
                    {{ formatTime(item.time, 'yyyy-MM-dd') }}
                  </span>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-skeleton>
      </el-card>

      <el-card shadow="never" class="mt-8px">
        <el-skeleton :loading="loading" animated>
          <el-row :gutter="20" justify="space-between">
            <el-col :xl="10" :lg="10" :md="24" :sm="24" :xs="24">
              <el-card shadow="hover" class="mb-8px">
                <el-skeleton :loading="loading" animated>
                  <Echart :options="pieOptionsData" :height="280" />
                </el-skeleton>
              </el-card>
            </el-col>
            <el-col :xl="14" :lg="14" :md="24" :sm="24" :xs="24">
              <el-card shadow="hover" class="mb-8px">
                <el-skeleton :loading="loading" animated>
                  <Echart :options="barOptionsData" :height="280" />
                </el-skeleton>
              </el-card>
            </el-col>
          </el-row>
        </el-skeleton>
      </el-card>
    </el-col>
    <el-col :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="mb-8px">
      <el-card shadow="never">
        <template #header>
          <div class="h-3 flex justify-between">
            <span>{{ t('workplace.shortcutOperation') }}</span>
          </div>
        </template>
        <el-skeleton :loading="loading" animated>
          <el-row>
            <el-col v-for="item in shortcut" :key="`team-${item.name}`" :span="8" class="mb-8px">
              <div class="flex items-center">
                <Icon :icon="item.icon" class="mr-8px" :style="{ color: item.color }" />
                <el-link type="default" :underline="false" @click="handleShortcutClick(item.url)">
                  {{ item.name }}
                </el-link>
              </div>
            </el-col>
          </el-row>
        </el-skeleton>
      </el-card>
      <el-card shadow="never" class="mt-8px">
        <template #header>
          <div class="h-3 flex justify-between">
            <span>运营提醒</span>
          </div>
        </template>
        <el-skeleton :loading="loading" animated>
          <div v-for="(item, index) in notice" :key="`dynamics-${index}`">
            <div class="flex items-center">
              <el-avatar :src="avatar" :size="35" class="mr-16px">
                <img src="@/assets/imgs/avatar.gif" alt="" />
              </el-avatar>
              <div>
                <div class="text-14px">
                  <Highlight :keys="item.keys.map((v) => t(v))">
                    {{ item.type }} : {{ item.title }}
                  </Highlight>
                </div>
                <div class="mt-16px text-12px text-gray-400">
                  {{ formatTime(item.date, 'yyyy-MM-dd') }}
                </div>
              </div>
            </div>
            <el-divider />
          </div>
        </el-skeleton>
      </el-card>
    </el-col>
  </el-row>
</template>
<script lang="ts" setup>
import { set } from 'lodash-es'
import { EChartsOption } from 'echarts'
import { formatTime } from '@/utils'

import { useUserStore } from '@/store/modules/user'
// import { useWatermark } from '@/hooks/web/useWatermark'
import type { WorkplaceTotal, Project, Notice, Shortcut } from './types'
import { pieOptions, barOptions } from './echarts-data'
import { useRouter } from 'vue-router'

defineOptions({ name: 'Index' })

const { t } = useI18n()
const router = useRouter()
const userStore = useUserStore()
// const { setWatermark } = useWatermark()
const loading = ref(true)
const avatar = userStore.getUser.avatar
const username = userStore.getUser.nickname
const pieOptionsData = reactive<EChartsOption>(pieOptions) as EChartsOption
// 获取统计数
let totalSate = reactive<WorkplaceTotal>({
  project: 0,
  access: 0,
  todo: 0
})

const getCount = async () => {
  const data = {
    project: 11,
    access: 386,
    todo: 18
  }
  totalSate = Object.assign(totalSate, data)
}

// 获取项目数
let projects = reactive<Project[]>([])
const getProject = async () => {
  projects = Object.assign(projects, [
    {
      name: '运营概览',
      icon: 'ep:data-line',
      message: '查看订单、库存、退款与会员运营关键指标',
      url: '/cruise/overview',
      personal: '邮轮运营',
      time: new Date('2026-07-01'),
      color: '#2f80ed'
    },
    {
      name: '航线管理',
      icon: 'ep:guide',
      message: '维护邮轮航线、上下架状态与推荐信息',
      url: '/cruise/product/route',
      personal: '产品运营',
      time: new Date('2026-07-02'),
      color: '#3fb27f'
    },
    {
      name: '航期管理',
      icon: 'ep:calendar',
      message: '配置出发日期、目的地、价格日历与售卖节奏',
      url: '/cruise/product/schedule',
      personal: '航期运营',
      time: new Date('2026-07-03'),
      color: '#13c2c2'
    },
    {
      name: '舱型配置',
      icon: 'ep:box',
      message: '维护航期舱型价格与差价规则',
      url: '/cruise/product/cabin',
      personal: '产品运营',
      time: new Date('2026-07-04'),
      color: '#fa8c16'
    },
    {
      name: '发布管理',
      icon: 'ep:promotion',
      message: '将航线、航期和舱型组合产品发布到用户端并配置库存',
      url: '/cruise/product/publish',
      personal: '产品运营',
      time: new Date('2026-07-05'),
      color: '#fa8c16'
    },
    {
      name: '订单确认',
      icon: 'ep:checked',
      message: '处理待确认订单、游客资料与供应商确认',
      url: '/cruise/order/confirm',
      personal: '订单运营',
      time: new Date('2026-07-06'),
      color: '#722ed1'
    },
    {
      name: '报表看板',
      icon: 'ep:pie-chart',
      message: '查看销售额、转化、库存消耗与渠道表现',
      url: '/cruise/report',
      personal: '经营分析',
      time: new Date('2026-07-07'),
      color: '#eb2f96'
    }
  ])
}

// 获取通知公告
let notice = reactive<Notice[]>([])
const getNotice = async () => {
  notice = Object.assign(notice, [
    {
      title: '今日有 18 笔订单等待确认，请优先处理临近出发航期',
      type: '订单提醒',
      keys: ['18', '临近出发'],
      date: new Date()
    },
    {
      title: '暑期亲子航线余量偏低，建议复核舱型配置与价格策略',
      type: '库存提醒',
      keys: ['暑期亲子', '库存'],
      date: new Date()
    },
    {
      title: '首页 Banner、页面路径、活动页与热门航线已拆分维护',
      type: '配置提醒',
      keys: ['后台首页管理', '页面路径'],
      date: new Date()
    },
    {
      title: '代理佣金与结算页已保留入口，后续可接入真实对账数据',
      type: '对账提醒',
      keys: ['代理佣金', '结算'],
      date: new Date()
    }
  ])
}

// 获取快捷入口
let shortcut = reactive<Shortcut[]>([])

const getShortcut = async () => {
  shortcut = Object.assign(shortcut, [
    {
      name: '运营概览',
      icon: 'ep:data-line',
      url: '/cruise/overview',
      color: '#2f80ed'
    },
    {
      name: '后台首页',
      icon: 'ep:setting',
      url: '/cruise/home/banner',
      color: '#13c2c2'
    },
    {
      name: '订单确认',
      icon: 'ep:checked',
      url: '/cruise/order/confirm',
      color: '#722ed1'
    },
    {
      name: '退款审批',
      icon: 'ep:wallet',
      url: '/cruise/refund',
      color: '#f5222d'
    },
    {
      name: '会员管理',
      icon: 'ep:medal',
      url: '/cruise/member/plan',
      color: '#faad14'
    },
    {
      name: '代理商管理',
      icon: 'ep:connection',
      url: '/cruise/agent/list',
      color: '#3fb27f'
    },
    {
      name: '发布管理',
      icon: 'ep:promotion',
      url: '/cruise/product/publish',
      color: '#fa8c16'
    }
  ])
}

// 用户来源
const getUserAccessSource = async () => {
  const data = [
    { value: 86, name: '阳台房' },
    { value: 64, name: '海景房' },
    { value: 52, name: '内舱房' },
    { value: 18, name: '套房' }
  ]
  set(pieOptionsData, 'title.text', '舱型配置占比')
  set(pieOptionsData, 'series.0.name', '舱型配置')
  set(
    pieOptionsData,
    'legend.data',
    data.map((v) => v.name)
  )
  pieOptionsData!.series![0].data = data.map((v) => {
    return {
      name: v.name,
      value: v.value
    }
  })
}
const barOptionsData = reactive<EChartsOption>(barOptions) as EChartsOption

// 周活跃量
const getWeeklyUserActivity = async () => {
  const data = [
    { value: 42, name: '周一' },
    { value: 56, name: '周二' },
    { value: 61, name: '周三' },
    { value: 49, name: '周四' },
    { value: 72, name: '周五' },
    { value: 83, name: '周六' },
    { value: 68, name: '周日' }
  ]
  set(barOptionsData, 'title.text', '本周订单趋势')
  set(
    barOptionsData,
    'xAxis.data',
    data.map((v) => v.name)
  )
  set(barOptionsData, 'series', [
    {
      name: '订单数',
      data: data.map((v) => v.value),
      type: 'bar'
    }
  ])
}

const getAllApi = async () => {
  await Promise.all([
    getCount(),
    getProject(),
    getNotice(),
    getShortcut(),
    getUserAccessSource(),
    getWeeklyUserActivity()
  ])
  loading.value = false
}

const handleProjectClick = (url: string) => {
  router.push(url)
}

const handleShortcutClick = (url: string) => {
  router.push(url)
}

getAllApi()
</script>
