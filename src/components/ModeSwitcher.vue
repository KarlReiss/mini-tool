<script lang="ts" setup>
import { MODE_LIST } from '@/app/providers/modeManager'
import { useMode } from '@/hooks/useMode'

const { currentMode, switchMode } = useMode()
</script>

<template>
  <view class="overflow-x-auto" style="scrollbar-width: none;">
    <view class="flex gap-2 pb-1" style="min-width: max-content;">
      <view
        v-for="mode in MODE_LIST"
        :key="mode.id"
        class="flex items-center gap-1.5 rounded-2xl px-4 py-2.5 transition-all duration-300 active:scale-95"
        :class="currentMode === mode.id
          ? `bg-gradient-to-r ${mode.gradient} shadow-md`
          : 'bg-white shadow-sm'"
        @click="switchMode(mode.id)"
      >
        <text class="text-lg">{{ mode.icon }}</text>
        <text
          class="text-sm font-medium whitespace-nowrap"
          :class="currentMode === mode.id ? 'text-white' : 'text-gray-500'"
        >
          {{ mode.name }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.overflow-x-auto::-webkit-scrollbar {
  display: none;
}
</style>
