<template>
  <s-layout title="航期舱型" navbar="normal" :bgStyle="cruiseBg">
    <view class="page">
      <view class="flow-hint">
        <image class="flow-bg" :src="routeCover" mode="aspectFill" />
        <view class="flow-mask"></view>
        <view class="flow-copy">
          <view>选择船型</view>
          <text>先确认出发日期，再选择可订舱型；余位为 0 的日期和舱型不可提交。</text>
        </view>
      </view>

      <view class="section-card schedule-section">
        <view class="section-title">选择航期</view>
        <scroll-view scroll-x class="schedule-scroll" :show-scrollbar="false">
          <view class="schedule-track">
            <view
              v-for="item in dateOptions"
              :key="item.id"
              :class="['schedule-card', selectedScheduleId === item.id ? 'active' : '', item.disabled ? 'disabled' : '']"
              @tap="selectSchedule(item.id)"
            >
              <view class="schedule-code">{{ item.scheduleCode || '可订航期' }}</view>
              <view class="schedule-date">{{ item.departureDate }}</view>
              <view class="schedule-return">返程 {{ item.returnDate }}</view>
              <view :class="['schedule-inventory', item.disabled ? 'soldout' : '']">
                {{ item.disabled ? '余位 0，暂不可选' : `余位 ${item.availableInventory}` }}
              </view>
              <view class="schedule-price">¥{{ fen2yuan(item.minPrice) }}起</view>
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="section-card cabin-section">
        <view class="section-title">选择舱型</view>
        <view v-if="!cabins.length" class="empty-inline">该航期暂无可订舱型</view>
        <view v-else class="cabin-list">
          <view v-for="cabin in cabins" :key="cabin.id" :class="['cabin-card', cabin.disabled ? 'disabled' : '']">
            <image class="cabin-image" :src="cabinImage(cabin)" mode="aspectFill" />
            <view class="cabin-info">
            <view class="cabin-title">{{ cabinDisplayName(cabin) }}</view>
              <view class="cabin-sub">
                {{ cabinCapacityText(cabin) }} · 余 {{ cabin.availableInventory }} 间
              </view>
              <view class="cabin-meta">舱房：{{ cabin.areaText || '11.7 ~ 22.6㎡' }} {{ cabin.balconyText || '阳台：以实际为准' }}</view>
              <view class="cabin-desc">{{ cabin.description || '含邮轮基础住宿、基础餐饮与公共娱乐设施使用。' }}</view>
              <view class="cabin-tools">
                <button class="ar-btn ss-reset-button">AR看房</button>
                <text v-if="cabin.disabled" class="soldout-text">该房型已售罄</text>
                <text v-else-if="isLowInventory(cabin)" class="soldout-text">该房型即将售罄</text>
              </view>
              <view class="tag-row">
                <text class="diff-tag">{{ cabin.differenceText }}</text>
                <text v-for="right in cabin.rights" :key="right">{{ right }}</text>
              </view>
              <view class="cabin-bottom">
                <view class="price">¥{{ fen2yuan(cabin.salePrice) }}<text>/人</text></view>
                <button
                  class="choose-btn ss-reset-button"
                  :disabled="cabin.disabled"
                  @tap="goBooking(cabin.id)"
                >
                  {{ cabin.disabled ? '已售罄' : '选择该舱型' }}
                </button>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, fen2yuan } from './utils';
  import { buildCabinOptions, buildDateOptions } from './bookingFlow';

  const routeId = ref(1);
  const route = ref(null);
  const schedules = ref([]);
  const cabins = ref([]);
  const selectedScheduleId = ref();
  const dateOptions = computed(() => buildDateOptions(schedules.value));
  const routeCover = computed(() => route.value?.coverImageUrl || '/static/cruise/cruise-pool-hero.png');

  async function selectSchedule(scheduleId) {
    const date = dateOptions.value.find((item) => Number(item.id) === Number(scheduleId));
    if (!date || date.disabled) {
      cruiseToast('该日期余位为 0，暂不可选');
      return;
    }
    selectedScheduleId.value = Number(scheduleId);
    const { data } = await CruiseApi.getScheduleCabins(scheduleId);
    cabins.value = buildCabinOptions(data || []);
  }

  function cabinImage(cabin = {}) {
    return cabin.imageUrl || (String(cabinDisplayName(cabin)).includes('套') ? '/static/cruise/cabin-suite.png' : '/static/cruise/cabin-standard.png');
  }

  function cabinDisplayName(cabin = {}) {
    return cabin.cabinTypeName || cabin.cabinNameSnapshot || cabin.cabinName || '舱型待定';
  }

  function cabinCapacityText(cabin = {}) {
    const adult = cabin.adultCapacity ?? cabin.adultCount ?? cabin.adults;
    const child = cabin.childCapacity ?? cabin.childCount ?? cabin.children;
    if (adult !== undefined || child !== undefined) {
      return `大人 ${adult ?? 0} 人 / 小孩 ${child ?? 0} 人`;
    }
    return `可住 ${cabin.capacity || cabin.maxOccupancy || 2} 人`;
  }

  function isLowInventory(cabin = {}) {
    const inventory = Number(cabin.availableInventory || 0);
    return inventory > 0 && inventory <= 24;
  }

  function goBooking(cabinId) {
    const cabin = cabins.value.find((item) => Number(item.id) === Number(cabinId));
    if (!cabin || cabin.disabled) {
      cruiseToast('该舱型已售罄');
      return;
    }
    sheep.$router.go('/pages/cruise/booking', {
      routeId: routeId.value,
      scheduleId: selectedScheduleId.value,
      cabinId,
    });
  }

  onLoad(async (options) => {
    routeId.value = Number(options.routeId || 1);
    try {
      const routeRes = await CruiseApi.getRoute(routeId.value);
      route.value = routeRes?.data || null;
    } catch (error) {
      route.value = null;
    }
    const { data } = await CruiseApi.getSchedules(routeId.value);
    schedules.value = data || [];
    const requestedSchedule = dateOptions.value.find((item) => Number(item.id) === Number(options.scheduleId));
    const targetSchedule =
      (requestedSchedule && !requestedSchedule.disabled ? requestedSchedule : null) ||
      dateOptions.value.find((item) => !item.disabled) ||
      dateOptions.value[0];
    if (targetSchedule) {
      await selectSchedule(targetSchedule.id);
    }
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 140rpx;
    background: #f6f6f6;
  }

  .flow-hint {
    position: relative;
    overflow: hidden;
    min-height: 286rpx;
    margin-bottom: 20rpx;
    color: #fff;
    border-radius: 8rpx;
    background: #12345d;
    box-shadow: 0 16rpx 34rpx rgba(27, 68, 108, 0.16);
  }

  .flow-bg,
  .flow-mask {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .flow-mask {
    background: linear-gradient(180deg, rgba(8, 20, 46, 0.18), rgba(8, 20, 46, 0.74));
  }

  .flow-copy {
    position: relative;
    z-index: 1;
    padding: 120rpx 30rpx 30rpx;
  }

  .flow-copy view {
    font-size: 36rpx;
    font-weight: 850;
    line-height: 1.2;
  }

  .flow-copy text {
    display: block;
    margin-top: 12rpx;
    max-width: 600rpx;
    font-size: 24rpx;
    line-height: 1.5;
    opacity: 0.9;
  }

  .section-card {
    margin-bottom: 20rpx;
    padding: 28rpx 24rpx;
    background: #fff;
  }

  .section-title {
    margin-bottom: 20rpx;
    color: #333;
    font-size: 32rpx;
    font-weight: 850;
    line-height: 1.28;
  }

  .schedule-scroll {
    width: 100%;
    white-space: nowrap;
  }

  .schedule-track {
    display: inline-flex;
    gap: 16rpx;
    padding-bottom: 4rpx;
  }

  .schedule-card {
    display: inline-flex;
    flex-direction: column;
    width: 238rpx;
    min-height: 184rpx;
    padding: 18rpx;
    border: 2rpx solid #e7eef4;
    border-radius: 8rpx;
    background: #fff;
  }

  .schedule-card.active {
    border-color: #43adf8;
    background: #eef8ff;
  }

  .schedule-card.disabled {
    background: #f2f3f5;
    opacity: 0.62;
  }

  .schedule-code,
  .schedule-return,
  .schedule-inventory {
    overflow: hidden;
    color: #888;
    font-size: 22rpx;
    line-height: 1.25;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .schedule-date {
    margin-top: 12rpx;
    color: #333;
    font-size: 30rpx;
    font-weight: 850;
    line-height: 1.2;
  }

  .schedule-return,
  .schedule-inventory {
    margin-top: 8rpx;
  }

  .schedule-inventory.soldout,
  .soldout-text {
    color: #ff3b30;
  }

  .schedule-price {
    margin-top: auto;
    padding-top: 12rpx;
    color: #43adf8;
    font-size: 28rpx;
    font-weight: 850;
  }

  .cabin-list {
    margin-top: 2rpx;
  }

  .cabin-card {
    display: grid;
    grid-template-columns: 220rpx minmax(0, 1fr);
    gap: 22rpx;
    padding: 26rpx 0;
    border-bottom: 1rpx solid #eee;
  }

  .cabin-card:last-child {
    border-bottom: 0;
  }

  .cabin-card.disabled {
    opacity: 0.58;
  }

  .cabin-image {
    width: 220rpx;
    height: 220rpx;
    border-radius: 8rpx;
    background: #e9eef3;
  }

  .cabin-info {
    min-width: 0;
  }

  .cabin-title {
    color: #333;
    font-size: 29rpx;
    font-weight: 850;
    line-height: 1.3;
  }

  .cabin-sub,
  .cabin-meta,
  .cabin-desc {
    margin-top: 8rpx;
    color: #888;
    font-size: 23rpx;
    line-height: 1.4;
  }

  .cabin-desc {
    color: #666;
  }

  .cabin-tools {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14rpx;
    margin-top: 14rpx;
  }

  .ar-btn {
    width: 136rpx;
    height: 50rpx;
    color: #111;
    font-size: 23rpx;
    line-height: 50rpx;
    border: 1rpx solid #cfcfcf;
    border-radius: 8rpx;
    background: #fff;
  }

  .soldout-text {
    font-size: 23rpx;
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-top: 14rpx;
  }

  .tag-row text {
    padding: 6rpx 12rpx;
    color: #43adf8;
    font-size: 21rpx;
    line-height: 1.25;
    border-radius: 999rpx;
    background: #e7f5ff;
  }

  .tag-row .diff-tag {
    color: #ff3b30;
    background: #fff0ed;
  }

  .cabin-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    margin-top: 16rpx;
  }

  .price {
    min-width: 0;
    color: #43adf8;
    font-size: 36rpx;
    font-weight: 900;
    line-height: 1.1;
  }

  .price text {
    color: #333;
    font-size: 22rpx;
    font-weight: 500;
  }

  .choose-btn {
    flex: 0 0 auto;
    min-width: 172rpx;
    height: 58rpx;
    padding: 0 18rpx;
    color: #fff;
    font-size: 24rpx;
    font-weight: 750;
    line-height: 58rpx;
    border-radius: 8rpx;
    background: #43adf8;
  }

  .choose-btn[disabled] {
    color: #999;
    background: #e9edf1;
  }

  .empty-inline {
    padding: 48rpx 0;
    color: #999;
    text-align: center;
    font-size: 24rpx;
  }
</style>
