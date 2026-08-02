<script setup lang="ts">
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
        class="flex items-center gap-1.5 rounded-2xl px-3.5 py-2 transition-all duration-300 active:scale-95 border"
        :class="currentMode === mode.id
          ? `bg-gradient-to-r ${mode.gradient} border-white/20 shadow-md`
          : 'bg-[#141b2d] border-white/5'"
        @click="switchMode(mode.id)"
      >
        <text class="text-base">{{ mode.icon }}</text>
        <text
          class="text-xs font-medium whitespace-nowrap"
          :class="currentMode === mode.id ? 'text-white' : 'text-gray-300'"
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
