<template>
  <s-layout
    title="航线列表"
    navbar="normal"
    tabbar="/pages/cruise/routes"
    :bgStyle="cruiseBg"
    navbarBackgroundColor="#ffffff"
  >
    <view class="page">
      <view class="search-shell">
        <wd-search
          v-model="keyword"
          hide-cancel
          placeholder-left
          placeholder="搜索邮轮名称、出发港、目的地或航线"
          custom-class="route-search"
          @search="loadData"
          @clear="handleClear"
        />
      </view>

      <view class="combination-filter">
        <view class="filter-head">
          <view>
            <view class="filter-title">组合筛选</view>
          </view>
          <view class="filter-reset" @tap="clearQuickFilters">重置</view>
        </view>

        <view class="filter-grid">
          <picker mode="date" :value="routeFilters.departureDate || ''" @change="handleDateChange">
            <view class="filter-field">
              <text class="filter-label">出发日期</text>
              <text :class="['filter-value', routeFilters.departureDate ? 'is-active' : '']">
                {{ routeFilters.departureDate || '不限日期' }}
              </text>
            </view>
          </picker>

          <picker
            mode="selector"
            :range="shipOptions"
            range-key="label"
            :value="shipIndex"
            @change="handleShipChange"
          >
            <view class="filter-field">
              <text class="filter-label">邮轮名称</text>
              <text :class="['filter-value', routeFilters.shipId || routeFilters.shipName ? 'is-active' : '']">
                {{ selectedShipLabel }}
              </text>
            </view>
          </picker>

          <picker
            mode="selector"
            :range="portOptions"
            range-key="label"
            :value="portIndex"
            @change="handlePortChange"
          >
            <view class="filter-field">
              <text class="filter-label">出发港口</text>
              <text
                :class="[
                  'filter-value',
                  routeFilters.departurePortId || routeFilters.departurePortName ? 'is-active' : '',
                ]"
              >
                {{ selectedPortLabel }}
              </text>
            </view>
          </picker>

          <picker
            mode="selector"
            :range="destinationOptions"
            range-key="label"
            :value="destinationIndex"
            @change="handleDestinationChange"
          >
            <view class="filter-field">
              <text class="filter-label">目的地</text>
              <text :class="['filter-value', routeFilters.destinationKeyword ? 'is-active' : '']">
                {{ selectedDestinationLabel }}
              </text>
            </view>
          </picker>

          <picker
            mode="selector"
            :range="cabinTypeOptions"
            range-key="label"
            :value="cabinTypeIndex"
            @change="handleCabinTypeChange"
          >
            <view class="filter-field">
              <text class="filter-label">船型/舱型</text>
              <text :class="['filter-value', routeFilters.cabinTypeId || routeFilters.cabinTypeName ? 'is-active' : '']">
                {{ selectedCabinTypeLabel }}
              </text>
            </view>
          </picker>

          <picker
            mode="selector"
            :range="priceRangeOptions"
            range-key="label"
            :value="priceRangeIndex"
            @change="handlePriceRangeChange"
          >
            <view class="filter-field">
              <text class="filter-label">价格区间</text>
              <text :class="['filter-value', routeFilters.priceMin || routeFilters.priceMax ? 'is-active' : '']">
                {{ selectedPriceRangeLabel }}
              </text>
            </view>
          </picker>
        </view>
      </view>

      <view class="filter-shell">
        <wd-tabs
          v-model="activeFilter"
          color="#43adf8"
          inactive-color="#718394"
          line-width="24px"
          line-height="3px"
          slidable="always"
          custom-class="filter-tabs"
        >
          <wd-tab
            v-for="item in filters"
            :key="item.value"
            :title="item.label"
            :name="item.value"
          />
        </wd-tabs>
      </view>

      <view v-if="activeQuickFilters.length" class="active-filter-row">
        <view v-for="item in activeQuickFilters" :key="item.key" class="active-filter-chip">
          {{ item.label }}
        </view>
        <view class="active-filter-clear" @tap="clearQuickFilters">清空</view>
      </view>

      <view class="result-bar">
        <view>
          <view class="result-title">可选航线</view>
          <view class="result-subtitle">{{ filteredRoutes.length }} 条结果，客服确认后再支付</view>
        </view>
        <wd-tag type="lightblue" variant="light" round>实时余量</wd-tag>
      </view>

      <view v-if="loading" class="loading-state">
        <wd-loading color="#43adf8" />
        <text>正在加载航线</text>
      </view>

      <wd-empty
        v-else-if="!filteredRoutes.length"
        description="暂无匹配航线"
        custom-class="empty-state"
      />

      <template v-else>
        <view
          v-for="route in filteredRoutes"
          :key="route.id"
          class="route-card"
          @tap="goDetail(route.id)"
        >
          <image class="route-image" :src="routeCover(route)" mode="aspectFill" />
          <view class="route-top">
            <view class="route-title-wrap">
              <view class="route-title">{{ routeDisplayName(route) }}</view>
              <view class="route-sub">{{ routeShipName(route) }} · {{ routeDeparturePort(route) }}</view>
            </view>
            <view class="days">{{ routeDurationText(route) }}</view>
          </view>

          <view class="tag-row">
            <wd-tag
              v-for="tag in routeTags(route)"
              :key="tag"
              type="cyan"
              variant="light"
              round
              size="small"
            >
              {{ tag }}
            </wd-tag>
          </view>

          <view class="route-info-grid">
            <view class="route-info-item">
              <text>最近日期</text>
              <strong>{{ routeAvailability(route).nearestDate }}</strong>
            </view>
            <view class="route-info-item">
              <text>剩余名额</text>
              <strong :class="['availability-value', routeAvailability(route).isSoldOut ? 'is-sold-out' : '']">
                {{ routeAvailability(route).availabilityText }}
              </strong>
            </view>
          </view>

          <view class="route-bottom">
            <view>
              <view class="destination">{{ routeDestination(route) }}</view>
            </view>
            <view class="price-box">
              <view class="price">¥{{ fen2yuan(routeStartPrice(route)) }}<text> 起/人</text></view>
              <wd-button
                round
                size="small"
                :type="routeAvailability(route).isSoldOut ? 'info' : 'primary'"
                @click.stop="goDetail(route.id)"
              >
                {{ routeAvailability(route).isSoldOut ? '已售罄' : '查看' }}
              </wd-button>
            </view>
          </view>
        </view>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onPullDownRefresh, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, ensureCruiseTabbar, fen2yuan } from './utils';
  import {
    buildRoutePageRequestParams,
    deriveRouteFilterOptions,
    filterRoutesForClient,
    getRouteAvailabilitySummary,
    normalizeRouteFilters,
  } from './routeFilters';

  const loading = ref(false);
  const keyword = ref('');
  const activeFilter = ref('all');
  const routeFilters = ref({});
  const routes = ref([]);
  const optionRoutes = ref([]);
  const filters = [
    { label: '全部', value: 'all' },
    { label: '上海出发', value: '上海' },
    { label: '短假期', value: 'short' },
    { label: '亲子优先', value: 'family' },
  ];

  const filterOptions = computed(() =>
    deriveRouteFilterOptions(optionRoutes.value.length ? optionRoutes.value : routes.value),
  );
  const shipOptions = computed(() => filterOptions.value.ships);
  const portOptions = computed(() => filterOptions.value.ports);
  const destinationOptions = computed(() => filterOptions.value.destinations);
  const cabinTypeOptions = computed(() => filterOptions.value.cabinTypes);
  const priceRangeOptions = computed(() => filterOptions.value.priceRanges);
  const shipIndex = computed(() => getSelectedOptionIndex(shipOptions.value, ['shipId', 'shipName']));
  const portIndex = computed(() =>
    getSelectedOptionIndex(portOptions.value, ['departurePortId', 'departurePortName']),
  );
  const destinationIndex = computed(() =>
    getSelectedOptionIndex(destinationOptions.value, ['destinationKeyword']),
  );
  const cabinTypeIndex = computed(() =>
    getSelectedOptionIndex(cabinTypeOptions.value, ['cabinTypeId', 'cabinTypeName']),
  );
  const priceRangeIndex = computed(() => {
    const index = priceRangeOptions.value.findIndex(
      (option) =>
        (option.priceMin || '') === (routeFilters.value.priceMin || '') &&
        (option.priceMax || '') === (routeFilters.value.priceMax || ''),
    );
    return index > -1 ? index : 0;
  });
  const selectedShipLabel = computed(() => shipOptions.value[shipIndex.value]?.label || '不限邮轮');
  const selectedPortLabel = computed(() => portOptions.value[portIndex.value]?.label || '不限港口');
  const selectedDestinationLabel = computed(
    () => destinationOptions.value[destinationIndex.value]?.label || '不限目的地',
  );
  const selectedCabinTypeLabel = computed(
    () => cabinTypeOptions.value[cabinTypeIndex.value]?.label || '不限舱型',
  );
  const selectedPriceRangeLabel = computed(() => {
    const selected = priceRangeOptions.value[priceRangeIndex.value];
    if (selected?.label && priceRangeIndex.value > 0) return selected.label;
    return priceFilterLabel(routeFilters.value) || '不限价格';
  });

  const filteredRoutes = computed(() => {
    const quickFilteredRoutes = filterRoutesForClient(routes.value, {
      ...routeFilters.value,
      keyword: keyword.value,
    });
    return quickFilteredRoutes.filter((route) => {
      const tags = routeTags(route);
      const text = `${routeDisplayName(route)}${routeDeparturePort(route)}${routeDestination(route)}${tags.join('')}`;
      const filterMatched =
        activeFilter.value === 'all' ||
        text.includes(activeFilter.value) ||
        (activeFilter.value === 'short' && Number(route.days) <= 5) ||
        (activeFilter.value === 'family' && tags.includes('暑期亲子'));
      return filterMatched;
    });
  });

  const activeQuickFilters = computed(() => {
    const filters = routeFilters.value;
    return [
      filters.departureDate ? { key: 'departureDate', label: `出发 ${filters.departureDate}` } : null,
      filters.shipName
        ? { key: 'shipName', label: filters.shipName }
        : filters.shipId
          ? { key: 'shipId', label: `邮轮ID ${filters.shipId}` }
          : null,
      filters.departurePortName
        ? { key: 'departurePortName', label: filters.departurePortName }
        : filters.departurePortId
          ? { key: 'departurePortId', label: `港口ID ${filters.departurePortId}` }
          : null,
      filters.destinationKeyword
        ? { key: 'destinationKeyword', label: `目的地 ${filters.destinationKeyword}` }
        : null,
      filters.cabinTypeName
        ? { key: 'cabinTypeName', label: filters.cabinTypeName }
        : filters.cabinTypeId
          ? { key: 'cabinTypeId', label: `舱型ID ${filters.cabinTypeId}` }
          : null,
      priceFilterLabel(filters) ? { key: 'priceRange', label: priceFilterLabel(filters) } : null,
    ].filter(Boolean);
  });

  function routeCover(route = {}) {
    return (
      route.routeImageUrl ||
      route.coverImageUrl ||
      route.imageUrl ||
      route.bannerImage ||
      '/static/cruise/cruise-brand-hero.png'
    );
  }
  function routeTags(route) {
    if (Array.isArray(route?.tags)) return route.tags;
    const tagText = route?.routeTags || route?.tagText || '';
    return String(tagText)
      .split(/[，,、/|]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  function firstFilled(...values) {
    return values.map((value) => String(value ?? '').trim()).find(Boolean) || '';
  }
  function routeDisplayName(route = {}) {
    return firstFilled(route.routeName, route.routeNameSnapshot, route.productName, route.name, '精选邮轮航线');
  }
  function routeShipName(route = {}) {
    return firstFilled(route.shipName, route.shipNameSnapshot, '邮轮待定');
  }
  function routeDeparturePort(route = {}) {
    return firstFilled(route.departurePortName, route.departurePort, '出发港待定');
  }
  function routeDestination(route = {}) {
    return firstFilled(route.destinationName, route.destination, '目的地待定');
  }
  function routeDurationText(route = {}) {
    const days = route.durationDays ?? route.days;
    const nights = route.durationNights ?? route.nights;
    if (days && nights) return `${days}天${nights}晚`;
    if (days) return `${days}天`;
    return '天数待定';
  }
  function routeStartPrice(route = {}) {
    const directPrice = Number(route.salePrice ?? route.minPrice ?? route.price ?? 0);
    if (directPrice > 0) return directPrice;
    const cabins = [...(route.scheduleCabins || []), ...(route.cabins || [])];
    const prices = cabins.map((item) => Number(item.salePrice || 0)).filter((price) => price > 0);
    return prices.length ? Math.min(...prices) : 0;
  }

  function routeAvailability(route) {
    return getRouteAvailabilitySummary(route, routeFilters.value);
  }

  function handleClear() {
    keyword.value = '';
    loadData();
  }

  function clearQuickFilters() {
    routeFilters.value = {};
    loadData();
  }

  function priceFilterLabel(filters = {}) {
    const matched = priceRangeOptions.value.find(
      (option) =>
        (option.priceMin || '') === (filters.priceMin || '') &&
        (option.priceMax || '') === (filters.priceMax || ''),
    );
    if (matched?.label && matched.value) return matched.label;
    if (filters.priceMin && filters.priceMax) {
      return `${fen2yuan(filters.priceMin)}-${fen2yuan(filters.priceMax)}元`;
    }
    if (filters.priceMin) return `${fen2yuan(filters.priceMin)}元以上`;
    if (filters.priceMax) return `${fen2yuan(filters.priceMax)}元以下`;
    return '';
  }

  function getSelectedOptionIndex(options, keys) {
    const index = options.findIndex(
      (option) =>
        option.value &&
        keys.some((key) => option.filterKey === key && option.value === routeFilters.value[key]),
    );
    return index > -1 ? index : 0;
  }

  function updateRouteFilters(nextFilters) {
    routeFilters.value = normalizeRouteFilters(nextFilters);
    loadData();
  }

  function applyPickerOption(option, keys) {
    const nextFilters = { ...routeFilters.value };
    keys.forEach((key) => {
      delete nextFilters[key];
    });
    if (option?.value) {
      nextFilters[option.filterKey] = option.value;
      if (option.filterKey === 'shipId') nextFilters.shipName = option.label;
      if (option.filterKey === 'departurePortId') nextFilters.departurePortName = option.label;
      if (option.filterKey === 'cabinTypeId') nextFilters.cabinTypeName = option.label;
    }
    updateRouteFilters(nextFilters);
  }

  function handleDateChange(event) {
    updateRouteFilters({ ...routeFilters.value, departureDate: event.detail?.value || '' });
  }

  function handleShipChange(event) {
    applyPickerOption(shipOptions.value[Number(event.detail?.value || 0)], ['shipId', 'shipName']);
  }

  function handlePortChange(event) {
    applyPickerOption(portOptions.value[Number(event.detail?.value || 0)], [
      'departurePortId',
      'departurePortName',
    ]);
  }

  function handleDestinationChange(event) {
    applyPickerOption(destinationOptions.value[Number(event.detail?.value || 0)], [
      'destinationKeyword',
    ]);
  }

  function handleCabinTypeChange(event) {
    applyPickerOption(cabinTypeOptions.value[Number(event.detail?.value || 0)], [
      'cabinTypeId',
      'cabinTypeName',
    ]);
  }

  function handlePriceRangeChange(event) {
    const option = priceRangeOptions.value[Number(event.detail?.value || 0)] || priceRangeOptions.value[0];
    const nextFilters = { ...routeFilters.value };
    delete nextFilters.priceMin;
    delete nextFilters.priceMax;
    if (option?.priceMin) nextFilters.priceMin = option.priceMin;
    if (option?.priceMax) nextFilters.priceMax = option.priceMax;
    updateRouteFilters(nextFilters);
  }

  function goDetail(id) {
    sheep.$router.go('/pages/cruise/detail', { id });
  }

  function consumeTabbarParams() {
    const appStore = sheep.$store('app');
    const params = appStore.paramsForTabbar || {};
    if (Object.keys(params).length) {
      appStore.clearParamsForTabbar();
    }
    return params;
  }

  function applyPageFilters(params = {}) {
    if (params.cruiseFilterReset) {
      keyword.value = '';
      routeFilters.value = {};
      return;
    }
    const filters = normalizeRouteFilters(params);
    const { keyword: nextKeyword, ...quickFilters } = filters;
    routeFilters.value = quickFilters;
    if (nextKeyword !== undefined) {
      keyword.value = nextKeyword;
    }
  }

  function needsAvailability(filters = routeFilters.value) {
    return Boolean(
      filters.departureDate ||
        filters.cabinTypeId ||
        filters.cabinTypeName ||
        filters.priceMin ||
        filters.priceMax,
    );
  }

  async function attachRouteAvailability(list, includeCabins = false) {
    if (!list.length) return list;
    const settled = await Promise.all(
      list.map(async (route) => {
        const hasSchedules =
          Array.isArray(route.schedules) ||
          Array.isArray(route.scheduleList) ||
          Array.isArray(route.availableSchedules);
        const hasCabins = Array.isArray(route.scheduleCabins) || Array.isArray(route.cabins);
        if (hasSchedules && (!includeCabins || hasCabins)) return route;
        try {
          const { data } = await CruiseApi.getSchedules(route.id);
          const schedules = data || [];
          let scheduleCabins = route.scheduleCabins || route.cabins || [];
          if (includeCabins && schedules.length) {
            const cabinSettled = await Promise.all(
              schedules.map(async (schedule) => {
                try {
                  const cabinRes = await CruiseApi.getScheduleCabins(schedule.id);
                  return (cabinRes?.data || []).map((cabin) => ({
                    ...cabin,
                    scheduleId: schedule.id,
                    departureDate: schedule.departureDate,
                  }));
                } catch (error) {
                  return [];
                }
              }),
            );
            scheduleCabins = cabinSettled.flat();
          }
          return {
            ...route,
            schedules,
            departureDates: schedules.map((item) => item.departureDate).filter(Boolean),
            scheduleCabins,
          };
        } catch (error) {
          return route;
        }
      }),
    );
    return settled;
  }

  async function loadFilterOptions() {
    if (optionRoutes.value.length) return;
    try {
      const { data } = await CruiseApi.getRoutePage({ pageNo: 1, pageSize: 100 });
      optionRoutes.value = await attachRouteAvailability(data?.list || [], true);
    } catch (error) {
      optionRoutes.value = routes.value;
    }
  }

  async function loadData() {
    ensureCruiseTabbar();
    loading.value = true;
    try {
      const requestParams = buildRoutePageRequestParams({
        ...routeFilters.value,
        keyword: keyword.value,
      });
      const { data } = await CruiseApi.getRoutePage(requestParams);
      routes.value = await attachRouteAvailability(data?.list || [], needsAvailability());
      await loadFilterOptions();
    } catch (error) {
      cruiseToast('航线加载失败');
    } finally {
      loading.value = false;
    }
  }

  onLoad((options = {}) => {
    applyPageFilters({ ...options, ...consumeTabbarParams() });
    loadData();
  });
  onShow(() => {
    const params = consumeTabbarParams();
    if (!Object.keys(params).length) return;
    applyPageFilters(params);
    loadData();
  });
  onPullDownRefresh(async () => {
    await loadData();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 18rpx 24rpx 150rpx;
    background: #f6f6f6;
  }

  .search-shell,
  .combination-filter,
  .filter-shell,
  .route-card {
    background: #fff;
    box-shadow: 0 8rpx 28rpx rgba(26, 60, 88, 0.08);
  }

  .search-shell {
    overflow: hidden;
    border-radius: 8rpx;
  }

  :deep(.route-search) {
    background: transparent;
  }

  .combination-filter {
    margin-top: 18rpx;
    padding: 24rpx;
    border-radius: 8rpx;
  }

  .filter-head,
  .result-bar,
  .route-top,
  .route-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18rpx;
  }

  .filter-title,
  .result-title {
    color: #333;
    font-size: 32rpx;
    font-weight: 900;
    line-height: 1.25;
  }

  .filter-reset {
    flex: 0 0 auto;
    color: #43adf8;
    font-size: 24rpx;
    font-weight: 800;
  }

  .filter-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14rpx;
    margin-top: 20rpx;
  }

  .filter-field {
    box-sizing: border-box;
    min-height: 96rpx;
    padding: 16rpx 18rpx;
    border-bottom: 1rpx solid #e5e8ec;
    background: #fff;
  }

  .filter-label {
    display: block;
    color: #888;
    font-size: 21rpx;
    line-height: 1.25;
  }

  .filter-value {
    display: block;
    overflow: hidden;
    margin-top: 9rpx;
    color: #333;
    font-size: 24rpx;
    font-weight: 750;
    line-height: 1.32;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .filter-value.is-active,
  .date-link {
    color: #43adf8;
  }

  .filter-shell {
    overflow: hidden;
    margin-top: 18rpx;
    border-radius: 8rpx;
  }

  :deep(.filter-tabs) {
    --wot-tabs-nav-bg: #fff;
    --wot-tabs-line-bg: #43adf8;
    --wot-tabs-color: #43adf8;
  }

  .active-filter-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12rpx;
    margin: 18rpx 2rpx 0;
  }

  .active-filter-chip,
  .active-filter-clear {
    box-sizing: border-box;
    max-width: 100%;
    min-height: 48rpx;
    padding: 10rpx 18rpx;
    font-size: 22rpx;
    line-height: 28rpx;
    border-radius: 999rpx;
  }

  .active-filter-chip {
    overflow: hidden;
    color: #43adf8;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: #e7f5ff;
  }

  .active-filter-clear {
    color: #777;
    background: #fff;
  }

  .result-bar {
    margin: 28rpx 2rpx 18rpx;
  }

  .result-subtitle {
    margin-top: 8rpx;
    color: #888;
    font-size: 23rpx;
  }

  .loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14rpx;
    height: 280rpx;
    color: #777;
    font-size: 24rpx;
  }

  :deep(.empty-state) {
    padding: 80rpx 0;
  }

  .route-card {
    overflow: hidden;
    margin-bottom: 24rpx;
    border-radius: 8rpx;
  }

  .route-image {
    display: block;
    width: 100%;
    height: 350rpx;
    background: #dceaf2;
  }

  .route-top,
  .route-info-grid,
  .route-bottom,
  .route-desc,
  .tag-row {
    margin-right: 26rpx;
    margin-left: 26rpx;
  }

  .route-top {
    align-items: flex-start;
    margin-top: 24rpx;
  }

  .route-bottom {
    align-items: flex-end;
    margin-top: 22rpx;
    padding-bottom: 26rpx;
  }

  .route-title-wrap {
    min-width: 0;
  }

  .route-title {
    color: #333;
    font-size: 32rpx;
    font-weight: 900;
    line-height: 1.36;
  }

  .route-sub {
    margin-top: 8rpx;
    color: #666;
    font-size: 23rpx;
    line-height: 1.35;
  }

  .days {
    flex: 0 0 auto;
    padding: 8rpx 14rpx;
    color: #43adf8;
    font-size: 22rpx;
    font-weight: 800;
    border-radius: 999rpx;
    background: #e7f5ff;
  }

  .route-desc {
    margin-top: 18rpx;
    color: #666;
    font-size: 25rpx;
    line-height: 1.58;
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-top: 18rpx;
  }

  .route-info-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 18rpx;
  }

  .route-info-item {
    min-width: 0;
    padding: 14rpx 16rpx;
    border-radius: 8rpx;
    background: #f6f6f6;
  }

  .route-info-item text {
    display: block;
    color: #999;
    font-size: 20rpx;
    line-height: 1.2;
  }

  .route-info-item strong {
    display: block;
    overflow: hidden;
    margin-top: 6rpx;
    color: #333;
    font-size: 24rpx;
    font-weight: 800;
    line-height: 1.32;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .availability-value.is-sold-out {
    color: #ff3b30;
  }

  .destination {
    color: #333;
    font-size: 25rpx;
    font-weight: 800;
  }

  .promise {
    margin-top: 7rpx;
    color: #888;
    font-size: 22rpx;
    line-height: 1.4;
  }

  .price-box {
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    align-items: flex-end;
    gap: 14rpx;
  }

  .price {
    color: #43adf8;
    font-size: 42rpx;
    font-weight: 900;
    line-height: 1.1;
  }

  .price text {
    color: #333;
    font-size: 22rpx;
    font-weight: 500;
  }
</style>
