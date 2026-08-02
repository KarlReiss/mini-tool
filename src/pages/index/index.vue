<script setup lang="ts">
import FitnessModePanel from '@/components/modes/FitnessModePanel.vue'
import PracticeModePanel from '@/components/modes/PracticeModePanel.vue'
import StudyModePanel from '@/components/modes/StudyModePanel.vue'
import TravelModePanel from '@/components/modes/TravelModePanel.vue'
import WorkModePanel from '@/components/modes/WorkModePanel.vue'
import ModeSwitcher from '@/components/ModeSwitcher.vue'
import { useMode } from '@/hooks/useMode'
import { getModeConfig } from '@/app/providers/modeManager'

defineOptions({ name: 'Home' })
definePage({
  type: 'home',
  style: {
    navigationBarTitleText: '首页',
  },
})

const { currentMode, advancedSubMode } = useMode()
const currentModeConfig = computed(() => getModeConfig(currentMode.value))

function go(url: string, isTab = false) {
  if (isTab)
    uni.switchTab({ url })
  else
    uni.navigateTo({ url })
}
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4">
      <!-- 顶部：当前模式 + 切换 -->
      <view class="mt-4 mb-3 flex items-center justify-between">
        <view class="flex items-center gap-2">
          <text class="text-xl">{{ currentModeConfig.icon }}</text>
          <text class="text-base font-bold text-main">{{ currentModeConfig.name }}</text>
        </view>
        <view
          class="px-3 py-1.5 rounded-xl bg-card border border-card text-xs text-muted active:scale-95 transition-transform"
          @click="go('/pages/modes/index', true)"
        >
          切换 ›
        </view>
      </view>

      <!-- 模式切换器 -->
      <ModeSwitcher />

      <!-- 快捷入口 -->
      <view class="mt-4 grid grid-cols-4 gap-3">
        <view
          class="flex flex-col items-center gap-1.5 rounded-2xl bg-card border border-card p-3 active:scale-95 transition-transform"
          @click="go('/pages/tools/index', true)"
        >
          <view class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
            <text class="text-lg">🧰</text>
          </view>
          <text class="text-[11px] text-sub">工具箱</text>
        </view>
        <view
          class="flex flex-col items-center gap-1.5 rounded-2xl bg-card border border-card p-3 active:scale-95 transition-transform"
          @click="go('/pages/games/index')"
        >
          <view class="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <text class="text-lg">🎮</text>
          </view>
          <text class="text-[11px] text-sub">游戏</text>
        </view>
        <view
          class="flex flex-col items-center gap-1.5 rounded-2xl bg-card border border-card p-3 active:scale-95 transition-transform"
          @click="go('/pages/tools/pomodoro')"
        >
          <view class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <text class="text-lg">🍅</text>
          </view>
          <text class="text-[11px] text-sub">番茄钟</text>
        </view>
        <view
          class="flex flex-col items-center gap-1.5 rounded-2xl bg-card border border-card p-3 active:scale-95 transition-transform"
          @click="go('/pages/tools/notes')"
        >
          <view class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 flex items-center justify-center">
            <text class="text-lg">📝</text>
          </view>
          <text class="text-[11px] text-sub">便签</text>
        </view>
      </view>

      <!-- 当前模式面板 -->
      <view class="mt-5">
        <WorkModePanel v-if="currentMode === 'work'" />
        <TravelModePanel v-else-if="currentMode === 'travel'" />
        <FitnessModePanel v-else-if="currentMode === 'fitness'" />
        <template v-else-if="currentMode === 'advanced'">
          <StudyModePanel v-if="advancedSubMode === 'study'" />
          <PracticeModePanel v-else />
        </template>
      </view>
    </view>
  </view>
</template>
