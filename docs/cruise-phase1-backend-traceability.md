# 邮轮荟一期后端追踪矩阵

本文档把一期功能清单映射到已实现后端资产。前端小程序页面和管理端 Vue 页面是后续消费者，不计为当前后端缺口；真实微信登录、支付、退款、订阅消息延后替换 Mock 适配器。

## 总体资产

- Maven 模块：`server/yudao-module-cruise`
- 数据库：`server/sql/mysql/ruoyi-vue-pro.sql` 中 48 张 `cruise_` 表、字典、菜单权限和业务样例种子
- 管理端接口：`cn.iocoder.yudao.module.cruise.controller.admin`
- 小程序接口：`cn.iocoder.yudao.module.cruise.controller.app`
- 定时任务：`cn.iocoder.yudao.module.cruise.job.CruiseOrderJob`
- Mock 集成：`framework/wechat`、`framework/payment`、`framework/refund`

## 需求到实现映射

| 功能组 | 表 | 服务/API/任务 | 覆盖点 |
| --- | --- | --- | --- |
| 首页配置与展示 | `cruise_banner`、`cruise_home_entry`、`cruise_navigation_target`、`cruise_activity_page`、`cruise_hot_route` | `AppHomeService`、`AppHomeController`、首页运营管理接口 | 只返回启用、可见、一期入口；二期入口种子保持不可见。 |
| 客服配置 | `cruise_customer_service_config` | `/app/customer-service/list`、`/cruise/customer-service-config/*` | 支持小程序展示和管理端增删改查。 |
| 邮轮基础资料 | `cruise_ship`、`cruise_port`、`cruise_destination`、`cruise_cabin_type` | 基础资料管理接口 | 支持启停、排序、分页和列表。 |
| 线路与内容 | `cruise_route`、`cruise_route_day`、`cruise_route_section` | `/app/cruise/routes/*`、线路管理接口 | 小程序只发现上架线路，详情含日程和内容板块。 |
| 航期、舱位、库存 | `cruise_schedule`、`cruise_schedule_cabin`、`cruise_inventory_log`、`cruise_schedule_import_batch` | `ScheduleCabinService`、导入和调库存接口 | 价格用分；调库存写流水；批量导入记录失败行。 |
| Mock 登录与用户资料 | `cruise_user_profile`、`cruise_user_identity`、`cruise_phone_bind_log` | `MockWechatAuthAdapter`、`CruiseUserService`、`/app/auth/*` | 登录幂等；手机号唯一；业务用户 ID 使用 `cruise_user_profile.id`。 |
| 常用出行人 | `cruise_passenger`、`cruise_passenger_file` | `PassengerService`、`/app/passengers/*` | 单用户最多 10 人，订单提交时复制乘客和文件快照。 |
| 预订提交 | `cruise_order`、`cruise_order_passenger`、`cruise_order_passenger_file`、`cruise_order_status_log` | `CruiseOrderService.submitBooking`、`/app/orders/booking/submit` | 创建 `TENTATIVE`，校验余位但不硬锁库存。 |
| 客服确认 | `cruise_service_confirm`、`cruise_communication_log`、`cruise_inventory_log` | `/cruise/orders/service-confirm`、`/cruise/orders/communication-log` | 无差价确认占用库存；沟通记录支持无法联系。 |
| 补差 | `cruise_price_adjust_order`、`cruise_payment_order` | `serviceConfirm`、`PaymentService.mockPaySuccess` | 有差价时创建补差单和支付单，Mock 支付后确认主订单。 |
| 变更申请 | `cruise_order_change_request`、`cruise_order_change` | `/app/orders/change-request`、`/cruise/orders/handle-change` | 状态机保护过期或非法流转。 |
| 订单取消与定时推进 | `cruise_order_status_log` | `CruiseOrderStateMachine`、`CruiseOrderJob` | 支持待确认提醒、补差超时关闭、出行中、完成。 |
| 退款 | `cruise_refund_order`、`cruise_refund_item`、`cruise_payment_order` | `RefundService`、`MockRefundAdapter`、退款 Admin/App API | 支持全退、部分退、仅补差退；审批和执行分离。 |
| 会员 | `cruise_member_plan`、`cruise_member_order`、`cruise_member_right`、`cruise_payment_order` | `MemberService`、会员 Admin/App API | 创建会员订单和支付单，Mock 支付成功后开通权益。 |
| 代理归因 | `cruise_agent`、`cruise_agent_qrcode`、`cruise_agent_bind` | `AgentService.bindScene`、`/app/agents/bind-scene` | 小程序仅得到绑定 ID，不暴露代理资料。 |
| 佣金 | `cruise_commission_rule`、`cruise_commission_record` | `generateCommissionForOrder`、佣金管理接口 | 订单完成后生成佣金，按订单幂等。 |
| 对账结算 | `cruise_reconciliation`、`cruise_reconciliation_item`、`cruise_settlement` | `/cruise/agents/reconciliation/*`、`/cruise/agents/settlement/*` | 汇总佣金记录，生成对账和线上/线下结算记录。 |
| 报表 | 订单、代理、佣金相关表 | `/cruise/reports/orders`、`/cruise/reports/agents` | 支持按时间、线路、航期、代理、状态维度聚合。 |
| 通知 | `cruise_notification_template`、`cruise_notification_event` | `NotificationService`、Mock 支付/退款/佣金/结算事件 | 记录待发送、已发送、失败和重试次数。 |
| 权限菜单 | `system_menu`、`system_dict_type`、`system_dict_data` | `ruoyi-vue-pro.sql` 种子 | 管理端页面虽未实现，`cruise:*` 权限已按资源分组落库。 |

## 一期验收链

| 验收链 | 当前后端证据 |
| --- | --- |
| 首页配置可见 | 首页表、`AppHomeService`、`/app/home/index`、二期隐藏入口种子。 |
| 线路配置到小程序发现 | 基础资料、线路、航期、舱位表和 Admin/App 双侧接口。 |
| Mock 登录 | `MockWechatAuthAdapter`、`/app/auth/mock-login`、用户身份种子。 |
| 提交预订 | `submitBooking`、订单和乘客快照表、状态日志。 |
| 15 天确认提醒 | `service_confirm_days_before`、`markWaitingConfirmOrders`、`CruiseOrderJob`。 |
| 客服确认 | `serviceConfirm`、客服确认表、库存流水。 |
| 补差支付 | `PriceAdjustOrderDO`、`PaymentOrderDO`、`mockPaySuccess`。 |
| 变更申请 | `submitChangeRequest`、`handleChangeRequest`、状态机。 |
| 补差超时关闭 | `closeExpiredPriceAdjustOrders`、任务参数 `closePriceAdjust`。 |
| 退款处理 | `applyRefund`、`approveRefund`、`executeRefund`、`MockRefundAdapter`。 |
| 会员购买 | `createMemberOrder`、`activateMemberOrder`、会员权益表。 |
| 代理归因 | `bindScene`、代理码、归因绑定表。 |
| 佣金生成 | `generateCommissionForOrder`、佣金规则和记录表。 |
| 对账结算 | `createReconciliation`、`createSettlement`、对账和结算表。 |
| 报表查询 | `ReportService`、订单和代理报表接口。 |
| 权限种子 | `system_menu` 中 `cruise:*` 菜单和按钮权限。 |
| Mock 驱动真实业务状态 | Mock 支付、退款事件写入 `cruise_wechat_mock_event` 并调用业务服务。 |

## 验证状态

- `mvn.cmd -pl yudao-module-cruise -am validate` 可用于验证 Maven 模块边界。
- 本机当前 Java 为 JDK 8 时，`compile`/`test` 会在上游 `yudao-common` 因 `target release 17` 失败；需切换 JDK 17 后运行完整测试。
- 已新增后端验收追踪测试在 `src/test/java/cn/iocoder/yudao/module/cruise/acceptance`，用于把上述链路绑定到真实代码和 SQL 种子。
