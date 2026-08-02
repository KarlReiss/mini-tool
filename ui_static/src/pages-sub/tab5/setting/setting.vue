<script lang="ts" setup>
import { useThemeStore } from '@/app/store'
import type { ThemeMode, FontSize } from '@/app/store/theme'

defineOptions({ name: 'Setting' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '设置',
  },
})

const { onBack, navTo } = useZPaging()
const themeStore = useThemeStore()

const themeOptions: { label: string, value: ThemeMode, icon: string }[] = [
  { label: '跟随系统', value: 'system', icon: 'i-carbon-screen' },
  { label: '浅色', value: 'light', icon: 'i-carbon-sun' },
  { label: '深色', value: 'dark', icon: 'i-carbon-moon' },
]

const fontOptions: { label: string, value: FontSize, desc: string }[] = [
  { label: '小', value: 'small', desc: 'Aa' },
  { label: '标准', value: 'normal', desc: 'Aa' },
  { label: '大', value: 'large', desc: 'Aa' },
]

function onThemeChange(mode: ThemeMode) {
  themeStore.mode = mode
}

function onFontSizeChange(size: FontSize) {
  themeStore.fontSize = size
}

function checkUpdate() {
  // #ifdef MP-WEIXIN
  if (!uni.canIUse('getUpdateManager')) {
    uni.showToast({ title: '当前微信版本过低，无法检查更新', icon: 'none' })
    return
  }
  uni.showLoading({ title: '检查更新中...', mask: true })
  const updateManager = uni.getUpdateManager()
  updateManager.onCheckForUpdate((res) => {
    uni.hideLoading()
    if (res.hasUpdate) {
      uni.showModal({
        title: '发现新版本',
        content: '是否下载并重启小程序？',
        success: (r) => {
          if (r.confirm) {
            uni.showLoading({ title: '下载中...', mask: true })
            updateManager.onUpdateReady(() => {
              uni.hideLoading()
              updateManager.applyUpdate()
            })
            updateManager.onUpdateFailed(() => {
              uni.hideLoading()
              uni.showModal({
                title: '更新失败',
                content: '请删除当前小程序后重新搜索打开',
                showCancel: false,
              })
            })
          }
        },
      })
    }
    else {
      uni.showToast({ title: '已是最新版本', icon: 'success' })
    }
  })
  // #endif
}

</script>

<template>
  <view class="min-h-screen" style="background: var(--md-bg);">
    <wd-navbar safe-area-inset-top title="设置" left-arrow @click-left="onBack" />

    <view class="px-32rpx pt-32rpx" style="font-size: var(--md-text-base);">

      <!-- ====== 外观 ====== -->
      <view v-if="false" class="mb-24rpx overflow-hidden rounded-16rpx" style="background: var(--md-card-bg); box-shadow: var(--md-shadow);">
        <view class="px-32rpx pt-28rpx pb-16rpx">
          <view class="flex items-center gap-12rpx">
            <view class="flex h-48rpx w-48rpx items-center justify-center rounded-full" style="background: var(--md-primary-light);">
              <text class="i-carbon-settings-adjust text-24rpx" style="color: var(--md-primary);" />
            </view>
            <text class="font-semibold" style="font-size: var(--md-text-md); color: var(--md-text-primary);">外观</text>
          </view>
          <text class="mt-8rpx block pl-60rpx" style="font-size: var(--md-text-sm); color: var(--md-text-secondary);">选择显示模式，跟随系统自动切换</text>
        </view>
        <view class="flex gap-16rpx px-32rpx pb-28rpx">
          <view
            v-for="item in themeOptions" :key="item.value"
            class="flex flex-1 cursor-pointer flex-col items-center gap-12rpx rounded-12rpx py-20rpx transition-all duration-200"
            :class="themeStore.mode === item.value ? 'border-2' : 'border'"
            :style="{
              borderColor: themeStore.mode === item.value ? 'var(--md-primary)' : 'var(--md-border)',
              background: themeStore.mode === item.value ? 'var(--md-primary-light)' : 'transparent',
            }"
            @click="onThemeChange(item.value)"
          >
            <view
              class="flex h-56rpx w-56rpx items-center justify-center rounded-full"
              :style="{
                background: themeStore.mode === item.value ? 'var(--md-primary)' : 'var(--md-bg)',
              }"
            >
              <text :class="[item.icon]" :style="{ color: themeStore.mode === item.value ? '#fff' : 'var(--md-text-secondary)', fontSize: 'var(--md-text-lg)' }" />
            </view>
            <text :style="{ color: themeStore.mode === item.value ? 'var(--md-primary)' : 'var(--md-text-primary)', fontSize: 'var(--md-text-xs)', fontWeight: '500' }">{{ item.label }}</text>
          </view>
        </view>
      </view>

      <!-- ====== 字体大小 ====== -->
      <view  v-if="false" class="mb-24rpx overflow-hidden rounded-16rpx" style="background: var(--md-card-bg); box-shadow: var(--md-shadow);">
        <view class="px-32rpx pt-28rpx pb-16rpx">
          <view class="flex items-center gap-12rpx">
            <view class="flex h-48rpx w-48rpx items-center justify-center rounded-full" style="background: var(--md-primary-light);">
              <text class="i-carbon-text-font text-24rpx" style="color: var(--md-primary);" />
            </view>
            <text class="font-semibold" style="font-size: var(--md-text-md); color: var(--md-text-primary);">字体大小</text>
          </view>
          <text class="mt-8rpx block pl-60rpx" style="font-size: var(--md-text-sm); color: var(--md-text-secondary);">调整内容文字大小</text>
        </view>

        <view class="flex items-center gap-16rpx px-32rpx pb-24rpx">
          <view
            v-for="item in fontOptions" :key="item.value"
            class="flex-1 cursor-pointer rounded-12rpx py-16rpx text-center transition-all duration-200"
            :style="{
              background: themeStore.fontSize === item.value ? 'var(--md-primary)' : 'var(--md-bg)',
            }"
            @click="onFontSizeChange(item.value)"
          >
            <text
              class="block font-medium"
              :class="{
                'text-20rpx': item.value === 'small',
                'text-28rpx': item.value === 'normal',
                'text-36rpx': item.value === 'large',
              }"
              :style="{
                color: themeStore.fontSize === item.value ? '#fff' : 'var(--md-text-primary)',
              }"
            >Aa</text>
            <text
              class="mt-4rpx block"
              :style="{
                fontSize: 'var(--md-text-xs)',
                color: themeStore.fontSize === item.value ? 'rgba(255,255,255,0.8)' : 'var(--md-text-secondary)',
              }"
            >{{ item.label }}</text>
          </view>
        </view>

        <!-- 预览 -->
        <view class="mx-32rpx mb-28rpx rounded-12rpx px-24rpx py-20rpx" style="background: var(--md-bg);">
          <text class="block" style="font-size: var(--md-text-base); color: var(--md-text-primary); font-weight: 500;">预览</text>
          <text class="mt-8rpx block leading-[1.8]" style="font-size: var(--md-text-sm); color: var(--md-text-secondary);">
            业精于勤，荒于嬉；行成于思，毁于随。实验室安全第一，规范操作每一步。
          </text>
        </view>
      </view>

      <!-- ====== 其他设置 ====== -->
      <view class="mb-24rpx overflow-hidden rounded-16rpx" style="background: var(--md-card-bg); box-shadow: var(--md-shadow);">
        <!-- #ifdef MP-WEIXIN -->
        <!-- 检查更新 -->
        <view
          class="flex cursor-pointer items-center px-32rpx py-28rpx transition-all duration-200"
          hover-class="opacity-60"
          @click="checkUpdate"
        >
          <view class="flex h-48rpx w-48rpx items-center justify-center rounded-full" style="background: var(--md-primary-light);">
            <text class="i-carbon-update-now text-24rpx" style="color: var(--md-primary);" />
          </view>
          <text class="ml-16rpx flex-1 font-medium" style="font-size: var(--md-text-md); color: var(--md-text-primary);">检查更新</text>
          <text style="font-size: var(--md-text-sm); color: var(--md-text-muted);">当前版本 v1.0.0</text>
          <text class="i-carbon-chevron-right ml-8rpx" style="color: var(--md-text-muted); font-size: var(--md-text-base);" />
        </view>

        <view style="height: 1px; background: var(--md-border); margin: 0 32rpx;" />
        <!-- #endif -->

        <!-- 服务协议 -->
        <view
          class="flex cursor-pointer items-center px-32rpx py-28rpx transition-all duration-200"
          hover-class="opacity-60"
          @click="navTo('/pages-sub/project-pages/article/article?type=1&name=用户服务协议')"
        >
          <view class="flex h-48rpx w-48rpx items-center justify-center rounded-full" style="background: var(--md-primary-light);">
            <text class="i-carbon-document text-24rpx" style="color: var(--md-primary);" />
          </view>
          <text class="ml-16rpx flex-1 font-medium" style="font-size: var(--md-text-md); color: var(--md-text-primary);">用户服务协议</text>
          <text class="i-carbon-chevron-right" style="color: var(--md-text-muted); font-size: var(--md-text-base);" />
        </view>

        <view style="height: 1px; background: var(--md-border); margin: 0 32rpx;" />

        <!-- 隐私协议 -->
        <view
          class="flex cursor-pointer items-center px-32rpx py-28rpx transition-all duration-200"
          hover-class="opacity-60"
          @click="navTo('/pages-sub/project-pages/article/article?type=2&name=隐私协议')"
        >
          <view class="flex h-48rpx w-48rpx items-center justify-center rounded-full" style="background: var(--md-primary-light);">
            <text class="i-carbon-user-private text-24rpx" style="color: var(--md-primary);" />
          </view>
          <text class="ml-16rpx flex-1 font-medium" style="font-size: var(--md-text-md); color: var(--md-text-primary);">隐私协议</text>
          <text class="i-carbon-chevron-right" style="color: var(--md-text-muted); font-size: var(--md-text-base);" />
        </view>
      </view>

      <!-- 底部提示 -->
      <view class="pb-48rpx pt-32rpx text-center">
        <text style="font-size: var(--md-text-xs); color: var(--md-text-muted);">云研智管 LIMS v1.0.0</text>
      </view>
    </view>
  </view>
</template>
