<script lang="ts" setup>
import FitnessModePanel from '@/components/modes/FitnessModePanel.vue'
import PracticeModePanel from '@/components/modes/PracticeModePanel.vue'
import StudyModePanel from '@/components/modes/StudyModePanel.vue'
import TravelModePanel from '@/components/modes/TravelModePanel.vue'
import WorkModePanel from '@/components/modes/WorkModePanel.vue'
import { useMode } from '@/hooks/useMode'

defineOptions({ name: 'Home' })
definePage({
  type: 'home',
  style: {
    // navigationStyle: 'custom',
    navigationBarTitleText: '超级助手',
  },
})

const { currentMode, advancedSubMode } = useMode()
</script>

<template>
  <view class="min-h-screen bg-gray-50 pt-safe">
    <view class="m-auto max-w-[480px] px-4 pb-8">
      <!-- 动态渲染当前模式面板 -->
      <view class="mt-4">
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
