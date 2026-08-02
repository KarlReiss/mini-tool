<script lang="ts" setup>
defineOptions({ name: 'Pomodoro' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '番茄钟',
  },
})

const WORK_MINUTES = 25
const BREAK_MINUTES = 5
const TOTAL_SECONDS = WORK_MINUTES * 60

const mode = ref<'work' | 'break'>('work')
const isRunning = ref(false)
const remaining = ref(TOTAL_SECONDS)
const completedCount = ref(0)

const displayTime = computed(() => {
  const m = Math.floor(remaining.value / 60)
  const s = remaining.value % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const progress = computed(() => {
  const total = mode.value === 'work' ? TOTAL_SECONDS : BREAK_MINUTES * 60
  return Math.round(((total - remaining.value) / total) * 100)
})

const statusText = computed(() => {
  if (mode.value === 'work') {
    return isRunning.value ? '专注中' : '准备开始'
  }
  return isRunning.value ? '休息中' : '休息结束'
})

let timer: number | null = null

function start() {
  if (isRunning.value) return
  isRunning.value = true
  timer = setInterval(() => {
    if (remaining.value <= 0) {
      clearInterval(timer!)
      timer = null
      isRunning.value = false
      if (mode.value === 'work') {
        completedCount.value++
        mode.value = 'break'
        remaining.value = BREAK_MINUTES * 60
        uni.showToast({ title: '🍅 完成！休息一下', icon: 'none' })
      }
      else {
        mode.value = 'work'
        remaining.value = TOTAL_SECONDS
        uni.showToast({ title: '休息结束，开始专注', icon: 'none' })
      }
    }
    else {
      remaining.value--
    }
  }, 1000)
}

function pause() {
  isRunning.value = false
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function reset() {
  pause()
  mode.value = 'work'
  remaining.value = TOTAL_SECONDS
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4 py-6">
      <!-- 状态卡片 -->
      <view
        class="relative overflow-hidden rounded-3xl shadow-lg"
        :class="mode === 'work' ? 'bg-gradient-to-br from-orange-500 to-red-500' : 'bg-gradient-to-br from-emerald-500 to-teal-500'"
      >
        <view class="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white opacity-10" />
        <view class="absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-white opacity-10" />

        <view class="relative px-6 py-8 text-center">
          <view class="mb-3 flex items-center justify-center gap-2">
            <view class="h-2 w-2 rounded-full bg-white" />
            <text class="text-sm font-medium text-white opacity-90">{{ statusText }}</text>
          </view>

          <!-- 圆环进度 -->
          <view class="relative mx-auto my-4 h-48 w-48">
            <svg class="h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="6" />
              <circle
                cx="50" cy="50" r="45" fill="none" stroke="white" stroke-width="6"
                stroke-linecap="round"
                :stroke-dasharray="2 * Math.PI * 45"
                :stroke-dashoffset="2 * Math.PI * 45 * (1 - progress / 100)"
                class="transition-all duration-1000 ease-linear"
              />
            </svg>
            <view class="absolute inset-0 flex flex-col items-center justify-center">
              <text class="text-5xl font-bold text-white tabular-nums">{{ displayTime }}</text>
              <text class="mt-1 text-xs text-white opacity-80">{{ mode === 'work' ? '专注时间' : '休息时间' }}</text>
            </view>
          </view>

          <!-- 控制按钮 -->
          <view class="mt-4 flex items-center justify-center gap-4">
            <view
              v-if="!isRunning"
              class="rounded-full bg-white/10 backdrop-blur-sm px-8 py-3 active:scale-95 transition-transform shadow-lg"
              @click="start"
            >
              <text class="text-base font-bold text-white">开始</text>
            </view>
            <view
              v-else
              class="rounded-full bg-white/10 backdrop-blur-sm px-8 py-3 active:scale-95 transition-transform shadow-lg"
              @click="pause"
            >
              <text class="text-base font-bold text-white">暂停</text>
            </view>
            <view
              class="rounded-full border border-white/30 px-6 py-3 active:scale-95 transition-transform"
              @click="reset"
            >
              <text class="text-sm text-white">重置</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 统计 -->
      <view class="mt-4 rounded-2xl bg-card border border-card px-5 py-4">
        <view class="flex items-center justify-around">
          <view class="text-center">
            <text class="text-2xl font-bold text-orange-500 dark:text-orange-400">{{ completedCount }}</text>
            <text class="mt-1 block text-[11px] text-muted">已完成番茄</text>
          </view>
          <view class="h-10 w-px border-divider" />
          <view class="text-center">
            <text class="text-2xl font-bold text-main">{{ completedCount * 25 }}</text>
            <text class="mt-1 block text-[11px] text-muted">专注分钟</text>
          </view>
          <view class="h-10 w-px border-divider" />
          <view class="text-center">
            <text class="text-2xl font-bold text-emerald-500 dark:text-emerald-400">{{ completedCount }}</text>
            <text class="mt-1 block text-[11px] text-muted">休息次数</text>
          </view>
        </view>
      </view>

      <!-- 模式切换 -->
      <view class="mt-4 grid grid-cols-2 gap-3">
        <view
          class="rounded-xl p-4 transition-all active:scale-95 border"
          :class="mode === 'work'
            ? 'bg-gradient-to-br from-orange-500 to-red-500 border-white/20'
            : 'bg-card border-card'"
          @click="pause(); mode = 'work'; remaining = TOTAL_SECONDS"
        >
          <text class="text-sm font-medium" :class="mode === 'work' ? 'text-white' : 'text-sub'">工作 25分</text>
        </view>
        <view
          class="rounded-xl p-4 transition-all active:scale-95 border"
          :class="mode === 'break'
            ? 'bg-gradient-to-br from-emerald-500 to-teal-500 border-white/20'
            : 'bg-card border-card'"
          @click="pause(); mode = 'break'; remaining = BREAK_MINUTES * 60"
        >
          <text class="text-sm font-medium" :class="mode === 'break' ? 'text-white' : 'text-sub'">休息 5分</text>
        </view>
      </view>
    </view>
  </view>
</template>
