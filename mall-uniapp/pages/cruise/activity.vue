<template>
  <s-layout title="活动详情" navbar="normal" :bgStyle="cruiseBg">
    <view class="page">
      <image class="activity-cover" :src="coverImage" mode="aspectFill" />

      <view class="activity-card">
        <view class="activity-title">{{ activityTitle }}</view>
        <view v-if="activityPeriod" class="activity-period">{{ activityPeriod }}</view>
        <view class="activity-content">{{ activityContent }}</view>
        <button
          v-if="activityTargetUrl"
          class="ss-reset-button activity-action"
          @tap="openTargetUrl"
        >
          查看活动
        </button>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast } from './utils';

  const activity = ref({});

  const coverImage = computed(
    () => activity.value.imageUrl || '/static/cruise/cruise-summer-hero.png',
  );
  const activityTitle = computed(() => activity.value.title || '活动专题页');
  const activityContent = computed(
    () => activity.value.content || '活动内容由后台活动页配置维护。',
  );
  const activityTargetUrl = computed(() => String(activity.value.targetUrl || '').trim());
  const activityPeriod = computed(() => {
    const start = activity.value.startTime;
    const end = activity.value.endTime;
    return [start, end].filter(Boolean).join(' - ');
  });

  function openTargetUrl() {
    if (!activityTargetUrl.value) {
      cruiseToast('暂无外链活动地址');
      return;
    }
    uni.navigateTo({
      url: `/pages/public/webview?url=${encodeURIComponent(activityTargetUrl.value)}`,
    });
  }

  onLoad(async (options = {}) => {
    const id = options.id || options.activityId;
    const { data } = await CruiseApi.getActivityPage(id);
    activity.value = data || {};
  });
</script>

<style lang="scss" scoped>
  .page {
    padding: 20rpx 24rpx 140rpx;
  }

  .activity-cover {
    display: block;
    width: 100%;
    height: 360rpx;
    border-radius: 8rpx;
    background: #e8eef6;
  }

  .activity-card {
    padding: 30rpx 28rpx;
    margin-top: 20rpx;
    border-radius: 8rpx;
    background: #fff;
  }

  .activity-title {
    color: #1e2b3c;
    font-size: 38rpx;
    font-weight: 700;
    line-height: 1.35;
  }

  .activity-period {
    margin-top: 14rpx;
    color: #637282;
    font-size: 24rpx;
    line-height: 1.6;
  }

  .activity-content {
    margin-top: 24rpx;
    color: #334155;
    font-size: 28rpx;
    line-height: 1.8;
    white-space: pre-wrap;
  }

  .activity-action {
    width: 100%;
    height: 82rpx;
    margin-top: 30rpx;
    color: #fff;
    font-size: 28rpx;
    font-weight: 700;
    border-radius: 8rpx;
    background: #1677ff;
  }
</style>
