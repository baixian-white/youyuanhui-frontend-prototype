# 邮轮荟一期后端 API 合同

本文档记录 `server/yudao-module-cruise` 已提供的后端接口，供后续 uni-app 小程序和 Yudao 管理端页面接入。当前阶段已完成后端业务闭环，微信登录、微信支付、微信退款和订阅消息均使用 Mock 适配器，前端页面实现暂缓。

## 通用约定

- 管理端接口前缀为 `/cruise/**`，走 Yudao 管理后台认证与 `@PreAuthorize("@ss.hasPermission('cruise:*')")` 权限。
- 小程序接口前缀为 `/app/**`。一期使用 `POST /app/auth/mock-login` 返回的业务 `userId` 驱动后续调用，真实微信 `code2Session` 延后替换 `WechatAuthAdapter`。
- 金额字段均为分，字段名如 `minPrice`、`salePrice`、`totalAmount`、`commissionAmount`。
- 订单创建只做库存校验，不在提交时锁库存；客服确认或补差支付成功后才占用库存。
- 所有分页接口沿用 Yudao `PageParam` / `PageResult`，响应统一包在 `CommonResult`。

## 小程序端接口

### 认证与用户

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/app/auth/mock-login` | Mock 微信登录，创建或复用 `cruise_user_identity` 和 `cruise_user_profile`。 |
| POST | `/app/auth/bind-phone` | 绑定手机号，手机号全局唯一，写入 `cruise_phone_bind_log`。 |
| GET | `/app/auth/profile` | 查询当前业务用户资料、会员状态和代理归因快照。 |

### 首页与客服

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/app/home/index` | 返回可见轮播、一期入口、活动和热门线路；二期入口保持隐藏。 |
| GET | `/app/customer-service/list` | 返回启用的客服配置。 |

### 线路、航期与舱型

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/app/cruise/routes/page` | 查询已上架线路分页，可按出发港、目的地、关键字过滤。 |
| GET | `/app/cruise/routes/get` | 查询线路详情、行程日程、内容板块。 |
| GET | `/app/cruise/routes/schedules` | 查询线路下已上架航期。 |
| GET | `/app/cruise/routes/schedule-cabins` | 查询航期下可售舱型、价格和余位。 |

### 常用出行人

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/app/passengers/create` | 创建常用出行人及证件文件链接，单用户最多 10 个。 |
| PUT | `/app/passengers/update` | 更新常用出行人及文件链接。 |
| DELETE | `/app/passengers/delete` | 删除当前用户自己的常用出行人。 |
| GET | `/app/passengers/get` | 查询单个常用出行人。 |
| GET | `/app/passengers/list` | 查询当前用户常用出行人列表。 |

### 订单

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/app/orders/booking/submit` | 提交预订，生成 `TENTATIVE` 订单、乘客快照、文件快照和状态日志。 |
| GET | `/app/orders/page` | 查询当前用户订单分页。 |
| GET | `/app/orders/get` | 查询当前用户订单详情。 |
| POST | `/app/orders/change-request` | 用户提交变更申请，订单进入变更相关状态。 |

### 支付、退款、会员

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/app/payments/get` | 查询支付单。 |
| POST | `/app/payments/mock-success` | Mock 支付成功，按 `bizType` 激活会员或确认补差。 |
| POST | `/app/refunds/apply` | 用户申请全额、部分或补差退款。 |
| GET | `/app/refunds/get` | 查询退款单详情。 |
| GET | `/app/members/plans` | 查询启用会员方案。 |
| POST | `/app/members/orders/create` | 创建会员购买订单和支付单。 |
| GET | `/app/members/orders/get` | 查询会员订单。 |
| GET | `/app/members/rights` | 查询用户会员权益。 |

### 代理归因

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/app/agents/bind-scene` | 根据渠道场景码绑定代理归因，仅返回绑定记录 ID，不向用户暴露代理资料。 |

## 管理端接口

### 基础资料

以下资源均提供 `create`、`update`、`update-status`、`delete`、`get`、`page`、`list` 接口：

| 资源 | 路径前缀 | 权限前缀 |
| --- | --- | --- |
| 邮轮 | `/cruise/ship` | `cruise:ship:*` |
| 港口 | `/cruise/port` | `cruise:port:*` |
| 目的地 | `/cruise/destination` | `cruise:destination:*` |
| 舱型 | `/cruise/cabin-type` | `cruise:cabin-type:*` |

### 线路航期

以下资源均提供标准管理接口：

| 资源 | 路径前缀 | 权限前缀 |
| --- | --- | --- |
| 线路 | `/cruise/route` | `cruise:route:*` |
| 行程日程 | `/cruise/route-day` | `cruise:route-day:*` |
| 内容板块 | `/cruise/route-section` | `cruise:route-section:*` |
| 航期 | `/cruise/schedule` | `cruise:schedule:*` |
| 舱位库存 | `/cruise/schedule-cabin` | `cruise:schedule-cabin:*` |

额外接口：

- `PUT /cruise/schedule-cabin/adjust-inventory`：调整余位并写入库存流水。
- `POST /cruise/schedule-cabin/import-cabins`：批量导入舱位价格和库存，记录批次成功/失败数量。
- `/cruise/inventory-log/*`：只读查询库存流水。
- `/cruise/schedule-import-batch/*`：只读查询导入批次。

### 首页运营

以下资源均提供标准管理接口：

| 资源 | 路径前缀 | 权限前缀 |
| --- | --- | --- |
| 轮播图 | `/cruise/banner` | `cruise:banner:*` |
| 首页入口 | `/cruise/home-entry` | `cruise:home-entry:*` |
| 跳转目标 | `/cruise/navigation-target` | `cruise:navigation-target:*` |
| 活动页 | `/cruise/activity-page` | `cruise:activity-page:*` |
| 热门线路 | `/cruise/hot-route` | `cruise:hot-route:*` |

### 订单与退款

| 方法 | 路径 | 权限 | 用途 |
| --- | --- | --- | --- |
| GET | `/cruise/orders/page` | `cruise:order:query` | 查询订单分页。 |
| GET | `/cruise/orders/get` | `cruise:order:query` | 查询订单详情。 |
| POST | `/cruise/orders/service-confirm` | `cruise:order:confirm` | 客服确认订单，可无差价确认或创建补差单。 |
| POST | `/cruise/orders/communication-log` | `cruise:order:confirm` | 记录客服沟通、无法联系等日志。 |
| POST | `/cruise/orders/handle-change` | `cruise:order:change` | 处理用户变更申请。 |
| PUT | `/cruise/orders/cancel` | `cruise:order:cancel` | 管理端取消订单。 |
| GET | `/cruise/refunds/page` | `cruise:refund:query` | 查询退款分页。 |
| GET | `/cruise/refunds/get` | `cruise:refund:query` | 查询退款详情。 |
| POST | `/cruise/refunds/approve` | `cruise:refund:approve` | 审批或拒绝退款。 |
| POST | `/cruise/refunds/execute` | `cruise:refund:execute` | 执行 Mock 退款并回写状态。 |

### 会员、代理、报表与配置

| 方法 | 路径 | 权限 | 用途 |
| --- | --- | --- | --- |
| POST | `/cruise/members/plan/create` | `cruise:member-plan:create` | 创建会员方案。 |
| PUT | `/cruise/members/plan/update` | `cruise:member-plan:update` | 更新会员方案。 |
| GET | `/cruise/members/plan/get` | `cruise:member-plan:query` | 查询会员方案详情。 |
| GET | `/cruise/members/plan/page` | `cruise:member-plan:query` | 查询会员方案分页。 |
| GET | `/cruise/members/order/get` | `cruise:member-order:query` | 查询会员订单。 |
| GET | `/cruise/members/right/list` | `cruise:member-right:query` | 查询会员权益。 |
| POST | `/cruise/agents/create` | `cruise:agent:create` | 创建代理。 |
| PUT | `/cruise/agents/update` | `cruise:agent:update` | 更新代理。 |
| GET | `/cruise/agents/get` | `cruise:agent:query` | 查询代理详情。 |
| GET | `/cruise/agents/page` | `cruise:agent:query` | 查询代理分页。 |
| POST | `/cruise/agents/qrcode/create` | `cruise:agent-qrcode:create` | 生成 Mock 场景码。 |
| POST | `/cruise/agents/commission-rule/save` | `cruise:commission-rule:update` | 保存佣金规则。 |
| POST | `/cruise/agents/commission/generate` | `cruise:commission-record:create` | 按已完成订单生成佣金，幂等。 |
| GET | `/cruise/agents/commission/page` | `cruise:commission-record:query` | 查询佣金记录。 |
| POST | `/cruise/agents/reconciliation/create` | `cruise:reconciliation:create` | 创建对账批次并汇总佣金。 |
| GET | `/cruise/agents/reconciliation/get` | `cruise:reconciliation:query` | 查询对账批次。 |
| POST | `/cruise/agents/settlement/create` | `cruise:settlement:create` | 创建结算记录。 |
| GET | `/cruise/agents/settlement/get` | `cruise:settlement:query` | 查询结算记录。 |
| GET | `/cruise/reports/orders` | `cruise:report:query` | 订单经营汇总。 |
| GET | `/cruise/reports/agents` | `cruise:report:query` | 代理业绩/佣金汇总。 |
| `/cruise/customer-service-config/*` | `cruise:customer-service-config:*` | 客服配置增删改查。 |

## 定时任务

`CruiseOrderJob` 支持以下 `param`：

- `waitingConfirm`：按航期 `serviceConfirmDaysBefore` 将订单推进到待确认提醒链路。
- `closePriceAdjust`：关闭超时未支付的补差单。
- `boarding`：出发日推进为出行中。
- `complete`：返程后推进为已完成。
- `expireActivities`：刷新首页活动有效性。

## Mock 适配器

- `MockWechatAuthAdapter`：替代真实微信登录。
- `MockPaymentAdapter`：支付成功事件写入 `cruise_wechat_mock_event`，并驱动会员或补差业务状态。
- `MockRefundAdapter`：退款执行事件写入 `cruise_wechat_mock_event`，并回写退款状态。
- 通知模板和事件落在 `cruise_notification_template`、`cruise_notification_event`，一期不对接真实订阅消息。
