<script setup lang="ts">
defineOptions({ name: 'Tools' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '工具箱',
  },
})

function go(url: string) {
  uni.navigateTo({ url })
}

const quickTools = [
  { name: '番茄钟', icon: '🍅', gradient: 'from-orange-500 to-amber-500', path: '/pages/tools/pomodoro' },
  { name: '喝水提醒', icon: '💧', gradient: 'from-blue-500 to-cyan-500', path: '/pages/tools/water' },
  { name: '便签', icon: '📝', gradient: 'from-emerald-500 to-teal-500', path: '/pages/tools/notes' },
  { name: '游戏', icon: '🎮', gradient: 'from-purple-500 to-pink-500', path: '/pages/games/index' },
  { name: '记账', icon: '💰', gradient: 'from-yellow-500 to-amber-500', path: '/pages/tools/accounting' },
  { name: '计算器', icon: '🧮', gradient: 'from-indigo-500 to-blue-500', path: '/pages/tools/calculator' },
  { name: '二维码', icon: '🔳', gradient: 'from-cyan-500 to-sky-500', path: '/pages/tools/qrcode' },
]
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4">
      <!-- 头部 -->
      <view class="mt-4 flex items-center gap-3">
        <view class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
          <text class="text-xl">🧰</text>
        </view>
        <view class="flex-1">
          <text class="text-base font-bold text-main">工具箱</text>
          <text class="block text-[11px] text-muted">{{ quickTools.length }} 个小工具</text>
        </view>
      </view>

      <!-- 工具网格 -->
      <view class="mt-4">
        <view class="grid grid-cols-4 gap-3">
          <view
            v-for="t in quickTools"
            :key="t.name"
            class="flex flex-col items-center rounded-2xl bg-card border border-card p-3 active:scale-95 transition-transform"
            @click="go(t.path)"
          >
            <view :class="`w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br ${t.gradient}`">
              <text class="text-xl">{{ t.icon }}</text>
            </view>
            <text class="mt-1.5 text-[11px] text-sub">{{ t.name }}</text>
          </view>
        </view>
      </view>

      <!-- 每天必备 宽卡 -->
      <view class="mt-5">
        <view
          class="flex items-center gap-3 rounded-2xl bg-card border border-card p-4 active:scale-[0.98] transition-transform"
          @click="go('/pages/tools/daily')"
        >
          <view class="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
            <text class="text-xl">📋</text>
          </view>
          <view class="flex-1">
            <text class="block text-sm font-semibold text-main">每天必备</text>
            <text class="mt-0.5 block text-[11px] text-muted">喝水 · 吃饭 · 睡觉</text>
          </view>
          <text class="text-faint text-lg">›</text>
        </view>
      </view>
    </view>
  </view>
</template>
