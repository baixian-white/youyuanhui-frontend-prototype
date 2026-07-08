# 前端抽离清单

抽离日期：2026-07-07

## 来源

- `server/yudao-ui/yudao-ui-admin-vue3` -> `admin-vue3`
- `server/yudao-ui/yudao-ui-mall-uniapp` -> `mall-uniapp`
- `docs/cruise-backend-api.md` -> `docs/cruise-backend-api.md`
- `docs/cruise-phase1-backend-traceability.md` -> `docs/cruise-phase1-backend-traceability.md`
- `docs/local-startup.md` -> `docs/local-startup.md`
- `logo.png` -> `assets/logo.png`

## 已排除

- `node_modules/`
- `dist/`
- `.image/`
- `unpackage/`
- 常见本地缓存与日志文件

## 原型重点文件

后台管理端：

- `admin-vue3/src/views/cruise/`
- `admin-vue3/src/api/cruise/index.ts`
- `admin-vue3/src/router/modules/remaining.ts`
- `admin-vue3/.env.local`

商城/移动端：

- `mall-uniapp/pages/cruise/`
- `mall-uniapp/sheep/api/cruise/`
- `mall-uniapp/sheep/request/index.js`
- `mall-uniapp/pages.json`
- `mall-uniapp/.env`

## 说明

- 本次抽离是从当前工作区直接复制，包含抽离时前端目录里的未提交改动。
- 本工程不包含后端服务，接口联调需要另行启动原系统后端。
- 原型阶段可以优先在这里调整 UI 和交互；确认后的稳定改动再回填到原系统。
