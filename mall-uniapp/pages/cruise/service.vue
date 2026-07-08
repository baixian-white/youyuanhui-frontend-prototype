<template>
  <s-layout title="客服入口" navbar="normal" tabbar="/pages/cruise/service" :bgStyle="cruiseBg">
    <view class="page">
      <view class="service-hero">
        <view class="hero-title">需要帮助？</view>
        <view class="hero-sub">预订、材料审核、退款变更都可以从这里进入。</view>
      </view>

      <view v-for="item in services" :key="item.id" class="service-card">
        <view class="service-header">
          <view class="service-title">{{ item.name }}</view>
          <view class="service-sub">{{ item.time || '服务时间以客服回复为准' }}</view>
          <view class="service-contact" v-if="item.phone || item.onlineUrl">
            <text v-if="item.phone">电话：{{ item.phone }}</text>
            <text v-if="item.onlineUrl">微信客服已配置</text>
          </view>
        </view>
        <view class="service-actions">
          <button
            class="ss-reset-button online-button"
            :class="{ 'is-disabled': !item.onlineUrl }"
            @tap="openOnlineService(item)"
          >
            <text class="action-title">在线客服</text>
            <text class="action-sub">微信客服</text>
          </button>
          <button
            class="ss-reset-button phone-button"
            :class="{ 'is-disabled': !item.phone }"
            @tap="callPhoneService(item)"
          >
            <text class="action-title">电话客服</text>
            <text class="action-sub">{{ item.phone || '暂无电话' }}</text>
          </button>
        </view>
      </view>

      <view class="notice-card">
        客服配置来自一期后端，支持微信在线客服与电话客服两种入口。
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast } from './utils';

  const services = ref([]);

  function openOnlineService(item = {}) {
    if (!item.onlineUrl) {
      cruiseToast('当前客服暂未配置微信客服链接');
      return;
    }
    uni.navigateTo({
      url: `/pages/public/webview?url=${encodeURIComponent(item.onlineUrl)}`,
    });
  }

  function callPhoneService(item = {}) {
    if (!item.phone) {
      cruiseToast('当前客服暂未配置电话客服');
      return;
    }
    uni.makePhoneCall({
      phoneNumber: item.phone,
      fail: () => cruiseToast('暂时无法唤起电话客服'),
    });
  }

  onLoad(async () => {
    const { data } = await CruiseApi.getCustomerServices();
    services.value = data;
  });
</script>

<style lang="scss" scoped>
  .page {
    padding: 20rpx 24rpx 140rpx;
  }

  .service-hero {
    padding: 40rpx 32rpx;
    color: #fff;
    border-radius: 8rpx;
    background: #0b2458 url('/static/cruise/cruise-service-hero.png') center/cover no-repeat;
  }

  .hero-title {
    font-size: 42rpx;
    font-weight: 700;
  }

  .hero-sub {
    margin-top: 14rpx;
    font-size: 26rpx;
    opacity: 0.9;
  }

  .service-card,
  .notice-card {
    margin-top: 20rpx;
    padding: 24rpx;
    border-radius: 8rpx;
    background: #fff;
  }

  .service-card {
    display: block;
  }

  .service-title {
    color: #213142;
    font-size: 30rpx;
    font-weight: 700;
  }

  .service-sub,
  .service-contact,
  .notice-card {
    margin-top: 8rpx;
    color: #6c7b8a;
    font-size: 25rpx;
    line-height: 1.6;
  }

  .service-contact {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx 20rpx;
  }

  .service-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16rpx;
    margin-top: 22rpx;
  }

  .service-actions button {
    height: 92rpx;
    padding: 12rpx 14rpx;
    color: #fff;
    line-height: 1.2;
    border-radius: 8rpx;
    background: #43adf8;
  }

  .service-actions button::after {
    border: 0;
  }

  .service-actions .phone-button {
    color: #43adf8;
    border: 2rpx solid #b9dce8;
    background: #fff;
  }

  .service-actions .is-disabled {
    color: #98a4af;
    border-color: #e3e9ee;
    background: #eef2f5;
  }

  .action-title,
  .action-sub {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .action-title {
    font-size: 27rpx;
    font-weight: 700;
  }

  .action-sub {
    margin-top: 8rpx;
    font-size: 22rpx;
    opacity: 0.82;
  }
</style>
