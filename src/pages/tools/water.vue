<script lang="ts" setup>
defineOptions({ name: 'Water' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '喝水提醒',
  },
})

const STORAGE_KEY = 'water_data'
const HOURS_KEY = 'water_hours'

interface WaterData {
  count: number
  lastDrinkTime: number
  history: { time: number }[]
}

const defaultData: WaterData = {
  count: 0,
  lastDrinkTime: 0,
  history: [],
}

const data = ref<WaterData>({ ...defaultData })
const hours = ref<number>(parseInt(uni.getStorageSync(HOURS_KEY) as string) || '1')

const now = ref(new Date())

const nextDrinkTime = computed(() => {
  if (data.value.lastDrinkTime === 0) return null
  return data.value.lastDrinkTime + hours.value * 3600 * 1000
})

const countdown = computed(() => {
  if (!nextDrinkTime.value) return null
  const diff = nextDrinkTime.value - now.value.getTime()
  if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0 }
  const totalSeconds = Math.floor(diff / 1000)
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
})

const shouldDrinkNow = computed(() => {
  if (!nextDrinkTime.value) return true
  return now.value.getTime() >= nextDrinkTime.value
})

const todayCount = computed(() => {
  const today = new Date()
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  return data.value.history.filter(h => h.time >= startOfDay).length
})

const todayGoal = 8

const goalProgress = computed(() => {
  return Math.min(100, Math.round((todayCount.value / todayGoal) * 100))
})

function loadData() {
  const saved = uni.getStorageSync(STORAGE_KEY)
  if (saved) {
    try {
      data.value = JSON.parse(saved as string)
    }
    catch {
      data.value = { ...defaultData }
    }
  }
}

function saveData() {
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(data.value))
}

function drinkWater() {
  const nowTime = Date.now()
  data.value.count++
  data.value.lastDrinkTime = nowTime
  data.value.history.push({ time: nowTime })
  saveData()
  uni.showToast({ title: '💧 +1 杯', icon: 'none' })
}

function resetCount() {
  data.value = { ...defaultData }
  saveData()
}

function updateHours(val: number) {
  hours.value = val
  uni.setStorageSync(HOURS_KEY, String(val))
}

loadData()

let timer: number
onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 1000)
})
onUnmounted(() => { clearInterval(timer) })
</script>

<template>
  <view class="min-h-screen bg-gray-50">
    <view class="m-auto max-w-[480px] px-4 py-6">
      <!-- 主卡片 -->
      <view
        class="animate-fade-in-up relative overflow-hidden rounded-3xl shadow-lg"
        :class="shouldDrinkNow ? 'bg-gradient-to-br from-blue-400 to-cyan-400' : 'bg-gradient-to-br from-blue-500 to-cyan-500'"
      >
        <view class="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white opacity-10" />
        <view class="absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-white opacity-10" />

        <view class="relative px-6 py-8 text-center">
          <view v-if="shouldDrinkNow" class="animate-breathe">
            <wd-icon name="goods" size="56px" color="white" />
          </view>
          <view v-else>
            <wd-icon name="goods" size="56px" color="white" />
          </view>

          <text class="mt-4 block text-lg font-bold text-white">
            {{ shouldDrinkNow ? '该喝水了！' : '下次提醒' }}
          </text>

          <view v-if="countdown" class="mt-4">
            <text class="text-4xl font-bold text-white tabular-nums">
              {{ countdown.hours }}:{{ String(countdown.minutes).padStart(2, '0') }}:{{ String(countdown.seconds).padStart(2, '0') }}
            </text>
          </view>
          <view v-else class="mt-4">
            <text class="text-3xl font-bold text-white">现在</text>
          </view>

          <view
            class="mt-6 inline-block rounded-full bg-white px-10 py-3 shadow-md transition-transform active:scale-95"
            @click="drinkWater"
          >
            <text class="text-base font-bold text-blue-500">💧 我喝了一杯</text>
          </view>
        </view>
      </view>

      <!-- 今日统计 -->
      <view class="animate-fade-in-up mt-4 rounded-2xl bg-white px-5 py-4 shadow-sm">
        <view class="flex items-center justify-between">
          <text class="text-sm font-medium text-gray-700">今日饮水</text>
          <text class="text-sm text-gray-400">目标 {{ todayGoal }} 杯</text>
        </view>

        <!-- 进度条 -->
        <view class="mt-3 h-3 w-full overflow-hidden rounded-full bg-gray-100">
          <view
            class="h-full rounded-full bg-gradient-to-r from-blue-400 to-cyan-400 transition-all duration-500"
            :style="{ width: `${goalProgress}%` }"
          />
        </view>

        <view class="mt-3 flex items-center justify-between">
          <view class="flex items-center gap-2">
            <text class="text-2xl font-bold text-blue-500">{{ todayCount }}</text>
            <text class="text-sm text-gray-400">杯</text>
          </view>
          <text class="text-xs text-gray-400">{{ goalProgress }}%</text>
        </view>

        <!-- 杯子可视化 -->
        <view class="mt-4 flex justify-between">
          <view
            v-for="i in todayGoal"
            :key="i"
            class="flex h-8 w-5 items-end justify-center rounded-b-md border border-gray-200 bg-gray-50"
          >
            <view
              v-if="i <= todayCount"
              class="animate-fade-in-up h-full w-full rounded-b-md bg-gradient-to-t from-blue-400 to-cyan-300"
            />
          </view>
        </view>
      </view>

      <!-- 设置提醒间隔 -->
      <view class="animate-fade-in-up mt-4 rounded-2xl bg-white px-5 py-4 shadow-sm">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-sm font-medium text-gray-700">提醒间隔</text>
          <text class="text-xs text-gray-400">每 {{ hours }} 小时</text>
        </view>
        <view class="flex gap-2">
          <view
            v-for="h in [0.5, 1, 2, 3, 4]"
            :key="h"
            class="flex-1 rounded-lg py-2 text-center text-sm transition-all active:scale-95"
            :class="hours === h ? 'bg-blue-500 text-white font-medium' : 'bg-gray-100 text-gray-600'"
            @click="updateHours(h)"
          >
            {{ h < 1 ? '30分' : `${h}时` }}
          </view>
        </view>
        <view class="mt-3 flex justify-end">
          <text class="text-xs text-gray-400" @click="resetCount">重置今日记录</text>
        </view>
      </view>
    </view>
  </view>
</template>
