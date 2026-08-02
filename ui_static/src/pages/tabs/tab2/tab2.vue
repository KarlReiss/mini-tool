<script lang="ts" setup>
import { computed, ref } from 'vue'

defineOptions({
  name: 'Tab2',
})

definePage({
  type: 'home',
  style: {
    'navigationStyle': 'custom',
    'navigationBarTitleText': '业务管理',
    'mp-alipay': {
      defaultTitle: '业务管理',
      transparentTitle: 'always',
      titlePenetrate: 'YES',
      titleBarColor: '#ffffff',
    },
  },
})

const { staticFileUrl, zPagingRef, dataList, navTo } = useZPaging()

const firstLoaded = ref(true)

const isWeixin = computed(() => {
  // #ifdef MP-WEIXIN
  return true
  // #endif
  // #ifndef MP-WEIXIN
  return false
  // #endif
})

const businessItems = [
  { id: 'reagent', name: '试剂耗材', icon: 'i-fa-flask', subtitle: '扫码入库/出库', path: '/pages-sub/tab2/reagent/reagent', bg: 'from-blue-500 to-cyan-400' },
  { id: 'hazardous', name: '危化品', icon: 'i-fa-exclamation-triangle', subtitle: '扫码入库/出库', path: '/pages-sub/tab2/chemical/chemical', bg: 'from-red-500 to-orange-400' },
  { id: 'device-booking', name: '设备预约', icon: 'i-carbon-calendar', subtitle: '在线预约使用', path: '/pages-sub/tab1/device/device', bg: 'from-purple-500 to-pink-400' },
  { id: 'visit', name: '来访申请', icon: 'i-carbon-identification', subtitle: '登记与审批', path: '/pages-sub/tab2/visit/visit-apply', bg: 'from-orange-500 to-yellow-400' },
  { id: 'device-control', name: '设备控制', icon: 'i-fa-toggle-on', subtitle: '远程开关', path: '/pages-sub/tab2/device-control/device-control', bg: 'from-indigo-500 to-violet-400' },
  { id: 'sample-storage', name: '样本存储', icon: 'i-fa-database', subtitle: '存取管理', path: '/pages-sub/tab2/sample-storage/sample-storage', bg: 'from-teal-500 to-emerald-400' },
  { id: 'print-service', name: '资料打印', icon: 'i-fa-print', subtitle: '装订与打印', path: '', bg: 'from-pink-500 to-rose-400' },
]

// 第三方打印小程序appId，按需修改
const PRINT_APP_ID = ''

function onJump(item: (typeof businessItems)[number]) {
  if (item.id === 'print-service') {
    // #ifdef MP-WEIXIN
    if (!PRINT_APP_ID) {
      uni.showToast({ title: '请配置打印小程序appId', icon: 'none' })
      return
    }
    uni.navigateToMiniProgram({ appId: PRINT_APP_ID })
    // #endif
    // #ifndef MP-WEIXIN
    uni.showToast({ title: '请在微信小程序中使用', icon: 'none' })
    // #endif
    return
  }
  if (!item.path) {
    uni.showToast({ title: '敬请期待', icon: 'none' })
    return
  }
  navTo(item.path)
}

function queryList(pageNo: number, pageSize: number) {
  zPagingRef.value?.endRefresh()
  firstLoaded.value = true
  uni.hideLoading()
}
</script>

<template>
  <z-paging
    ref="zPagingRef" paging-class="bg-[#F0F4F9] pb-120rpx" :fixed="true" :auto="false" safe-area-inset-bottom
    :refresher-enabled="false" :auto-scroll-to-top-when-reload="false" :loading-more-enabled="false"
    :show-refresher-when-reload="false" :auto-clean-list-when-reload="true" hide-empty-view
  >
    <!-- <template #top> -->
      <wd-navbar safe-area-inset-top title="业务管理" custom-class="!bg-transparent" fixed style="--wot-navbar-color: white;" />
    <!-- </template> -->

    <!-- 顶部渐变 -->
    <view class="hero-section" :class="{ 'weixin-mode': isWeixin }">
      <view class="hero-bg" />
      <view class="hero-pattern-1" />
      <view class="hero-pattern-2" />
    </view>

    <view class="relative z-10 px-30rpx -mt-120rpx">
      <!-- <text class="page-title">业务管理</text> -->

      <view class="grid grid-cols-2 gap-5">
        <view
          v-for="item in businessItems"
          :key="item.id"
          class="biz-card"
          @click="onJump(item)"
        >
          <view class="biz-icon-wrap" :class="`grad-${item.id}`">
            <text :class="[item.icon]" class="text-2xl text-white" />
          </view>
          <text class="biz-name">{{ item.name }}</text>
          <text class="biz-subtitle">{{ item.subtitle }}</text>
        </view>
      </view>
    </view>
  </z-paging>
</template>

<style lang="scss" scoped>
.hero-section {
  position: relative;
  height: 240rpx;
  overflow: hidden;

  &.weixin-mode {
    height: 320rpx;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #0957de 0%, #0fc6c2 50%, #f0f4f9 100%);
  }

  .hero-pattern-1 {
    position: absolute;
    right: -40rpx;
    top: -40rpx;
    width: 200rpx;
    height: 200rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
  }

  .hero-pattern-2 {
    position: absolute;
    left: -60rpx;
    bottom: -30rpx;
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.05);
  }
}

.page-title {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 24rpx;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.biz-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 32rpx 24rpx;
  text-align: center;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);
  transition: transform 0.2s;

  &:active {
    transform: scale(0.96);
  }
}

.biz-icon-wrap {
  width: 96rpx;
  height: 96rpx;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16rpx;

  &.grad-reagent {
    background: linear-gradient(135deg, #0957de, #0fc6c2);
  }
  &.grad-hazardous {
    background: linear-gradient(135deg, #ef4444, #f97316);
  }
  &.grad-device-booking {
    background: linear-gradient(135deg, #8b5cf6, #ec4899);
  }
  &.grad-visit {
    background: linear-gradient(135deg, #f97316, #eab308);
  }
  &.grad-device-control {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
  }
  &.grad-sample-storage {
    background: linear-gradient(135deg, #14b8a6, #10b981);
  }
  &.grad-print-service {
    background: linear-gradient(135deg, #ec4899, #fb7185);
  }
}

.biz-name {
  display: block;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--md-text-primary);
  margin-bottom: 6rpx;
}

.biz-subtitle {
  display: block;
  font-size: 22rpx;
  color: var(--md-text-muted);
}
</style>
