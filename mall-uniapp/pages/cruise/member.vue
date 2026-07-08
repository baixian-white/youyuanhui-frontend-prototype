<template>
  <s-layout
    title="会员权益"
    navbar="normal"
    :bgStyle="cruiseBg"
    navbarBackgroundColor="#f6fbfc"
  >
    <view class="member-page">
      <view class="hero-card">
        <view class="hero-head">
          <view class="hero-copy">
            <view class="hero-kicker">Cruise Membership</view>
            <view class="hero-title">{{ heroTitle }}</view>
            <view class="hero-subtitle">{{ heroSubtitle }}</view>
          </view>
          <view :class="['status-pill', memberStatus.active ? 'active' : 'inactive']">
            {{ memberStatus.active ? '已开通' : '未开通' }}
          </view>
        </view>

        <view class="profile-row">
          <view class="avatar">{{ userInitial }}</view>
          <view class="profile-main">
            <view class="profile-name">{{ displayName }}</view>
            <view class="profile-desc">{{ loginText }}</view>
          </view>
        </view>

        <view class="status-grid">
          <view v-for="item in statusItems" :key="item.label" class="status-item">
            <text>{{ item.label }}</text>
            <view>{{ item.value }}</view>
          </view>
        </view>
      </view>

      <view v-if="lastSuccessPlan" class="success-card">
        <view class="success-mark">✓</view>
        <view class="success-copy">
          <view class="success-title">支付成功，权益已开通</view>
          <view class="success-desc">
            {{ lastSuccessPlan.planName }} 已生效，会员状态和有效期已更新。
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-head">
          <view>
            <view class="section-title">会员权益</view>
            <view class="section-subtitle">
              {{ memberStatus.active ? '当前套餐可使用的权益' : '选择套餐后可查看对应权益' }}
            </view>
          </view>
          <view class="level-badge">{{ displayPlan.level }}</view>
        </view>

        <view class="rights-grid">
          <view v-for="right in displayPlan.rights" :key="right.title" class="right-card">
            <view class="right-icon">{{ right.icon }}</view>
            <view class="right-title">{{ right.title }}</view>
            <view class="right-desc">{{ right.desc }}</view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-head">
          <view>
            <view class="section-title">选择会员套餐</view>
            <view class="section-subtitle">支持多套餐选择，购买后立即更新开通状态</view>
          </view>
        </view>

        <view class="plan-list">
          <view
            v-for="plan in memberPlans"
            :key="plan.id"
            :class="[
              'plan-card',
              selectedPlanId === plan.id ? 'selected' : '',
              memberStatus.active && memberStatus.planId === plan.id ? 'opened' : '',
            ]"
            @tap="selectPlan(plan)"
          >
            <view class="plan-top">
              <view class="plan-radio">
                <view v-if="selectedPlanId === plan.id" />
              </view>
              <view class="plan-main">
                <view class="plan-title-row">
                  <view class="plan-title">{{ plan.planName }}</view>
                  <text v-if="plan.recommend" class="recommend-tag">推荐</text>
                </view>
                <view class="plan-desc">{{ plan.desc }}</view>
              </view>
              <view class="plan-price">
                <text>¥</text>{{ fen2yuan(plan.salePrice) }}
              </view>
            </view>

            <view class="plan-meta">
              <view>
                <text>有效期</text>
                <view>{{ plan.validText }}</view>
              </view>
              <view>
                <text>适用场景</text>
                <view>{{ plan.scene }}</view>
              </view>
            </view>

            <view class="tag-row">
              <text v-for="tag in plan.tags" :key="tag">{{ tag }}</text>
            </view>

            <button class="ss-reset-button plan-button" @tap.stop="handleBuy(plan)">
              {{ getPlanButtonText(plan) }}
            </button>
          </view>
        </view>
      </view>

      <view class="section-card payment-card">
        <view class="section-head compact">
          <view>
            <view class="section-title">购买与支付</view>
            <view class="section-subtitle">支付成功后立即开通权益</view>
          </view>
        </view>

        <view class="pay-method">
          <view class="wechat-mark">微</view>
          <view class="pay-copy">
            <view class="pay-title">微信支付</view>
            <view class="pay-desc">当前页面先保留支付选择和成功态，后端接入后替换为真实支付单</view>
          </view>
          <view class="pay-checked">已选</view>
        </view>

        <view class="guide-list">
          <view v-for="guide in purchaseGuides" :key="guide.title" class="guide-row">
            <view class="guide-dot" />
            <view>
              <view class="guide-title">{{ guide.title }}</view>
              <view class="guide-desc">{{ guide.desc }}</view>
            </view>
          </view>
        </view>
      </view>

      <view class="section-card rule-card">
        <view class="section-title">权益说明</view>
        <view class="rule-list">
          <view v-for="rule in selectedPlan.rules" :key="rule" class="rule-row">{{ rule }}</view>
        </view>
      </view>

      <view class="bottom-spacer" />
    </view>

    <view class="bottom-bar">
      <view class="bottom-info">
        <view class="bottom-label">{{ selectedPlan.planName }}</view>
        <view class="bottom-price">¥{{ fen2yuan(selectedPlan.salePrice) }}</view>
      </view>
      <button
        class="ss-reset-button bottom-button"
        :class="{ disabled: isCurrentPlanOpened }"
        @tap="handleBuy(selectedPlan)"
      >
        {{ bottomButtonText }}
      </button>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, reactive, ref } from 'vue';
  import { onLoad, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { cruiseBg, cruiseToast, fen2yuan } from './utils';

  const MEMBER_STORAGE_KEY = 'cruise-member-front-state';

  const memberPlans = [
    {
      id: 'black-year',
      planName: '黑金邮轮年卡',
      level: '黑金会员',
      salePrice: 199900,
      validDays: 365,
      validText: '365 天',
      scene: '一年多次出行',
      desc: '适合家庭年度假期、团队出游和高频邮轮用户。',
      recommend: true,
      tags: ['专属客服', '舱位优先锁定', '退款优先处理', '生日礼遇'],
      rights: [
        { icon: '舱', title: '舱位优先锁定', desc: '热门航线开售后优先保留可选舱型。' },
        { icon: '顾', title: '专属顾问', desc: '咨询、材料、变更由会员客服优先跟进。' },
        { icon: '礼', title: '生日礼遇', desc: '生日月可领取邮轮主题礼遇或活动资格。' },
        { icon: '退', title: '售后优先', desc: '退款、改期、补差支付优先处理提醒。' },
      ],
      rules: [
        '权益自支付成功后立即生效，有效期内可重复使用。',
        '舱位优先锁定以航线实际余量和邮轮公司规则为准。',
        '退款、改期、补差价仍需按订单规则和客服确认结果执行。',
      ],
    },
    {
      id: 'family-season',
      planName: '家庭畅游季卡',
      level: '家庭会员',
      salePrice: 69900,
      validDays: 120,
      validText: '120 天',
      scene: '亲子与短假期',
      desc: '适合暑期、国庆、寒假等阶段性亲子出行。',
      recommend: false,
      tags: ['亲子活动', '证件提醒', '家庭资料托管', '行前清单'],
      rights: [
        { icon: '亲', title: '亲子活动报名', desc: '优先获得船上亲子活动、岸上项目提醒。' },
        { icon: '证', title: '证件资料提醒', desc: '出发前同步证件、签注、材料准备清单。' },
        { icon: '家', title: '家庭资料托管', desc: '常用出行人资料可复用，减少重复填写。' },
        { icon: '行', title: '行前通知', desc: '集合时间、码头信息、注意事项集中提醒。' },
      ],
      rules: [
        '季卡适合 120 天内的阶段性出游计划，权益随支付成功生效。',
        '家庭资料托管仅用于订单和出行服务流程展示，后端接入后再保存正式资料。',
        '亲子活动名额以航线和船方活动余量为准。',
      ],
    },
    {
      id: 'trial-month',
      planName: '体验月卡',
      level: '体验会员',
      salePrice: 19900,
      validDays: 30,
      validText: '30 天',
      scene: '首次尝试',
      desc: '适合首次体验会员服务，先感受咨询和提醒权益。',
      recommend: false,
      tags: ['入门体验', '价格提醒', '客服咨询', '行程提醒'],
      rights: [
        { icon: '价', title: '航线价格提醒', desc: '关注航线后获得价格和余量变化提醒。' },
        { icon: '问', title: '客服咨询', desc: '会员问题进入咨询优先队列。' },
        { icon: '醒', title: '关键节点提醒', desc: '支付、材料、登船节点提前同步。' },
        { icon: '券', title: '体验礼券', desc: '后续可承接优惠券或升级抵扣权益。' },
      ],
      rules: [
        '体验月卡适合首次开通，不与年卡、季卡有效期叠加展示。',
        '体验礼券为前端预留权益，正式优惠以后端规则为准。',
        '支付成功后页面立即展示体验会员等级和有效期。',
      ],
    },
  ];

  const purchaseGuides = [
    { title: '未开通', desc: '展示购买引导、套餐说明和权益内容。' },
    { title: '提交购买', desc: '选择套餐后点击购买，进入微信支付确认。' },
    { title: '支付成功', desc: '成功后更新会员状态、有效期和可用权益。' },
  ];

  const selectedPlanId = ref(memberPlans[0].id);
  const purchaseLoading = ref(false);
  const lastSuccessPlan = ref(null);

  const memberStatus = reactive({
    active: false,
    planId: '',
    planName: '未开通',
    level: '普通用户',
    validDays: 0,
    expireDate: '开通后生效',
    openedAt: '',
  });

  const userStore = computed(() => sheep.$store('user'));
  const isLogin = computed(() => userStore.value.isLogin);
  const userInfo = computed(() => userStore.value.userInfo || {});
  const selectedPlan = computed(
    () => memberPlans.find((plan) => plan.id === selectedPlanId.value) || memberPlans[0],
  );
  const openedPlan = computed(() => memberPlans.find((plan) => plan.id === memberStatus.planId));
  const displayPlan = computed(() => (memberStatus.active ? openedPlan.value || selectedPlan.value : selectedPlan.value));
  const isCurrentPlanOpened = computed(
    () => memberStatus.active && memberStatus.planId === selectedPlan.value.id,
  );
  const displayName = computed(() =>
    isLogin.value ? userInfo.value.nickname || '邮轮体验官' : '演示用户',
  );
  const userInitial = computed(() => displayName.value.slice(0, 1) || '会');
  const loginText = computed(() =>
    isLogin.value
      ? userInfo.value.mobile || '已登录，权益将绑定当前账号'
      : '演示模式：无需登录即可模拟购买和开通',
  );
  const heroTitle = computed(() =>
    memberStatus.active ? `${memberStatus.level}权益` : '开通邮轮会员',
  );
  const heroSubtitle = computed(() =>
    memberStatus.active
      ? `${memberStatus.planName}有效期至 ${memberStatus.expireDate}`
      : '更早锁舱、更快客服、更清楚的出行提醒。',
  );
  const statusItems = computed(() => [
    { label: '会员等级', value: memberStatus.level },
    { label: '开通状态', value: memberStatus.active ? '已开通' : '未开通' },
    { label: '有效期', value: memberStatus.expireDate },
  ]);
  const bottomButtonText = computed(() => {
    if (purchaseLoading.value) return '处理中';
    if (isCurrentPlanOpened.value) return '当前套餐已开通';
    return memberStatus.active ? '更换套餐' : '立即购买会员权益';
  });

  function selectPlan(plan) {
    selectedPlanId.value = plan.id;
  }

  function getPlanButtonText(plan) {
    if (purchaseLoading.value && selectedPlanId.value === plan.id) return '处理中';
    if (memberStatus.active && memberStatus.planId === plan.id) return '已开通';
    return `¥${fen2yuan(plan.salePrice)} 立即购买`;
  }

  function handleBuy(plan = selectedPlan.value) {
    selectPlan(plan);
    if (memberStatus.active && memberStatus.planId === plan.id) {
      cruiseToast('当前套餐已开通');
      return;
    }
    const demoNotice = isLogin.value
      ? '权益将绑定当前登录账号。'
      : '当前为前端演示，将以演示用户模拟开通，不调用登录和支付接口。';
    uni.showModal({
      title: '确认购买会员权益',
      content: `将使用微信支付购买「${plan.planName}」，金额 ¥${fen2yuan(
        plan.salePrice,
      )}。${demoNotice}`,
      confirmText: '微信支付',
      cancelText: '再看看',
      success: (res) => {
        if (res.confirm) {
          completeFrontendPay(plan);
        }
      },
    });
  }

  function completeFrontendPay(plan) {
    purchaseLoading.value = true;
    const nextStatus = {
      active: true,
      planId: plan.id,
      planName: plan.planName,
      level: plan.level,
      validDays: plan.validDays,
      expireDate: getExpireDate(plan.validDays),
      openedAt: getToday(),
    };
    Object.assign(memberStatus, nextStatus);
    lastSuccessPlan.value = plan;
    uni.setStorageSync(MEMBER_STORAGE_KEY, nextStatus);
    purchaseLoading.value = false;
    cruiseToast('支付成功，会员权益已开通');
  }

  function getToday() {
    return formatDate(new Date());
  }

  function getExpireDate(validDays) {
    const date = new Date();
    date.setDate(date.getDate() + Number(validDays || 0));
    return formatDate(date);
  }

  function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function restoreMemberState() {
    const saved = uni.getStorageSync(MEMBER_STORAGE_KEY);
    if (!saved?.active) return;
    if (saved.expireDate && saved.expireDate < getToday()) {
      uni.removeStorageSync(MEMBER_STORAGE_KEY);
      return;
    }
    Object.assign(memberStatus, saved);
    selectedPlanId.value = saved.planId || selectedPlanId.value;
  }

  onLoad(() => {
    restoreMemberState();
  });

  onShow(() => {
    if (isLogin.value) {
      userStore.value.updateUserData();
    }
  });
</script>

<style lang="scss" scoped>
  .member-page {
    min-height: 100vh;
    padding: 20rpx 24rpx 0;
    background: #f6f6f6;
  }

  .hero-card {
    position: relative;
    overflow: hidden;
    padding: 36rpx 32rpx 30rpx;
    color: #fff;
    border-radius: 8rpx;
    background: #0b2458 url('/static/cruise/cruise-brand-hero.png') center/cover no-repeat;
    box-shadow: 0 20rpx 48rpx rgba(18, 65, 85, 0.18);
  }

  .hero-card::after {
    position: absolute;
    right: -110rpx;
    bottom: -130rpx;
    width: 360rpx;
    height: 360rpx;
    content: '';
    border: 2rpx solid rgba(255, 255, 255, 0.16);
    border-radius: 50%;
  }

  .hero-head,
  .profile-row,
  .status-grid {
    position: relative;
    z-index: 1;
  }

  .hero-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20rpx;
  }

  .hero-copy {
    min-width: 0;
  }

  .hero-kicker {
    color: rgba(255, 255, 255, 0.72);
    font-size: 22rpx;
    letter-spacing: 0;
  }

  .hero-title {
    margin-top: 14rpx;
    font-size: 46rpx;
    font-weight: 850;
    line-height: 1.16;
  }

  .hero-subtitle {
    margin-top: 14rpx;
    color: rgba(255, 255, 255, 0.86);
    font-size: 25rpx;
    line-height: 1.48;
  }

  .status-pill {
    flex: 0 0 auto;
    padding: 8rpx 18rpx;
    font-size: 22rpx;
    font-weight: 700;
    border-radius: 999rpx;

    &.active {
      color: #15553e;
      background: #ddf8e9;
    }

    &.inactive {
      color: #7d560e;
      background: #fff2cd;
    }
  }

  .profile-row {
    display: flex;
    align-items: center;
    gap: 18rpx;
    margin-top: 30rpx;
  }

  .avatar {
    width: 78rpx;
    height: 78rpx;
    color: #0d5c72;
    text-align: center;
    line-height: 78rpx;
    font-size: 30rpx;
    font-weight: 800;
    border-radius: 8rpx;
    background: rgba(255, 255, 255, 0.92);
  }

  .profile-main {
    min-width: 0;
  }

  .profile-name {
    font-size: 29rpx;
    font-weight: 800;
    line-height: 1.3;
  }

  .profile-desc {
    overflow: hidden;
    margin-top: 6rpx;
    color: rgba(255, 255, 255, 0.72);
    font-size: 22rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 28rpx;
  }

  .status-item {
    min-width: 0;
    padding: 18rpx 16rpx;
    border: 1rpx solid rgba(255, 255, 255, 0.2);
    border-radius: 8rpx;
    background: rgba(255, 255, 255, 0.12);

    text {
      display: block;
      color: rgba(255, 255, 255, 0.7);
      font-size: 21rpx;
    }

    view {
      overflow: hidden;
      margin-top: 8rpx;
      color: #fff;
      font-size: 24rpx;
      font-weight: 800;
      line-height: 1.3;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .success-card,
  .section-card {
    margin-top: 22rpx;
    padding: 26rpx;
    border: 1rpx solid rgba(17, 112, 151, 0.08);
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 14rpx 34rpx rgba(21, 70, 96, 0.08);
  }

  .success-card {
    display: flex;
    align-items: center;
    gap: 18rpx;
    border-color: rgba(34, 147, 100, 0.18);
    background: #f0fbf5;
  }

  .success-mark {
    flex: 0 0 auto;
    width: 58rpx;
    height: 58rpx;
    color: #fff;
    text-align: center;
    line-height: 58rpx;
    font-size: 30rpx;
    font-weight: 900;
    border-radius: 50%;
    background: #1f9d68;
  }

  .success-copy {
    min-width: 0;
  }

  .success-title {
    color: #125439;
    font-size: 28rpx;
    font-weight: 800;
  }

  .success-desc {
    margin-top: 6rpx;
    color: #4f7463;
    font-size: 23rpx;
    line-height: 1.42;
  }

  .section-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20rpx;
    margin-bottom: 22rpx;

    &.compact {
      margin-bottom: 18rpx;
    }
  }

  .section-title {
    color: #172d40;
    font-size: 32rpx;
    font-weight: 850;
    line-height: 1.26;
  }

  .section-subtitle {
    margin-top: 7rpx;
    color: #788895;
    font-size: 23rpx;
    line-height: 1.4;
  }

  .level-badge {
    flex: 0 0 auto;
    padding: 8rpx 16rpx;
    color: #8b5a10;
    font-size: 22rpx;
    font-weight: 800;
    border-radius: 999rpx;
    background: #fff3d4;
  }

  .rights-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16rpx;
  }

  .right-card {
    min-width: 0;
    min-height: 188rpx;
    padding: 20rpx;
    border: 1rpx solid #e4edf2;
    border-radius: 8rpx;
    background: #f8fbfc;
  }

  .right-icon {
    width: 56rpx;
    height: 56rpx;
    color: #fff;
    text-align: center;
    line-height: 56rpx;
    font-size: 24rpx;
    font-weight: 800;
    border-radius: 8rpx;
    background: #43adf8;
  }

  .right-title {
    margin-top: 16rpx;
    color: #20374b;
    font-size: 26rpx;
    font-weight: 800;
    line-height: 1.3;
  }

  .right-desc {
    margin-top: 8rpx;
    color: #708191;
    font-size: 22rpx;
    line-height: 1.45;
  }

  .plan-list {
    display: flex;
    flex-direction: column;
    gap: 18rpx;
  }

  .plan-card {
    padding: 22rpx;
    border: 2rpx solid #e4edf2;
    border-radius: 8rpx;
    background: #fbfdfe;

    &.selected {
      border-color: #43adf8;
      background: #f0fbfd;
    }

    &.opened {
      border-color: #43adf8;
      background: #fff9ef;
    }
  }

  .plan-top {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
  }

  .plan-radio {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: 34rpx;
    height: 34rpx;
    margin-top: 5rpx;
    border: 2rpx solid #b7c7d1;
    border-radius: 50%;

    view {
      width: 18rpx;
      height: 18rpx;
      border-radius: 50%;
      background: #43adf8;
    }
  }

  .plan-main {
    min-width: 0;
    flex: 1;
  }

  .plan-title-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10rpx;
  }

  .plan-title {
    color: #20374b;
    font-size: 29rpx;
    font-weight: 850;
    line-height: 1.3;
  }

  .recommend-tag {
    height: 34rpx;
    padding: 0 12rpx;
    color: #fff;
    line-height: 34rpx;
    font-size: 20rpx;
    border-radius: 999rpx;
    background: #43adf8;
  }

  .plan-desc {
    margin-top: 8rpx;
    color: #738393;
    font-size: 23rpx;
    line-height: 1.42;
  }

  .plan-price {
    flex: 0 0 auto;
    color: #43adf8;
    font-size: 34rpx;
    font-weight: 900;
    line-height: 1.15;

    text {
      font-size: 22rpx;
      font-weight: 600;
    }
  }

  .plan-meta {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12rpx;
    margin-top: 18rpx;

    > view {
      min-width: 0;
      padding: 14rpx 16rpx;
      border-radius: 8rpx;
      background: #fff;

      text {
        display: block;
        color: #8a98a5;
        font-size: 20rpx;
      }

      view {
        overflow: hidden;
        margin-top: 6rpx;
        color: #263b4e;
        font-size: 23rpx;
        font-weight: 800;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-top: 16rpx;

    text {
      padding: 6rpx 12rpx;
      color: #43adf8;
      font-size: 21rpx;
      border-radius: 999rpx;
      background: #e9f8fb;
    }
  }

  .plan-button {
    width: 100%;
    height: 66rpx;
    margin-top: 18rpx;
    color: #fff;
    line-height: 66rpx;
    font-size: 24rpx;
    font-weight: 800;
    border-radius: 999rpx;
    background: #43adf8;
  }

  .payment-card {
    background: #fffdf8;
  }

  .pay-method {
    display: flex;
    align-items: center;
    gap: 18rpx;
    padding: 20rpx;
    border: 2rpx solid #ccebdc;
    border-radius: 8rpx;
    background: #f2fbf6;
  }

  .wechat-mark {
    flex: 0 0 auto;
    width: 58rpx;
    height: 58rpx;
    color: #fff;
    text-align: center;
    line-height: 58rpx;
    font-size: 24rpx;
    font-weight: 900;
    border-radius: 8rpx;
    background: #20b163;
  }

  .pay-copy {
    min-width: 0;
    flex: 1;
  }

  .pay-title {
    color: #17364c;
    font-size: 27rpx;
    font-weight: 850;
  }

  .pay-desc {
    margin-top: 6rpx;
    color: #6f8175;
    font-size: 22rpx;
    line-height: 1.42;
  }

  .pay-checked {
    flex: 0 0 auto;
    color: #1b925d;
    font-size: 23rpx;
    font-weight: 800;
  }

  .guide-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    margin-top: 22rpx;
  }

  .guide-row {
    display: flex;
    gap: 14rpx;
  }

  .guide-dot {
    flex: 0 0 auto;
    width: 16rpx;
    height: 16rpx;
    margin-top: 12rpx;
    border-radius: 50%;
    background: #43adf8;
  }

  .guide-title {
    color: #213142;
    font-size: 25rpx;
    font-weight: 800;
  }

  .guide-desc {
    margin-top: 4rpx;
    color: #768797;
    font-size: 22rpx;
    line-height: 1.4;
  }

  .rule-card {
    margin-bottom: 0;
  }

  .rule-list {
    margin-top: 16rpx;
  }

  .rule-row {
    position: relative;
    padding: 0 0 14rpx 24rpx;
    color: #627384;
    font-size: 23rpx;
    line-height: 1.5;

    &::before {
      position: absolute;
      top: 14rpx;
      left: 0;
      width: 8rpx;
      height: 8rpx;
      content: '';
      border-radius: 50%;
      background: #43adf8;
    }
  }

  .bottom-spacer {
    height: 150rpx;
  }

  .bottom-bar {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 22rpx;
    padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
    border-top: 1rpx solid #e8eff3;
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 -10rpx 30rpx rgba(20, 64, 90, 0.08);
  }

  .bottom-info {
    min-width: 0;
    flex: 1;
  }

  .bottom-label {
    overflow: hidden;
    color: #607080;
    font-size: 22rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .bottom-price {
    margin-top: 4rpx;
    color: #43adf8;
    font-size: 32rpx;
    font-weight: 900;
  }

  .bottom-button {
    flex: 0 0 auto;
    min-width: 300rpx;
    height: 76rpx;
    padding: 0 28rpx;
    color: #fff;
    line-height: 76rpx;
    font-size: 25rpx;
    font-weight: 850;
    border-radius: 999rpx;
    background: #43adf8;

    &.disabled {
      color: #8b5a10;
      background: #fff0cc;
    }
  }

  @media screen and (max-width: 360px) {
    .status-grid,
    .rights-grid,
    .plan-meta {
      grid-template-columns: 1fr;
    }

    .bottom-button {
      min-width: 240rpx;
    }
  }
</style>
