<script setup lang="ts">
import type { CustomTabBarItem } from './types'
import { tabbarStore } from './store'

defineProps<{
  item: CustomTabBarItem
  index: number
  isBulge?: boolean
}>()

function getImageByIndex(index: number, item: CustomTabBarItem) {
  if (!item.iconActive) {
    console.warn('image 模式下，需要配置 iconActive (高亮时的图片），否则无法切换高亮图片')
    return item.icon
  }
  return tabbarStore.curIdx === index ? item.iconActive : item.icon
}
</script>

<template>
  <view class="flex flex-col items-center justify-center">
    <!-- Wot UI 图标 -->
    <template v-if="item.iconType === 'uiLib'">
      <wd-icon
        :name="tabbarStore.curIdx === index && item.iconActive ? item.iconActive : item.icon"
        :size="isBulge ? '40px' : '24px'"
        :color="tabbarStore.curIdx === index ? '#0957DE' : '#999999'"
      />
    </template>
    <!-- UnoCSS 图标 / Iconfont -->
    <template v-if="item.iconType === 'unocss' || item.iconType === 'iconfont'">
      <view :class="[item.icon, isBulge ? 'text-80px' : 'text-20px']" />
    </template>
    <!-- 本地图片 -->
    <template v-if="item.iconType === 'image'">
      <image :src="getImageByIndex(index, item)" mode="scaleToFill" :class="isBulge ? 'h-80px w-80px' : 'h-24px w-24px'" />
    </template>
    <!-- Emoji（最稳定，无外部依赖） -->
    <template v-if="item.iconType === 'emoji'">
      <text :class="isBulge ? 'text-5xl' : 'text-2xl'" :style="{ filter: tabbarStore.curIdx === index ? 'none' : 'grayscale(1) opacity(.75)' }">
        {{ tabbarStore.curIdx === index && item.iconActive ? item.iconActive : item.icon }}
      </text>
    </template>
    <!-- 文字标签 -->
    <view v-if="!isBulge" class="mt-0.5 text-xs">
      {{ item.text }}
    </view>
    <!-- 角标显示 -->
    <view v-if="item.badge">
      <template v-if="item.badge === 'dot'">
        <view class="absolute right-0 top-0 h-2 w-2 rounded-full bg-#f56c6c" />
      </template>
      <template v-else>
        <view class="absolute top-0 box-border h-5 min-w-5 center rounded-full bg-#f56c6c px-1 text-center text-xs text-white -right-3">
          {{ item.badge > 99 ? '99+' : item.badge }}
        </view>
      </template>
    </view>
  </view>
</template>
