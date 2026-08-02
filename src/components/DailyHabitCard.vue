<script setup lang="ts">
import type { MealType } from '@/app/providers/mealManager'
import { useMode } from '@/hooks/useMode'
import {
  calcSleepDurationHours,
  countCompletedMealsToday,
  getCurrentMealType,
  getMealRecommendation,
  getSleepPercent,
  getTodayMeals,
  getTodaySleep,
  MEAL_TYPES,
  recordBedTime,
  recordWakeTime,
  setMealNote,
  toggleMeal,
} from '@/app/providers/mealManager'
import {
  getTodayCups,
  isWaterTime,
  recordDrink,
  WATER_DAILY_GOAL,
} from '@/app/providers/waterReminder'

const { currentMode, fitnessSubMode, advancedSubMode } = useMode()

const now = ref(new Date())
const todayCups = ref(getTodayCups())
const todayMeals = ref(getTodayMeals())
const todaySleep = ref(getTodaySleep())
const waterTimeNow = ref(isWaterTime(now.value))
const currentMealType = ref<MealType | null>(getCurrentMealType(now.value))

const showNotePopup = ref(false)
const noteMealType = ref<MealType>('breakfast')
const noteText = ref('')

const waterPercent = computed(() => Math.min(100, Math.round(todayCups.value / WATER_DAILY_GOAL * 100)))
const sleepHours = computed(() => calcSleepDurationHours(todaySleep.value))
const sleepPercent = computed(() => getSleepPercent(todaySleep.value))
const completedMeals = computed(() => countCompletedMealsToday())

const mealRecommendation = computed(() =>
  getMealRecommendation(currentMode.value, fitnessSubMode.value, advancedSubMode.value),
)

const tipText = computed(() => {
  if (currentMealType.value) {
    const recs = mealRecommendation.value[currentMealType.value]
    return recs.slice(0, 2).join(' · ')
  }
  const breakfastRec = mealRecommendation.value.breakfast
  return `今日饮食提示：${breakfastRec[0]}`
})

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}
function formatTime(ts: number | null): string {
  if (!ts)
    return ''
  const d = new Date(ts)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function doRecordDrink(e?: Event) {
  e?.stopPropagation?.()
  recordDrink()
  todayCups.value = getTodayCups()
  waterTimeNow.value = isWaterTime(new Date())
  uni.showToast({ title: '+1 杯 💧', icon: 'none' })
}

function doToggleMeal(type: MealType, e?: Event) {
  e?.stopPropagation?.()
  toggleMeal(type)
  todayMeals.value = getTodayMeals()
}

function openNotePopup(type: MealType, e?: Event) {
  e?.stopPropagation?.()
  noteMealType.value = type
  noteText.value = todayMeals.value[type]?.note || ''
  showNotePopup.value = true
}

function saveNote() {
  setMealNote(noteMealType.value, noteText.value)
  todayMeals.value = getTodayMeals()
  showNotePopup.value = false
  uni.showToast({ title: '备注已保存', icon: 'success' })
}

function doRecordBed() {
  recordBedTime()
  todaySleep.value = getTodaySleep()
  uni.showToast({ title: '就寝打卡 🌙', icon: 'none' })
}

function doRecordWake() {
  recordWakeTime()
  todaySleep.value = getTodaySleep()
  uni.showToast({ title: '起床打卡 🌅', icon: 'none' })
}

function navigateTo(url: string) {
  uni.navigateTo({ url })
}

function refresh() {
  now.value = new Date()
  todayCups.value = getTodayCups()
  todayMeals.value = getTodayMeals()
  todaySleep.value = getTodaySleep()
  waterTimeNow.value = isWaterTime(now.value)
  currentMealType.value = getCurrentMealType(now.value)
}

let timer: ReturnType<typeof setInterval>
onMounted(() => {
  timer = setInterval(refresh, 10000)
})
onUnmounted(() => {
  clearInterval(timer)
})
</script>

<template>
  <view class="rounded-2xl bg-[#141b2d] border border-white/5 p-4">
    <!-- 喝水行 -->
    <view
      class="flex items-center gap-3 rounded-xl p-2 transition-all"
      :class="waterTimeNow ? 'animate-breathe bg-blue-500/10' : ''"
      @click="navigateTo('/pages/tools/water')"
    >
      <text class="text-lg">💧</text>
      <view class="flex-1">
        <view class="flex items-center justify-between">
          <text class="text-sm text-gray-200 font-medium">今日饮水</text>
          <text class="text-sm text-blue-400 font-bold">{{ waterPercent }}%</text>
        </view>
        <view class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
          <view
            class="h-full rounded-full from-blue-400 to-cyan-400 bg-gradient-to-r transition-all duration-500"
            :style="{ width: `${waterPercent}%` }"
          />
        </view>
        <view class="mt-1 flex items-center justify-between">
          <text class="text-[11px] text-gray-400">{{ todayCups }} / {{ WATER_DAILY_GOAL }} 杯</text>
          <view
            class="rounded-full bg-blue-500 px-3 py-0.5 text-[11px] text-white font-medium transition-transform active:scale-95"
            @click.stop="doRecordDrink"
          >
            +1 杯
          </view>
        </view>
      </view>
    </view>

    <!-- 餐食行 -->
    <view class="mt-3">
      <view class="flex items-center justify-between gap-2">
        <view
          v-for="m in MEAL_TYPES"
          :key="m.id"
          class="flex flex-1 items-center justify-center gap-1 border rounded-full px-1 py-1.5 text-[11px] transition-all active:scale-95"
          :class="[
            todayMeals[m.id]?.checked
              ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
              : currentMealType === m.id
                ? 'border-amber-400/40 bg-amber-400/10 text-amber-300'
                : 'border-white/5 bg-white/5 text-gray-400',
          ]"
          @click.stop="doToggleMeal(m.id, $event)"
        >
          <text class="text-xs">{{ m.emoji }}</text>
          <text class="font-medium">
            {{ todayMeals[m.id]?.checked ? `${m.name} ✓` : m.name }}
          </text>
          <view
            v-if="todayMeals[m.id]?.note"
            class="ml-0.5 opacity-80"
            @click.stop="openNotePopup(m.id, $event)"
          >
            <wd-icon name="edit" size="10px" :color="todayMeals[m.id]?.checked ? '#6ee7b7' : '#9ca3af'" />
          </view>
        </view>
      </view>
      <view class="mt-2 px-1">
        <text class="text-[11px] text-gray-400 leading-relaxed">
          💡 {{ tipText }}
        </text>
      </view>
    </view>

    <!-- 睡眠行 -->
    <view class="mt-3 flex items-center gap-3">
      <view class="flex gap-2">
        <view
          class="rounded-full px-3 py-1.5 text-[11px] font-medium transition-all active:scale-95"
          :class="todaySleep.bedTime ? 'bg-purple-500/15 text-purple-300' : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm'"
          @click="doRecordBed"
        >
          {{ todaySleep.bedTime ? `🌙 ${formatTime(todaySleep.bedTime)}` : '就寝打卡' }}
        </view>
        <view
          class="rounded-full px-3 py-1.5 text-[11px] font-medium transition-all active:scale-95"
          :class="todaySleep.wakeTime ? 'bg-indigo-500/15 text-indigo-300' : 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-sm'"
          @click="doRecordWake"
        >
          {{ todaySleep.wakeTime ? `🌅 ${formatTime(todaySleep.wakeTime)}` : '起床打卡' }}
        </view>
      </view>
      <view class="flex-1">
        <view class="flex items-center justify-between">
          <text class="text-[11px] text-gray-200 font-medium">
            {{ sleepHours }}h / {{ todaySleep.targetHours }}h
            <text v-if="sleepPercent >= 100" class="text-purple-400"> ✓</text>
          </text>
          <text class="text-[11px] text-purple-400 font-bold">{{ sleepPercent }}%</text>
        </view>
        <view class="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/5">
          <view
            class="h-full rounded-full from-purple-400 to-indigo-400 bg-gradient-to-r transition-all duration-500"
            :style="{ width: `${sleepPercent}%` }"
          />
        </view>
        <view v-if="sleepPercent < 100" class="mt-0.5">
          <text class="text-[10px] text-gray-500">建议 22:30-23:30 就寝</text>
        </view>
      </view>
    </view>

    <!-- 备注弹窗 -->
    <wd-popup v-model="showNotePopup" position="bottom" :safe-area-inset-bottom="true" custom-style="background:#141b2d;">
      <view class="p-5">
        <view class="mb-4 flex items-center justify-between">
          <text class="text-base text-white font-bold">
            {{ MEAL_TYPES.find(m => m.id === noteMealType)?.name }} 备注
          </text>
          <view class="rounded-full bg-white/5 p-1 active:scale-90" @click="showNotePopup = false">
            <wd-icon name="close" size="16px" color="#9ca3af" />
          </view>
        </view>
        <wd-textarea
          v-model="noteText"
          placeholder="记录这一餐吃了什么、感受如何..."
          :maxlength="200"
          :auto-height="true"
          custom-style="background:#0f1623; border-radius:12px; color:#e5e7eb;"
        />
        <view class="mt-4 flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showNotePopup = false">
              取消
            </wd-button>
          </view>
          <view class="flex-1">
            <wd-button type="primary" block @click="saveNote">
              保存
            </wd-button>
          </view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>
