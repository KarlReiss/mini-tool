<script setup lang="ts">
definePage({
  style: {
    navigationBarTitleText: '关于',
  },
})

const features = [
  { icon: '💼', title: '工作模式', desc: '倒计时·休息提醒' },
  { icon: '✈️', title: '旅行模式', desc: '项目跟踪·差旅' },
  { icon: '💪', title: '健身模式', desc: '居家·室外·健身' },
  { icon: '📚', title: '高级模式', desc: '学习·实践·专注' },
]

const toolsCount = 8
const gamesCount = 7
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4">
      <!-- Logo -->
      <view class="mt-4 rounded-3xl bg-hero border border-card p-5 text-center">
        <view class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
          <text class="text-3xl">🚀</text>
        </view>
        <text class="block mt-3 text-xl font-bold text-main">超级助手</text>
        <text class="block mt-1 text-xs text-muted">v1.0.0</text>
        <text class="block mt-2 text-[11px] text-faint">
          工作·生活·学习·娱乐
        </text>
      </view>

      <!-- 数据 -->
      <view class="mt-4 grid grid-cols-3 gap-3">
        <view class="rounded-2xl bg-card border border-card p-3 text-center">
          <text class="block text-xl font-bold text-main">{{ features.length }}</text>
          <text class="block mt-0.5 text-[10px] text-muted">模式</text>
        </view>
        <view class="rounded-2xl bg-card border border-card p-3 text-center">
          <text class="block text-xl font-bold text-main">{{ toolsCount }}</text>
          <text class="block mt-0.5 text-[10px] text-muted">工具</text>
        </view>
        <view class="rounded-2xl bg-card border border-card p-3 text-center">
          <text class="block text-xl font-bold text-main">{{ gamesCount }}</text>
          <text class="block mt-0.5 text-[10px] text-muted">游戏</text>
        </view>
      </view>

      <!-- 功能 -->
      <view class="mt-5">
        <view class="mb-2 flex items-center gap-2 px-1">
          <view class="w-1 h-3.5 rounded-full bg-gradient-to-b from-blue-500 to-indigo-500" />
          <text class="text-sm font-semibold text-sub">核心功能</text>
        </view>
        <view class="grid grid-cols-2 gap-3">
          <view
            v-for="f in features"
            :key="f.title"
            class="rounded-2xl bg-card border border-card p-3.5"
          >
            <view class="w-9 h-9 rounded-xl bg-card-sub flex items-center justify-center">
              <text class="text-lg">{{ f.icon }}</text>
            </view>
            <text class="block mt-2 text-sm font-semibold text-main">{{ f.title }}</text>
            <text class="block mt-0.5 text-[11px] text-muted">{{ f.desc }}</text>
          </view>
        </view>
      </view>

      <!-- 联系 -->
      <view class="mt-5 rounded-2xl bg-card border border-card overflow-hidden">
        <view class="flex items-center justify-between px-4 py-3 border-b border-divider">
          <view class="flex items-center gap-3">
            <text class="text-base">📧</text>
            <text class="text-sm text-sub">邮箱</text>
          </view>
          <text class="text-xs text-faint">support@demo.com</text>
        </view>
        <view class="flex items-center justify-between px-4 py-3 border-b border-divider">
          <view class="flex items-center gap-3">
            <text class="text-base">💬</text>
            <text class="text-sm text-sub">客服</text>
          </view>
          <text class="text-xs text-faint">工作日 9-18点</text>
        </view>
        <view class="flex items-center justify-between px-4 py-3">
          <view class="flex items-center gap-3">
            <text class="text-base">⭐</text>
            <text class="text-sm text-sub">评分</text>
          </view>
          <text class="text-faint">›</text>
        </view>
      </view>

      <!-- 底部 -->
      <view class="mt-8 text-center">
        <text class="text-[11px] text-faint">© 2025 超级助手</text>
      </view>
    </view>
  </view>
</template>
