# 邮轮荟前端原型工程

这是从当前系统抽离出来的前端工作区，用于后续原型打磨。抽离时保留了当前工作区里的前端源码状态，包括尚未提交的前端改动；没有复制 Java 后端、SQL 脚本、`node_modules`、`dist` 等运行或构建产物。

## 目录

- `admin-vue3/`：后台管理端，来源于 `server/yudao-ui/yudao-ui-admin-vue3`
- `mall-uniapp/`：商城/移动端，来源于 `server/yudao-ui/yudao-ui-mall-uniapp`
- `docs/`：原型打磨时最常用的接口与本地启动说明
- `assets/`：独立工程级别的补充素材
- `EXTRACTION_MANIFEST.md`：本次抽离清单

## 启动

后台管理端：

```powershell
cd admin-vue3
pnpm install
pnpm dev
```

也可以在本目录执行：

```powershell
npm run admin:dev
```

商城 H5：

```powershell
cd mall-uniapp
npm install
npm run dev:h5
```

也可以在本目录执行：

```powershell
npm run mall:dev:h5
```

## 默认接口

- 后台管理端本地环境默认请求 `http://localhost:48080/admin-api`
- 商城 H5 本地环境默认请求 `http://127.0.0.1:48080/app-api`
- 商城 H5 默认开发端口为 `3000`

如果只做静态原型打磨，可以先保留当前 mock/fallback 逻辑；如果要联调真实业务流，优先对照 `docs/cruise-backend-api.md` 和 `docs/cruise-phase1-backend-traceability.md`。

## 原型边界

这个工程是可继续打磨的前端副本，不是后端完整系统。建议在这里验证页面结构、视觉、交互和前端业务流；当某个设计决策稳定后，再决定是否回填到原系统目录。
