<script lang="ts" setup>
defineOptions({ name: 'Tools' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '工具箱',
  },
})

function navigateTo(url: string) {
  uni.navigateTo({ url })
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pt-safe">
    <view class="m-auto max-w-[480px] px-4 pb-8">
      <!-- 工具网格 -->
      <view class="mt-4 animate-fade-in-up">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full bg-gray-300" />
          <text class="text-base text-gray-700 font-bold">常用工具</text>
        </view>
        <view class="grid grid-cols-4 gap-3">
          <view class="flex flex-col items-center rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/tools/pomodoro')">
            <view class="h-10 w-10 flex items-center justify-center rounded-full bg-orange-50">
              <wd-icon name="clock" size="24px" color="#f97316" />
            </view>
            <text class="mt-1.5 whitespace-nowrap text-xs text-gray-500">番茄钟</text>
          </view>
          <view class="flex flex-col items-center rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/tools/water')">
            <view class="h-10 w-10 flex items-center justify-center rounded-full bg-blue-50">
              <wd-icon name="goods" size="24px" color="#3b82f6" />
            </view>
            <text class="mt-1.5 whitespace-nowrap text-xs text-gray-500">喝水提醒</text>
          </view>
          <view class="flex flex-col items-center rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/tools/notes')">
            <view class="h-10 w-10 flex items-center justify-center rounded-full bg-green-50">
              <wd-icon name="note" size="24px" color="#10b981" />
            </view>
            <text class="mt-1.5 whitespace-nowrap text-xs text-gray-500">快捷便签</text>
          </view>
          <view class="flex flex-col items-center rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/games/index')">
            <view class="h-10 w-10 flex items-center justify-center rounded-full bg-purple-50">
              <text class="text-xl">🎮</text>
            </view>
            <text class="mt-1.5 whitespace-nowrap text-xs text-gray-500">娱乐游戏</text>
          </view>
          <view class="flex flex-col items-center rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/tools/accounting')">
            <view class="h-10 w-10 flex items-center justify-center rounded-full bg-yellow-50">
              <text class="text-xl">💰</text>
            </view>
            <text class="mt-1.5 whitespace-nowrap text-xs text-gray-500">记账本</text>
          </view>
          <view class="flex flex-col items-center rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/tools/calculator')">
            <view class="h-10 w-10 flex items-center justify-center rounded-full bg-indigo-50">
              <text class="text-xl">🧮</text>
            </view>
            <text class="mt-1.5 whitespace-nowrap text-xs text-gray-500">计算器</text>
          </view>
          <view class="flex flex-col items-center rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/tools/qrcode')">
            <view class="h-10 w-10 flex items-center justify-center rounded-full bg-cyan-50">
              <text class="text-xl">🔳</text>
            </view>
            <text class="mt-1.5 whitespace-nowrap text-xs text-gray-500">二维码</text>
          </view>
        </view>
      </view>

      <!-- 每天必备 宽卡 -->
      <view class="mt-4 animate-fade-in-up">
        <view class="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm transition-transform active:scale-95" @click="navigateTo('/pages/tools/daily')">
          <view class="h-10 w-10 flex items-center justify-center rounded-full bg-rose-50">
            <text class="text-xl">📋</text>
          </view>
          <view class="flex-1">
            <text class="text-sm text-gray-700 font-bold">每天必备</text>
            <text class="mt-0.5 block text-xs text-gray-400">喝水 · 餐食 · 睡眠 一站式追踪</text>
          </view>
          <wd-icon name="arrow-right" size="18px" color="#9ca3af" />
        </view>
      </view>
    </view>
  </view>
</template>
