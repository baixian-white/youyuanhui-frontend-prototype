<template>
  <s-layout title="订单退款" navbar="normal" :bgStyle="cruiseBg">
    <view class="page">
      <view class="hero-card">
        <view>
          <view class="hero-title">退款进度查看</view>
          <view class="hero-sub">查看审核中、已通过、已驳回、已退款记录和预计到账时间。</view>
        </view>
        <button class="ss-reset-button hero-btn" @tap="goOrders">全部订单</button>
      </view>

      <view class="progress-strip">
        <view v-for="item in progressTabs" :key="item.status" class="progress-item">
          <view :class="['progress-dot', item.className]" />
          <text>{{ item.label }}</text>
        </view>
      </view>

      <view v-if="loading" class="loading-state">
        <wd-loading color="#43adf8" />
        <text>正在加载退款记录</text>
      </view>

      <view v-else>
        <view v-if="refundRecords.length" class="section-block">
          <view class="section-title">退款进度</view>
          <view v-for="refund in refundRecords" :key="refund.id || refund.refundNo" class="refund-card">
            <view class="refund-head">
              <view>
                <view class="refund-no">{{ refund.refundNo }}</view>
                <view class="muted">{{ refund.orderNo }} · {{ refund.orderName }}</view>
              </view>
              <view :class="['status', refundStatusMeta(refund.status).className]">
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
            <view class="arrival-note">退款到账通知：退款成功后会通过订单消息提醒。</view>
            <button class="ss-reset-button detail-btn" @tap="goDetail(refund.orderId)">查看订单</button>
          </view>
        </view>

        <view class="section-block">
          <view class="section-title">可申请退款订单</view>
          <s-empty v-if="refundableOrders.length === 0" text="暂无可办理退款的订单" />
          <view
            v-for="order in refundableOrders"
            :key="order.id"
            class="order-card"
            @tap="goDetail(order.id, 'refund')"
          >
            <view class="order-head">
              <view>
                <view class="order-no">{{ order.orderNo }}</view>
                <view class="route-name">{{ order.routeName }}</view>
              </view>
              <view :class="['status', statusMeta(order.status).className]">
                {{ statusMeta(order.status).text }}
              </view>
            </view>
            <view class="order-line">{{ order.departureDate }} · {{ order.cabinTypeName }}</view>
            <view class="order-foot">
              <view>可退参考 ￥{{ fen2yuan(order.paidAmount || order.totalAmount) }}</view>
              <button class="ss-reset-button refund-btn" @tap.stop="goDetail(order.id, 'refund')">
                申请退款
              </button>
            </view>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, fen2yuan, refundStatusMeta, statusMeta } from './utils';

  const loading = ref(false);
  const orders = ref([]);
  const progressTabs = [
    { label: '审核中', status: 'APPLIED', className: 'warning' },
    { label: '已通过', status: 'APPROVED', className: 'success' },
    { label: '已驳回', status: 'REJECTED', className: 'danger' },
    { label: '已退款', status: 'REFUNDED', className: 'success' },
  ];

  const refundRecords = computed(() =>
    orders.value.flatMap((order) =>
      (order.refundRecords || []).map((refund) => ({
        ...refund,
        orderId: refund.orderId || order.id,
        orderNo: refund.orderNo || order.orderNo,
        orderName: order.routeName,
      })),
    ),
  );

  const refundableOrders = computed(() =>
    orders.value.filter(
      (item) =>
        Number(item.paidAmount || 0) > Number(item.refundAmount || 0) &&
        !['CANCELLED', 'REFUNDED', 'REFUNDING'].includes(item.status),
    ),
  );

  function goOrders() {
    sheep.$router.go('/pages/cruise/orders');
  }

  function goDetail(id, focus) {
    sheep.$router.go('/pages/cruise/order-detail', { id, focus });
  }

  async function loadOrders() {
    loading.value = true;
    try {
      const { data } = await CruiseApi.getOrderPage({ pageNo: 1, pageSize: 50 });
      orders.value = data?.list || [];
    } catch (error) {
      cruiseToast('退款记录加载失败');
    } finally {
      loading.value = false;
    }
  }

  onLoad(loadOrders);
  onPullDownRefresh(async () => {
    await loadOrders();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 140rpx;
  }

  .hero-card,
  .refund-card,
  .order-card {
    margin-bottom: 20rpx;
    padding: 24rpx;
    border: 1rpx solid #eaf0f4;
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 10rpx 28rpx rgba(30, 74, 104, 0.07);
  }

  .hero-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20rpx;
    color: #fff;
    background: linear-gradient(135deg, #0b2458, #43adf8 62%, #43adf8);
  }

  .hero-title {
    font-size: 36rpx;
    font-weight: 800;
  }

  .hero-sub {
    margin-top: 8rpx;
    color: rgba(255, 255, 255, 0.8);
    font-size: 24rpx;
    line-height: 1.45;
  }

  .hero-btn,
  .refund-btn,
  .detail-btn {
    flex: 0 0 auto;
    height: 62rpx;
    padding: 0 22rpx;
    color: #43adf8;
    line-height: 62rpx;
    font-size: 24rpx;
    border: 2rpx solid #b9dce8;
    border-radius: 999rpx;
    background: #fff;
  }

  .progress-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12rpx;
    margin-bottom: 20rpx;
  }

  .progress-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    min-height: 60rpx;
    color: #607080;
    font-size: 22rpx;
    border-radius: 8rpx;
    background: #fff;
  }

  .progress-dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: #8aa0ad;

    &.warning {
      background: #d79230;
    }

    &.success {
      background: #1a9b68;
    }

    &.danger {
      background: #d6533c;
    }
  }

  .section-title {
    margin: 6rpx 0 16rpx;
    color: #213142;
    font-size: 30rpx;
    font-weight: 800;
  }

  .loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14rpx;
    height: 260rpx;
    color: #687887;
    font-size: 24rpx;
  }

  .refund-head,
  .order-head,
  .order-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18rpx;
  }

  .refund-no,
  .order-no {
    color: #687887;
    font-size: 23rpx;
  }

  .route-name {
    margin-top: 8rpx;
    color: #213142;
    font-size: 29rpx;
    font-weight: 800;
    line-height: 1.35;
  }

  .muted,
  .order-line,
  .order-foot,
  .arrival-note {
    color: #748492;
    font-size: 23rpx;
    line-height: 1.45;
  }

  .status {
    flex: 0 0 auto;
    padding: 6rpx 12rpx;
    font-size: 22rpx;
    border-radius: 8rpx;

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

  .refund-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12rpx;
    margin: 18rpx 0;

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

  .arrival-note {
    padding: 16rpx 18rpx;
    border-radius: 8rpx;
    background: #fff9f0;
  }

  .detail-btn {
    display: block;
    margin-top: 18rpx;
    margin-left: auto;
  }

  .order-line {
    margin-top: 12rpx;
  }

  .order-foot {
    margin-top: 18rpx;
  }

  .refund-btn {
    color: #fff;
    border-color: #43adf8;
    background: #43adf8;
  }
</style>
