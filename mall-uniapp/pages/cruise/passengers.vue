<template>
  <s-layout title="登船人管理" navbar="normal" :bgStyle="cruiseBg">
    <view class="page">
      <view class="list-card">
        <view class="section-head">
          <view class="section-title">常用登船人</view>
          <button class="ss-reset-button ghost-btn" @tap="resetForm">添加登船人</button>
        </view>

        <view v-if="!passengers.length" class="empty">暂无登船人</view>
        <view v-for="item in passengers" :key="item.id" class="passenger-row">
          <view class="passenger-main">
            <view class="passenger-name">{{ item.name }}</view>
            <view class="passenger-cert">{{ item.displayCertificate || item.certificateNo || '-' }}</view>
            <view class="passenger-meta">{{ item.phone || '未填写手机号' }} · {{ formatGender(item.gender) }}</view>
          </view>
          <view class="actions">
            <button class="ss-reset-button text-btn" @tap="editPassenger(item)">编辑</button>
            <button class="ss-reset-button text-btn danger" @tap="removePassenger(item)">删除</button>
          </view>
        </view>
      </view>

      <view class="form-card">
        <view class="section-title">{{ form.id ? '编辑登船人' : '添加登船人' }}</view>
        <view class="form-grid">
          <view class="field">
            <text>姓名</text>
            <input v-model="form.name" placeholder="请输入登船人姓名" />
          </view>
          <view class="field">
            <text>手机号</text>
            <input v-model="form.phone" placeholder="请输入手机号" type="number" />
          </view>
          <picker mode="selector" :range="certificateTypes" @change="handleCertificateTypeChange">
            <view class="field picker-field">
              <text>证件类型</text>
              <view>{{ form.certificateType }}</view>
            </view>
          </picker>
          <view class="field">
            <text>证件号码</text>
            <input v-model="form.certificateNo" placeholder="请输入证件号码" />
          </view>
          <picker mode="selector" :range="genderOptions" @change="handleGenderChange">
            <view class="field picker-field">
              <text>性别</text>
              <view>{{ formatGender(form.gender) }}</view>
            </view>
          </picker>
          <picker mode="date" :value="form.birthday" @change="handleBirthdayChange">
            <view class="field picker-field">
              <text>出生日期</text>
              <view>{{ form.birthday || '请选择' }}</view>
            </view>
          </picker>
          <view class="field">
            <text>国籍</text>
            <input v-model="form.nationality" placeholder="请输入国籍" />
          </view>
          <view class="field attachment-field" @tap="chooseCertificateAttachment">
            <text>证件附件</text>
            <view>{{ form.certificateAttachmentName || '上传护照/证件照片' }}</view>
          </view>
        </view>
        <button class="save-btn ss-reset-button" :disabled="saving" @tap="savePassenger">
          {{ form.id ? '保存修改' : '添加登船人' }}
        </button>
        <button v-if="fromBooking" class="done-btn ss-reset-button" @tap="goBackToBooking">
          返回预定选择
        </button>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { reactive, ref } from 'vue';
  import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import CruiseApi from '@/sheep/api/cruise';
  import { cruiseBg, cruiseToast } from './utils';

  const passengers = ref([]);
  const saving = ref(false);
  const fromBooking = ref(false);
  const certificateTypes = ['护照', '身份证', '港澳通行证', '台胞证'];
  const genderOptions = ['女', '男'];
  const form = reactive({
    id: undefined,
    name: '',
    gender: 2,
    birthday: '',
    nationality: '中国',
    certificateType: '护照',
    certificateNo: '',
    phone: '',
    certificateAttachmentName: '',
  });

  function normalizePassenger(item = {}) {
    const certificateType = item.certificateType || '护照';
    return {
      ...item,
      certificateType,
      displayCertificate: item.displayCertificate || [certificateType, item.certificateNo].filter(Boolean).join(' '),
    };
  }

  function formatGender(value) {
    if (Number(value) === 1 || value === '男') return '男';
    return '女';
  }

  function resetForm() {
    Object.assign(form, {
      id: undefined,
      name: '',
      gender: 2,
      birthday: '',
      nationality: '中国',
      certificateType: '护照',
      certificateNo: '',
      phone: '',
      certificateAttachmentName: '',
    });
  }

  function editPassenger(item) {
    Object.assign(form, {
      id: item.id,
      name: item.name || '',
      gender: Number(item.gender) === 1 || item.gender === '男' ? 1 : 2,
      birthday: item.birthday || '',
      nationality: item.nationality || '中国',
      certificateType: item.certificateType || '护照',
      certificateNo: item.certificateNo || '',
      phone: item.phone || '',
      certificateAttachmentName: item.certificateAttachmentName || '',
    });
  }

  function handleCertificateTypeChange(event) {
    form.certificateType = certificateTypes[Number(event.detail?.value || 0)];
  }

  function handleGenderChange(event) {
    form.gender = genderOptions[Number(event.detail?.value || 0)] === '男' ? 1 : 2;
  }

  function handleBirthdayChange(event) {
    form.birthday = event.detail?.value || '';
  }

  function chooseCertificateAttachment() {
    uni.chooseImage({
      count: 1,
      success: (res) => {
        const filePath = res.tempFilePaths?.[0] || '';
        form.certificateAttachmentName = filePath.split('/').pop() || '证件附件已上传';
      },
      fail: () => {
        form.certificateAttachmentName = '证件附件示例.jpg';
      },
    });
  }

  async function loadPassengers() {
    const res = await CruiseApi.getPassengers();
    if (res.code !== 0) {
      cruiseToast(res.msg || '登船人加载失败');
      return;
    }
    passengers.value = (res.data || []).map(normalizePassenger);
  }

  async function savePassenger() {
    if (!form.name || !form.phone || !form.certificateNo) {
      cruiseToast('请填写姓名、手机号和证件号');
      return;
    }
    saving.value = true;
    try {
      const payload = { ...form };
      const res = form.id
        ? await CruiseApi.updatePassenger(payload)
        : await CruiseApi.createPassenger(payload);
      if (res.code !== 0) {
        cruiseToast(res.msg || '登船人保存失败');
        return;
      }
      cruiseToast(form.id ? '已保存' : '已添加');
      resetForm();
      await loadPassengers();
    } finally {
      saving.value = false;
    }
  }

  function removePassenger(item) {
    uni.showModal({
      title: '删除登船人',
      content: `确认删除 ${item.name}？`,
      success: async ({ confirm }) => {
        if (!confirm) return;
        const res = await CruiseApi.deletePassenger(item.id);
        if (res.code !== 0) {
          cruiseToast(res.msg || '删除失败');
          return;
        }
        cruiseToast('已删除');
        await loadPassengers();
      },
    });
  }

  function goBackToBooking() {
    sheep.$router.back();
  }

  onLoad((options = {}) => {
    fromBooking.value = options.from === 'booking';
    loadPassengers();
  });
  onPullDownRefresh(async () => {
    await loadPassengers();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  .page {
    min-height: 100vh;
    padding: 20rpx 24rpx 140rpx;
    background: #f6f6f6;
  }

  .list-card,
  .form-card {
    margin-bottom: 20rpx;
    padding: 28rpx 24rpx;
    border-radius: 8rpx;
    background: #fff;
    box-shadow: 0 8rpx 28rpx rgba(26, 60, 88, 0.08);
  }

  .section-head,
  .passenger-row,
  .actions {
    display: flex;
    align-items: center;
  }

  .section-head,
  .passenger-row {
    justify-content: space-between;
    gap: 20rpx;
  }

  .section-title {
    color: #333;
    font-size: 32rpx;
    font-weight: 900;
  }

  .ghost-btn {
    height: 56rpx;
    padding: 0 22rpx;
    color: #43adf8;
    line-height: 56rpx;
    border: 2rpx solid #43adf8;
    border-radius: 999rpx;
    background: #fff;
  }

  .empty {
    padding: 42rpx 0;
    color: #999;
    text-align: center;
    font-size: 26rpx;
  }

  .passenger-row {
    min-height: 118rpx;
    border-bottom: 1rpx solid #eee;
  }

  .passenger-row:last-child {
    border-bottom: 0;
  }

  .passenger-main {
    min-width: 0;
    flex: 1;
  }

  .passenger-name {
    color: #333;
    font-size: 29rpx;
    font-weight: 900;
  }

  .passenger-cert,
  .passenger-meta {
    margin-top: 8rpx;
    color: #777;
    font-size: 24rpx;
    word-break: break-all;
  }

  .passenger-meta {
    color: #999;
    font-size: 22rpx;
  }

  .actions {
    gap: 14rpx;
  }

  .text-btn {
    color: #43adf8;
    font-size: 25rpx;
    background: transparent;
  }

  .text-btn.danger {
    color: #ff3b30;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14rpx;
    margin-top: 20rpx;
  }

  .field {
    box-sizing: border-box;
    min-height: 94rpx;
    padding: 15rpx 18rpx;
    border: 1rpx solid #e8edf2;
    border-radius: 8rpx;
    background: #fff;
  }

  .field text {
    display: block;
    color: #888;
    font-size: 21rpx;
    line-height: 1.2;
  }

  .field input,
  .field view {
    width: 100%;
    margin-top: 9rpx;
    color: #333;
    font-size: 25rpx;
    font-weight: 800;
    line-height: 1.35;
  }

  .attachment-field view {
    overflow: hidden;
    color: #43adf8;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .save-btn,
  .done-btn {
    width: 100%;
    height: 76rpx;
    margin-top: 24rpx;
    line-height: 76rpx;
    border-radius: 8rpx;
    font-weight: 900;
  }

  .save-btn {
    color: #fff;
    background: #43adf8;
  }

  .done-btn {
    color: #43adf8;
    border: 1rpx solid #a8dafc;
    background: #fff;
  }
</style>