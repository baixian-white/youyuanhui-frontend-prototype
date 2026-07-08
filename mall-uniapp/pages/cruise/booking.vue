<template>
  <s-layout title="航线预定" navbar="normal" :bgStyle="cruiseBg">
    <view v-if="successOrder" class="page success-page">
      <view class="success-hero">
        <view class="success-mark">✓</view>
        <view class="success-title">暂定成功</view>
        <view class="success-copy">{{ successOrder.customerServiceTip }}</view>
      </view>

      <view class="result-list">
        <view class="result-row">
          <text>订单号</text>
          <view>{{ successOrder.orderNo }}</view>
        </view>
        <view class="result-row">
          <text>订单类型</text>
          <view>{{ successOrder.orderTypeText }}</view>
        </view>
        <view class="result-row">
          <text>补差订单</text>
          <view>{{ successOrder.priceDiffOrderNo }}</view>
        </view>
        <view class="result-row">
          <text>航线</text>
          <view>{{ successOrder.routeName }}</view>
        </view>
        <view class="result-row">
          <text>出发日期</text>
          <view>{{ successOrder.departureDate }} 至 {{ successOrder.returnDate }}</view>
        </view>
        <view class="result-row">
          <text>舱型</text>
          <view>{{ successOrder.cabinTypeName }}</view>
        </view>
        <view class="result-row">
          <text>登船人</text>
          <view>{{ successOrder.passengerNames.join('、') }}</view>
        </view>
        <view class="result-row">
          <text>状态</text>
          <view class="status-text">{{ successOrder.statusText }}</view>
        </view>
        <view class="result-row">
          <text>下一步</text>
          <view>{{ successOrder.nextStatusText }}</view>
        </view>
        <view class="result-row">
          <text>差价状态</text>
          <view>{{ successOrder.priceDiffStatusText }}</view>
        </view>
      </view>

      <view class="service-tip">
        <view>等待客服确认</view>
        <text>已生成航线订单与补差订单，客服将在 2 小时内确认舱位、价格和登船材料。如需改期、补充证件或确认儿童餐食，可在客服页继续沟通。</text>
      </view>

      <view class="success-actions">
        <button class="ss-reset-button ghost-action" @tap="restartBooking">继续修改</button>
        <button class="ss-reset-button ghost-action" @tap="goOrderDetail">订单详情</button>
        <button class="ss-reset-button primary-action" @tap="goService">联系客服</button>
      </view>
    </view>

    <view v-else-if="route" class="page">
      <view class="route-hero">
        <image class="route-hero-image" :src="routeCover" mode="aspectFill" />
        <view class="route-hero-mask"></view>
        <view class="hero-eyebrow">{{ route.departurePort }} 出发 · {{ route.shipName }}</view>
        <view class="hero-title">{{ routeDisplayName(route) }}</view>
        <view class="hero-meta">{{ route.destination }} · 客服确认后再支付</view>
      </view>

      <view class="step-row">
        <view v-for="step in steps" :key="step.key" :class="['step-item', step.state]">
          <view class="step-dot">{{ step.index }}</view>
          <view class="step-label">{{ step.label }}</view>
        </view>
      </view>

      <view class="section">
        <view class="section-head">
          <view>
            <view class="section-kicker">01</view>
            <view class="section-title">选择日期</view>
          </view>
          <view class="section-note">实时展示价格与余位</view>
        </view>
        <view class="date-grid">
          <view
            v-for="item in dateOptions"
            :key="item.id"
            :class="['date-option', selectedScheduleId === item.id ? 'active' : '', item.disabled ? 'disabled' : '']"
            @tap="selectSchedule(item.id)"
          >
            <view class="date-main">{{ item.departureDate }}</view>
            <view class="date-sub">返程 {{ item.returnDate }}</view>
            <view class="date-bottom">
              <text>￥{{ fen2yuan(item.minPrice) }} 起</text>
              <text>{{ item.disabled ? '已售罄' : `余位 ${item.availableInventory}` }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-head">
          <view>
            <view class="section-kicker">02</view>
            <view class="section-title">选择舱型</view>
          </view>
          <view class="section-note">展示介绍、价格、余位与差价</view>
        </view>
        <view
          v-for="item in cabinOptions"
          :key="item.id"
          :class="['cabin-option', selectedCabinId === item.id ? 'active' : '', item.disabled ? 'disabled' : '']"
          @tap="selectCabin(item)"
        >
          <view class="cabin-top">
            <view>
              <view class="cabin-title">{{ item.cabinTypeName }}</view>
              <view class="cabin-sub">{{ cabinCapacityText(item) }}</view>
            </view>
            <view class="cabin-price">￥{{ fen2yuan(item.salePrice) }}</view>
          </view>
          <view class="cabin-desc">{{ item.description || '含邮轮基础住宿、基础餐饮与公共娱乐设施使用。' }}</view>
          <view class="tag-row">
            <text>{{ item.differenceText }}</text>
            <text>{{ item.disabled ? '余位 0' : `余位 ${item.availableInventory}` }}</text>
            <text v-for="right in item.rights || []" :key="right">{{ right }}</text>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-head">
          <view>
            <view class="section-kicker">03</view>
            <view class="section-title">选择登船人</view>
          </view>
          <view class="section-note">从常用登船人中选择</view>
        </view>

        <view v-if="!passengers.length" class="passenger-empty">
          <view>暂无登船人</view>
          <text>请先添加登船人，再提交预定。</text>
        </view>
        <checkbox-group v-else @change="onPassengerChange">
          <label v-for="item in passengers" :key="item.id" class="passenger-option">
            <checkbox
              :value="String(item.id)"
              :checked="selectedPassengerIds.includes(Number(item.id))"
            />
            <view class="passenger-info">
              <view class="passenger-name">{{ item.name }}</view>
              <view class="passenger-cert">{{ item.displayCertificate || item.certificateNo }}</view>
            </view>
          </label>
        </checkbox-group>

        <view class="passenger-manage-card" @tap="goPassengers">
          <view class="manage-icon">+</view>
          <view class="manage-copy">
            <view class="manage-title">添加登船人</view>
            <text>维护姓名、手机号、证件信息与证件附件</text>
          </view>
          <text class="manage-arrow">›</text>
        </view>
      </view>

      <view class="section">
        <view class="section-head">
          <view>
            <view class="section-kicker">04</view>
            <view class="section-title">提交预定</view>
          </view>
          <view class="section-note">生成航线订单与补差订单</view>
        </view>
        <view class="order-flow-note">
          <view class="note-pill">暂定成功</view>
          <text>提交后先进入待客服确认，系统保留航线订单和补差订单记录，客服核对舱位、价格、证件材料后再通知支付或补差。</text>
        </view>
        <view class="field contact-field">
          <text>联系人</text>
          <input v-model="contact.contactName" placeholder="请输入联系人姓名" />
        </view>
        <view class="field contact-field">
          <text>联系手机</text>
          <input v-model="contact.mobile" placeholder="请输入联系人手机号" type="number" />
        </view>
        <view class="field textarea-field">
          <text>备注</text>
          <textarea v-model="remark" placeholder="儿童、老人、餐食或证件材料需求可备注" />
        </view>
        <view class="confirm-panel">
          <view class="confirm-line">
            <text>已选</text>
            <view>{{ selectedSchedule?.departureDate || '-' }} · {{ selectedCabin?.cabinTypeName || '-' }}</view>
          </view>
          <view class="confirm-line">
            <text>登船人</text>
            <view>{{ passengerSummary || '暂未选择' }}</view>
          </view>
          <view class="confirm-line">
            <text>合计</text>
            <view class="amount">￥{{ fen2yuan(totalAmount) }}</view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="!successOrder" class="bottom-bar">
      <view class="total">
        <text>合计</text>
        <view>￥{{ fen2yuan(totalAmount) }}</view>
      </view>
      <button class="ss-reset-button submit-btn" :disabled="submitting" @tap="submitBooking">
        提交预定
      </button>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, reactive, ref } from 'vue';
  import { onLoad, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast, fen2yuan } from './utils';
  import {
    buildCabinOptions,
    buildDateOptions,
    buildTentativeOrder,
    getSelectedPassengers,
    validateBookingDraft,
  } from './bookingFlow';

  const route = ref(null);
  const schedules = ref([]);
  const allCabins = ref([]);
  const passengers = ref([]);
  const selectedScheduleId = ref();
  const selectedCabinId = ref();
  const selectedPassengerIds = ref([]);
  const submitting = ref(false);
  const successOrder = ref(null);
  const remark = ref('');


  const contact = reactive({
    contactName: '陈若琳',
    mobile: '13800005621',
  });
  let pageLoaded = false;

  const dateOptions = computed(() => buildDateOptions(schedules.value));
  const routeCover = computed(() => route.value?.coverImageUrl || '/static/cruise/cruise-brand-hero.png');
  const selectedSchedule = computed(() =>
    schedules.value.find((item) => String(item.id) === String(selectedScheduleId.value)),
  );
  const cabinOptions = computed(() => buildCabinOptions(allCabins.value, selectedScheduleId.value));
  const selectedCabin = computed(() =>
    cabinOptions.value.find((item) => String(item.id) === String(selectedCabinId.value)),
  );
  const selectedPassengers = computed(() =>
    getSelectedPassengers(passengers.value, selectedPassengerIds.value),
  );
  const passengerSummary = computed(() =>
    selectedPassengers.value.map((item) => item.name).filter(Boolean).join('、'),
  );
  const totalAmount = computed(() =>
    selectedCabin.value ? selectedCabin.value.salePrice * selectedPassengers.value.length : 0,
  );
  const steps = computed(() => [
    { key: 'date', index: 1, label: '选择日期', state: selectedSchedule.value ? 'done' : 'active' },
    {
      key: 'cabin',
      index: 2,
      label: '选择舱型',
      state: selectedCabin.value ? 'done' : selectedSchedule.value ? 'active' : '',
    },
    {
      key: 'passenger',
      index: 3,
      label: '登船人',
      state: selectedPassengers.value.length ? 'done' : selectedCabin.value ? 'active' : '',
    },
    {
      key: 'submit',
      index: 4,
      label: '提交预定',
      state: selectedPassengers.value.length ? 'active' : '',
    },
    {
      key: 'success',
      index: 5,
      label: '暂定成功',
      state: '',
    },
  ]);

  function normalizePassenger(item = {}) {
    return {
      ...item,
      certificateType: item.certificateType || '护照',
      displayCertificate: [item.certificateType || '护照', item.certificateNo].filter(Boolean).join(' '),
    };
  }

  function getLocalRoute(routeId) {
    const mockRoutes = CruiseApi.mock?.routes || [];
    return mockRoutes.find((item) => Number(item.id) === Number(routeId)) || mockRoutes[0] || null;
  }

  function loadPrototypeData(options = {}) {
    const routeId = Number(options.routeId || options.id || 1);
    const localRoute = getLocalRoute(routeId);
    if (!localRoute) return;
    const scheduleList = (CruiseApi.mock?.schedules || []).filter(
      (item) => Number(item.routeId) === Number(localRoute.id),
    );
    const scheduleIds = scheduleList.map((item) => Number(item.id));
    const cabinList = (CruiseApi.mock?.cabins || []).filter((item) =>
      scheduleIds.includes(Number(item.scheduleId)),
    );

    route.value = localRoute;
    schedules.value = scheduleList;
    allCabins.value = cabinList;

    const requestedScheduleId = Number(options.scheduleId || 0);
    const requestedCabinId = Number(options.cabinId || 0);
    const firstAvailableDate =
      buildDateOptions(scheduleList).find((item) => item.id === requestedScheduleId && !item.disabled) ||
      buildDateOptions(scheduleList).find((item) => !item.disabled) ||
      buildDateOptions(scheduleList)[0];

    if (firstAvailableDate) {
      selectSchedule(firstAvailableDate.id, requestedCabinId);
    }
  }

  function selectSchedule(scheduleId, preferredCabinId) {
    const date = dateOptions.value.find((item) => String(item.id) === String(scheduleId));
    if (!date || date.disabled) {
      cruiseToast('该日期余位为 0，暂不可选');
      return;
    }
    selectedScheduleId.value = date.id;
    const nextCabins = buildCabinOptions(allCabins.value, date.id);
    const preferredCabin = nextCabins.find(
      (item) => String(item.id) === String(preferredCabinId) && !item.disabled,
    );
    const currentCabin = nextCabins.find(
      (item) => String(item.id) === String(selectedCabinId.value) && !item.disabled,
    );
    const fallbackCabin = nextCabins.find((item) => !item.disabled) || nextCabins[0];
    selectedCabinId.value = (preferredCabin || currentCabin || fallbackCabin)?.id;
  }

  function selectCabin(cabin) {
    if (!cabin || cabin.disabled) {
      cruiseToast('该舱型已无余位');
      return;
    }
    selectedCabinId.value = cabin.id;
  }

  function routeDisplayName(routeInfo = {}) {
    return routeInfo.routeName || routeInfo.routeNameSnapshot || routeInfo.productName || '精选邮轮航线';
  }

  function cabinCapacityText(cabin = {}) {
    const adult = cabin.adultCapacity ?? cabin.adultCount ?? cabin.adults;
    const child = cabin.childCapacity ?? cabin.childCount ?? cabin.children;
    if (adult !== undefined || child !== undefined) {
      return `大人 ${adult ?? 0} 人 / 小孩 ${child ?? 0} 人`;
    }
    return `可住 ${cabin.capacity || cabin.maxOccupancy || 2} 人`;
  }

  function onPassengerChange(event) {
    selectedPassengerIds.value = (event.detail.value || []).map((id) => Number(id));
  }

  async function loadPassengers() {
    const currentIds = selectedPassengerIds.value.map((id) => Number(id));
    const res = await CruiseApi.getPassengers();
    if (res.code !== 0) {
      cruiseToast(res.msg || '登船人加载失败');
      return;
    }

    passengers.value = (res.data || []).map(normalizePassenger);
    const availableIds = new Set(passengers.value.map((item) => Number(item.id)));
    selectedPassengerIds.value = currentIds.filter((id) => availableIds.has(id));
    if (!selectedPassengerIds.value.length && passengers.value[0]) {
      selectedPassengerIds.value = [Number(passengers.value[0].id)];
    }
  }

  function buildOrderNoSeed() {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;
  }

  async function submitBooking() {
    const errors = validateBookingDraft({
      schedule: selectedSchedule.value,
      cabin: selectedCabin.value,
      selectedPassengers: selectedPassengers.value,
      contact,
    });
    if (errors.length) {
      cruiseToast(errors[0]);
      return;
    }

    submitting.value = true;
    try {
      successOrder.value = buildTentativeOrder({
        route: route.value,
        schedule: selectedSchedule.value,
        cabin: selectedCabin.value,
        selectedPassengers: selectedPassengers.value,
        contact,
        remark: remark.value,
        orderNoSeed: buildOrderNoSeed(),
      });
      uni.showToast({ title: '暂定成功', icon: 'success' });
    } finally {
      submitting.value = false;
    }
  }

  function restartBooking() {
    successOrder.value = null;
  }

  function goService() {
    sheep.$router.go('/pages/cruise/service');
  }

  function goOrderDetail() {
    sheep.$router.go('/pages/cruise/order-detail', { id: successOrder.value?.id || 501 });
  }

  function goPassengers() {
    sheep.$router.go('/pages/cruise/passengers', { from: 'booking' });
  }

  onLoad(async (options) => {
    loadPrototypeData(options);
    await loadPassengers();
    pageLoaded = true;
  });

  onShow(() => {
    if (pageLoaded) {
      loadPassengers();
    }
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 170rpx;
    background: #f6f6f6;
  }

  .route-hero,
  .success-hero {
    position: relative;
    overflow: hidden;
    min-height: 300rpx;
    padding: 34rpx 30rpx;
    color: #fff;
    border-radius: 8rpx;
    background: #0a2458;
    box-shadow: 0 10rpx 28rpx rgba(24, 61, 96, 0.12);
  }

  .route-hero-image,
  .route-hero-mask {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .route-hero-mask {
    background: linear-gradient(180deg, rgba(7, 20, 48, 0.16), rgba(7, 20, 48, 0.78));
  }

  .hero-eyebrow,
  .hero-title,
  .hero-meta {
    position: relative;
    z-index: 1;
  }

  .hero-eyebrow,
  .hero-meta,
  .success-copy {
    font-size: 24rpx;
    line-height: 1.45;
    opacity: 0.9;
  }

  .hero-title {
    margin-top: 92rpx;
    font-size: 40rpx;
    font-weight: 900;
    line-height: 1.18;
    text-shadow: 0 6rpx 18rpx rgba(0, 0, 0, 0.2);
  }

  .hero-meta {
    margin-top: 14rpx;
  }

  .step-row {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 10rpx;
    margin: 22rpx 0 28rpx;
  }

  .step-item {
    min-width: 0;
    padding: 14rpx 8rpx;
    text-align: center;
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 6rpx 18rpx rgba(24, 61, 96, 0.06);
  }

  .step-dot {
    width: 42rpx;
    height: 42rpx;
    margin: 0 auto 8rpx;
    color: #888;
    font-size: 22rpx;
    font-weight: 850;
    line-height: 42rpx;
    border-radius: 50%;
    background: #f0f0f0;
  }

  .step-label {
    overflow: hidden;
    color: #777;
    font-size: 21rpx;
    line-height: 1.2;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .step-item.active .step-dot,
  .step-item.done .step-dot {
    color: #fff;
    background: #43adf8;
  }

  .step-item.active .step-label,
  .step-item.done .step-label {
    color: #333;
    font-weight: 700;
  }

  .section {
    margin-top: 20rpx;
    padding: 28rpx 24rpx;
    background: #fff;
  }

  .section-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 18rpx;
    margin-bottom: 20rpx;
  }

  .section-kicker {
    color: #43adf8;
    font-size: 21rpx;
    font-weight: 900;
  }

  .section-title {
    margin-top: 4rpx;
    color: #333;
    font-size: 32rpx;
    font-weight: 900;
    line-height: 1.2;
  }

  .section-note {
    flex: 0 0 auto;
    color: #999;
    font-size: 22rpx;
  }

  .date-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16rpx;
  }

  .date-option,
  .cabin-option,
  .passenger-option,
  .passenger-empty,
  .passenger-manage-card,
  .result-list,
  .service-tip,
  .confirm-panel,
  .field {
    border-radius: 8rpx;
    background: #fff;
  }

  .date-option,
  .cabin-option,
  .passenger-option,
  .passenger-empty,
  .passenger-manage-card,
  .confirm-panel,
  .field {
    border: 1rpx solid #e8edf2;
  }

  .date-option {
    padding: 22rpx;
  }

  .date-option.active,
  .cabin-option.active {
    border-color: #43adf8;
    background: #eef8ff;
  }

  .date-option.disabled,
  .cabin-option.disabled {
    opacity: 0.48;
  }

  .date-main,
  .cabin-title,
  .passenger-name,
  .manage-title {
    color: #333;
    font-weight: 900;
  }

  .date-main {
    font-size: 30rpx;
  }

  .date-sub,
  .cabin-sub,
  .cabin-desc,
  .passenger-cert,
  .manage-copy text {
    margin-top: 8rpx;
    color: #777;
    font-size: 23rpx;
    line-height: 1.45;
  }

  .date-bottom {
    display: flex;
    justify-content: space-between;
    gap: 10rpx;
    margin-top: 16rpx;
    color: #43adf8;
    font-size: 23rpx;
    font-weight: 850;
  }

  .cabin-option {
    margin-bottom: 16rpx;
    padding: 24rpx;
  }

  .cabin-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 18rpx;
  }

  .cabin-title {
    font-size: 29rpx;
    line-height: 1.3;
  }

  .cabin-price {
    flex: 0 0 auto;
    color: #43adf8;
    font-size: 36rpx;
    font-weight: 900;
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-top: 18rpx;
  }

  .tag-row text {
    max-width: 100%;
    padding: 7rpx 13rpx;
    color: #43adf8;
    font-size: 21rpx;
    line-height: 1.25;
    border-radius: 999rpx;
    background: #e7f5ff;
  }

  .order-flow-note {
    display: flex;
    gap: 14rpx;
    margin-bottom: 16rpx;
    padding: 18rpx;
    color: #666;
    font-size: 23rpx;
    line-height: 1.5;
    border-radius: 8rpx;
    background: #eef8ff;
  }

  .note-pill {
    flex: 0 0 auto;
    height: 40rpx;
    padding: 0 12rpx;
    color: #43adf8;
    font-size: 21rpx;
    font-weight: 900;
    line-height: 40rpx;
    border-radius: 999rpx;
    background: #fff;
  }

  .passenger-empty {
    padding: 34rpx 24rpx;
    text-align: center;
  }

  .passenger-empty view {
    color: #333;
    font-size: 28rpx;
    font-weight: 900;
  }

  .passenger-empty text {
    display: block;
    margin-top: 10rpx;
    color: #777;
    font-size: 24rpx;
  }

  .passenger-option {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 14rpx;
    padding: 18rpx;
  }

  .passenger-info,
  .manage-copy {
    min-width: 0;
    flex: 1;
  }

  .passenger-name,
  .manage-title {
    font-size: 28rpx;
    line-height: 1.25;
  }

  .passenger-cert,
  .manage-copy text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .passenger-manage-card {
    display: flex;
    align-items: center;
    gap: 18rpx;
    margin-top: 16rpx;
    padding: 22rpx;
  }

  .manage-icon {
    flex: 0 0 auto;
    width: 58rpx;
    height: 58rpx;
    color: #fff;
    text-align: center;
    line-height: 58rpx;
    font-size: 34rpx;
    font-weight: 900;
    border-radius: 50%;
    background: #43adf8;
  }

  .manage-arrow {
    flex: 0 0 auto;
    color: #aaa;
    font-size: 44rpx;
  }

  .field {
    box-sizing: border-box;
    min-height: 94rpx;
    padding: 15rpx 18rpx;
  }

  .field text {
    display: block;
    color: #888;
    font-size: 21rpx;
    line-height: 1.2;
  }

  .field input,
  .field textarea {
    width: 100%;
    margin-top: 9rpx;
    color: #333;
    font-size: 25rpx;
    font-weight: 700;
    line-height: 1.35;
  }

  .contact-field,
  .textarea-field {
    margin-bottom: 14rpx;
  }

  .textarea-field {
    min-height: 150rpx;
  }

  .textarea-field textarea {
    min-height: 86rpx;
    font-weight: 500;
  }

  .confirm-panel,
  .result-list,
  .service-tip {
    padding: 22rpx;
  }

  .confirm-line,
  .result-row {
    display: flex;
    justify-content: space-between;
    gap: 24rpx;
    padding: 14rpx 0;
    color: #333;
    font-size: 25rpx;
    line-height: 1.45;
    border-bottom: 1rpx solid #edf3f5;
  }

  .confirm-line:last-child,
  .result-row:last-child {
    border-bottom: 0;
  }

  .confirm-line text,
  .result-row text {
    flex: 0 0 auto;
    color: #888;
  }

  .confirm-line view,
  .result-row view {
    min-width: 0;
    text-align: right;
    font-weight: 800;
    word-break: break-word;
  }

  .amount,
  .status-text {
    color: #43adf8;
  }

  .bottom-bar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    gap: 20rpx;
    padding: 16rpx 24rpx 34rpx;
    color: #fff;
    background: #43adf8;
  }

  .total {
    min-width: 0;
    flex: 1;
  }

  .total text {
    color: rgba(255, 255, 255, 0.86);
    font-size: 21rpx;
  }

  .total view {
    color: #fff;
    font-size: 38rpx;
    font-weight: 900;
  }

  .submit-btn,
  .primary-action,
  .ghost-action {
    height: 76rpx;
    line-height: 76rpx;
    border-radius: 8rpx;
  }

  .submit-btn {
    width: 260rpx;
    color: #43adf8;
    font-weight: 900;
    background: #fff;
  }

  .submit-btn[disabled] {
    opacity: 0.62;
  }

  .success-page {
    padding-bottom: 70rpx;
  }

  .success-hero {
    min-height: auto;
    text-align: center;
    background: #43adf8;
  }

  .success-mark {
    width: 86rpx;
    height: 86rpx;
    margin: 0 auto 18rpx;
    color: #43adf8;
    font-size: 52rpx;
    font-weight: 900;
    line-height: 86rpx;
    border-radius: 50%;
    background: #fff;
  }

  .success-title {
    font-size: 42rpx;
    font-weight: 900;
  }

  .success-copy {
    margin-top: 12rpx;
  }

  .result-list,
  .service-tip,
  .success-actions {
    margin-top: 22rpx;
  }

  .service-tip view {
    color: #333;
    font-size: 28rpx;
    font-weight: 900;
  }

  .service-tip text {
    display: block;
    margin-top: 10rpx;
    color: #666;
    font-size: 24rpx;
    line-height: 1.55;
  }

  .success-actions {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16rpx;
  }

  .ghost-action,
  .primary-action {
    font-size: 27rpx;
  }

  .ghost-action {
    color: #43adf8;
    border: 1rpx solid #a8dafc;
    background: #fff;
  }

  .primary-action {
    color: #fff;
    background: #43adf8;
  }
</style>
