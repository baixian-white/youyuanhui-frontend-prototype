<template>
  <s-layout title="我的信息" navbar="normal" :bgStyle="cruiseBg">
    <view class="page">
      <view class="overview-card">
        <view>
          <view class="eyebrow">订单通知</view>
          <view class="overview-title">我的信息</view>
          <view class="overview-sub">补差价、改期和客服确认提醒会集中展示在这里。</view>
        </view>
        <view class="overview-total">{{ messages.length }}</view>
      </view>

      <view v-if="loading" class="loading-state">
        <wd-loading color="#43adf8" />
        <text>正在加载信息</text>
      </view>

      <view v-else class="message-list">
        <view
          v-for="message in messages"
          :key="message.id"
          class="message-card"
          @tap="goDetail(message)"
        >
          <view class="message-head">
            <view class="message-title">{{ message.title }}</view>
            <view :class="['status', message.status === 'UNREAD' ? 'warning' : 'info']">
              {{ message.status === 'UNREAD' ? '未读' : '已读' }}
            </view>
          </view>
          <view class="message-summary">{{ message.summary }}</view>
          <view class="message-grid">
            <view>
              <text>订单号</text>
              <view>{{ message.orderNo }}</view>
            </view>
            <view>
              <text>差价金额</text>
              <view>￥{{ fen2yuan(message.amount) }}</view>
            </view>
            <view>
              <text>截止时间</text>
              <view>{{ message.deadline || '-' }}</view>
            </view>
          </view>
          <view class="message-footer">
            <text>{{ message.createTime }}</text>
            <text>去支付 ›</text>
          </view>
        </view>

        <s-empty v-if="messages.length === 0" icon="/static/order-empty.png" text="暂无信息" />
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, fen2yuan } from './utils';

  const loading = ref(false);
  const messages = ref([]);

  function goDetail(message) {
    sheep.$router.go('/pages/cruise/price-diff-pay', {
      id: message.id,
      orderId: message.orderId,
    });
  }

  async function loadData() {
    loading.value = true;
    try {
      const { data } = await CruiseApi.getMessagePage({ pageNo: 1, pageSize: 50, type: 'PRICE_DIFF' });
      messages.value = data?.list || [];
    } catch (error) {
      cruiseToast('信息加载失败');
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

  .message-card {
    margin-bottom: 20rpx;
    padding: 24rpx;
    border: 1rpx solid #eaf0f4;
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 12rpx 30rpx rgba(30, 74, 104, 0.08);
  }

  .message-head,
  .message-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
  }

  .message-title {
    min-width: 0;
    color: #213142;
    font-size: 31rpx;
    font-weight: 800;
    line-height: 1.35;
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

    &.info {
      color: #607080;
      background: #eef2f5;
    }
  }

  .message-summary {
    margin-top: 14rpx;
    color: #617280;
    font-size: 24rpx;
    line-height: 1.45;
  }

  .message-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 18rpx;

    > view {
      min-width: 0;
      padding: 16rpx;
      border-radius: 8rpx;
      background: #f7fafc;
    }

    text {
      display: block;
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
      font-weight: 700;
    }
  }

  .message-footer {
    margin-top: 18rpx;
    color: #43adf8;
    font-size: 24rpx;

    text:first-child {
      color: #8795a1;
    }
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

  @media screen and (max-width: 360px) {
    .message-grid {
      grid-template-columns: 1fr;
    }
  }
</style>