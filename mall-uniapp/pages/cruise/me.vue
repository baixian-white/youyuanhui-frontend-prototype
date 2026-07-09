<template>
  <s-layout title="我的" navbar="normal" tabbar="/pages/cruise/me" :bgStyle="cruiseBg">
    <view class="page">
      <view class="profile-card">
        <view class="profile-main">
          <view class="avatar">{{ profile.nickname?.slice(0, 1) || '邮' }}</view>
          <view class="profile-copy">
            <view class="nickname">{{ profile.nickname || '邮轮体验官' }}</view>
            <view class="mobile">{{ profile.mobile || '未绑定手机号' }}</view>
          </view>
        </view>
        <view class="profile-actions">
          <button v-if="!isLogin" class="ss-reset-button login-btn primary" @tap.stop="handleDemoLogin">
            演示登录
          </button>
          <button v-if="!isLogin" class="ss-reset-button login-btn ghost" @tap.stop="showAccountLogin">
            账号登录
          </button>
          <button v-else class="ss-reset-button login-btn ghost" @tap.stop="handleLogout">
            退出
          </button>
        </view>
      </view>

      <view class="member-card">
        <view>
          <view class="member-level">{{ profile.memberLevel || '普通用户' }}</view>
          <view class="member-sub">归属：{{ profile.agentName || '直营' }}</view>
        </view>
        <button class="ss-reset-button" @tap="goMember">查看权益</button>
      </view>

      <view class="menu-card">
        <view v-for="item in menus" :key="item.text" class="menu-row" @tap="item.tap">
          <view class="menu-main">
            <view class="menu-mark">{{ item.mark }}</view>
            <view class="menu-copy">
              <view class="menu-title">{{ item.text }}</view>
              <view class="menu-desc">{{ item.desc }}</view>
            </view>
          </view>
          <text class="menu-arrow">›</text>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, reactive } from 'vue';
  import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { cruiseBg, cruiseToast, ensureCruiseTabbar } from './utils';

  const guestProfile = {
    nickname: '未登录用户',
    mobile: '登录后查看手机号',
    memberLevel: '未登录',
    agentName: '登录后同步',
  };
  const profile = reactive({ ...guestProfile });
  const userStore = sheep.$store('user');
  const isLogin = computed(() => userStore.isLogin);
  const menus = [
    { text: '我的订单', desc: '查看预订与确认进度', mark: '订', tap: () => sheep.$router.go('/pages/cruise/orders') },
    { text: '我的信息', desc: '查看补差价与订单提醒', mark: '信', tap: () => sheep.$router.go('/pages/cruise/messages') },
    { text: '订单退款', desc: '发起或查看退款办理', mark: '退', tap: () => sheep.$router.go('/pages/cruise/refunds') },
    { text: '航线查询', desc: '按邮轮、港口、目的地筛选', mark: '航', tap: () => sheep.$router.go('/pages/cruise/routes') },
    { text: '我的会员', desc: '会员方案与可用权益', mark: '会', tap: () => goMember() },
    { text: '实体卡激活', desc: '绑定线下会员权益卡', mark: '卡', tap: () => sheep.$router.go('/pages/cruise/card-activation') },
    { text: '常用登船人管理', desc: '维护证件与联系信息', mark: '人', tap: () => sheep.$router.go('/pages/cruise/passengers') },
  ];

  function goMember() {
    sheep.$router.go('/pages/cruise/member');
  }

  async function handleDemoLogin() {
    CruiseApi.setUseMock(true);
    const res = await CruiseApi.authMockLogin({ nickname: '邮轮体验官' });
    if (res.code !== 0) {
      cruiseToast(res.msg || '演示登录失败');
      return;
    }
    userStore.setCruiseDemoLogin({
      nickname: res.data?.nickname || '邮轮体验官',
      mobile: '13800000000',
    });
    await loadData();
    cruiseToast('已进入演示登录');
  }

  function showAccountLogin() {
    showAuthModal('accountLogin');
  }

  async function handleLogout() {
    await userStore.logout();
    Object.assign(profile, guestProfile);
    cruiseToast('已退出登录');
  }

  async function loadData() {
    ensureCruiseTabbar();
    if (!userStore.isLogin) {
      Object.assign(profile, guestProfile);
      return;
    }
    const { data } = await CruiseApi.getProfile();
    Object.assign(profile, data);
  }

  onLoad(loadData);
  onPullDownRefresh(async () => {
    await loadData();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  .page {
    padding: 20rpx 24rpx 140rpx;
  }

  .profile-card,
  .member-card,
  .menu-card {
    margin-bottom: 20rpx;
    padding: 24rpx;
    border-radius: 8rpx;
    background: #fff;
  }

  .profile-card,
  .profile-main,
  .member-card,
  .menu-row {
    display: flex;
    align-items: center;
  }

  .profile-card {
    justify-content: space-between;
    gap: 20rpx;
  }

  .profile-main {
    min-width: 0;
    gap: 20rpx;
  }

  .profile-copy {
    min-width: 0;
  }

  .avatar {
    flex: 0 0 auto;
    width: 92rpx;
    height: 92rpx;
    color: #fff;
    text-align: center;
    line-height: 92rpx;
    border-radius: 28rpx;
    background: #43adf8;
  }

  .nickname {
    overflow: hidden;
    color: #213142;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 32rpx;
    font-weight: 700;
  }

  .mobile,
  .member-sub {
    margin-top: 8rpx;
    color: #6c7b8a;
    font-size: 24rpx;
  }

  .profile-actions {
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    gap: 10rpx;
  }

  .login-btn {
    min-width: 136rpx;
    height: 54rpx;
    padding: 0 18rpx;
    line-height: 54rpx;
    font-size: 23rpx;
    font-weight: 700;
    border-radius: 999rpx;

    &.primary {
      color: #fff;
      background: #43adf8;
    }

    &.ghost {
      color: #43adf8;
      border: 1rpx solid #b9dce8;
      background: #fff;
    }
  }

  .member-card {
    justify-content: space-between;
    color: #fff;
    background: #0b2458 url('/static/cruise/cruise-brand-hero.png') center/cover no-repeat;
  }

  .member-level {
    font-size: 31rpx;
    font-weight: 700;
  }

  .member-sub {
    color: rgba(255, 255, 255, 0.78);
  }

  .member-card button {
    height: 58rpx;
    padding: 0 22rpx;
    color: #43adf8;
    line-height: 58rpx;
    border-radius: 999rpx;
    background: #fff;
  }

  .menu-card {
    padding: 0 24rpx;
  }

  .menu-row {
    justify-content: space-between;
    gap: 18rpx;
    min-height: 108rpx;
    color: #213142;
    border-bottom: 1rpx solid #edf2f5;

    &:last-child {
      border-bottom: 0;
    }
  }

  .menu-main {
    display: flex;
    align-items: center;
    gap: 18rpx;
    min-width: 0;
  }

  .menu-mark {
    flex: 0 0 auto;
    width: 58rpx;
    height: 58rpx;
    color: #43adf8;
    text-align: center;
    line-height: 58rpx;
    font-size: 24rpx;
    font-weight: 700;
    border-radius: 8rpx;
    background: #eaf8fb;
  }

  .menu-copy {
    min-width: 0;
  }

  .menu-title {
    color: #213142;
    font-size: 28rpx;
    font-weight: 600;
    line-height: 1.25;
  }

  .menu-desc {
    overflow: hidden;
    margin-top: 7rpx;
    color: #7d8b98;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 23rpx;
    line-height: 1.25;
  }

  .menu-arrow {
    flex: 0 0 auto;
    color: #9aa8b5;
    font-size: 40rpx;
  }
</style>
