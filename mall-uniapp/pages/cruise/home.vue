<template>
  <s-layout
    title="邮轮荟"
    navbar="normal"
    tabbar="/pages/cruise/home"
    :bgStyle="cruiseBg"
    navbarBackgroundColor="#ffffff"
  >
    <view class="page">
      <view class="hero">
        <view class="hero-copy">
          <view class="hero-kicker">Cruise Holiday</view>
          <view class="hero-title">把海上假期装进口袋</view>
          <view class="hero-subtitle">
            精选航线、舱型余量、会员权益和客服确认流程已经接入，先选航线，再让顾问帮你把细节落稳。
          </view>
          <view class="hero-actions">
            <wd-button round type="primary" size="small" @click="goRoutes">查看航线</wd-button>
            <wd-button round type="info" variant="soft" size="small" @click="goService">联系客服</wd-button>
          </view>
        </view>
        <view class="hero-panel">
          <view class="hero-panel-title">本周推荐</view>
          <view class="hero-panel-number">{{ hotRoutes.length || '-' }}</view>
          <view class="hero-panel-note">条热门航线可预订</view>
        </view>
      </view>

      <view class="data-mode-strip">
        <view class="data-mode-copy">
          <text>当前数据源</text>
          <strong>{{ isDemoMode ? '演示模式' : '后端模式' }}</strong>
        </view>
        <view class="data-mode-control" :class="{ 'is-disabled': !modeSwitchEnabled }">
          <text>演示</text>
          <switch
            class="data-mode-native"
            :checked="backendModeEnabled"
            :disabled="!modeSwitchEnabled"
            color="#43adf8"
            @change="toggleDataMode"
          />
          <text>后端</text>
        </view>
      </view>

      <swiper
        v-if="displayBanners.length"
        class="banner-swiper"
        circular
        autoplay
        indicator-dots
        indicator-color="rgba(255,255,255,0.58)"
        indicator-active-color="#ffffff"
      >
        <swiper-item v-for="banner in displayBanners" :key="banner.id || banner.title">
          <view class="banner-card" @tap="handleBannerTap(banner)">
            <image v-if="banner.imageUrl" class="banner-image" :src="banner.imageUrl" mode="aspectFill" />
            <view v-else class="banner-fallback">
              <view class="banner-fallback-mark">Cruise</view>
            </view>
            <view class="banner-mask">
              <view class="banner-kicker">{{ banner.kicker || '精选推荐' }}</view>
              <view class="banner-title">{{ banner.title }}</view>
              <view class="banner-subtitle">{{ banner.subtitle || '点击查看详情' }}</view>
            </view>
          </view>
        </swiper-item>
      </swiper>

      <view class="quick-filter">
        <view class="quick-filter-head">
          <view>
            <view class="quick-title">快捷筛选</view>
            <view class="quick-subtitle">出发日期、邮轮、港口和目的地可组合查询</view>
          </view>
          <view class="quick-reset" @tap="resetQuickFilter">重置</view>
        </view>

        <view class="quick-grid">
          <picker mode="date" :value="quickFilter.departureDate" @change="handleDateChange">
            <view class="quick-field">
              <text class="quick-label">出发日期</text>
              <text :class="['quick-value', quickFilter.departureDate ? 'is-active' : '']">
                {{ quickFilter.departureDate || '不限日期' }}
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
            <view class="quick-field">
              <text class="quick-label">邮轮</text>
              <text :class="['quick-value', quickFilter.shipId || quickFilter.shipName ? 'is-active' : '']">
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
            <view class="quick-field">
              <text class="quick-label">出发港口</text>
              <text
                :class="[
                  'quick-value',
                  quickFilter.departurePortId || quickFilter.departurePortName ? 'is-active' : '',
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
            <view class="quick-field">
              <text class="quick-label">目的地</text>
              <text :class="['quick-value', quickFilter.destinationKeyword ? 'is-active' : '']">
                {{ selectedDestinationLabel }}
              </text>
            </view>
          </picker>
        </view>

        <wd-button block round type="primary" custom-class="quick-submit" @click="submitQuickFilter">
          立即预定
        </wd-button>
      </view>

      <view class="entry-grid">
        <view v-for="entry in entries" :key="entry.text" class="entry-card" @tap="entry.tap">
          <view class="entry-mark">{{ entry.mark }}</view>
          <view class="entry-text">{{ entry.text }}</view>
          <view class="entry-desc">{{ entry.desc }}</view>
        </view>
      </view>

      <view class="service-strip">
        <view class="service-copy">
          <view class="service-title">客服确认制</view>
          <view class="service-desc">提交预订后先锁定需求，专员确认舱位、价格和出行材料。</view>
        </view>
        <wd-tag type="cyan" variant="light" round>更适合邮轮产品</wd-tag>
      </view>

      <view class="section-head">
        <view>
          <view class="section-title">热门航线</view>
          <view class="section-subtitle">按出发港、天数和家庭场景优先推荐</view>
        </view>
        <wd-button size="mini" type="primary" variant="text" @click="goRoutes">全部</wd-button>
      </view>

      <view v-if="loading" class="loading-state">
        <wd-loading color="#43adf8" />
        <text>正在加载航线</text>
      </view>

      <wd-empty
        v-else-if="!hotRoutes.length"
        description="暂无热门航线"
        custom-class="empty-state"
      />

      <template v-else>
        <view
          v-for="route in hotRoutes"
          :key="route.id"
          class="route-card"
          @tap="goDetail(route.detailId || route.routeId || route.id)"
        >
          <view class="route-cover">
            <image class="route-cover-image" :src="routeCover(route)" mode="aspectFill" />
            <view class="route-cover-mask"></view>
            <view class="route-port">{{ route.departurePort || '-' }}</view>
            <view class="route-days">{{ route.durationText || '航期精选' }}</view>
          </view>
          <view class="route-main">
            <view class="route-title">{{ route.routeName }}</view>
            <view class="route-desc">{{ route.summary }}</view>
            <view class="route-meta">
              <view class="route-meta-item">
                <text>目的地</text>
                <strong>{{ route.destination || '-' }}</strong>
              </view>
              <view class="route-meta-item">
                <text>出发日期</text>
                <strong>{{ route.departureDate || '日期待定' }}</strong>
              </view>
            </view>
            <view class="tag-row">
              <wd-tag
                v-for="tag in route.tags"
                :key="tag"
                type="cyan"
                variant="light"
                round
                size="small"
              >
                {{ tag }}
              </wd-tag>
            </view>
            <view class="price-row">
              <view class="price">
                <text>¥</text>{{ fen2yuan(route.minPrice) }}<text> 起/人</text>
              </view>
              <wd-button
                round
                size="small"
                type="warning"
                @click.stop="goDetail(route.detailId || route.routeId || route.id)"
              >
                去预订
              </wd-button>
            </view>
          </view>
        </view>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, reactive, ref } from 'vue';
  import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, ensureCruiseTabbar, fen2yuan } from './utils';
  import { buildRouteFilterQuery, deriveRouteFilterOptions } from './routeFilters';

  const loading = ref(false);
  const banners = ref([]);
  const hotRoutes = ref([]);
  const optionRoutes = ref([]);
  const dataMode = ref(CruiseApi.getDataMode?.() || (CruiseApi.isMockEnabled?.() ? 'demo' : 'backend'));
  const quickFilter = reactive({
    departureDate: '',
    shipId: '',
    shipName: '',
    departurePortId: '',
    departurePortName: '',
    destinationKeyword: '',
  });
  const entries = [
    { text: '购买会员权益', desc: '会员专属权益', mark: '会', url: '/pages/cruise/member', tap: () => goMember() },
    { text: '航线预定', desc: '进入航线列表', mark: '航', url: '/pages/cruise/routes', tap: () => goRoutes() },
  ];

  const filterOptions = computed(() =>
    deriveRouteFilterOptions(optionRoutes.value.length ? optionRoutes.value : hotRoutes.value),
  );
  const shipOptions = computed(() => filterOptions.value.ships);
  const portOptions = computed(() => filterOptions.value.ports);
  const destinationOptions = computed(() => filterOptions.value.destinations);
  const shipIndex = computed(() => getSelectedOptionIndex(shipOptions.value, ['shipId', 'shipName']));
  const portIndex = computed(() =>
    getSelectedOptionIndex(portOptions.value, ['departurePortId', 'departurePortName']),
  );
  const destinationIndex = computed(() =>
    getSelectedOptionIndex(destinationOptions.value, ['destinationKeyword']),
  );
  const selectedShipLabel = computed(() => shipOptions.value[shipIndex.value]?.label || '不限邮轮');
  const selectedPortLabel = computed(() => portOptions.value[portIndex.value]?.label || '不限港口');
  const selectedDestinationLabel = computed(
    () => destinationOptions.value[destinationIndex.value]?.label || '不限目的地',
  );
  const isDemoMode = computed(() => dataMode.value !== 'backend');
  const backendModeEnabled = computed(() => dataMode.value === 'backend');
  const modeSwitchEnabled = CruiseApi.isModeSwitchEnabled?.() !== false;
  const displayBanners = computed(() => {
    if (banners.value.length) return banners.value;
    return hotRoutes.value.slice(0, 3).map((route, index) => ({
      id: `route-${route.id || index}`,
      title: route.routeName || route.title || '精选邮轮航线',
      subtitle: [route.departurePort, route.destination].filter(Boolean).join(' · ') || route.summary,
      targetType: 'ROUTE',
      targetValue: route.detailId || route.routeId || route.id,
      kicker: index === 0 ? '本周主推' : '热门航线',
    }));
  });

  function routeCover(route = {}) {
    return route.coverImageUrl || route.imageUrl || route.bannerImage || '/static/cruise/cruise-brand-hero.png';
  }
  function goRoutes() {
    sheep.$router.go('/pages/cruise/routes?cruiseFilterReset=1');
  }

  function goService() {
    sheep.$router.go('/pages/cruise/service');
  }

  function goMember() {
    sheep.$router.go('/pages/cruise/member');
  }

  function goDetail(id) {
    sheep.$router.go('/pages/cruise/detail', { id });
  }

  function isFilled(value) {
    return value !== undefined && value !== null && value !== '' && value !== '-';
  }

  function firstFilled(...values) {
    return values.find((value) => isFilled(value)) || '';
  }

  function flattenDateSources(value) {
    if (Array.isArray(value)) {
      return value.flatMap((item) => flattenDateSources(item));
    }
    if (value && typeof value === 'object') {
      return [
        value.departureDate,
        value.scheduleDepartureDate,
        ...(Array.isArray(value.departureDates) ? value.departureDates : []),
      ];
    }
    return [value];
  }

  function firstDate(...values) {
    return values.flatMap((value) => flattenDateSources(value)).find((value) => isFilled(value)) || '';
  }

  function uniqueTags(...tagGroups) {
    const tags = tagGroups
      .flatMap((group) => (Array.isArray(group) ? group : String(group || '').split(/[，,;；|]/)))
      .map((tag) => tag.trim())
      .filter(Boolean);
    return Array.from(new Set(tags));
  }

  function getRouteId(route = {}) {
    return route.routeId || route.id;
  }

  function buildRouteMap(routes = []) {
    const map = new Map();
    routes.forEach((route) => {
      [route.id, route.routeId].filter(isFilled).forEach((id) => {
        map.set(String(id), route);
      });
    });
    return map;
  }

  function buildDurationText(route = {}) {
    if (isFilled(route.days) && isFilled(route.nights)) return `${route.days}天${route.nights}晚`;
    if (isFilled(route.days)) return `${route.days}天`;
    return '';
  }

  function mergeHotRoute(hotRoute = {}, routeInfo = {}, scheduleInfo = {}) {
    const routeId = getRouteId(hotRoute) || getRouteId(routeInfo);
    const days = firstFilled(hotRoute.days, routeInfo.days);
    const nights = firstFilled(hotRoute.nights, routeInfo.nights);
    const destination = firstFilled(hotRoute.destination, hotRoute.destinationName, routeInfo.destination, routeInfo.destinationName);
    const tags = uniqueTags(hotRoute.tags, routeInfo.tags, destination);

    return {
      ...routeInfo,
      ...hotRoute,
      id: routeId || hotRoute.id,
      routeId,
      detailId: routeId || hotRoute.id,
      scheduleId: firstFilled(hotRoute.scheduleId, scheduleInfo.id, scheduleInfo.scheduleId),
      routeName: firstFilled(hotRoute.routeName, hotRoute.title, routeInfo.routeName, routeInfo.title, '精选邮轮航线'),
      shipName: firstFilled(hotRoute.shipName, routeInfo.shipName),
      departurePort: firstFilled(
        hotRoute.departurePort,
        hotRoute.departurePortName,
        routeInfo.departurePort,
        routeInfo.departurePortName,
      ),
      destination,
      departureDate: firstDate(
        hotRoute.departureDate,
        hotRoute.scheduleDepartureDate,
        hotRoute.departureDates,
        scheduleInfo.departureDate,
        routeInfo.departureDate,
        routeInfo.scheduleDepartureDate,
        routeInfo.departureDates,
      ),
      returnDate: firstDate(hotRoute.returnDate, hotRoute.scheduleReturnDate, scheduleInfo.returnDate, routeInfo.returnDate),
      days,
      nights,
      durationText: buildDurationText({ days, nights }),
      minPrice: firstFilled(hotRoute.minPrice, scheduleInfo.minPrice, routeInfo.minPrice, routeInfo.salePrice, routeInfo.price),
      tags,
      summary: firstFilled(hotRoute.summary, routeInfo.summary, hotRoute.title, routeInfo.title, ''),
    };
  }

  async function loadScheduleForHotRoute(route = {}) {
    const routeId = getRouteId(route);
    if (!routeId) return null;
    try {
      const { data } = await CruiseApi.getSchedules(routeId);
      const schedules = Array.isArray(data) ? data : [];
      return (
        schedules.find((item) => String(item.id || item.scheduleId) === String(route.scheduleId)) ||
        schedules[0] ||
        null
      );
    } catch (error) {
      return null;
    }
  }

  async function hydrateHotRoutes(routes = [], routePool = []) {
    const routeMap = buildRouteMap(routePool);
    const normalizedRoutes = routes.map((route) => ({
      ...route,
      routeId: getRouteId(route),
    }));

    return Promise.all(
      normalizedRoutes.map(async (route) => {
        const routeInfo = routeMap.get(String(getRouteId(route))) || {};
        const hasDate = Boolean(firstDate(route.departureDate, route.departureDates, routeInfo.departureDate, routeInfo.departureDates));
        const scheduleInfo = hasDate ? null : await loadScheduleForHotRoute(route);
        return mergeHotRoute(route, routeInfo, scheduleInfo || {});
      }),
    );
  }

  function handleBannerTap(banner) {
    if (!banner?.targetType || !banner?.targetValue) {
      goRoutes();
      return;
    }
    if (banner.targetType === 'ROUTE') {
      goDetail(banner.targetValue);
      return;
    }
    if (banner.targetType === 'MINIAPP_PAGE') {
      sheep.$router.go(banner.targetValue);
      return;
    }
    if (banner.targetType === 'URL') {
      uni.setClipboardData({ data: banner.targetValue });
      cruiseToast('链接已复制，请在浏览器打开');
      return;
    }
    goRoutes();
  }

  function getSelectedOptionIndex(options, keys) {
    const index = options.findIndex(
      (option) =>
        option.value &&
        keys.some((key) => option.filterKey === key && option.value === quickFilter[key]),
    );
    return index > -1 ? index : 0;
  }

  function applyPickerOption(option, keys) {
    keys.forEach((key) => {
      quickFilter[key] = '';
    });
    if (!option?.value) return;
    quickFilter[option.filterKey] = option.value;
    if (option.filterKey === 'shipId') quickFilter.shipName = option.label;
    if (option.filterKey === 'departurePortId') quickFilter.departurePortName = option.label;
  }

  function handleDateChange(event) {
    quickFilter.departureDate = event.detail?.value || '';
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

  function resetQuickFilter() {
    Object.keys(quickFilter).forEach((key) => {
      quickFilter[key] = '';
    });
  }

  function submitQuickFilter() {
    const query = buildRouteFilterQuery(quickFilter);
    sheep.$router.go(query ? `/pages/cruise/routes?${query}` : '/pages/cruise/routes?cruiseFilterReset=1');
  }

  async function toggleDataMode(event) {
    if (!modeSwitchEnabled) return;
    const backendEnabled =
      typeof event?.detail?.value === 'boolean' ? event.detail.value : !backendModeEnabled.value;
    const nextUseMock = !backendEnabled;
    CruiseApi.setUseMock(nextUseMock);
    dataMode.value = CruiseApi.getDataMode?.() || (nextUseMock ? 'demo' : 'backend');
    await loadData();
    cruiseToast(isDemoMode.value ? '已切换为演示模式' : '已切换为后端模式');
  }

  async function loadData() {
    ensureCruiseTabbar();
    loading.value = true;
    try {
      const { data } = await CruiseApi.getHome();
      banners.value = data?.banners || [];
      const homeHotRoutes = data?.hotRoutes || [];
      let routeList = [];
      try {
        const routeRes = await CruiseApi.getRoutePage({ pageNo: 1, pageSize: 100 });
        routeList = routeRes?.data?.list || [];
        optionRoutes.value = routeList.length ? routeList : homeHotRoutes;
      } catch (error) {
        optionRoutes.value = homeHotRoutes;
      }
      hotRoutes.value = await hydrateHotRoutes(homeHotRoutes, routeList);
    } catch (error) {
      cruiseToast('热门航线加载失败');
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
    padding: 0 24rpx 148rpx;
    background: #f6f6f6;
  }

  .hero {
    position: relative;
    overflow: hidden;
    min-height: 560rpx;
    margin: 0 -24rpx;
    padding: 70rpx 48rpx 54rpx;
    color: #fff;
    background: #0a1d4a url('/static/cruise/cruise-summer-hero.png') center/cover no-repeat;
  }

  .hero::before {
    position: absolute;
    inset: 0;
    content: '';
    background: linear-gradient(180deg, rgba(7, 22, 56, 0.12), rgba(7, 22, 56, 0.76));
  }

  .hero-copy,
  .hero-panel {
    position: relative;
    z-index: 1;
  }

  .hero-copy {
    max-width: 590rpx;
  }

  .hero-kicker {
    display: inline-flex;
    align-items: center;
    height: 42rpx;
    padding: 0 18rpx;
    color: #fff;
    font-size: 22rpx;
    font-weight: 700;
    border-radius: 999rpx;
    background: rgba(67, 173, 248, 0.72);
  }

  .hero-title {
    margin-top: 26rpx;
    font-size: 58rpx;
    font-weight: 900;
    line-height: 1.12;
    text-shadow: 0 6rpx 18rpx rgba(0, 0, 0, 0.18);
  }

  .hero-subtitle {
    margin-top: 20rpx;
    max-width: 560rpx;
    color: rgba(255, 255, 255, 0.9);
    font-size: 25rpx;
    line-height: 1.58;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 18rpx;
    margin-top: 30rpx;
  }

  .hero-panel {
    position: absolute;
    right: 36rpx;
    bottom: 44rpx;
    width: 184rpx;
    padding: 20rpx 22rpx;
    color: #233042;
    border-radius: 8rpx;
    background: rgba(255, 255, 255, 0.92);
  }

  .hero-panel-title,
  .hero-panel-note {
    color: #777;
    font-size: 22rpx;
  }

  .hero-panel-number {
    margin: 6rpx 0;
    color: #43adf8;
    font-size: 54rpx;
    font-weight: 900;
    line-height: 1;
  }

  .data-mode-strip,
  .quick-filter,
  .entry-card,
  .service-strip,
  .route-card {
    background: #fff;
    box-shadow: 0 8rpx 28rpx rgba(26, 60, 88, 0.08);
  }

  .data-mode-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18rpx;
    margin-top: 20rpx;
    padding: 20rpx 24rpx;
    border-radius: 8rpx;
  }

  .data-mode-copy {
    display: flex;
    flex-direction: column;
    gap: 6rpx;
    min-width: 0;
  }

  .data-mode-copy text {
    color: #888;
    font-size: 21rpx;
  }

  .data-mode-copy strong {
    color: #333;
    font-size: 28rpx;
    line-height: 1.2;
  }

  .data-mode-control {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 12rpx;
    min-height: 58rpx;
    padding: 0 10rpx 0 18rpx;
    border-radius: 999rpx;
    background: #e7f5ff;
  }

  .data-mode-control text {
    color: #43adf8;
    font-size: 22rpx;
    font-weight: 700;
  }

  .data-mode-control.is-disabled {
    opacity: 0.56;
  }

  .data-mode-native {
    transform: scale(0.78);
    transform-origin: center;
  }

  .banner-swiper {
    overflow: hidden;
    height: 320rpx;
    margin-top: 24rpx;
    border-radius: 8rpx;
    box-shadow: 0 10rpx 30rpx rgba(22, 60, 94, 0.12);
  }

  .banner-card {
    position: relative;
    overflow: hidden;
    height: 320rpx;
    border-radius: 8rpx;
    background: #eaf3f7;
  }

  .banner-image {
    width: 100%;
    height: 100%;
  }

  .banner-fallback {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: 100%;
    padding-right: 42rpx;
    background: #0b275a url('/static/cruise/cruise-brand-hero.png') center/cover no-repeat;
  }

  .banner-fallback-mark {
    color: rgba(255, 255, 255, 0.2);
    font-size: 86rpx;
    font-weight: 900;
    line-height: 1;
    text-transform: uppercase;
  }

  .banner-mask {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    padding: 64rpx 30rpx 28rpx;
    color: #fff;
    background: linear-gradient(180deg, rgba(0, 22, 36, 0), rgba(0, 24, 48, 0.78));
  }

  .banner-kicker {
    display: inline-flex;
    align-items: center;
    height: 38rpx;
    padding: 0 16rpx;
    border-radius: 999rpx;
    background: rgba(67, 173, 248, 0.76);
    font-size: 21rpx;
    font-weight: 700;
  }

  .banner-title {
    overflow: hidden;
    margin-top: 14rpx;
    font-size: 36rpx;
    font-weight: 900;
    line-height: 1.22;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .banner-subtitle {
    overflow: hidden;
    margin-top: 8rpx;
    color: rgba(255, 255, 255, 0.86);
    font-size: 23rpx;
    line-height: 1.35;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .quick-filter {
    margin-top: 24rpx;
    padding: 28rpx;
    border-radius: 8rpx;
  }

  .quick-filter-head,
  .section-head,
  .service-strip,
  .price-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20rpx;
  }

  .quick-filter-head {
    align-items: flex-start;
  }

  .quick-title,
  .section-title {
    color: #333;
    font-size: 34rpx;
    font-weight: 900;
    line-height: 1.25;
  }

  .quick-subtitle,
  .section-subtitle,
  .service-desc {
    margin-top: 6rpx;
    color: #888;
    font-size: 23rpx;
    line-height: 1.42;
  }

  .quick-reset {
    flex: 0 0 auto;
    padding-top: 4rpx;
    color: #43adf8;
    font-size: 24rpx;
    font-weight: 700;
  }

  .quick-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16rpx;
    margin-top: 24rpx;
  }

  .quick-field {
    box-sizing: border-box;
    min-height: 104rpx;
    padding: 18rpx 20rpx;
    border-bottom: 1rpx solid #e5e8ec;
    background: #fff;
  }

  .quick-label {
    display: block;
    color: #777;
    font-size: 22rpx;
    line-height: 1.25;
  }

  .quick-value {
    display: block;
    overflow: hidden;
    margin-top: 10rpx;
    color: #333;
    font-size: 27rpx;
    font-weight: 750;
    line-height: 1.32;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .quick-value.is-active {
    color: #43adf8;
  }

  :deep(.quick-submit) {
    margin-top: 24rpx;
    height: 78rpx;
    border-radius: 8rpx;
    background: #43adf8;
    font-size: 31rpx;
    font-weight: 850;
  }

  .entry-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18rpx;
    margin: 24rpx 0;
  }

  .entry-card {
    display: grid;
    grid-template-columns: 64rpx 1fr;
    column-gap: 16rpx;
    min-height: 112rpx;
    padding: 22rpx;
    border-radius: 8rpx;
  }

  .entry-mark {
    grid-row: span 2;
    width: 64rpx;
    height: 64rpx;
    color: #fff;
    font-size: 28rpx;
    font-weight: 800;
    line-height: 64rpx;
    text-align: center;
    border-radius: 50%;
    background: #43adf8;
  }

  .entry-text,
  .service-title {
    color: #333;
    font-size: 28rpx;
    font-weight: 800;
    line-height: 1.25;
  }

  .entry-desc {
    margin-top: 6rpx;
    color: #888;
    font-size: 22rpx;
    line-height: 1.35;
  }

  .service-strip {
    margin-bottom: 34rpx;
    padding: 22rpx 24rpx;
    border-radius: 8rpx;
  }

  .section-head {
    margin-bottom: 18rpx;
  }

  .loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14rpx;
    height: 220rpx;
    color: #777;
    font-size: 24rpx;
  }

  :deep(.empty-state) {
    padding: 70rpx 0;
  }

  .route-card {
    overflow: hidden;
    margin-bottom: 24rpx;
    border-radius: 8rpx;
  }

  .route-cover {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    min-height: 360rpx;
    padding: 26rpx;
    color: #fff;
    background: #dceaf2;
  }

  .route-cover-image,
  .route-cover-mask {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .route-cover-mask {
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.02), rgba(7, 22, 42, 0.55));
  }

  .route-port,
  .route-days {
    position: relative;
    z-index: 1;
  }

  .route-port {
    font-size: 27rpx;
    font-weight: 800;
  }

  .route-days {
    padding: 8rpx 16rpx;
    color: #333;
    font-size: 22rpx;
    border-radius: 999rpx;
    background: rgba(255, 255, 255, 0.92);
  }

  .route-main {
    padding: 26rpx 28rpx 30rpx;
  }

  .route-title {
    color: #333;
    font-size: 32rpx;
    font-weight: 900;
    line-height: 1.35;
  }

  .route-desc {
    margin-top: 10rpx;
    color: #666;
    font-size: 24rpx;
    line-height: 1.55;
  }

  .route-meta {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 16rpx;
  }

  .route-meta-item {
    min-width: 0;
    padding: 14rpx 16rpx;
    border-radius: 8rpx;
    background: #f6f6f6;
  }

  .route-meta-item text {
    display: block;
    color: #999;
    font-size: 20rpx;
    line-height: 1.2;
  }

  .route-meta-item strong {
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

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-top: 18rpx;
  }

  .price-row {
    margin-top: 22rpx;
  }

  .price {
    color: #43adf8;
    font-size: 42rpx;
    font-weight: 900;
  }

  .price text {
    color: #333;
    font-size: 22rpx;
    font-weight: 500;
  }
</style>
