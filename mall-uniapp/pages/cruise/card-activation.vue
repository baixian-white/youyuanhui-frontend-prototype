<template>
  <s-layout title="实体卡激活" navbar="normal" :bgStyle="cruiseBg">
    <view class="page">
      <view class="card-hero">
        <view class="hero-kicker">会员实体卡</view>
        <view class="hero-title">激活线下权益卡</view>
        <view class="hero-sub">输入卡号与激活码，后续接口开通后可直接完成绑定。</view>
      </view>

      <view class="form-card">
        <view class="field">
          <text>卡号</text>
          <input v-model="form.cardNo" placeholder="请输入实体卡卡号" />
        </view>
        <view class="field">
          <text>激活码</text>
          <input v-model="form.activeCode" placeholder="请输入卡面激活码" password />
        </view>
        <view class="field">
          <text>手机号</text>
          <input v-model="form.mobile" placeholder="用于接收激活通知" type="number" />
        </view>
        <button class="activate-btn ss-reset-button" @tap="submitActivation">提交激活</button>
      </view>

      <view class="notice-card">
        实体权益卡接口尚未在当前后端契约中开放，页面已预留入口，暂由客服协助完成激活。
      </view>

      <button class="service-btn ss-reset-button" @tap="goService">联系客服</button>
    </view>
  </s-layout>
</template>

<script setup>
  import { reactive } from 'vue';
  import sheep from '@/sheep';
  import { cruiseBg, cruiseToast } from './utils';

  const form = reactive({
    cardNo: '',
    activeCode: '',
    mobile: '',
  });

  function submitActivation() {
    if (!form.cardNo || !form.activeCode) {
      cruiseToast('请填写卡号和激活码');
      return;
    }
    cruiseToast('实体卡接口待后端开通，请先联系客服');
  }

  function goService() {
    sheep.$router.go('/pages/cruise/service');
  }
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 140rpx;
  }

  .card-hero {
    padding: 42rpx 32rpx;
    color: #fff;
    border-radius: 8rpx;
    background: #0b2458 url('/static/cruise/cruise-brand-hero.png') center/cover no-repeat;
  }

  .hero-kicker {
    font-size: 24rpx;
    opacity: 0.82;
  }

  .hero-title {
    margin-top: 10rpx;
    font-size: 42rpx;
    font-weight: 800;
  }

  .hero-sub {
    margin-top: 14rpx;
    font-size: 25rpx;
    line-height: 1.55;
    opacity: 0.9;
  }

  .form-card,
  .notice-card {
    margin-top: 20rpx;
    padding: 24rpx;
    border-radius: 8rpx;
    background: #fff;
  }

  .field {
    display: flex;
    align-items: center;
    gap: 18rpx;
    min-height: 92rpx;
    border-bottom: 1rpx solid #edf2f5;

    text {
      width: 130rpx;
      color: #425466;
      font-size: 26rpx;
    }

    input {
      flex: 1;
      color: #213142;
      font-size: 26rpx;
    }
  }

  .activate-btn,
  .service-btn {
    width: 100%;
    height: 76rpx;
    color: #fff;
    line-height: 76rpx;
    border-radius: 999rpx;
    background: #43adf8;
  }

  .activate-btn {
    margin-top: 24rpx;
  }

  .notice-card {
    color: #6c7b8a;
    font-size: 25rpx;
    line-height: 1.65;
  }

  .service-btn {
    margin-top: 20rpx;
    color: #43adf8;
    border: 2rpx solid #b9dce8;
    background: #fff;
  }
</style>
