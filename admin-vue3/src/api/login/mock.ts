import type { TokenType } from './types'

const DEMO_TENANT_ID = 1
const DEMO_USER_ID = 1

export const mockGetTenantIdByName = () => Promise.resolve(DEMO_TENANT_ID)

export const mockGetTenantByWebsite = () =>
  Promise.resolve({
    id: DEMO_TENANT_ID,
    name: '游园荟'
  })

export const mockLogin = (): Promise<TokenType> =>
  Promise.resolve({
    id: 1,
    accessToken: 'cruise-demo-access-token',
    refreshToken: 'cruise-demo-refresh-token',
    userId: DEMO_USER_ID,
    userType: 2,
    clientId: 'cruise-demo-admin',
    expiresTime: Date.now() + 24 * 60 * 60 * 1000
  })

export const mockGetInfo = () =>
  Promise.resolve({
    user: {
      id: DEMO_USER_ID,
      username: 'admin',
      nickname: '演示管理员',
      deptId: 1,
      email: 'admin@youyuanhui.local',
      mobile: '13800000000',
      sex: 0,
      avatar: '',
      loginIp: '127.0.0.1',
      loginDate: new Date().toISOString()
    },
    roles: ['admin'],
    permissions: ['*:*:*'],
    menus: []
  })

export const mockLoginOut = () => Promise.resolve(true)