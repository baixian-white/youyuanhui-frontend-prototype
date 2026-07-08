<template>
  <s-layout title="邮轮订单" navbar="normal" tabbar="/pages/cruise/orders" :bgStyle="cruiseBg">
    <view class="page">
      <view class="overview-card">
        <view>
          <view class="eyebrow">按创建时间倒序</view>
          <view class="overview-title">我的订单</view>
          <view class="overview-sub">统一查看行程、会员、文创订单的状态和后续操作。</view>
        </view>
        <view class="overview-total">{{ orders.length }}</view>
      </view>

      <scroll-view scroll-x class="category-scroll" :show-scrollbar="false">
        <view class="category-tabs">
          <view
            v-for="tab in categoryTabs"
            :key="tab.value"
            :class="['category-tab', activeCategory === tab.value ? 'active' : '']"
            @tap="activeCategory = tab.value"
          >
            <text>{{ tab.label }}</text>
            <text class="tab-count">{{ countByCategory(tab.value) }}</text>
          </view>
        </view>
      </scroll-view>

      <scroll-view scroll-x class="status-scroll" :show-scrollbar="false">
        <view class="status-tabs">
          <view
            v-for="tab in statusTabs"
            :key="tab.value"
            :class="['status-tab', activeStatus === tab.value ? 'active' : '']"
            @tap="activeStatus = tab.value"
          >
            {{ tab.label }}
          </view>
        </view>
      </scroll-view>

      <view v-if="loading" class="loading-state">
        <wd-loading color="#43adf8" />
        <text>正在加载订单</text>
      </view>

      <view v-else class="order-list">
        <view
          v-for="order in filteredOrders"
          :key="order.id"
          class="order-card"
          @tap="goDetail(order.id)"
        >
          <view class="order-head">
            <view class="head-left">
              <view :class="['type-badge', orderTypeMeta(order.orderType).className]">
                {{ orderTypeMeta(order.orderType).text }}
              </view>
              <view class="order-no">{{ order.orderNo }}</view>
            </view>
            <view :class="['status', statusMeta(order.status).className]">
              {{ statusMeta(order.status).text }}
            </view>
          </view>

          <view class="route-name">{{ order.routeName }}</view>
          <view class="order-line">
            <text>{{ order.departureDate || order.createTime }}</text>
            <text v-if="order.returnDate && order.returnDate !== '-'">至 {{ order.returnDate }}</text>
            <text>{{ order.cabinTypeName }}</text>
          </view>

          <view class="metric-row">
            <view class="metric">
              <text>订单金额</text>
              <view>￥{{ fen2yuan(order.totalAmount) }}</view>
            </view>
            <view class="metric">
              <text>支付记录</text>
              <view>{{ paymentSummary(order) }}</view>
            </view>
            <view class="metric">
              <text>退款进度</text>
              <view>{{ refundSummary(order) }}</view>
            </view>
          </view>

          <view class="service-note">{{ order.serviceNote || nextActionText(order) }}</view>

          <view class="order-actions">
            <button
              v-if="canPayDifference(order)"
              class="ss-reset-button action-btn primary"
              @tap.stop="payDifference(order)"
            >
              差价支付
            </button>
            <button
              v-if="canApplyRefund(order)"
              class="ss-reset-button action-btn"
              @tap.stop="goDetail(order.id, 'refund')"
            >
              申请退款
            </button>
            <button class="ss-reset-button action-btn ghost" @tap.stop="goDetail(order.id)">
              查看详情
            </button>
          </view>
        </view>

        <s-empty v-if="filteredOrders.length === 0" icon="/static/order-empty.png" text="暂无匹配订单" />
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import {
    cruiseBg,
    cruiseToast,
    ensureCruiseTabbar,
    fen2yuan,
    orderTypeMeta,
    refundStatusMeta,
    statusMeta,
  } from './utils';

  const activeCategory = ref('all');
  const activeStatus = ref('all');
  const loading = ref(false);
  const orders = ref([]);

  const categoryTabs = [
    { label: '全部订单', value: 'all' },
    { label: '航线订单', value: 'CRUISE_ROUTE' },
    { label: '会员订单', value: 'MEMBER' },
    { label: '文创订单', value: 'CULTURE' },
  ];

  const statusTabs = [
    { label: '全部', value: 'all' },
    { label: '待支付', value: 'PAYING' },
    { label: '暂定成功', value: 'TENTATIVE' },
    { label: '待客服确认', value: 'WAITING_CONFIRM' },
    { label: '已确认', value: 'CONFIRMED' },
    { label: '退款中', value: 'REFUNDING' },
  ];

  const sortedOrders = computed(() =>
    [...orders.value].sort((a, b) => String(b.createTime || '').localeCompare(String(a.createTime || ''))),
  );

  const filteredOrders = computed(() =>
    sortedOrders.value.filter((order) => {
      const categoryMatched =
        activeCategory.value === 'all' || order.orderType === activeCategory.value;
      const statusMatched = activeStatus.value === 'all' || matchStatus(order, activeStatus.value);
      return categoryMatched && statusMatched;
    }),
  );

  function countByCategory(category) {
    if (category === 'all') return orders.value.length;
    return orders.value.filter((item) => item.orderType === category).length;
  }

  function matchStatus(order, value) {
    if (value === 'PAYING') {
      return ['WAIT_PAY', 'PRICE_ADJUST_PENDING', 'PRICE_DIFF_PENDING'].includes(order.status);
    }
    if (value === 'REFUNDING') {
      return ['REFUNDING', 'REFUNDED'].includes(order.status) || (order.refundRecords || []).length > 0;
    }
    return order.status === value;
  }

  function paymentSummary(order) {
    const records = order.paymentRecords || order.payments || [];
    const paidCount = records.filter((item) => item.status === 'PAID').length;
    const unpaidCount = records.filter((item) => ['UNPAID', 'PAYING'].includes(item.status)).length;
    if (paidCount && unpaidCount) return `${paidCount} 笔已付 / ${unpaidCount} 笔待付`;
    if (paidCount) return `${paidCount} 笔已支付`;
    if (unpaidCount) return `${unpaidCount} 笔待支付`;
    return '暂无支付记录';
  }

  function refundSummary(order) {
    const records = order.refundRecords || [];
    if (!records.length) return '暂无退款';
    return refundStatusMeta(records[0].status).text;
  }

  function canPayDifference(order) {
    return ['PRICE_ADJUST_PENDING', 'PRICE_DIFF_PENDING'].includes(order.status);
  }

  function canApplyRefund(order) {
    return Number(order.paidAmount || 0) > 0 && !['REFUNDING', 'REFUNDED', 'CANCELLED'].includes(order.status);
  }

  function nextActionText(order) {
    if (canPayDifference(order)) return '差价订单待支付，支付完成后订单状态会更新。';
    if (order.status === 'WAITING_CONFIRM') return '客服确认后将更新订单状态。';
    if ((order.refundRecords || []).length) return '可进入详情查看退款进度和到账通知。';
    return '点击查看详情，查看支付记录和状态流转。';
  }

  function goDetail(id, focus) {
    sheep.$router.go('/pages/cruise/order-detail', { id, focus });
  }

  async function payDifference(order) {
    const targetPayment = (order.paymentRecords || []).find((item) => ['UNPAID', 'PAYING'].includes(item.status));
    if (!targetPayment) {
      cruiseToast('暂无待支付差价单');
      return;
    }
    await CruiseApi.mockPaySuccess({ paymentOrderId: targetPayment.id });
    cruiseToast('已模拟支付成功，后端接入后会自动更新订单状态');
  }

  async function loadData() {
    ensureCruiseTabbar();
    loading.value = true;
    try {
      const { data } = await CruiseApi.getOrderPage({ pageNo: 1, pageSize: 50 });
      orders.value = data?.list || [];
    } catch (error) {
      cruiseToast('订单加载失败');
    } finally {
      loading.value = false;
    }
  }

  onLoad(loadData);
  onPullDownRefresh(async () => {
    await loadData();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 140rpx;
  }

  .overview-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20rpx;
    margin-bottom: 22rpx;
    padding: 26rpx;
    color: #fff;
    border-radius: 8rpx;
    background: linear-gradient(135deg, #0b2458, #43adf8 58%, #43adf8);
    box-shadow: 0 16rpx 36rpx rgba(18, 62, 86, 0.16);
  }

  .eyebrow {
    color: rgba(255, 255, 255, 0.74);
    font-size: 22rpx;
  }

  .overview-title {
    margin-top: 8rpx;
    font-size: 38rpx;
    font-weight: 800;
  }

  .overview-sub {
    margin-top: 8rpx;
    color: rgba(255, 255, 255, 0.82);
    font-size: 24rpx;
    line-height: 1.45;
  }

  .overview-total {
    flex: 0 0 auto;
    width: 88rpx;
    height: 88rpx;
    color: #17364c;
    text-align: center;
    line-height: 88rpx;
    font-size: 36rpx;
    font-weight: 800;
    border-radius: 50%;
    background: #fff;
  }

  .category-scroll,
  .status-scroll {
    width: 100%;
    white-space: nowrap;
  }

  .category-tabs,
  .status-tabs {
    display: inline-flex;
    gap: 14rpx;
    padding-bottom: 18rpx;
  }

  .category-tab,
  .status-tab {
    display: inline-flex;
    align-items: center;
    gap: 10rpx;
    min-height: 62rpx;
    padding: 0 22rpx;
    color: #5f7080;
    font-size: 24rpx;
    border: 2rpx solid #e4edf2;
    border-radius: 8rpx;
    background: #fff;

    &.active {
      color: #43adf8;
      border-color: #43adf8;
      background: #e9f8fb;
      font-weight: 700;
    }
  }

  .tab-count {
    min-width: 34rpx;
    height: 34rpx;
    color: #fff;
    text-align: center;
    line-height: 34rpx;
    font-size: 20rpx;
    border-radius: 999rpx;
    background: #43adf8;
  }

  .status-tab {
    min-height: 54rpx;
    padding: 0 20rpx;
    border-radius: 999rpx;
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

  .order-card {
    margin-bottom: 20rpx;
    padding: 24rpx;
    border: 1rpx solid #eaf0f4;
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 12rpx 30rpx rgba(30, 74, 104, 0.08);
  }

  .order-head,
  .head-left,
  .order-actions {
    display: flex;
    align-items: center;
  }

  .order-head {
    justify-content: space-between;
    gap: 16rpx;
  }

  .head-left {
    min-width: 0;
    gap: 12rpx;
  }

  .type-badge,
  .status {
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

  .status {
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

  .order-no {
    overflow: hidden;
    color: #687887;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 23rpx;
  }

  .route-name {
    margin-top: 18rpx;
    color: #213142;
    font-size: 31rpx;
    font-weight: 800;
    line-height: 1.35;
  }

  .order-line {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx 18rpx;
    margin-top: 12rpx;
    color: #6c7b8a;
    font-size: 24rpx;
  }

  .metric-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 20rpx;
  }

  .metric {
    min-width: 0;
    padding: 16rpx;
    border-radius: 8rpx;
    background: #f7fafc;

    text {
      display: block;
      color: #8795a1;
      font-size: 21rpx;
    }

    view {
      overflow: hidden;
      margin-top: 8rpx;
      color: #213142;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 23rpx;
      font-weight: 700;
    }
  }

  .service-note {
    margin-top: 18rpx;
    padding: 16rpx 18rpx;
    color: #617280;
    font-size: 24rpx;
    line-height: 1.45;
    border-radius: 8rpx;
    background: #fff9f0;
  }

  .order-actions {
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 14rpx;
    margin-top: 20rpx;
  }

  .action-btn {
    min-width: 150rpx;
    height: 62rpx;
    padding: 0 22rpx;
    color: #43adf8;
    line-height: 62rpx;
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

  @media screen and (max-width: 360px) {
    .metric-row {
      grid-template-columns: 1fr;
    }
  }
</style>
