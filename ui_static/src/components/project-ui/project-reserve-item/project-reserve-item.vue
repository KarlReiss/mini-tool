<template>
  <view class="mb-3 overflow-hidden border border-blue-100 rounded-16rpx bg-blue-50 p-24rpx" @click="onView(item.id)">
    <view class="mb-2 flex items-center justify-between">
      <text class="min-w-0 flex-1 truncate text-30rpx text-gray-800 font-medium">{{ item.deviceName }}</text>
      <view
        class="ml-2 shrink-0 rounded-full px-20rpx py-4rpx text-22rpx"
        :class="{
          'bg-blue-100 text-blue-600': [1, 2].includes(item.deviceReserveStatus),
          'bg-green-100 text-green-600': [4, 5, 6].includes(item.deviceReserveStatus),
          'bg-red-100 text-red-600': [3, 7].includes(item.deviceReserveStatus),
        }"
      >
        {{ item.deviceReserveStatus_dictText }}
      </view>
    </view>
    <view class="mb-1 block text-28rpx text-gray-500">
      {{ reserveTimes }}
    </view>
    <view class="block flex items-center justify-between text-28rpx text-gray-400">
      <text>用途：{{ item.reservePurpose || '暂无' }}</text>
      <view v-if="countdownMs > 0 && !isFinish" class="inline-flex items-center justify-end">
        <text class="countdown-glow">{{ startTime > 0 ? '距离上机：' : '距离下机：' }}</text>
        <wd-count-down class="countdown-glow inline-flex" :time="countdownMs" format="mm 分 ss 秒" @finish="onFinish" />
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { calculateInterval, useCountdown } from '@/hooks/useCountdown'

defineOptions({ name: 'ProjectReserveItem' })

const props = withDefaults(defineProps<Props>(), {
  customClass: '',
  hideLine: false,
  item: () => ({}),
})

const { navTo } = useBase()

interface Props {
  customClass?: string
  hideLine?: boolean
  item?: any
}

const reserveTimes = computed(() => props.item.reserveTime || '')

const startTime = computed(() => {
  const raw = props.item.reserveTime || ''
  const val = raw.split(' - ')[0]?.trim()
  if (!val || !/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}$/.test(val)) return -1
  try { return calculateInterval(val).totalSeconds } catch { return -1 }
})

const endTime = computed(() => {
  const raw = props.item.reserveTime || ''
  const val = raw.split(' - ')[1]?.trim()
  if (!val || !/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}$/.test(val)) return -1
  try { return calculateInterval(val).totalSeconds } catch { return -1 }
})

const { targetMs: countdownMs, isFinish, onFinish } = useCountdown(() => {
  const sec = startTime.value > 0 ? startTime.value : endTime.value
  return sec * 1000
})

function onView(id: string) {
  navTo(`/pages-sub/tab5/reserve/detail?id=${id}`)
}
</script>

<style lang="scss" scoped>
.countdown-glow {
  color: #f97316;
  animation: detail-text-pulse 1.5s ease-in-out infinite;
}

@keyframes detail-text-pulse {
  0%,
  100% {
    text-shadow:
      0 0 4rpx rgba(249, 115, 22, 0.6),
      0 0 12rpx rgba(249, 115, 22, 0.3);
  }
  50% {
    text-shadow:
      0 0 8rpx rgba(249, 115, 22, 0.9),
      0 0 24rpx rgba(249, 115, 22, 0.5),
      0 0 40rpx rgba(249, 115, 22, 0.2);
  }
}
</style>
