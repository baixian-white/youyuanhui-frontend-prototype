import { Layout } from '@/utils/routerHelper'

const { t } = useI18n()

const remainingRouter: AppRouteRecordRaw[] = [
  {
    path: '/redirect',
    component: Layout,
    name: 'RedirectRoot',
    children: [
      {
        path: '/redirect/:path(.*)',
        name: 'Redirect',
        component: () => import('@/views/Redirect/Redirect.vue'),
        meta: {}
      }
    ],
    meta: {
      hidden: true,
      noTagsView: true
    }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/index',
    name: 'RootHome',
    meta: {},
    children: [
      {
        path: 'index',
        component: () => import('@/views/Home/Index.vue'),
        name: 'DashboardIndex',
        meta: {
          title: t('router.home'),
          icon: 'ep:home-filled',
          noCache: false,
          affix: true
        }
      }
    ]
  },
  {
    path: '/cruise',
    component: Layout,
    redirect: '/cruise/overview',
    name: 'Cruise',
    meta: {
      title: '邮轮运营',
      icon: 'ep:ship',
      alwaysShow: true
    },
    children: [
      {
        path: 'overview',
        component: () => import('@/views/cruise/overview/index.vue'),
        name: 'CruiseOverview',
        meta: { title: '运营概览', icon: 'ep:data-line' }
      },
      {
        path: 'product',
        name: 'CruiseProductManagement',
        redirect: '/cruise/product/port',
        meta: { title: '产品管理', icon: 'ep:goods', alwaysShow: true },
        children: [
          {
            path: 'port',
            component: () => import('@/views/cruise/port/index.vue'),
            name: 'CruiseProductPort',
            meta: { title: '港口/目的地管理', icon: 'ep:place' }
          },
          {
            path: 'ship',
            component: () => import('@/views/cruise/ship/index.vue'),
            name: 'CruiseProductShip',
            meta: { title: '邮轮管理', icon: 'ep:ship' }
          },
          {
            path: 'route',
            component: () => import('@/views/cruise/route/index.vue'),
            name: 'CruiseProductRoute',
            meta: { title: '航线管理', icon: 'ep:guide' }
          },
          {
            path: 'schedule',
            component: () => import('@/views/cruise/product/schedule/index.vue'),
            name: 'CruiseProductSchedule',
            meta: { title: '航期管理', icon: 'ep:calendar' }
          },
          {
            path: 'cabin',
            component: () => import('@/views/cruise/inventory/cabin/index.vue'),
            name: 'CruiseProductCabin',
            meta: { title: '舱型管理', icon: 'ep:box' }
          },
          {
            path: 'publish',
            component: () => import('@/views/cruise/product/publish/index.vue'),
            name: 'CruiseProductPublish',
            meta: { title: '发布管理', icon: 'ep:promotion' }
          }
        ]
      },
      {
        path: 'ship',
        component: () => import('@/views/cruise/ship/index.vue'),
        name: 'CruiseShip',
        meta: { title: '邮轮管理', icon: 'ep:ship', hidden: true }
      },
      {
        path: 'port',
        component: () => import('@/views/cruise/port/index.vue'),
        name: 'CruisePort',
        meta: { title: '港口/目的地管理', icon: 'ep:place', hidden: true }
      },
      {
        path: 'route',
        component: () => import('@/views/cruise/route/index.vue'),
        name: 'CruiseRoute',
        meta: { title: '航线管理', icon: 'ep:guide', hidden: true }
      },
      {
        path: 'schedule',
        component: () => import('@/views/cruise/product/schedule/index.vue'),
        name: 'CruiseSchedule',
        meta: { title: '航期管理', icon: 'ep:calendar', hidden: true }
      },
      {
        path: 'inventory/cabin',
        component: () => import('@/views/cruise/inventory/cabin/index.vue'),
        name: 'CruiseScheduleCabin',
        meta: { title: '舱型管理', icon: 'ep:box', hidden: true }
      },
      {
        path: 'home',
        name: 'CruiseHomeManagement',
        redirect: '/cruise/home/banner',
        meta: { title: '首页管理', icon: 'ep:setting', alwaysShow: true },
        children: [
          {
            path: 'navigation-target',
            component: () => import('@/views/cruise/home/navigation-target/index.vue'),
            name: 'CruiseNavigationTarget',
            meta: { title: '页面路径管理', icon: 'ep:position' }
          },
          {
            path: 'activity-page',
            component: () => import('@/views/cruise/home/activity-page/index.vue'),
            name: 'CruiseActivityPage',
            meta: { title: '活动页管理', icon: 'ep:promotion' }
          },
          {
            path: 'hot-route',
            component: () => import('@/views/cruise/home/hot-route/index.vue'),
            name: 'CruiseHotRoute',
            meta: { title: '热门航线配置', icon: 'ep:star' }
          },
          {
            path: 'banner',
            component: () => import('@/views/cruise/home/banner/index.vue'),
            name: 'CruiseHomeBanner',
            meta: { title: 'Banner配置', icon: 'ep:picture' }
          }
        ]
      },
      {
        path: 'home-config',
        component: () => import('@/views/cruise/home-config/index.vue'),
        name: 'CruiseHomeConfig',
        meta: { title: '首页运营配置', icon: 'ep:setting', hidden: true }
      },
      {
        path: 'user/list',
        component: () => import('@/views/cruise/user/list/index.vue'),
        name: 'CruiseUserList',
        meta: { title: '用户列表', icon: 'ep:user' }
      },
      {
        path: 'customer-service/travel-confirm',
        component: () => import('@/views/cruise/order/confirm/index.vue'),
        name: 'CruiseCustomerServiceTravelConfirm',
        meta: { title: '出行确认列表', icon: 'ep:checked' }
      },
      {
        path: 'customer-service/communication-log',
        component: () => import('@/views/cruise/customer-service/communication-log/index.vue'),
        name: 'CruiseCustomerServiceCommunicationLog',
        meta: { title: '沟通记录', icon: 'ep:chat-dot-round' }
      },
      {
        path: 'order',
        name: 'CruiseOrderManagement',
        redirect: '/cruise/order/list',
        meta: { title: '订单管理', icon: 'ep:tickets', alwaysShow: true },
        children: [
          {
            path: 'list',
            component: () => import('@/views/cruise/order/confirm/index.vue'),
            name: 'CruiseOrderList',
            meta: { title: '订单列表', icon: 'ep:list' }
          },
          {
            path: 'detail/:id?',
            component: () => import('@/views/cruise/order/confirm/index.vue'),
            name: 'CruiseOrderDetail',
            meta: {
              title: '订单详情',
              icon: 'ep:view',
              hidden: true,
              canTo: true,
              activeMenu: '/cruise/order/list'
            }
          },
          {
            path: 'status',
            component: () => import('@/views/cruise/order/confirm/index.vue'),
            name: 'CruiseOrderStatusOperation',
            meta: { title: '状态操作', icon: 'ep:operation' }
          },
          {
            path: 'price-diff',
            component: () => import('@/views/cruise/order/confirm/index.vue'),
            name: 'CruiseOrderPriceDiff',
            meta: { title: '差价管理', icon: 'ep:money' }
          },
          {
            path: 'refund/audit',
            component: () => import('@/views/cruise/refund/index.vue'),
            name: 'CruiseRefundAudit',
            meta: { title: '退款审核', icon: 'ep:stamp' }
          },
          {
            path: 'refund/execute',
            component: () => import('@/views/cruise/refund/index.vue'),
            name: 'CruiseRefundExecute',
            meta: { title: '退款执行', icon: 'ep:wallet' }
          }
        ]
      },
      {
        path: 'order/confirm',
        component: () => import('@/views/cruise/order/confirm/index.vue'),
        name: 'CruiseOrderConfirm',
        meta: { title: '订单列表', icon: 'ep:tickets', hidden: true }
      },
      {
        path: 'refund',
        redirect: '/cruise/order/refund/audit',
        name: 'CruiseRefund',
        meta: { title: '退款审核', icon: 'ep:wallet', hidden: true }
      },
      {
        path: 'member/plan',
        component: () => import('@/views/cruise/member/plan/index.vue'),
        name: 'CruiseMemberPlan',
        meta: { title: '会员管理', icon: 'ep:medal' }
      },
      {
        path: 'agent',
        name: 'CruiseAgentManagement',
        redirect: '/cruise/agent/list',
        meta: { title: '代理商管理', icon: 'ep:connection', alwaysShow: true },
        children: [
          {
            path: 'list',
            component: () => import('@/views/cruise/agent/list/index.vue'),
            name: 'CruiseAgentList',
            meta: { title: '代理商列表', icon: 'ep:user' }
          },
          {
            path: 'qrcode',
            component: () => import('@/views/cruise/agent/qrcode/index.vue'),
            name: 'CruiseAgentQrCode',
            meta: { title: '二维码操作', icon: 'ep:picture' }
          },
          {
            path: 'commission-rule',
            component: () => import('@/views/cruise/agent/commission-rule/index.vue'),
            name: 'CruiseAgentCommissionRule',
            meta: { title: '佣金规则配置', icon: 'ep:money' }
          },
          {
            path: 'reconciliation',
            component: () => import('@/views/cruise/agent/reconciliation/index.vue'),
            name: 'CruiseAgentReconciliation',
            meta: { title: '对账管理', icon: 'ep:tickets' }
          },
          {
            path: 'settlement',
            component: () => import('@/views/cruise/agent/settlement/index.vue'),
            name: 'CruiseAgentSettlement',
            meta: { title: '结算操作', icon: 'ep:wallet' }
          }
        ]
      },
      {
        path: 'report',
        component: () => import('@/views/cruise/report/index.vue'),
        name: 'CruiseReport',
        meta: { title: '报表看板', icon: 'ep:pie-chart' }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    name: 'UserInfo',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'profile',
        component: () => import('@/views/Profile/Index.vue'),
        name: 'Profile',
        meta: {
          canTo: true,
          hidden: true,
          noTagsView: false,
          icon: 'ep:user',
          title: t('common.profile')
        }
      },
      {
        path: 'notify-message',
        component: () => import('@/views/system/notify/my/index.vue'),
        name: 'MyNotifyMessage',
        meta: {
          canTo: true,
          hidden: true,
          noTagsView: false,
          icon: 'ep:message',
          title: '我的站内信'
        }
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/Login/Login.vue'),
    name: 'Login',
    meta: {
      hidden: true,
      title: t('router.login'),
      noTagsView: true
    }
  },
  {
    path: '/sso',
    component: () => import('@/views/Login/Login.vue'),
    name: 'SSOLogin',
    meta: {
      hidden: true,
      title: t('router.login'),
      noTagsView: true
    }
  },
  {
    path: '/social-login',
    component: () => import('@/views/Login/SocialLogin.vue'),
    name: 'SocialLogin',
    meta: {
      hidden: true,
      title: t('router.socialLogin'),
      noTagsView: true
    }
  },
  {
    path: '/403',
    component: () => import('@/views/Error/403.vue'),
    name: 'NoAccess',
    meta: {
      hidden: true,
      title: '403',
      noTagsView: true
    }
  },
  {
    path: '/404',
    component: () => import('@/views/Error/404.vue'),
    name: 'NoFound',
    meta: {
      hidden: true,
      title: '404',
      noTagsView: true
    }
  },
  {
    path: '/500',
    component: () => import('@/views/Error/500.vue'),
    name: 'Error',
    meta: {
      hidden: true,
      title: '500',
      noTagsView: true
    }
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/Error/404.vue'),
    name: 'Fallback404',
    meta: {
      title: '404',
      hidden: true,
      breadcrumb: false
    }
  }
]

export default remainingRouter
