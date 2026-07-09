<template>
  <s-layout title="差价支付" navbar="normal" :bgStyle="cruiseBg">
    <view class="page" v-if="message">
      <view class="pay-card">
        <view class="pay-label">待支付差价</view>
        <view class="pay-amount">￥{{ fen2yuan(message.amount) }}</view>
        <view class="pay-desc">{{ message.deadline || '客服通知为准' }} 前完成支付</view>
      </view>

      <view class="info-card">
        <view class="section-title">差价信息</view>
        <view class="row">
          <text>信息标题</text>
          <view>{{ message.title }}</view>
        </view>
        <view class="row">
          <text>订单号</text>
          <view>{{ message.orderNo }}</view>
        </view>
        <view class="row">
          <text>航线</text>
          <view>{{ message.routeName }}</view>
        </view>
        <view class="row">
          <text>差价原因</text>
          <view>{{ message.reason || '客服调整产生差价' }}</view>
        </view>
        <view class="row">
          <text>支付截止</text>
          <view>{{ message.deadline || '-' }}</view>
        </view>
      </view>

      <view class="info-card">
        <view class="section-title">金额明细</view>
        <view class="amount-grid">
          <view>
            <text>订单原金额</text>
            <view>￥{{ fen2yuan(message.originalAmount || order?.totalAmount) }}</view>
          </view>
          <view>
            <text>修改后金额</text>
            <view>￥{{ fen2yuan(message.adjustedAmount || adjustedAmount) }}</view>
          </view>
          <view>
            <text>本次支付金额</text>
            <view>￥{{ fen2yuan(message.amount) }}</view>
          </view>
        </view>
        <view class="service-note">{{ message.summary }}</view>
      </view>

      <view class="info-card" v-if="order">
        <view class="section-title">订单摘要</view>
        <view class="row">
          <text>订单状态</text>
          <view>{{ statusMeta(order.status).text }}</view>
        </view>
        <view class="row">
          <text>出发日期</text>
          <view>{{ order.departureDate || '-' }}</view>
        </view>
        <view class="row">
          <text>舱型</text>
          <view>{{ order.cabinTypeName || '-' }}</view>
        </view>
      </view>

      <view class="action-bar">
        <button class="ss-reset-button action-btn ghost" @tap="goOrderDetail">查看订单</button>
        <button
          class="ss-reset-button action-btn primary"
          :class="{ disabled: paid }"
          :disabled="paid"
          @tap="payDiff"
        >
          {{ paid ? '已支付' : '立即支付' }}
        </button>
      </view>
    </view>

    <view v-else class="loading-state">
      <wd-loading color="#43adf8" />
      <text>正在加载差价信息</text>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, fen2yuan, statusMeta } from './utils';

  const message = ref(null);
  const order = ref(null);
  const paid = ref(false);

  const adjustedAmount = computed(() => Number(order.value?.totalAmount || 0) + Number(message.value?.amount || 0));

  function goOrderDetail() {
    if (!message.value?.orderId) return;
    sheep.$router.go('/pages/cruise/order-detail', { id: message.value.orderId });
  }

  async function payDiff() {
    if (paid.value) return;
    const paymentOrderId = message.value?.paymentOrderId;
    if (!paymentOrderId) {
      cruiseToast('暂无待支付差价单');
      return;
    }
    await CruiseApi.mockPaySuccess({ paymentOrderId });
    paid.value = true;
    if (message.value) message.value.status = 'READ';
    cruiseToast('已模拟差价支付成功');
  }

  onLoad(async (options = {}) => {
    const { data } = await CruiseApi.getMessage(options.id || 9001);
    message.value = data;
    if (data?.id) {
      CruiseApi.markMessageRead(data.id);
    }
    if (data?.orderId || options.orderId) {
      const orderRes = await CruiseApi.getOrder(Number(data?.orderId || options.orderId));
      order.value = orderRes.data;
      const payment = (order.value?.paymentRecords || order.value?.payments || []).find(
        (item) => Number(item.id) === Number(data?.paymentOrderId),
      );
      paid.value = payment?.status === 'PAID';
    }
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 160rpx;
  }

  .pay-card,
  .info-card {
    margin-bottom: 20rpx;
    padding: 24rpx;
    border: 1rpx solid #eaf0f4;
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 12rpx 30rpx rgba(30, 74, 104, 0.08);
  }

  .pay-card {
    color: #fff;
    background: linear-gradient(135deg, #0b2458, #43adf8 62%, #43adf8);
  }

  .pay-label {
    color: rgba(255, 255, 255, 0.74);
    font-size: 24rpx;
  }

  .pay-amount {
    margin-top: 12rpx;
    font-size: 58rpx;
    font-weight: 900;
  }

  .pay-desc {
    margin-top: 10rpx;
    color: rgba(255, 255, 255, 0.82);
    font-size: 24rpx;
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

  .amount-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 12rpx;

    > view {
      min-width: 0;
      padding: 16rpx;
      border-radius: 8rpx;
      background: #f7fafc;
    }

    text {
      color: #8795a1;
      font-size: 21rpx;
    }

    view view {
      overflow: hidden;
      margin-top: 8rpx;
      color: #213142;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 23rpx;
      font-weight: 800;
    }
  }

  .service-note {
    margin-top: 18rpx;
    padding: 16rpx 18rpx;
    color: #607080;
    font-size: 24rpx;
    line-height: 1.5;
    border-radius: 8rpx;
    background: #fff9f0;
  }

  .action-bar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 14rpx;
    padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
    border-top: 1rpx solid #e5edf2;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(10px);
  }

  .action-btn {
    min-width: 190rpx;
    height: 68rpx;
    padding: 0 24rpx;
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

    &.disabled {
      color: #8795a1;
      border-color: #d8e4ea;
      background: #eef2f5;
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

  @media screen and (max-width: 360px) {
    .amount-grid {
      grid-template-columns: 1fr;
    }
  }
</style>