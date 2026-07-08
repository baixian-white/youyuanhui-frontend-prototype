<template>
  <s-layout title="航线详情" navbar="normal" :bgStyle="cruiseBg">
    <view class="page">
      <view v-if="loading" class="loading-state">
        <wd-loading color="#43adf8" />
        <text>正在加载航线详情</text>
      </view>

      <wd-empty v-else-if="!route" description="航线不存在" custom-class="empty-state" />

      <template v-else>
        <view class="hero-wrap">
          <image class="hero-image" :src="heroImage" mode="aspectFill" />
          <view class="hero-actions">
            <button class="hero-icon ss-reset-button">♥</button>
            <button class="hero-icon ss-reset-button">↗</button>
          </view>
        </view>

        <view class="product-panel">
          <view class="route-title">{{ displayRouteName }}</view>
          <view class="ship-name">{{ displayShipName }}</view>
          <view class="trip-line">
            {{ durationText }}｜{{ tripDateText }}出发
            <text class="date-link" @tap="goCabins">更多出发日期</text>
          </view>
          <view class="benefit-tags">
            <text v-for="tag in benefitTags" :key="tag">{{ tag }}</text>
          </view>
          <view class="price-label">限时优惠价（含税）</view>
          <view class="price-row">
            <text class="currency">¥</text>
            <text class="price-main">{{ fen2yuan(routeStartPrice) }}</text>
            <text class="price-unit">/人起</text>
            <text class="market-price">¥{{ fen2yuan(routeMarketPrice) }}/人起</text>
            <text class="price-help">价格说明？</text>
          </view>
          <view class="booking-note">立即预定 · 客服确认后再支付</view>
        </view>

        <view class="booking-panel">
          <view class="panel-title">选择每舱入住人数</view>
          <view class="notice-list">
            <view>同一航线一次预订最多可选3间舱房</view>
            <view>如每间舱房入住人数不同，请分批选择入住人数及舱房类型</view>
          </view>
          <view class="people-row">
            <view class="people-copy">
              <view>成年人</view>
              <text>13周岁以上</text>
            </view>
            <view class="stepper">
              <button class="ss-reset-button" @tap="adjustPeople('adult', -1)">−</button>
              <text>{{ adultCount }}</text>
              <button class="ss-reset-button plus" @tap="adjustPeople('adult', 1)">+</button>
            </view>
            <view class="people-copy child">
              <view>儿童</view>
              <text>6个月-13周岁</text>
            </view>
            <view class="stepper">
              <button class="ss-reset-button" @tap="adjustPeople('child', -1)">−</button>
              <text>{{ childCount }}</text>
              <button class="ss-reset-button plus" @tap="adjustPeople('child', 1)">+</button>
            </view>
          </view>
        </view>

        <view class="cabin-panel">
          <view class="panel-title">选择舱房类型</view>
          <view v-if="loadingCabins" class="inline-loading">
            <wd-loading color="#43adf8" />
            <text>正在加载舱型</text>
          </view>
          <view v-else-if="!cabins.length" class="empty-inline">该航期暂无可订舱型</view>
          <view v-else class="cabin-list">
            <view
              v-for="cabin in cabins"
              :key="cabin.id"
              :class="['cabin-card', selectedCabinId === cabin.id ? 'active' : '', !isCabinAvailable(cabin) ? 'disabled' : '']"
              @tap="selectCabin(cabin)"
            >
              <image class="cabin-image" :src="cabinImage(cabin)" mode="aspectFill" />
              <view class="cabin-info">
                <view class="cabin-title">{{ cabinDisplayName(cabin) }}</view>
                <view class="cabin-meta">{{ cabinCapacityText(cabin) }}</view>
                <view v-if="cabinDescription(cabin)" class="cabin-desc">
                  {{ cabinDescription(cabin) }}
                </view>
                <button class="ar-btn ss-reset-button">AR看房</button>
                <view v-if="!isCabinAvailable(cabin)" class="soldout">该房型已售罄</view>
                <view v-else-if="isLowInventory(cabin)" class="warning">该房型即将售罄</view>
                <view class="cabin-bottom">
                  <view class="cabin-price">
                    <text>¥</text>{{ fen2yuan(cabin.salePrice) }}<text>/人</text>
                  </view>
                  <view class="cabin-stepper">
                    <button class="ss-reset-button" @tap.stop="decreaseCabin(cabin)">−</button>
                    <text>{{ cabinCount(cabin) }}间</text>
                    <button class="ss-reset-button plus" :disabled="!isCabinAvailable(cabin)" @tap.stop="increaseCabin(cabin)">+</button>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view v-if="routeItineraryDays.length || routeItineraryText" class="route-section">
          <view class="section-title">行程安排</view>
          <view v-if="routeItineraryDays.length" class="itinerary">
            <view v-for="day in routeItineraryDays" :key="day.day" class="day-row">
              <view class="day-side">
                <view class="anchor-icon">⚓</view>
                <view class="day-label">第{{ day.day }}天</view>
              </view>
              <view class="day-main">
                <image v-if="day.day === 1" class="day-image" :src="routeVisualImage" mode="aspectFill" />
                <view class="day-title">{{ day.title }}</view>
                <view class="day-content">{{ day.content }}</view>
              </view>
            </view>
          </view>
          <view v-else class="section-content">{{ routeItineraryText }}</view>
        </view>

        <view
          v-for="section in detailSections"
          :key="section.key"
          class="info-section"
        >
          <view class="section-title">{{ section.title }}</view>
          <view v-if="section.lines.length > 1" class="line-list">
            <view v-for="line in section.lines" :key="line" class="line-item">{{ line }}</view>
          </view>
          <view v-else class="section-content">{{ section.content }}</view>
        </view>
      </template>
    </view>

    <view v-if="route" class="bottom-bar">
      <view class="bottom-link" @tap="goCabins">舱房明细</view>
      <view class="bottom-total">
        <text>¥</text>{{ fen2yuan(bottomAmount) }}
      </view>
      <button class="ss-reset-button buy-button" @tap="handlePrimaryAction">立即抢购</button>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, reactive, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, fen2yuan } from './utils';
  import { buildCabinOptions } from './bookingFlow';

  const route = ref(null);
  const routeId = ref(1);
  const loading = ref(false);
  const loadingCabins = ref(false);
  const schedules = ref([]);
  const cabins = ref([]);
  const selectedScheduleId = ref();
  const selectedCabinId = ref();
  const adultCount = ref(2);
  const childCount = ref(0);
  const cabinCounts = reactive({});

  const selectedSchedule = computed(() =>
    schedules.value.find((item) => Number(item.id) === Number(selectedScheduleId.value)),
  );
  const selectedCabin = computed(() =>
    cabins.value.find((item) => Number(item.id) === Number(selectedCabinId.value)),
  );
  const heroImage = computed(
    () => route.value?.routeImageUrl || route.value?.coverImageUrl || '/static/cruise/cruise-pool-hero.png',
  );
  const routeVisualImage = computed(
    () => route.value?.routeImageUrl || route.value?.coverImageUrl || '/static/cruise/cruise-deck-hero.png',
  );
  const routeStartPrice = computed(() => {
    const directPrice = Number(route.value?.salePrice ?? route.value?.minPrice ?? route.value?.price ?? 0);
    const cabinPrices = cabins.value.map((item) => Number(item.salePrice || 0)).filter((price) => price > 0);
    if (cabinPrices.length) return Math.min(...cabinPrices);
    return directPrice;
  });
  const routeMarketPrice = computed(
    () => Number(route.value?.marketPrice || 0) || Math.round(Number(routeStartPrice.value || 0) * 1.22),
  );
  const tripDateText = computed(() => selectedSchedule.value?.departureDate || route.value?.departureDates?.[0] || '-');
  const displayRouteName = computed(() =>
    firstFilled(route.value?.routeName, route.value?.routeNameSnapshot, route.value?.productName, '精选邮轮航线'),
  );
  const displayShipName = computed(() =>
    firstFilled(route.value?.shipName, route.value?.shipNameSnapshot, '邮轮待定'),
  );
  const durationText = computed(() => {
    const days = route.value?.durationDays ?? route.value?.days;
    const nights = route.value?.durationNights ?? route.value?.nights;
    if (days && nights) return `${days}天${nights}晚`;
    if (days) return `${days}天`;
    return '天数待定';
  });
  const benefitTags = computed(() => {
    const tags = Array.isArray(route.value?.tags) ? route.value.tags : splitTags(route.value?.routeTags);
    return tags.slice(0, 6);
  });
  const routeItineraryDays = computed(() => (Array.isArray(route.value?.daysPlan) ? route.value.daysPlan : []));
  const routeItineraryText = computed(() => firstFilled(route.value?.itineraryContent, route.value?.routeItineraryContent));
  const selectedCabinQuantity = computed(() => (selectedCabin.value ? cabinCount(selectedCabin.value) : 0));
  const bottomAmount = computed(() => {
    if (!selectedCabin.value || !selectedCabinQuantity.value) return 0;
    return Number(selectedCabin.value.salePrice || 0) * selectedCabinQuantity.value;
  });

  const detailSections = computed(() => {
    if (!route.value) return [];
    const configs = [
      {
        key: 'ship',
        title: '邮轮介绍',
        types: ['SHIP_INTRO'],
        keywords: ['邮轮', '邮轮设施', '船舶'],
        directContent: firstFilled(route.value.shipDescription, route.value.shipFacilities),
        fallback: `${displayShipName.value || '本航线邮轮'}提供餐饮、娱乐、亲子活动和公共休闲空间，具体设施以实际船舶为准。`,
      },
      {
        key: 'fee',
        title: '费用说明',
        types: ['FEE_INCLUDED'],
        keywords: ['费用说明', '费用包含', '包含'],
        directContent: route.value.feeDescription,
        fallback: '所选舱型住宿；邮轮基础餐饮；船上开放公共设施；航线基础服务费。',
      },
      {
        key: 'notice',
        title: '预订须知',
        types: ['BOOKING_NOTICE'],
        keywords: ['预订须知', '预定须知', '证件', '签证'],
        directContent: route.value.bookingNotice,
        fallback: '提交预订后由客服确认航期、舱位、价格和出行材料，再进入后续支付或补差流程。',
      },
    ];
    return configs.map((config) => {
      const matched = findRouteSection(config);
      const content = config.directContent || matched?.content || config.fallback;
      return {
        key: config.key,
        title: matched?.title || config.title,
        content,
        lines: splitSectionContent(content),
      };
    });
  });

  function firstFilled(...values) {
    return values.map((value) => String(value ?? '').trim()).find(Boolean) || '';
  }

  function splitTags(value = '') {
    return String(value || '')
      .split(/[，,、/|]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function compactPort(port = '') {
    return String(port)
      .replace('国际邮轮母港', '')
      .replace('吴淞口', '')
      .replace('蛇口', '')
      .trim();
  }

  function findRouteSection(config) {
    const sections = Array.isArray(route.value?.sections) ? route.value.sections : [];
    return (
      sections.find((section) => config.types.includes(section.sectionType)) ||
      sections.find((section) =>
        config.keywords.some((keyword) => `${section.title || ''}${section.content || ''}`.includes(keyword)),
      )
    );
  }

  function splitSectionContent(content) {
    return String(content || '')
      .split(/[\n；;]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function cabinImage(cabin = {}) {
    return cabin.cabinImageUrl || cabin.imageUrl || (String(cabinDisplayName(cabin)).includes('套') ? '/static/cruise/cabin-suite.png' : '/static/cruise/cabin-standard.png');
  }

  function cabinDisplayName(cabin = {}) {
    return firstFilled(cabin.cabinTypeName, cabin.cabinNameSnapshot, cabin.cabinName, '舱型待定');
  }

  function cabinDescription(cabin = {}) {
    return firstFilled(cabin.cabinDescription, cabin.description, cabin.introduction);
  }

  function cabinCapacityText(cabin = {}) {
    const adult = cabin.adultCapacity ?? cabin.adultCount ?? cabin.adults;
    const child = cabin.childCapacity ?? cabin.childCount ?? cabin.children;
    if (adult !== undefined || child !== undefined) {
      return `可住：大人 ${adult ?? 0} 人 / 小孩 ${child ?? 0} 人`;
    }
    return `可住 ${cabin.capacity || cabin.maxOccupancy || 2} 人`;
  }

  function getScheduleInventory(schedule = {}) {
    return schedule.availableCabins ?? schedule.availableInventory ?? schedule.remainingSeats ?? schedule.inventory;
  }

  function isScheduleAvailable(schedule) {
    const inventory = getScheduleInventory(schedule);
    if (inventory === undefined || inventory === null || inventory === '') return true;
    return Number(inventory) > 0;
  }

  function isCabinAvailable(cabin) {
    const inventory = getScheduleInventory(cabin);
    if (inventory === undefined || inventory === null || inventory === '') return true;
    return Number(inventory) > 0;
  }

  function isLowInventory(cabin) {
    const inventory = Number(getScheduleInventory(cabin) || 0);
    return inventory > 0 && inventory <= 24;
  }

  function cabinCount(cabin = {}) {
    return Number(cabinCounts[cabin.id] || 0);
  }

  function resetCabinCounts() {
    Object.keys(cabinCounts).forEach((key) => {
      delete cabinCounts[key];
    });
  }

  function increaseCabin(cabin) {
    if (!isCabinAvailable(cabin)) return;
    const total = Object.values(cabinCounts).reduce((sum, value) => sum + Number(value || 0), 0);
    if (total >= 3 && !cabinCounts[cabin.id]) {
      cruiseToast('一次预订最多选择3间舱房');
      return;
    }
    selectedCabinId.value = cabin.id;
    cabinCounts[cabin.id] = Math.min(3, cabinCount(cabin) + 1);
  }

  function decreaseCabin(cabin) {
    const nextCount = Math.max(0, cabinCount(cabin) - 1);
    cabinCounts[cabin.id] = nextCount;
    if (!nextCount) delete cabinCounts[cabin.id];
  }

  function adjustPeople(type, delta) {
    if (type === 'adult') {
      adultCount.value = Math.max(1, Math.min(4, adultCount.value + delta));
      return;
    }
    childCount.value = Math.max(0, Math.min(4, childCount.value + delta));
  }

  async function selectSchedule(scheduleId) {
    const schedule = schedules.value.find((item) => Number(item.id) === Number(scheduleId));
    if (!schedule || !isScheduleAvailable(schedule)) {
      cruiseToast('该日期余位为 0，暂不可选');
      return;
    }
    selectedScheduleId.value = Number(scheduleId);
    selectedCabinId.value = undefined;
    cabins.value = [];
    resetCabinCounts();
    loadingCabins.value = true;
    try {
      const { data } = await CruiseApi.getScheduleCabins(scheduleId);
      cabins.value = buildCabinOptions(data || []);
      const firstAvailableCabin = cabins.value.find(isCabinAvailable);
      if (firstAvailableCabin) {
        selectedCabinId.value = firstAvailableCabin.id;
      }
    } catch (error) {
      cruiseToast('舱型加载失败');
    } finally {
      loadingCabins.value = false;
    }
  }

  function selectCabin(cabin) {
    if (!isCabinAvailable(cabin)) {
      cruiseToast('该舱型已售罄');
      return;
    }
    selectedCabinId.value = cabin.id;
  }

  function goCabins() {
    sheep.$router.go('/pages/cruise/cabins', {
      routeId: routeId.value,
      scheduleId: selectedScheduleId.value,
    });
  }

  function goBooking(cabinId = selectedCabinId.value) {
    if (!selectedScheduleId.value) {
      cruiseToast('请先选择出发日期');
      return;
    }
    if (!cabinId) {
      cruiseToast('请先选择舱型');
      return;
    }
    sheep.$router.go('/pages/cruise/booking', {
      routeId: routeId.value,
      scheduleId: selectedScheduleId.value,
      cabinId,
    });
  }

  function handlePrimaryAction() {
    if (!selectedCabin.value) {
      cruiseToast('请先选择舱型');
      return;
    }
    if (!selectedCabinQuantity.value) {
      cruiseToast('请先选择舱房数量');
      return;
    }
    goBooking();
  }

  async function loadPage(options = {}) {
    loading.value = true;
    try {
      routeId.value = Number(options.id || options.routeId || 1);
      const [routeRes, scheduleRes] = await Promise.all([
        CruiseApi.getRoute(routeId.value),
        CruiseApi.getSchedules(routeId.value),
      ]);
      route.value = routeRes.data;
      schedules.value = scheduleRes.data || [];
      const requestedSchedule = schedules.value.find((item) => Number(item.id) === Number(options.scheduleId));
      const targetSchedule =
        (requestedSchedule && isScheduleAvailable(requestedSchedule) ? requestedSchedule : null) ||
        schedules.value.find(isScheduleAvailable) ||
        schedules.value[0];
      if (targetSchedule) {
        await selectSchedule(targetSchedule.id);
      }
    } catch (error) {
      route.value = null;
      cruiseToast('航线详情加载失败');
    } finally {
      loading.value = false;
    }
  }

  onLoad(loadPage);
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding-bottom: 148rpx;
    background: #f6f6f6;
  }

  .loading-state,
  .inline-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14rpx;
    color: #777;
    font-size: 24rpx;
  }

  .loading-state {
    height: 420rpx;
  }

  :deep(.empty-state) {
    padding: 120rpx 0;
  }

  .hero-wrap {
    position: relative;
    height: 416rpx;
    background: #dceaf2;
  }

  .hero-image {
    width: 100%;
    height: 100%;
  }

  .hero-actions {
    position: absolute;
    right: 24rpx;
    bottom: 24rpx;
    display: flex;
    gap: 16rpx;
  }

  .hero-icon {
    width: 72rpx;
    height: 72rpx;
    color: #fff;
    font-size: 38rpx;
    font-weight: 800;
    line-height: 72rpx;
    border-radius: 50%;
    background: rgba(28, 34, 42, 0.7);
  }

  .product-panel,
  .booking-panel,
  .cabin-panel,
  .route-section,
  .info-section {
    background: #fff;
  }

  .product-panel {
    padding: 34rpx 36rpx 30rpx;
  }

  .route-title {
    color: #333;
    font-size: 36rpx;
    font-weight: 850;
    line-height: 1.32;
  }

  .ship-name {
    margin-top: 16rpx;
    color: #555;
    font-size: 28rpx;
    font-weight: 650;
  }

  .trip-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12rpx;
    margin-top: 18rpx;
    color: #777;
    font-size: 24rpx;
    line-height: 1.4;
  }

  .date-link,
  .price-help {
    color: #43adf8;
    font-size: 23rpx;
  }

  .date-link {
    padding: 3rpx 12rpx;
    border: 1rpx solid #43adf8;
    border-radius: 999rpx;
  }

  .benefit-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-top: 18rpx;

    text {
      padding: 8rpx 18rpx;
      color: #43adf8;
      font-size: 22rpx;
      line-height: 1.2;
      border-radius: 999rpx;
      background: #dff0ff;
    }
  }

  .price-label {
    margin-top: 24rpx;
    color: #aaa;
    font-size: 24rpx;
  }

  .price-row {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 8rpx;
    margin-top: 6rpx;
  }

  .currency,
  .price-main {
    color: #43adf8;
    font-weight: 850;
  }

  .currency {
    font-size: 28rpx;
  }

  .price-main {
    font-size: 48rpx;
    line-height: 1;
  }

  .price-unit {
    color: #333;
    font-size: 26rpx;
  }

  .market-price {
    margin-left: 12rpx;
    color: #aaa;
    font-size: 24rpx;
    text-decoration: line-through;
  }

  .price-help {
    margin-left: 18rpx;
  }

  .booking-note {
    margin-top: 12rpx;
    color: #43adf8;
    font-size: 23rpx;
  }

  .booking-panel,
  .cabin-panel,
  .route-section,
  .info-section {
    margin-top: 20rpx;
    padding: 28rpx 36rpx;
  }

  .panel-title,
  .section-title {
    color: #333;
    font-size: 30rpx;
    font-weight: 800;
    line-height: 1.35;
  }

  .notice-list {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    margin-top: 18rpx;
    color: #43adf8;
    font-size: 23rpx;
    line-height: 1.45;
  }

  .notice-list view::before {
    content: '!';
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24rpx;
    height: 24rpx;
    margin-right: 8rpx;
    color: #43adf8;
    font-size: 18rpx;
    font-weight: 900;
    border: 2rpx solid #43adf8;
    border-radius: 50%;
  }

  .people-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 152rpx minmax(0, 1fr) 152rpx;
    gap: 16rpx;
    align-items: center;
    margin-top: 28rpx;
  }

  .people-copy view {
    color: #333;
    font-size: 26rpx;
    font-weight: 700;
  }

  .people-copy text {
    display: block;
    margin-top: 4rpx;
    color: #aaa;
    font-size: 21rpx;
  }

  .stepper,
  .cabin-stepper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    height: 58rpx;
    padding: 0 10rpx;
    border: 1rpx solid #eee;
    border-radius: 10rpx;
    background: #fff;
  }

  .stepper button,
  .cabin-stepper button {
    width: 42rpx;
    height: 42rpx;
    color: #fff;
    font-size: 30rpx;
    font-weight: 800;
    line-height: 42rpx;
    border-radius: 50%;
    background: #b8b8b8;
  }

  .stepper .plus,
  .cabin-stepper .plus {
    background: #43adf8;
  }

  .stepper text,
  .cabin-stepper text {
    color: #222;
    font-size: 24rpx;
    font-weight: 800;
  }

  .cabin-list {
    margin-top: 18rpx;
  }

  .cabin-card {
    display: grid;
    grid-template-columns: 204rpx minmax(0, 1fr);
    gap: 24rpx;
    padding: 28rpx 0;
    border-bottom: 1rpx solid #eee;
  }

  .cabin-card:last-child {
    border-bottom: 0;
  }

  .cabin-card.active .cabin-title {
    color: #111;
  }

  .cabin-card.disabled {
    opacity: 0.56;
  }

  .cabin-image {
    width: 204rpx;
    height: 204rpx;
    border-radius: 10rpx;
    background: #e9eef3;
  }

  .cabin-info {
    min-width: 0;
  }

  .cabin-title {
    color: #333;
    font-size: 28rpx;
    font-weight: 800;
    line-height: 1.32;
  }

  .cabin-meta {
    margin-top: 10rpx;
    color: #aaa;
    font-size: 23rpx;
    line-height: 1.28;
  }

  .cabin-desc {
    margin-top: 10rpx;
    color: #777;
    font-size: 23rpx;
    line-height: 1.45;
  }

  .ar-btn {
    width: 140rpx;
    height: 52rpx;
    margin-top: 16rpx;
    color: #111;
    font-size: 24rpx;
    line-height: 52rpx;
    border: 1rpx solid #cfcfcf;
    border-radius: 8rpx;
    background: #fff;
  }

  .warning,
  .soldout {
    margin-top: 12rpx;
    color: #ff3b30;
    font-size: 23rpx;
  }

  .cabin-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    margin-top: 12rpx;
  }

  .cabin-price {
    min-width: 0;
    color: #43adf8;
    font-size: 36rpx;
    font-weight: 850;
    line-height: 1.1;
  }

  .cabin-price text {
    color: #333;
    font-size: 22rpx;
    font-weight: 500;
  }

  .cabin-stepper {
    flex: 0 0 auto;
    width: 178rpx;
    border: 0;
    padding: 0;
  }

  .empty-inline {
    padding: 36rpx 0;
    color: #999;
    text-align: center;
    font-size: 24rpx;
  }

  .itinerary {
    margin-top: 24rpx;
  }

  .day-row {
    display: grid;
    grid-template-columns: 88rpx minmax(0, 1fr);
    gap: 20rpx;
    padding-bottom: 30rpx;
  }

  .day-side {
    text-align: center;
  }

  .anchor-icon {
    width: 56rpx;
    height: 56rpx;
    margin: 0 auto 8rpx;
    color: #0a2d5d;
    font-size: 38rpx;
    line-height: 56rpx;
    border: 3rpx solid #0a2d5d;
    border-radius: 50%;
  }

  .day-label {
    color: #333;
    font-size: 24rpx;
    font-weight: 800;
  }

  .day-image {
    width: 100%;
    height: 210rpx;
    margin-bottom: 16rpx;
    border-radius: 8rpx;
  }

  .day-title {
    color: #333;
    font-size: 27rpx;
    font-weight: 800;
  }

  .day-content,
  .section-content,
  .line-item {
    margin-top: 8rpx;
    color: #777;
    font-size: 24rpx;
    line-height: 1.6;
  }

  .line-list {
    margin-top: 16rpx;
  }

  .line-item {
    position: relative;
    padding-left: 22rpx;
  }

  .line-item::before {
    position: absolute;
    top: 15rpx;
    left: 0;
    width: 8rpx;
    height: 8rpx;
    content: '';
    border-radius: 50%;
    background: #43adf8;
  }

  .bottom-bar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    display: grid;
    grid-template-columns: 170rpx minmax(0, 1fr) 220rpx;
    align-items: center;
    min-height: 96rpx;
    padding: 14rpx 24rpx 26rpx;
    color: #fff;
    background: #43adf8;
  }

  .bottom-link {
    color: #fff;
    font-size: 24rpx;
    text-decoration: underline;
  }

  .bottom-total {
    text-align: center;
    font-size: 48rpx;
    font-weight: 850;
    line-height: 1;
  }

  .bottom-total text {
    font-size: 28rpx;
  }

  .buy-button {
    height: 72rpx;
    color: #fff;
    font-size: 32rpx;
    font-weight: 850;
    line-height: 72rpx;
    border-radius: 0;
    background: transparent;
  }
</style>
