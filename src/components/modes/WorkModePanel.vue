<script lang="ts" setup>
import DailyHabitCard from '@/components/DailyHabitCard.vue'
import DiceDigit from '@/components/DiceDigit.vue'
import {
  getBreakInfo,
  getCountdown,
  getPeriodProgress,
  getSchedule,
  getTimePeriod,
  isWorkDay,
} from '@/app/providers/workSchedule'
import { getWaterCountdown, isWaterTime } from '@/app/providers/waterReminder'

const now = ref(new Date())
const schedule = getSchedule()
const period = computed(() => getTimePeriod(schedule, now.value))
const isWork = computed(() => isWorkDay(schedule))

const lunchCountdown = computed(() => getCountdown(schedule.morningEnd, now.value))
const offWorkCountdown = computed(() => getCountdown(schedule.afternoonEnd, now.value))
const toWorkCountdown = computed(() => getCountdown(schedule.morningStart, now.value))
const afternoonStartCountdown = computed(() => getCountdown(schedule.afternoonStart, now.value))

const breakInfo = computed(() => getBreakInfo(schedule, now.value))
const progress = computed(() => getPeriodProgress(schedule, now.value))

// 喝水提醒
const waterCountdown = computed(() => getWaterCountdown(now.value))
const waterTimeNow = computed(() => isWaterTime(now.value))
// 是否显示喝水提醒卡片：有倒计时且 <=10 分钟，或已到喝水时间
const showWaterTip = computed(() => {
  if (!waterCountdown.value)
    return false
  return waterTimeNow.value || waterCountdown.value.totalSeconds <= 600
})

const dateStr = computed(() => {
  const d = now.value
  const year = d.getFullYear()
  const month = d.getMonth() + 1
  const day = d.getDate()
  const weekNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const week = weekNames[d.getDay()]
  return `${year}年${month}月${day}日 ${week}`
})

const timeStr = computed(() => {
  const d = now.value
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
})

// 当前主倒计时（根据时段切换）
const primaryCountdown = computed(() => {
  if (period.value === 'morning')
    return lunchCountdown.value
  if (period.value === 'afternoon')
    return offWorkCountdown.value
  if (period.value === 'before_work')
    return toWorkCountdown.value
  if (period.value === 'lunch')
    return afternoonStartCountdown.value
  return { hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 }
})

// 时段主题色配置
const themeConfig = computed(() => {
  const map: Record<string, { bg: string, label: string }> = {
    before_work: { bg: 'from-indigo-500 to-blue-500', label: '距上班' },
    morning: { bg: 'from-amber-500 to-orange-500', label: '距午饭' },
    lunch: { bg: 'from-emerald-500 to-green-500', label: '距下午上班' },
    afternoon: { bg: 'from-blue-500 to-cyan-500', label: '距下班' },
    after_work: { bg: 'from-purple-500 to-pink-500', label: '已下班' },
  }
  return map[period.value] || map.morning
})

// 数字补零
function pad(n: number): string {
  return String(n).padStart(2, '0')
}

// 格式化总时长
function formatTotal(cd: { hours: number, minutes: number, seconds: number }) {
  if (cd.hours > 0)
    return `${cd.hours}小时${cd.minutes}分`
  return `${cd.minutes}分`
}

function navigateTo(url: string) {
  uni.navigateTo({ url })
}

let timer: number
onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})
onUnmounted(() => {
  clearInterval(timer)
})
</script>

<template>
  <view>
    <DailyHabitCard class="mb-4" />
    <!-- 顶部实时时钟 -->
    <view class="pb-2 text-center animate-fade-in-up">
      <view class="text-xs text-gray-400">
        {{ dateStr }}
      </view>
      <view class="mt-1 inline-block rounded-full bg-gray-100 px-3 py-1">
        <text class="text-sm text-gray-600 font-medium font-mono">{{ timeStr }}</text>
      </view>
    </view>

    <!-- 非工作日状态 -->
    <view
      v-if="!isWork"
      class="flex flex-col items-center rounded-3xl from-amber-100 to-orange-100 bg-gradient-to-br px-6 py-14 shadow-lg animate-fade-in-up"
    >
      <view class="text-5xl animate-breathe">
        🎉
      </view>
      <text class="mt-5 text-xl text-gray-700 font-bold">
        今天是非工作日
      </text>
      <text class="mt-2 text-sm text-gray-400">
        好好休息，享受生活 🌿
      </text>
    </view>

    <!-- 工作日内容 -->
    <view v-else>
      <!-- 主倒计时卡片 -->
      <view
        class="relative overflow-hidden rounded-3xl shadow-lg animate-fade-in-up"
        :class="`bg-gradient-to-br ${themeConfig.bg}`"
      >
        <!-- 装饰光圈 -->
        <view class="absolute h-32 w-32 rounded-full bg-white opacity-10 -right-10 -top-10" />
        <view class="absolute h-28 w-28 rounded-full bg-white opacity-10 -bottom-12 -left-8" />

        <view class="relative px-6 py-7 text-center">
          <!-- 时段标签 -->
          <view class="mb-4 flex items-center justify-center gap-2">
            <view class="h-2 w-2 rounded-full bg-white animate-breathe" />
            <text class="text-sm text-white font-medium opacity-90">{{ themeConfig.label }}</text>
          </view>

          <!-- 大号倒计时数字（骰子晃动效果） -->
          <view class="flex items-end justify-center gap-1">
            <view v-if="primaryCountdown.hours > 0" class="flex items-end gap-1">
              <DiceDigit class="text-5xl text-white font-bold" :value="primaryCountdown.hours" />
              <text class="mb-2 text-sm text-white opacity-70">时</text>
            </view>
            <DiceDigit class="text-5xl text-white font-bold" :value="primaryCountdown.minutes" />
            <text class="mb-2 text-sm text-white opacity-70">分</text>
            <DiceDigit class="text-5xl text-white font-bold" :value="primaryCountdown.seconds" />
            <text class="mb-2 text-sm text-white opacity-70">秒</text>
          </view>

          <!-- 进度条 -->
          <view v-if="period === 'morning' || period === 'afternoon' || period === 'lunch'" class="mt-6">
            <view class="h-2 w-full overflow-hidden rounded-full bg-white/20">
              <view
                class="h-full rounded-full bg-white transition-all duration-1000 ease-linear"
                :style="{ width: `${progress.percent}%` }"
              />
            </view>
            <view class="mt-2 flex justify-between text-xs text-white opacity-70">
              <text>已过 {{ progress.elapsedMinutes }} 分钟</text>
              <text>{{ progress.percent }}%</text>
              <text>共 {{ progress.totalMinutes }} 分钟</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 上午时段：副信息卡 -->
      <view v-if="period === 'morning'" class="mt-3 rounded-2xl bg-white px-5 py-3 shadow-sm animate-fade-in-up">
        <view class="flex items-center justify-between">
          <view class="flex items-center gap-2">
            <view class="h-2 w-2 rounded-full bg-blue-400" />
            <text class="text-sm text-gray-500">距下班总计</text>
          </view>
          <text class="text-sm text-gray-700 font-medium">{{ formatTotal(offWorkCountdown) }}</text>
        </view>
      </view>

      <!-- 已下班状态 -->
      <view
        v-if="period === 'after_work'"
        class="mt-3 flex flex-col items-center rounded-2xl bg-white px-6 py-8 shadow-sm animate-fade-in-up"
      >
        <view class="text-4xl animate-breathe">
          🌙
        </view>
        <text class="mt-4 text-xl text-purple-600 font-bold">
          辛苦了，好好休息！
        </text>
      </view>

      <!-- 休息提醒卡片 -->
      <view
        v-if="period === 'morning' || period === 'afternoon'"
        class="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm animate-fade-in-up"
        :class="{ 'animate-glow': breakInfo.isBreakTime }"
      >
        <view class="px-5 py-4">
          <view class="flex items-center justify-between">
            <view class="flex items-center gap-2">
              <view
                class="h-2.5 w-2.5 rounded-full animate-breathe"
                :class="breakInfo.isBreakTime ? 'bg-orange-500' : 'bg-gray-300'"
              />
              <text class="text-sm text-gray-700 font-bold">休息提醒</text>
            </view>
            <text class="text-xs text-gray-400">每 {{ schedule.breakInterval }} 分钟</text>
          </view>

          <!-- 休息周期进度 -->
          <view class="mt-4">
            <view class="mb-1 flex justify-between text-xs">
              <text class="text-gray-400">{{ breakInfo.currentCycleStart }}</text>
              <text class="text-gray-400">{{ breakInfo.nextBreakTime }}</text>
            </view>
            <view class="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <view
                class="h-full rounded-full transition-all duration-1000 ease-linear"
                :class="breakInfo.isBreakTime ? 'bg-orange-500' : 'bg-gradient-to-r from-orange-300 to-orange-500'"
                :style="{ width: `${breakInfo.workedMinutes / schedule.breakInterval * 100}%` }"
              />
            </view>
          </view>

          <view class="mt-3 flex items-center justify-between">
            <view>
              <text class="text-xs text-gray-400">已工作</text>
              <text class="ml-1 text-sm text-gray-700 font-bold">{{ breakInfo.workedMinutes }}分</text>
            </view>
            <view>
              <text class="text-xs text-gray-400">距下次休息</text>
              <DiceDigit
                class="ml-1 text-sm font-bold"
                :class="breakInfo.remainingMinutes <= 5 ? 'text-orange-500' : 'text-gray-700'"
                :value="String(breakInfo.remainingMinutes)"
              />
              <text
                class="text-sm font-bold"
                :class="breakInfo.remainingMinutes <= 5 ? 'text-orange-500' : 'text-gray-700'"
              >分</text>
            </view>
          </view>

          <!-- 休息时间到：强烈提醒 -->
          <view
            v-if="breakInfo.isBreakTime"
            class="mt-4 rounded-xl from-orange-400 to-red-400 bg-gradient-to-r px-4 py-3 text-center animate-shake"
          >
            <text class="text-base text-white font-bold">⏰ 该休息放松一下了！</text>
            <view class="mt-1 text-xs text-white opacity-80">
              站起来走动走动，喝杯水 🥤
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
