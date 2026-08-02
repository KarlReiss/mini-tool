<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useTokenStore } from '@/app/store/token'

definePage({
  style: {
    navigationBarTitleText: '登录',
  },
})

const tokenStore = useTokenStore()

// 登录类型: 1=账号密码, 2=验证码
const type = ref(1)

const { onBack, navTo } = useBase()

// 协议勾选状态
const agreementChecked = ref(false)

// 账号密码表单
const accountForm = ref({
  username: '',
  password: '',
})

// 验证码表单
const codeForm = ref({
  phone: '',
  code: '',
})

// 微信隐私协议
const showPrivacy = ref(false)
const privacyTitle = ref('《微信隐私保护指引》')
const privacyNeedAuth = ref(false)

// 初始化微信隐私协议
onMounted(() => {
  // #ifdef MP-WEIXIN
  try {
    uni.getPrivacySetting({
      success: (res: any) => {
        console.log('getPrivacySetting', res)
        if (!res.needAuthorization) {
          privacyTitle.value = res.privacyContractName
          showPrivacy.value = false
          privacyNeedAuth.value = true
        }
      },
    })
  }
  catch (e) {
    console.error('获取隐私设置失败', e)
  }
  // #endif
})

function queryList() {
  // 空的分页查询
}

function onSwitch(val: number) {
  type.value = val
}

// 跳转到协议页面
function goToAgreement(query: any) {
  navTo({
    url: `/pages-sub/project-pages/article/article`,
    query,
  })
}

// 切换协议勾选
function onAgreementChange() {
  agreementChecked.value = !agreementChecked.value
}

// 微信隐私协议相关
function handleOpenPrivacyContract() {
  // #ifdef MP-WEIXIN
  wx.openPrivacyContract({
    success: () => {},
    fail: () => {},
  })
  // #endif
}

function handleAgreePrivacyAuthorization() {
  showPrivacy.value = false
}

// 账号密码登录
async function handleAccountLogin() {
  if (!agreementChecked.value) {
    uni.showToast({ title: '请先阅读并同意协议', icon: 'none' })
    return
  }

  if (!accountForm.value.username || !accountForm.value.password) {
    uni.showToast({ title: '请填写账号和密码', icon: 'none' })
    return
  }

  try {
    await tokenStore.login({
      username: accountForm.value.username,
      password: accountForm.value.password,
    })
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 500)
  }
  catch (error) {
    console.error('登录失败', error)
    uni.showToast({ title: '登录失败', icon: 'error' })
  }
}

// 验证码登录
function handleCodeLogin() {
  if (!agreementChecked.value) {
    uni.showToast({ title: '请先阅读并同意协议', icon: 'none' })
    return
  }

  if (!codeForm.value.phone || !codeForm.value.code) {
    uni.showToast({ title: '请填写手机号和验证码', icon: 'none' })
    return
  }

  uni.showToast({ title: '验证码登录功能开发中', icon: 'none' })
}

// 微信登录
async function handleWeixinLogin(phoneCode) {
  // #ifdef MP-WEIXIN
  if (!privacyNeedAuth.value) {
    uni.showToast({ title: '请先同意隐私协议', icon: 'none' })
    return
  }

  try {
    const res = await tokenStore.wxRegister(phoneCode) as any
    if (res?.success && res?.data) {
      uni.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => onBack(), 500)
    }
  }
  catch (error) {
    console.error('微信登录失败', error)
    uni.showToast({ title: '微信登录失败', icon: 'error' })
  }
  // #endif
}

// 微信小程序获取手机号
function onGetPhoneNumber(event: any) {
  // #ifdef MP-WEIXIN
  if (event.detail && event.detail.code) {
    console.log('获取手机号成功', event.detail.code)
    handleWeixinLogin(event.detail.code)
  }
  // #endif
}
</script>

<template>
  <view class="login-container">
    <view class="head">
      <image class="logo" src="@/app/static/logo.jpg" mode="aspectFit" />
    </view>

    <view class="content">
      <view class="login-form">
        <!-- H5/APP 平台 -->
        <!-- #ifdef H5 || APP-PLUS -->
        <view class="switch-tabs">
          <text class="tab-item" :class="{ active: type === 1 }" @click="onSwitch(1)"> 账号登录 </text>
          <text class="tab-item" :class="{ active: type === 2 }" @click="onSwitch(2)"> 验证码登录 </text>
        </view>

        <!-- 账号密码登录 -->
        <view v-if="type === 1" class="form-content">
          <view class="form-item">
            <view class="form-label">
              账号
            </view>
            <view class="input-wrapper">
              <input v-model="accountForm.username" class="form-input" placeholder="请输入账号" value="王也">
            </view>
          </view>
          <view class="form-item">
            <view class="form-label">
              密码
            </view>
            <view class="input-wrapper">
              <input v-model="accountForm.password" class="form-input" type="password" placeholder="请输入密码" value="123456">
            </view>
          </view>

          <view class="btn-wrapper">
            <wd-button class="login-btn" @click="handleAccountLogin">
              登录
            </wd-button>
          </view>
        </view>

        <!-- 验证码登录 -->
        <view v-if="type === 2" class="form-content">
          <view class="form-item">
            <view class="form-label">
              手机号
            </view>
            <view class="input-wrapper">
              <input
                v-model="codeForm.phone"
                class="form-input"
                type="number"
                placeholder="请输入手机号"
                :maxlength="11"
              >
            </view>
          </view>

          <view class="form-item">
            <view class="form-label">
              验证码
            </view>
            <view class="input-wrapper code-input">
              <input
                v-model="codeForm.code"
                class="form-input"
                type="number"
                placeholder="请输入验证码"
                :maxlength="6"
              >
              <view class="code-btn">
                获取验证码
              </view>
            </view>
          </view>

          <view class="btn-wrapper">
            <wd-button class="login-btn" @click="handleCodeLogin">
              登录
            </wd-button>
          </view>
        </view>
        <!-- #endif -->

        <!-- 微信小程序平台 -->
        <!-- #ifdef MP-WEIXIN -->
        <view class="weixin-login">
          <wd-button
            class="login-btn weixin-btn"
            open-type="getPhoneNumber"
            @getphonenumber="onGetPhoneNumber"
          >
            手机号快捷登录
          </wd-button>
        </view>
        <!-- #endif -->

        <!-- 协议勾选 -->
        <view class="agreement-section">
          <view class="checkbox-wrapper" @click="onAgreementChange">
            <view class="checkbox" :class="{ checked: agreementChecked }">
              <text v-if="agreementChecked" class="check-icon">✓</text>
            </view>
            <text class="agreement-text">已阅读并同意</text>
          </view>
          <view class="agreement-links">
            <text class="link" @click="goToAgreement({ type: 1, name: '用户服务协议' })">《用户服务协议》</text>
            <text class="link" @click="goToAgreement({ type: 2, name: '隐私协议' })">《隐私协议》</text>
          </view>
        </view>

        <!-- 底部链接 -->
        <!-- <view class="footer-links">
          <text class="link-item">注册账号</text>
          <text class="link-divider">|</text>
          <text class="link-item">忘记密码</text>
        </view> -->
      </view>
    </view>

    <!-- 微信隐私协议弹窗 -->
    <!-- #ifdef MP-WEIXIN -->
    <view v-if="showPrivacy" class="privacy-overlay">
      <view class="privacy-popup">
        <view class="privacy-header">
          {{ privacyTitle }}
        </view>
        <view class="privacy-content">
          &emsp;&emsp;在您使用微信登录之前，请仔细阅读
          <text class="privacy-link" @click="handleOpenPrivacyContract">{{ privacyTitle }}</text>
        </view>
        <view class="privacy-footer">
          <wd-button
            class="privacy-btn"
            open-type="agreePrivacyAuthorization"
            @agreeprivacyauthorization="handleAgreePrivacyAuthorization"
          >
            同意
          </wd-button>
        </view>
      </view>
    </view>
    <!-- #endif -->
  </view>
</template>

<style lang="scss" scoped>
.login-container {
  min-height: 100%;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 40rpx;
  box-sizing: border-box;
}

.header {
  position: relative;
  z-index: 10;
}

.head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 48rpx;
}

.logo {
  width: 200rpx;
  height: 200rpx;
  border-radius: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
}

.content {
  width: 100%;
}

.login-form {
  background-color: white;
  border-radius: 24rpx;
  padding: 48rpx 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.switch-tabs {
  display: flex;
  justify-content: center;
  gap: 48rpx;
  margin-bottom: 48rpx;
}

.tab-item {
  font-size: 28rpx;
  color: #999;
  padding: 8rpx 16rpx;
  transition: all 0.3s;
}

.tab-item.active {
  color: #0c5fff;
  font-weight: 500;
}

.form-content {
  // 表单内容样式
}

.form-item {
  margin-bottom: 32rpx;
}

.form-label {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 16rpx;
  display: block;
}

.input-wrapper {
  width: 100%;
  height: 80rpx;
  background-color: #f8f9fa;
  border-radius: 16rpx;
  border: 2rpx solid #e5e7eb;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.input-wrapper.code-input {
  justify-content: space-between;
}

.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.code-btn {
  padding: 12rpx 24rpx;
  background-color: #0c5fff;
  color: white;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.btn-wrapper {
  margin-top: 40rpx;
}

.login-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #00deff 0%, #0c5fff 100%);
  border: none;
  border-radius: 48rpx;
  color: white;
  font-size: 32rpx;
  font-weight: bold;
}

.weixin-btn {
  background: linear-gradient(135deg, #07c160 0%, #06ad56 100%);
}

.weixin-login {
  margin-bottom: 40rpx;
}

.agreement-section {
  margin-top: 48rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.checkbox {
  width: 36rpx;
  height: 36rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox.checked {
  background-color: #0c5fff;
  border-color: #0c5fff;
}

.check-icon {
  color: white;
  font-size: 20rpx;
}

.agreement-text {
  font-size: 24rpx;
  color: #666;
}

.agreement-links {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.link {
  font-size: 24rpx;
  color: #0c5fff;
}

.footer-links {
  margin-top: 48rpx;
  display: flex;
  justify-content: center;
  gap: 32rpx;
}

.link-item {
  font-size: 26rpx;
  color: #999;
}

.link-divider {
  font-size: 26rpx;
  color: #ddd;
}

// 微信隐私协议弹窗
.privacy-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.privacy-popup {
  width: 90%;
  max-width: 600rpx;
  background-color: white;
  border-radius: 24rpx;
  padding: 48rpx 32rpx;
}

.privacy-header {
  font-size: 32rpx;
  font-weight: bold;
  text-align: center;
  margin-bottom: 16rpx;
}

.privacy-content {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
  margin-bottom: 32rpx;
}

.privacy-link {
  color: #0c5fff;
  margin: 0 8rpx;
}

.privacy-footer {
  display: flex;
  justify-content: center;
}

.privacy-btn {
  padding: 24rpx 64rpx;
  background: linear-gradient(135deg, #00deff 0%, #0c5fff 100%);
  color: white;
  border-radius: 16rpx;
  font-size: 28rpx;
}
</style>
