<script lang="ts" setup>
import { appDeviceStorageInstrumentReserveReserveListUsingGet, limsAppSignPendingListUsingGet } from '@/app/service'
import { tabbarStore } from '@/app/tabbar/store'
import { useTokenStore, useUserStore } from '@/app/store'
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { LOGIN_PAGE } from '@/app/router/config'

defineOptions({
  name: 'Tab1',
})

definePage({
  type: 'home',
  style: {
    'navigationStyle': 'custom',
    'navigationBarTitleText': '云研智管',
    'mp-alipay': {
      defaultTitle: '云研智管',
      transparentTitle: 'always',
      titlePenetrate: 'YES',
      titleBarColor: '#ffffff',
    },
  },
})

const { emptyImg, zPagingRef, dataList, navTo } = useZPaging()
const firstLoaded = ref(true)
const loading = ref(false)
const pendingSignCount = ref<number>(0)
const pendingSign = ref<any>([])
const reserveCount = ref<number>(0)
const reserveList = ref<any>([])

const userStore = useUserStore()
const tokenStore = useTokenStore()
const { userInfo } = storeToRefs(userStore)

const isWeixin = computed(() => {
  // #ifdef MP-WEIXIN
  return true
  // #endif
  // #ifndef MP-WEIXIN
  return false
  // #endif
})

const userName = computed(() => {
  if (!tokenStore.hasLogin)
    return '尊敬的用户'
  return userInfo.value?.realname || '尊敬的用户'
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12)
    return '上午好'
  if (hour < 18)
    return '下午好'
  return '晚上好'
})

const quickActions = [
  { id: 'ocr', name: 'OCR识别', icon: 'i-fa-camera', path: '/pages-sub/tab1/ocr-recog/ocr-recog' },
  { id: 'device', name: '设备预约', icon: 'i-carbon-calendar', path: '/pages-sub/tab1/device/device' },
  { id: 'record', name: '实验记录', icon: 'i-fa-book', path: '/pages-sub/tab3/experiment/experiment' },
]

function onJump(path: string) {
  if (!path) {
    uni.showToast({ title: '敬请期待', icon: 'none' })
    return
  }
  navTo(path)
}

function queryList(pageNo: number, pageSize: number) {
  zPagingRef.value?.endRefresh()
  if (!tokenStore.hasLogin) {
    firstLoaded.value = true
    return
  }
  loading.value = true
  Promise.allSettled([fetchPendingSign(), fetchReserveList()]).finally(() => {
    loading.value = false
    firstLoaded.value = true
    uni.hideLoading()
  })
}

async function fetchPendingSign() {
  try {
    const resp: any = await limsAppSignPendingListUsingGet({ params: { pageNo: 1, pageSize: 5 } })
    pendingSign.value = resp?.data?.records || []
    pendingSignCount.value = resp?.data?.total || 0
    tabbarStore.setTabbarItemBadge(2, pendingSignCount.value || 0)
  }
  catch (e) {
    console.error('获取待签字列表失败', e)
    uni.showToast({ title: '待签字数据加载失败', icon: 'none' })
  }
}

async function fetchReserveList() {
  try {
    const resp: any = await appDeviceStorageInstrumentReserveReserveListUsingGet({ params: { pageNo: 1, pageSize: 5 } })
    reserveList.value = (resp?.data?.records || []).map((row: any) => {
      return {
        ...row,
        // reserveTime: '2026-07-15 17:48 - 2026-07-15 18:00'
      }
    })
    reserveCount.value = resp?.data?.total || 0
  }
  catch (e) {
    console.error('获取预约列表失败', e)
    uni.showToast({ title: '预约数据加载失败', icon: 'none' })
  }
}

useEventBus({
  name: EventsConfigs.eventBus.refreshSign,
  callback: () => {
    if (tokenStore.hasLogin) {
      fetchPendingSign()
    }
  },
})

useEventBus({
  name: EventsConfigs.eventBus.refreshLoginedPage,
  callback: () => {
    if (tokenStore.hasLogin) {
      fetchPendingSign()
      fetchReserveList()
    }
  },
})

useEventBus({
  name: EventsConfigs.eventBus.refreshReserveList,
  callback: () => {
    if (tokenStore.hasLogin) {
      fetchReserveList()
    }
  },
})

// 去往对应的详情签字
function onSignItem(item) {
  switch (item.type) {
    /* （电子实验记录本） */ // eslint-disable-next-line style/max-statements-per-line
    case 'tb_lab_info': navTo(`/pages-sub/tab3/experiment/experiment-detail?dataId=${item.dataId}`); break
    /* （在线学习） */ // eslint-disable-next-line style/max-statements-per-line
    case 'tb_lims_training_learn_record': navTo(`/pages-sub/tab3/training/training-detail?dataId=${item.dataId}`); break
    /* （实验室准入） */ // eslint-disable-next-line style/max-statements-per-line
    case 'lims_visit_request': navTo(`/pages-sub/tab2/visit/visit-detail?dataId=${item.dataId}`); break
  }
}

async function onCopyCode() {
  // const res = await Wechat.getCode() as any
  const token = tokenStore.updateNowTime().validToken as any
  uni.setClipboardData({
    data: `X-Access-Token: ${token}`,
    success: () => { uni.showToast({ title: 'X-Access-Token复制成功', icon: 'none' }) },
    fail: () => { uni.showToast({ title: 'X-Access-Token复制失败', icon: 'none' }) },
  })
}

function handleLogin() {
  navTo(LOGIN_PAGE)
}

function handleEditProfile() {
  if (!tokenStore.hasLogin) {
    handleLogin()
    return
  }
  navTo('/pages-sub/tab5/profile-edit/profile-edit')
}

function init() {
  setTimeout(() => {
      zPagingRef.value?.refresh()
  }, 350)
}

if (typeof onShow == 'function') {
  onShow(() => {
    init()
  })
}
else {
  init()
}
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9] pb-120rpx" :fixed="true" :auto="false"
    safe-area-inset-bottom :loading-more-enabled="false" :show-refresher-when-reload="false" hide-empty-view
    :auto-clean-list-when-reload="true" @query="queryList"
  >
    <!-- <template #top> -->
    <wd-navbar safe-area-inset-top title="云研智管" custom-class="!bg-transparent" fixed style="--wot-navbar-color: white;" />
    <!-- </template> -->
    <!-- 顶部医疗科技渐变背景 -->
    <view class="hero-section" :class="{ 'weixin-mode': isWeixin }">
      <view class="hero-bg" /><view class="hero-pattern-1" /><view class="hero-pattern-2" />
    </view>
    <view class="relative z-10 px-30rpx -mt-120rpx">
      <!-- 用户问候卡片 -->
      <view class="greeting-card" @click="handleEditProfile">
        <view class="flex items-center justify-between">
          <view class="flex-1">
            <text class="greeting-text">{{ greeting }}</text><text class="user-name">{{ userName }}</text>
          </view>
          <view class="profile-avatar-wrap">
            <image
              v-if="(tokenStore.hasLogin && userInfo?.avatar) && userInfo.avatar"
              :src="userInfo.avatar"
              class="profile-avatar"
              mode="aspectFill"
            />
            <view v-else class="avatar-ring">
              <view class="avatar-circle">
                <text class="i-fa-user text-2xl text-white" />
              </view>
            </view>
          </view>
        </view>
      </view>
      <!-- #ifdef MP-WEIXIN -->
      <!-- <wd-button size="small" @click="onCopyCode()">复制wxcode</wd-button> -->
      <!-- #endif -->

      <!-- 快捷入口 -->
      <view class="section-card">
        <view class="mb-5 flex items-center justify-between">
          <text class="section-title">快捷入口</text>
        </view>
        <view class="grid grid-cols-3 gap-6">
          <view v-for="item in quickActions" :key="item.id" class="flex flex-col items-center" @click="onJump(item.path)">
            <view class="quick-action-icon">
              <text :class="[item.icon]" class="quick-action-icon-inner text-2xl" />
            </view>
            <text class="quick-action-label">{{ item.name }}</text>
          </view>
        </view>
      </view>

      <!-- 待签字提醒 -->
      <view class="section-card pending-card">
        <view class="mb-4 flex items-center justify-between">
          <view class="flex items-center gap-2">
            <view class="pending-dot" /><text class="section-title">待签字</text>
          </view>
          <text class="pending-count">{{ pendingSignCount }}项待处理</text>
        </view>
        <view class="space-y-3">
          <view v-for="item, idx in pendingSign" :key="idx" class="pending-item" @click="onSignItem(item)">
            <view class="flex items-center gap-3">
              <view class="pending-item-dot" />
              <view class="flex-1">
                <text class="pending-item-title">{{ item.title }}</text><text class="pending-item-desc">待您的签字</text>
              </view>
            </view>
            <text class="i-carbon-chevron-right text-sm text-gray-300" />
          </view>
          <wd-empty v-if="pendingSign.length === 0" :icon="emptyImg" tip="暂无签字记录" />
        </view>
      </view>

      <!-- 我的预约 -->
      <view class="section-card">
        <view class="mb-4 flex items-center justify-between">
          <view class="flex items-center gap-2">
            <text class="i-carbon-time text-lg" style="color: var(--md-primary);" />
            <text class="section-title">我的预约</text>
          </view>
          <text class="view-all" @click="navTo('/pages-sub/tab5/reserve/reserve')">查看全部</text>
        </view>
        <view class="space-y-3">
          <project-reserve-item
            v-for="item, idx in reserveList" :key="idx"
            :item="item" :hide-line="false"
          />
          <wd-empty v-if="reserveList.length === 0" :icon="emptyImg" tip="暂无预约记录" />
        </view>
        <!-- <view v-for="item, idx in reserveList" :key="idx" class="reserve-card" @click="navTo(`/pages/tab5/reserve/detail?id=${item.id}`)">
          <view class="mb-2 flex items-center justify-between">
            <text class="reserve-device-name">荧光定量PCR仪</text>
            <view class="reserve-badge">
              <text class="reserve-badge-text">已预约</text>
            </view>
          </view>
          <view class="flex items-center gap-2">
            <text class="i-carbon-time text-xs" style="color: var(--md-primary);" />
            <text class="text-xs" style="color: var(--md-text-secondary);">今天 14:00-16:00</text>
          </view>
        </view> -->
      </view>
    </view>
  </z-paging>
</template>

<style lang="scss" scoped>
.hero-section {
  position: relative;
  height: 320rpx;
  overflow: hidden;

  &.weixin-mode {
    height: 340rpx;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #0957de 0%, #0fc6c2 50%, #f0f4f9 100%);
  }

  .hero-pattern-1 {
    position: absolute;
    right: -60rpx;
    top: -60rpx;
    width: 300rpx;
    height: 300rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
  }

  .hero-pattern-2 {
    position: absolute;
    left: -80rpx;
    bottom: -40rpx;
    width: 200rpx;
    height: 200rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.05);
  }
}

.greeting-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 28rpx 32rpx;
  box-shadow: 0 4px 24px rgba(9, 87, 222, 0.12);
  margin-bottom: 24rpx;

  .greeting-text {
    font-size: 26rpx;
    color: var(--md-text-secondary);
    display: block;
  }

  .user-name {
    font-size: 36rpx;
    font-weight: 700;
    background: linear-gradient(135deg, #0957de 0%, #0fc6c2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    display: block;
    margin-top: 4rpx;
  }
}

.profile-avatar-wrap {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  overflow: hidden;
  border: 4px solid #ffffff;
  box-shadow: 0 4px 16px rgba(9, 87, 222, 0.15);

  .profile-avatar {
    width: 100%;
    height: 100%;
  }
}
.avatar-ring {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #0957de, #0fc6c2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .avatar-circle {
    width: 88rpx;
    height: 88rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.section-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 28rpx 32rpx;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);
  margin-bottom: 24rpx;

  .section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--md-text-primary);
  }
}

.quick-action-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 16px;
  background: linear-gradient(135deg, #e8f0fe 0%, #e6faf9 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.92);
  }

  .quick-action-icon-inner {
    color: var(--md-primary);
  }
}

.quick-action-label {
  font-size: 24rpx;
  color: var(--md-text-secondary);
  font-weight: 500;
}

.pending-card {
  border-left: 4px solid var(--md-accent);

  .pending-dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: var(--md-accent);
    animation: pulse 2s infinite;
  }

  .pending-count {
    font-size: 24rpx;
    font-weight: 500;
    color: var(--md-accent);
    background: var(--md-accent-light);
    padding: 4rpx 16rpx;
    border-radius: 16px;
  }

  .pending-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff8f0;
    border-radius: 14px;
    padding: 20rpx 24rpx;

    .pending-item-dot {
      width: 16rpx;
      height: 16rpx;
      border-radius: 50%;
      background: var(--md-accent);
      flex-shrink: 0;
    }

    .pending-item-title {
      font-size: 26rpx;
      font-weight: 500;
      color: var(--md-text-primary);
    }

    .pending-item-desc {
      font-size: 22rpx;
      color: var(--md-text-muted);
      display: block;
      margin-top: 2rpx;
    }
  }
}

.reserve-card {
  background: linear-gradient(135deg, #e8f0fe 0%, #f0faff 100%);
  border: 1px solid rgba(9, 87, 222, 0.1);
  border-radius: 16px;
  padding: 24rpx;

  .reserve-device-name {
    font-size: 26rpx;
    font-weight: 600;
    color: var(--md-text-primary);
  }

  .reserve-badge {
    background: linear-gradient(135deg, var(--md-primary), var(--md-teal));
    border-radius: 16px;
    padding: 4rpx 16rpx;

    .reserve-badge-text {
      font-size: 22rpx;
      line-height: 44rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }
}

.view-all {
  font-size: 24rpx;
  color: var(--md-primary);
  font-weight: 500;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
