<template>
  <s-layout title="订单详情" navbar="normal" :bgStyle="cruiseBg">
    <view class="page" v-if="order">
      <view class="status-card">
        <view class="status-head">
          <view :class="['type-badge', orderTypeMeta(order.orderType).className]">
            {{ orderTypeMeta(order.orderType).text }}
          </view>
          <view :class="['status', statusMeta(order.status).className]">
            {{ statusMeta(order.status).text }}
          </view>
        </view>
        <view class="route-name">{{ order.routeName }}</view>
        <view class="order-no">{{ order.orderNo }}</view>
        <view class="amount-row">
          <view>
            <text>订单金额</text>
            <view>￥{{ fen2yuan(order.totalAmount) }}</view>
          </view>
          <view>
            <text>已支付</text>
            <view>￥{{ fen2yuan(order.paidAmount) }}</view>
          </view>
          <view>
            <text>已退款</text>
            <view>￥{{ fen2yuan(order.refundAmount) }}</view>
          </view>
        </view>
      </view>

      <view class="info-card">
        <view class="section-title">订单完整信息</view>
        <view v-for="item in orderInfoRows" :key="item.label" class="row">
          <text>{{ item.label }}</text>
          <view>{{ item.value }}</view>
        </view>
      </view>

      <view class="info-card" v-if="passengers.length">
        <view class="section-title">登船人</view>
        <view v-for="passenger in passengers" :key="passenger.id || passenger.name" class="passenger-row">
          <view>
            <view class="passenger-name">{{ passenger.name }}</view>
            <view class="muted">{{ passenger.englishName || '未填写英文名' }}</view>
          </view>
          <view class="passenger-cert">
            {{ passenger.certificateType || '证件' }} {{ passenger.certificateNo || '-' }}
          </view>
        </view>
      </view>

      <view class="notice-card price-diff-notice" v-if="pendingPriceAdjust">
        <view class="section-title">补差价通知</view>
        <view class="notice-copy">
          客服已生成补差价订单，请在截止时间前完成差价支付。
        </view>
        <view class="notice-grid">
          <view>
            <text>差价金额</text>
            <view>￥{{ fen2yuan(pendingPriceAdjust.amount) }}</view>
          </view>
          <view>
            <text>支付截止</text>
            <view>{{ pendingPriceAdjust.expireTime || '客服通知为准' }}</view>
          </view>
        </view>
        <view class="service-note">差价订单超时将自动关闭，客服会推送降级或取消处理结果。</view>
      </view>

      <view class="info-card boarding-section" v-if="hasBoardingInfo">
        <view class="section-title">出发登船信息</view>
        <view class="row">
          <text>集合地点</text>
          <view>{{ boardingInfo.boardingPlace || '-' }}</view>
        </view>
        <view class="row">
          <text>集合时间</text>
          <view>{{ boardingInfo.boardingTime || '-' }}</view>
        </view>
        <view class="row">
          <text>所需证件</text>
          <view>{{ requiredDocumentsText }}</view>
        </view>
        <view class="service-note">登船通知：{{ boardingInfo.noticeContent || '订单已进入出发登船状态，请按通知信息办理登船。' }}</view>
      </view>

      <view class="info-card">
        <view class="section-title">支付记录</view>
        <view v-if="paymentRecords.length">
          <view v-for="payment in paymentRecords" :key="payment.id || payment.paymentNo" class="record-row">
            <view>
              <view class="record-title">{{ payment.paymentNo }}</view>
              <view class="muted">{{ payment.payChannel }} · {{ payment.paidTime || '待支付' }}</view>
            </view>
            <view class="record-side">
              <view :class="['mini-status', paymentStatusMeta(payment.status).className]">
                {{ paymentStatusMeta(payment.status).text }}
              </view>
              <view class="record-amount">￥{{ fen2yuan(payment.amount) }}</view>
            </view>
          </view>
        </view>
        <view v-else class="empty-copy">暂无支付记录，客服确认后会生成支付单。</view>
      </view>

      <view class="info-card">
        <view class="section-title">差价记录</view>
        <view v-if="priceAdjustRecords.length">
          <view
            v-for="adjust in priceAdjustRecords"
            :key="adjust.id || adjust.adjustNo"
            class="record-row"
          >
            <view>
              <view class="record-title">{{ adjust.adjustNo || '差价单' }}</view>
              <view class="muted">{{ adjust.reason || '舱型/航期变更产生差价' }}</view>
              <view class="muted" v-if="adjust.expireTime">截止 {{ adjust.expireTime }}</view>
            </view>
            <view class="record-side">
              <view class="mini-status warning">{{ adjust.status }}</view>
              <view class="record-amount">￥{{ fen2yuan(adjust.amount) }}</view>
            </view>
          </view>
        </view>
        <view v-else class="empty-copy">暂无差价记录。</view>
      </view>

      <view class="info-card">
        <view class="section-title">状态流转</view>
        <view v-for="item in displayStatusLogs" :key="item.id || item.actionTime" class="timeline-row">
          <view class="dot" />
          <view class="timeline-copy">
            <view class="timeline-title">{{ statusMeta(item.afterStatus).text }}</view>
            <view class="timeline-desc">
              {{ item.actionTime }} · {{ item.operatorName || item.operatorType || '系统' }}
            </view>
            <view class="timeline-remark">{{ item.remark || item.actionType }}</view>
          </view>
        </view>
      </view>

      <view class="info-card">
        <view class="section-title">客服备注</view>
        <view class="service-note">
          {{ order.customerServiceRemark || order.serviceNote || '暂无客服备注。' }}
        </view>
      </view>

      <view class="info-card refund-section">
        <view class="section-title">退款进度</view>
        <view v-if="refundRecords.length">
          <view v-for="refund in refundRecords" :key="refund.id || refund.refundNo" class="refund-row">
            <view class="refund-top">
              <view class="record-title">{{ refund.refundNo }}</view>
              <view :class="['mini-status', refundStatusMeta(refund.status).className]">
                {{ refundStatusMeta(refund.status).text }}
              </view>
            </view>
            <view class="refund-grid">
              <view>
                <text>退款金额</text>
                <view>￥{{ fen2yuan(refund.amount) }}</view>
              </view>
              <view>
                <text>申请时间</text>
                <view>{{ refund.applyTime || '-' }}</view>
              </view>
              <view>
                <text>预计到账</text>
                <view>{{ refund.expectedArrivalTime || '审核通过后 1-3 个工作日' }}</view>
              </view>
            </view>
            <view class="service-note">退款到账通知：状态更新后将通过订单消息提醒。</view>
          </view>
        </view>
        <view v-else class="empty-copy">暂无退款记录，可在下方发起退款申请。</view>

        <view class="refund-form">
          <view class="form-label">退款申请原因</view>
          <textarea
            v-model="refundReason"
            class="refund-input"
            placeholder="请输入退款原因，后端接入后会提交至退款审核"
            maxlength="120"
          />
        </view>
      </view>

      <view class="action-bar">
        <button
          v-if="canApplyRefund"
          class="ss-reset-button action-btn"
          @tap="applyRefund"
        >
          申请退款
        </button>
        <button
          v-if="canPayDifference"
          class="ss-reset-button action-btn primary"
          @tap="payDifference"
        >
          差价支付
        </button>
        <button class="ss-reset-button action-btn ghost" @tap="submitChangeRequest">申请改期</button>
      </view>
    </view>

    <view v-else class="loading-state">
      <wd-loading color="#43adf8" />
      <text>正在加载订单详情</text>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import CruiseApi from '@/sheep/api/cruise';
  import {
    cruiseBg,
    cruiseToast,
    fen2yuan,
    orderTypeMeta,
    paymentStatusMeta,
    refundStatusMeta,
    statusMeta,
  } from './utils';

  const order = ref(null);
  const refundReason = ref('');

  const passengers = computed(() => order.value?.passengers || []);
  const paymentRecords = computed(() => order.value?.paymentRecords || order.value?.payments || []);
  const priceAdjustRecords = computed(
    () => order.value?.priceAdjustRecords || order.value?.priceAdjustOrders || [],
  );
  const refundRecords = computed(() => order.value?.refundRecords || []);
  const pendingPriceAdjust = computed(() =>
    priceAdjustRecords.value.find((item) =>
      ['待支付', 'PENDING', 'UNPAID', 'PRICE_DIFF_PENDING'].includes(item.status),
    ),
  );
  const boardingInfo = computed(() => order.value?.boardingInfo || order.value?.boardingNotice || {});
  const hasBoardingInfo = computed(
    () => order.value?.status === 'BOARDING' || Boolean(boardingInfo.value.boardingPlace),
  );
  const requiredDocumentsText = computed(() => {
    const docs = boardingInfo.value.requiredDocuments;
    if (Array.isArray(docs)) return docs.filter(Boolean).join('、') || '-';
    return docs || '-';
  });
  const displayStatusLogs = computed(() => {
    const logs = order.value?.statusLogs || [];
    if (logs.length) return logs;
    return [
      {
        id: 'fallback-submit',
        afterStatus: 'TENTATIVE',
        actionTime: order.value?.createTime || '-',
        operatorName: '系统',
        remark: '订单已生成。',
      },
      {
        id: 'fallback-current',
        afterStatus: order.value?.status,
        actionTime: '-',
        operatorName: '当前状态',
        remark: '等待下一业务节点更新。',
      },
    ];
  });

  const orderInfoRows = computed(() => {
    const current = order.value || {};
    return [
      { label: '订单类型', value: orderTypeMeta(current.orderType).text },
      { label: '航线/商品', value: current.routeName || '-' },
      { label: '邮轮', value: current.shipName || '-' },
      { label: '出发港口', value: current.departurePort || '-' },
      { label: '目的地', value: current.destination || '-' },
      { label: '航期', value: current.scheduleCode || '-' },
      { label: '出发日期', value: current.departureDate || '-' },
      { label: '返程日期', value: current.returnDate || '-' },
      { label: '舱型/规格', value: current.cabinTypeName || '-' },
      { label: '出行人数', value: `${current.passengerCount || 0} 人` },
    ];
  });

  const canPayDifference = computed(() =>
    ['PRICE_ADJUST_PENDING', 'PRICE_DIFF_PENDING'].includes(order.value?.status),
  );
  const canApplyRefund = computed(
    () =>
      Number(order.value?.paidAmount || 0) > Number(order.value?.refundAmount || 0) &&
      !['REFUNDING', 'REFUNDED', 'CANCELLED'].includes(order.value?.status),
  );

  function getUnpaidPayment() {
    return paymentRecords.value.find((item) => ['UNPAID', 'PAYING'].includes(item.status));
  }

  async function payDifference() {
    const payment = getUnpaidPayment();
    if (!payment) {
      cruiseToast('暂无待支付差价单');
      return;
    }
    await CruiseApi.mockPaySuccess({ paymentOrderId: payment.id });
    payment.status = 'PAID';
    payment.paidTime = '刚刚';
    order.value.status = 'BOARDING';
    if (!order.value.boardingInfo) {
      order.value.boardingInfo = {
        boardingPlace: order.value.departurePort || '以客服登船通知为准',
        boardingTime: '以客服通知为准',
        requiredDocuments: ['身份证', '护照', '订单确认短信'],
        noticeContent: '差价支付完成，订单已进入出发登船状态。',
      };
    }
    cruiseToast('已模拟差价支付成功');
  }

  async function applyRefund() {
    if (!canApplyRefund.value) {
      cruiseToast('当前订单暂不可退款');
      return;
    }
    const reason = refundReason.value.trim() || '用户在订单详情页发起退款申请';
    const payment = paymentRecords.value.find((item) => item.status === 'PAID') || {};
    const amount = Number(order.value.paidAmount || order.value.totalAmount || 0) - Number(order.value.refundAmount || 0);
    const res = await CruiseApi.applyRefund({
      orderId: order.value.id,
      paymentOrderId: payment.id,
      refundType: amount >= Number(order.value.totalAmount || 0) ? 'FULL' : 'PARTIAL',
      amount,
      reason,
    });
    if (res.code !== 0) {
      cruiseToast(res.msg || '退款申请提交失败');
      return;
    }
    const { data } = res;
    order.value.status = 'REFUNDING';
    order.value.refundRecords = [
      {
        id: data.id || Date.now(),
        refundNo: data.refundNo || `RF${Date.now()}`,
        amount,
        reason,
        status: data.status || 'REFUND_APPLIED',
        applyTime: '刚刚',
        expectedArrivalTime: '审核通过后 1-3 个工作日',
      },
      ...refundRecords.value,
    ];
    cruiseToast(`已提交申请 ${order.value.refundRecords[0].refundNo}`);
  }

  async function submitChangeRequest() {
    const res = await CruiseApi.submitChangeRequest({
      orderId: order.value.id,
      changeType: 'CHANGE_SCHEDULE',
      reason: '用户在订单详情页申请改期',
    });
    if (res.code !== 0) {
      cruiseToast(res.msg || '改期申请提交失败');
      return;
    }
    cruiseToast('已提交改期申请');
  }

  onLoad(async (options = {}) => {
    const { data } = await CruiseApi.getOrder(Number(options.id || 501));
    order.value = data;
    if (options.focus === 'refund') {
      refundReason.value = '因个人行程变化申请退款';
    }
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 160rpx;
  }

  .status-card,
  .notice-card,
  .info-card {
    margin-bottom: 20rpx;
    padding: 24rpx;
    border: 1rpx solid #eaf0f4;
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 10rpx 28rpx rgba(30, 74, 104, 0.07);
  }

  .status-card {
    color: #fff;
    background: linear-gradient(135deg, #0b2458, #43adf8 62%, #43adf8);
  }

  .notice-card {
    border-color: #ffdba8;
    background: #fffaf1;
  }

  .status-head,
  .amount-row,
  .record-row,
  .refund-top,
  .action-bar {
    display: flex;
    align-items: center;
  }

  .status-head,
  .record-row,
  .refund-top {
    justify-content: space-between;
    gap: 18rpx;
  }

  .type-badge,
  .status,
  .mini-status {
    flex: 0 0 auto;
    padding: 6rpx 12rpx;
    font-size: 22rpx;
    border-radius: 8rpx;
  }

  .type-badge {
    color: #43adf8;
    background: #e9f8fb;

    &.member {
      color: #8d5b10;
      background: #fff4dd;
    }

    &.culture {
      color: #804d73;
      background: #f8edf6;
    }
  }

  .status,
  .mini-status {
    &.warning {
      color: #b26a00;
      background: #fff4df;
    }

    &.success {
      color: #198754;
      background: #eaf8f1;
    }

    &.danger {
      color: #c2412f;
      background: #fff0ec;
    }

    &.info {
      color: #607080;
      background: #eef2f5;
    }
  }

  .route-name {
    margin-top: 18rpx;
    font-size: 36rpx;
    font-weight: 800;
    line-height: 1.35;
  }

  .order-no {
    margin-top: 10rpx;
    color: rgba(255, 255, 255, 0.78);
    font-size: 24rpx;
  }

  .amount-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 22rpx;

    view {
      min-width: 0;
    }

    text {
      display: block;
      color: rgba(255, 255, 255, 0.72);
      font-size: 21rpx;
    }

    view view {
      overflow: hidden;
      margin-top: 8rpx;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 26rpx;
      font-weight: 800;
    }
  }

  .section-title {
    margin-bottom: 10rpx;
    color: #213142;
    font-size: 30rpx;
    font-weight: 800;
  }

  .row {
    display: flex;
    justify-content: space-between;
    gap: 22rpx;
    padding: 18rpx 0;
    color: #213142;
    font-size: 25rpx;
    border-bottom: 1rpx solid #edf2f5;

    &:last-child {
      border-bottom: 0;
    }

    text {
      flex: 0 0 150rpx;
      color: #748492;
    }

    view {
      min-width: 0;
      text-align: right;
      line-height: 1.35;
    }
  }

  .passenger-row {
    display: flex;
    justify-content: space-between;
    gap: 18rpx;
    padding: 18rpx 0;
    border-bottom: 1rpx solid #edf2f5;

    &:last-child {
      border-bottom: 0;
    }
  }

  .passenger-name,
  .record-title {
    color: #213142;
    font-size: 26rpx;
    font-weight: 700;
  }

  .passenger-cert,
  .muted,
  .empty-copy {
    color: #748492;
    font-size: 23rpx;
    line-height: 1.45;
  }

  .passenger-cert {
    max-width: 330rpx;
    text-align: right;
  }

  .record-row {
    padding: 18rpx 0;
    border-bottom: 1rpx solid #edf2f5;

    &:last-child {
      border-bottom: 0;
    }
  }

  .record-side {
    flex: 0 0 auto;
    text-align: right;
  }

  .record-amount {
    margin-top: 8rpx;
    color: #43adf8;
    font-size: 26rpx;
    font-weight: 800;
  }

  .timeline-row {
    display: flex;
    gap: 16rpx;
    padding: 18rpx 0;
  }

  .dot {
    flex: 0 0 auto;
    width: 18rpx;
    height: 18rpx;
    margin-top: 10rpx;
    border: 4rpx solid #d8f2f0;
    border-radius: 50%;
    background: #43adf8;
  }

  .timeline-copy {
    min-width: 0;
  }

  .timeline-title {
    color: #213142;
    font-size: 26rpx;
    font-weight: 700;
  }

  .timeline-desc,
  .timeline-remark {
    margin-top: 6rpx;
    color: #748492;
    font-size: 23rpx;
    line-height: 1.45;
  }

  .timeline-remark {
    color: #4f6170;
  }

  .service-note {
    padding: 16rpx 18rpx;
    color: #607080;
    font-size: 24rpx;
    line-height: 1.5;
    border-radius: 8rpx;
    background: #fff9f0;
  }

  .notice-copy {
    color: #4f6170;
    font-size: 24rpx;
    line-height: 1.45;
  }

  .notice-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14rpx;
    margin: 18rpx 0;

    text {
      color: #8795a1;
      font-size: 21rpx;
    }

    view view {
      margin-top: 6rpx;
      color: #213142;
      font-size: 26rpx;
      font-weight: 800;
    }
  }

  .refund-row {
    padding: 18rpx 0;
    border-bottom: 1rpx solid #edf2f5;

    &:last-child {
      border-bottom: 0;
    }
  }

  .refund-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12rpx;
    margin: 16rpx 0;

    text {
      color: #8795a1;
      font-size: 21rpx;
    }

    view view {
      margin-top: 4rpx;
      color: #213142;
      font-size: 24rpx;
      font-weight: 700;
      line-height: 1.4;
    }
  }

  .refund-form {
    margin-top: 18rpx;
  }

  .form-label {
    color: #213142;
    font-size: 25rpx;
    font-weight: 700;
  }

  .refund-input {
    box-sizing: border-box;
    width: 100%;
    min-height: 150rpx;
    margin-top: 12rpx;
    padding: 18rpx;
    color: #213142;
    font-size: 24rpx;
    line-height: 1.45;
    border: 1rpx solid #dbe6ec;
    border-radius: 8rpx;
    background: #f8fbfd;
  }

  .action-bar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 20;
    justify-content: flex-end;
    gap: 14rpx;
    padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
    border-top: 1rpx solid #e5edf2;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(10px);
  }

  .action-btn {
    min-width: 170rpx;
    height: 68rpx;
    padding: 0 22rpx;
    color: #43adf8;
    line-height: 68rpx;
    font-size: 24rpx;
    border: 2rpx solid #b9dce8;
    border-radius: 999rpx;
    background: #fff;

    &.primary {
      color: #fff;
      border-color: #43adf8;
      background: #43adf8;
    }

    &.ghost {
      color: #607080;
      border-color: #d8e4ea;
    }
  }

  .loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14rpx;
    height: 420rpx;
    color: #687887;
    font-size: 24rpx;
  }
</style>
