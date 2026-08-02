<script lang="ts" setup>
import type { MealType } from '@/app/providers/mealManager'
import { useMode } from '@/hooks/useMode'
import {
  getCurrentMealType,
  getMealHistory,
  getMealRecommendation,
  getSleepHistory,
  MEAL_TYPES,
  recordBedTime,
  recordWakeTime,
  resetSleepToday,
  setMealNote,
  SLEEP_TARGET_DEFAULT,
  toggleMeal,
} from '@/app/providers/mealManager'
import {
  getTodayCups,
  getWaterData,
  getWaterHours,
  recordDrink,
  WATER_DAILY_GOAL,
} from '@/app/providers/waterReminder'

defineOptions({ name: 'DailyHabits' })
definePage({ type: 'page', style: { navigationBarTitleText: '每天必备' } })

const { currentMode, fitnessSubMode, advancedSubMode } = useMode()

type DateTab = 'today' | 'yesterday' | 'week'
const dateTab = ref<DateTab>('today')

const now = ref(new Date())
const todayCups = ref(getTodayCups())
const waterHistory = ref(getWaterData().history)
const currentMealType = ref<MealType | null>(getCurrentMealType(now.value))

const mealRec = computed(() => getMealRecommendation(currentMode.value, fitnessSubMode.value, advancedSubMode.value))

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}
function formatDate(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function formatTime(ts: number | null): string {
  if (!ts)
    return ''
  const d = new Date(ts)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

const dateOffset = computed(() => {
  if (dateTab.value === 'today')
    return 0
  if (dateTab.value === 'yesterday')
    return 1
  return 0
})
const isWeekView = computed(() => dateTab.value === 'week')
const viewDateStr = computed(() => formatDate(dateOffset.value))

function getDateMeals(offset: number) {
  const targetDate = formatDate(offset)
  const history = getMealHistory(offset + 1)
  const day = history[history.length - 1 - offset]
  return day || { date: targetDate, completed: 0, total: 4 }
}

function getDateSleep(offset: number) {
  const history = getSleepHistory(offset + 1)
  return history[history.length - 1 - offset] || { date: formatDate(offset), hours: 0, percent: 0, bedTime: null, wakeTime: null }
}

function getDateCups(offset: number) {
  if (offset === 0)
    return getTodayCups()
  const targetDate = new Date()
  targetDate.setDate(targetDate.getDate() - offset)
  const start = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime()
  const end = start + 24 * 3600 * 1000
  return waterHistory.value.filter(h => h.time >= start && h.time < end).length
}

const viewMeals = computed(() => getDateMeals(dateOffset.value))
const viewSleep = computed(() => getDateSleep(dateOffset.value))
const viewCups = computed(() => getDateCups(dateOffset.value))
const sleepHours = computed(() => viewSleep.value.hours)
const sleepPercent = computed(() => viewSleep.value.percent)

const waterPercent = computed(() => Math.min(100, Math.round(viewCups.value / WATER_DAILY_GOAL * 100)))
const mealPercent = computed(() => Math.round(viewMeals.value.completed / viewMeals.value.total * 100))

const overallPercent = computed(() =>
  Math.round((waterPercent.value * 0.35 + mealPercent.value * 0.35 + sleepPercent.value * 0.3)),
)

const reminderInterval = computed(() => `${getWaterHours()} 小时`)

const showNotePopup = ref(false)
const noteMealType = ref<MealType>('breakfast')
const noteText = ref('')
const bedWakePopup = ref<'bed' | 'wake' | null>(null)

function openNote(type: MealType) {
  noteMealType.value = type
  noteText.value = ''
  showNotePopup.value = true
}
function saveNote() {
  if (dateOffset.value === 0) {
    setMealNote(noteMealType.value, noteText.value)
    uni.showToast({ title: '已保存', icon: 'success' })
  }
  else {
    uni.showToast({ title: '仅可编辑今日', icon: 'none' })
  }
  showNotePopup.value = false
}

function doRecordDrink() {
  if (dateOffset.value !== 0) {
    uni.showToast({ title: '仅可编辑今日', icon: 'none' })
    return
  }
  recordDrink()
  todayCups.value = getTodayCups()
  waterHistory.value = getWaterData().history
  uni.showToast({ title: '+1 杯 💧', icon: 'none' })
}

function doToggleMeal(type: MealType) {
  if (dateOffset.value !== 0) {
    uni.showToast({ title: '仅可编辑今日', icon: 'none' })
    return
  }
  toggleMeal(type)
}

function doBedWake(type: 'bed' | 'wake') {
  if (dateOffset.value !== 0) {
    uni.showToast({ title: '仅可编辑今日', icon: 'none' })
    return
  }
  bedWakePopup.value = type
}
function confirmBedWake() {
  if (!bedWakePopup.value)
    return
  if (bedWakePopup.value === 'bed')
    recordBedTime()
  else
    recordWakeTime()
  bedWakePopup.value = null
  uni.showToast({ title: '打卡成功', icon: 'success' })
}
function customBedWake(ts: number) {
  if (!bedWakePopup.value)
    return
  if (bedWakePopup.value === 'bed')
    recordBedTime(ts)
  else
    recordWakeTime(ts)
  bedWakePopup.value = null
  uni.showToast({ title: '打卡成功', icon: 'success' })
}

function doResetSleep() {
  resetSleepToday()
  refresh()
  uni.showToast({ title: '已重置', icon: 'success' })
}

const weekCups = computed(() => {
  const arr = []
  for (let i = 6; i >= 0; i--)
    arr.push(getDateCups(i))
  return arr
})
const weekSleep = computed(() => {
  const arr = []
  for (let i = 6; i >= 0; i--)
    arr.push(getDateSleep(i).hours)
  return arr
})
const weekMeals = computed(() => {
  const arr = []
  for (let i = 6; i >= 0; i--)
    arr.push(getDateMeals(i).completed)
  return arr
})
const avgCups = computed(() => Math.round(weekCups.value.reduce((a, b) => a + b, 0) / 7 * 10) / 10)
const avgSleep = computed(() => Math.round(weekSleep.value.reduce((a, b) => a + b, 0) / 7 * 10) / 10)
const avgMeals = computed(() => Math.round(weekMeals.value.reduce((a, b) => a + b, 0) / 7 * 10) / 10)

const maxCups = computed(() => Math.max(WATER_DAILY_GOAL, ...weekCups.value))
const maxSleep = computed(() => Math.max(SLEEP_TARGET_DEFAULT, ...weekSleep.value))

const weekLabels = computed(() => {
  const history = getSleepHistory(7)
  const names = ['日', '一', '二', '三', '四', '五', '六']
  return history.map(h => {
    const d = new Date(h.date)
    return names[d.getDay()]
  })
})

function refresh() {
  now.value = new Date()
  todayCups.value = getTodayCups()
  waterHistory.value = getWaterData().history
  currentMealType.value = getCurrentMealType(now.value)
}

let timer: ReturnType<typeof setInterval>
onMounted(() => {
  timer = setInterval(refresh, 10000)
})
onUnmounted(() => {
  clearInterval(timer)
})

const customDateTime = ref('')
function openCustomTime() {
  const d = new Date()
  customDateTime.value = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  // #ifdef H5
  uni.showToast({ title: '当前环境不支持时间选择，使用当前时间', icon: 'none' })
  confirmBedWake()
  // #endif
  // #ifndef H5
  try {
    const ts = new Date(customDateTime.value.replace(' ', 'T')).getTime()
    if (ts > 0)
      customBedWake(ts)
    else
      confirmBedWake()
  }
  catch {
    confirmBedWake()
  }
  // #endif
}
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4 py-6">
      <!-- 日期 Tab -->
      <view class="mb-4 flex gap-2">
        <view
          v-for="tab in (['today', 'yesterday', 'week'] as DateTab[])"
          :key="tab"
          class="flex-1 rounded-2xl py-2.5 text-center text-sm font-medium transition-all active:scale-95 border"
          :class="dateTab === tab
            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white border-white/20 shadow-lg shadow-blue-500/20'
            : 'bg-card text-muted border-card'"
          @click="dateTab = tab"
        >
          {{ tab === 'today' ? '今日' : tab === 'yesterday' ? '昨日' : '近7天' }}
        </view>
      </view>

      <!-- 完成度总览卡 -->
      <view class="relative overflow-hidden rounded-3xl from-blue-500 via-purple-500 to-pink-500 bg-gradient-to-r p-5 shadow-lg">
        <view class="absolute h-32 w-32 rounded-full bg-white opacity-10 -right-10 -top-10" />
        <view class="absolute h-28 w-28 rounded-full bg-white opacity-10 -bottom-12 -left-8" />
        <view class="relative">
          <view class="flex items-center justify-between">
            <text class="text-sm text-white font-bold">{{ isWeekView ? '本周平均达成' : viewDateStr }}</text>
            <text class="text-xs text-white opacity-80">{{ isWeekView ? '总览' : '每日习惯' }}</text>
          </view>
          <view class="mt-4 flex justify-between text-white">
            <view class="flex-1 text-center">
              <view class="text-3xl font-bold">
                {{ isWeekView ? avgCups : waterPercent }}%
              </view>
              <view class="mt-1 text-xs opacity-80">
                喝水
              </view>
            </view>
            <view class="w-px bg-white/20" />
            <view class="flex-1 text-center">
              <view class="text-3xl font-bold">
                {{ isWeekView ? avgMeals : viewMeals.completed }}/{{ isWeekView ? 4 : viewMeals.total }}
              </view>
              <view class="mt-1 text-xs opacity-80">
                餐食
              </view>
            </view>
            <view class="w-px bg-white/20" />
            <view class="flex-1 text-center">
              <view class="text-3xl font-bold">
                {{ isWeekView ? avgSleep : sleepPercent }}%
              </view>
              <view class="mt-1 text-xs opacity-80">
                睡眠
              </view>
            </view>
          </view>
          <view class="mt-4">
            <view class="flex justify-between text-xs text-white/80">
              <text>总达成率</text>
              <text class="font-bold">{{ overallPercent }}%</text>
            </view>
            <view class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
              <view
                class="h-full rounded-full bg-white transition-all duration-500"
                :style="{ width: `${overallPercent}%` }"
              />
            </view>
          </view>
        </view>
      </view>

      <!-- 7天趋势 -->
      <view class="mt-4 rounded-2xl bg-card border border-card p-4">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full from-blue-500 to-purple-500 bg-gradient-to-b" />
          <text class="text-sm font-semibold text-sub">7 天趋势</text>
        </view>
        <view class="space-y-4">
          <!-- 喝水柱状图 -->
          <view>
            <view class="mb-1.5 flex justify-between text-xs">
              <text class="text-muted">💧 喝水（杯）</text>
              <text class="text-sky-500 dark:text-sky-400 font-medium">平均 {{ avgCups }} 杯</text>
            </view>
            <view class="h-20 flex items-end justify-between gap-1">
              <view
                v-for="(v, i) in weekCups"
                :key="`w-${i}`"
                class="flex flex-1 flex-col items-center justify-end gap-1"
              >
                <view
                  class="w-full rounded-t-md from-blue-500 to-cyan-400 bg-gradient-to-t transition-all"
                  :style="{ height: `${maxCups ? (v / maxCups) * 100 : 0}%`, minHeight: v > 0 ? '4px' : '0' }"
                />
                <text class="text-[10px] text-faint">{{ weekLabels[i] }}</text>
              </view>
            </view>
          </view>
          <!-- 睡眠柱状图 -->
          <view>
            <view class="mb-1.5 flex justify-between text-xs">
              <text class="text-muted">🌙 睡眠（小时）</text>
              <text class="text-purple-500 dark:text-purple-400 font-medium">平均 {{ avgSleep }} h</text>
            </view>
            <view class="h-20 flex items-end justify-between gap-1">
              <view
                v-for="(v, i) in weekSleep"
                :key="`s-${i}`"
                class="flex flex-1 flex-col items-center justify-end gap-1"
              >
                <view
                  class="w-full rounded-t-md from-purple-500 to-indigo-400 bg-gradient-to-t transition-all"
                  :style="{ height: `${maxSleep ? (v / maxSleep) * 100 : 0}%`, minHeight: v > 0 ? '4px' : '0' }"
                />
                <text class="text-[10px] text-faint">{{ weekLabels[i] }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 非周视图显示详情 -->
      <template v-if="!isWeekView">
        <!-- 喝水模块 -->
        <view class="mt-4 rounded-2xl bg-card border border-card p-4">
          <view class="mb-3 flex items-center justify-between">
            <view class="flex items-center gap-2">
              <text class="text-xl">💧</text>
              <text class="text-sm font-semibold text-gray-200">今日饮水</text>
            </view>
            <text class="text-xs text-gray-400">目标 {{ WATER_DAILY_GOAL }} 杯</text>
          </view>
          <!-- 8个杯子可视化 -->
          <view class="grid grid-cols-8 gap-1.5">
            <view
              v-for="i in WATER_DAILY_GOAL"
              :key="i"
              class="aspect-square flex items-center justify-center rounded-lg text-xs transition-all"
              :class="i <= viewCups
                ? 'bg-gradient-to-br from-blue-500 to-cyan-400 text-white'
                : 'bg-white/5 text-gray-600 border border-white/5'"
            >
              {{ i <= viewCups ? '✓' : '' }}
            </view>
          </view>
          <!-- 进度条 -->
          <view class="mt-3">
            <view class="mb-1 flex justify-between text-xs">
              <text class="text-gray-400">{{ viewCups }}/{{ WATER_DAILY_GOAL }} 杯</text>
              <text class="text-sky-400 font-medium">{{ waterPercent }}%</text>
            </view>
            <view class="h-2 w-full overflow-hidden rounded-full bg-white/5">
              <view
                class="h-full rounded-full from-blue-500 to-cyan-400 bg-gradient-to-r transition-all duration-500"
                :style="{ width: `${waterPercent}%` }"
              />
            </view>
          </view>
          <view class="mt-3 flex items-center justify-between">
            <text class="text-xs text-gray-500">提醒间隔：{{ reminderInterval }}</text>
            <view
              class="rounded-full from-blue-500 to-cyan-500 bg-gradient-to-r px-4 py-1.5 text-xs text-white font-medium shadow-sm transition-transform active:scale-95"
              @click="doRecordDrink"
            >
              +1 杯
            </view>
          </view>
        </view>

        <!-- 餐食 4 卡 -->
        <view class="mt-4">
          <view class="mb-2.5 flex items-center gap-2 px-1">
            <view class="h-4 w-1 rounded-full from-emerald-500 to-teal-500 bg-gradient-to-b" />
            <text class="text-sm font-semibold text-gray-200">餐食打卡</text>
          </view>
          <view class="space-y-3">
            <view
              v-for="m in MEAL_TYPES"
              :key="m.id"
              class="rounded-2xl bg-[#141b2d] border border-white/5 p-4"
            >
              <view class="flex items-center justify-between">
                <view class="flex items-center gap-2">
                  <text class="text-xl">{{ m.emoji }}</text>
                  <view>
                    <text class="text-sm font-semibold text-gray-200">{{ m.name }}</text>
                    <view class="mt-0.5">
                      <text class="text-[10px] text-gray-500">
                        {{ m.timeRange[0] }} - {{ m.timeRange[1] }}
                      </text>
                    </view>
                  </view>
                </view>
                <view class="flex items-center gap-2">
                  <text class="text-[10px] text-gray-500">7日打卡率</text>
                  <text class="text-sm text-emerald-400 font-bold">
                    {{ Math.round((getMealHistory(7).reduce((s, d) => s + (d.completed >= 2 ? 1 : 0), 0) / 7) * 100) }}%
                  </text>
                </view>
              </view>
              <!-- 模式推荐 -->
              <view class="mt-2 rounded-xl bg-[#0f1623] border border-white/5 p-2.5">
                <view class="mb-1 text-[10px] text-gray-500">
                  💡 推荐
                </view>
                <view class="space-y-0.5">
                  <view
                    v-for="(tip, ti) in mealRec[m.id]"
                    :key="ti"
                    class="text-[11px] text-gray-400 leading-relaxed"
                  >
                    · {{ tip }}
                  </view>
                </view>
              </view>
              <!-- 打卡按钮 + 备注 -->
              <view class="mt-3 flex items-center justify-between gap-2">
                <view
                  class="flex-1 rounded-xl py-2 text-center text-xs font-medium transition-all active:scale-95"
                  :class="viewMeals.completed >= 2 && currentMealType === m.id
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm'
                    : currentMealType === m.id
                      ? 'border border-amber-500/40 bg-amber-500/10 text-amber-400'
                      : 'bg-white/5 text-gray-400 border border-white/5'"
                  @click="doToggleMeal(m.id)"
                >
                  {{ viewMeals.completed >= 2 ? `${m.name} 已打卡 ✓` : '点击打卡' }}
                </view>
                <view
                  class="rounded-xl bg-white/5 border border-white/5 p-2 transition-transform active:scale-95"
                  @click="openNote(m.id)"
                >
                  <wd-icon name="edit" size="14px" color="#6b7280" />
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 睡眠模块 -->
        <view class="mt-4 rounded-2xl bg-[#141b2d] border border-white/5 p-4">
          <view class="mb-3 flex items-center gap-2">
            <text class="text-xl">🌙</text>
            <text class="text-sm font-semibold text-gray-200">睡眠追踪</text>
          </view>
          <!-- 打卡按钮 -->
          <view class="flex gap-3">
            <view
              class="flex-1 rounded-xl py-3 text-center text-sm font-medium transition-all active:scale-95 border"
              :class="viewSleep.bedTime
                ? 'bg-purple-500/15 border-purple-500/30 text-purple-400'
                : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white border-white/20 shadow-sm'"
              @click="doBedWake('bed')"
            >
              <view class="flex flex-col items-center">
                <text>🌙 {{ viewSleep.bedTime ? '已就寝' : '就寝打卡' }}</text>
                <text v-if="viewSleep.bedTime" class="mt-0.5 text-[10px] opacity-80">{{ formatTime(viewSleep.bedTime) }}</text>
              </view>
            </view>
            <view
              class="flex-1 rounded-xl py-3 text-center text-sm font-medium transition-all active:scale-95 border"
              :class="viewSleep.wakeTime
                ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                : 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white border-white/20 shadow-sm'"
              @click="doBedWake('wake')"
            >
              <view class="flex flex-col items-center">
                <text>🌅 {{ viewSleep.wakeTime ? '已起床' : '起床打卡' }}</text>
                <text v-if="viewSleep.wakeTime" class="mt-0.5 text-[10px] opacity-80">{{ formatTime(viewSleep.wakeTime) }}</text>
              </view>
            </view>
          </view>
          <!-- 重置 -->
          <view v-if="viewSleep.bedTime || viewSleep.wakeTime" class="mt-2 text-center">
            <text class="text-xs text-gray-500 transition-colors active:text-gray-400" @click="doResetSleep">
              重新打卡
            </text>
          </view>
          <!-- 时长详情 -->
          <view class="mt-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border border-purple-500/20 p-4">
            <view class="flex items-end justify-between">
              <view>
                <text class="text-[11px] text-gray-500">睡眠时长</text>
                <view class="mt-1 flex items-baseline gap-1">
                  <text class="text-3xl text-purple-400 font-bold">{{ sleepHours }}</text>
                  <text class="text-sm text-gray-500">小时</text>
                  <text class="ml-2 text-xs text-gray-500">/ 目标 {{ SLEEP_TARGET_DEFAULT }}h</text>
                </view>
              </view>
              <view class="text-right">
                <text class="text-[11px] text-gray-500">达成率</text>
                <view class="mt-1 text-2xl text-purple-400 font-bold">
                  {{ sleepPercent }}%
                </view>
              </view>
            </view>
            <view class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/5">
              <view
                class="h-full rounded-full from-purple-500 to-indigo-400 bg-gradient-to-r transition-all duration-500"
                :style="{ width: `${sleepPercent}%` }"
              />
            </view>
            <view class="mt-3 rounded-lg bg-white/5 border border-white/5 p-2.5">
              <view class="text-[11px] text-gray-500">
                💡 最佳睡眠时段提示
              </view>
              <view class="mt-0.5 text-[11px] text-gray-400 leading-relaxed">
                · 建议 22:30 - 23:30 之间就寝，保证 7-9 小时高质量睡眠
              </view>
              <view class="text-[11px] text-gray-400 leading-relaxed">
                · 睡前 1 小时避免手机蓝光，可听白噪音助眠
              </view>
            </view>
          </view>
        </view>
      </template>
    </view>

    <!-- 备注弹窗 -->
    <wd-popup v-model="showNotePopup" position="bottom" :safe-area-inset-bottom="true"
      custom-style="border-top-left-radius: 24px; border-top-right-radius: 24px; background:#141b2d;">
      <view class="p-5">
        <view class="mb-4 flex items-center justify-between">
          <text class="text-base text-white font-bold">
            {{ MEAL_TYPES.find(m => m.id === noteMealType)?.name }} 备注
          </text>
          <view class="rounded-full bg-white/5 p-1.5 active:scale-90" @click="showNotePopup = false">
            <wd-icon name="close" size="14px" color="#9ca3af" />
          </view>
        </view>
        <wd-textarea
          v-model="noteText"
          placeholder="记录这一餐..."
          :maxlength="200"
          :auto-height="true"
          custom-style="background:#0f1623; border-radius:12px; color:#fff;"
        />
        <view class="mt-4 flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showNotePopup = false" custom-style="background:#0f1623; color:#9ca3af;">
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

    <!-- 睡眠打卡弹窗 -->
    <wd-popup v-model="bedWakePopup" position="bottom" :safe-area-inset-bottom="true"
      custom-style="border-top-left-radius: 24px; border-top-right-radius: 24px; background:#141b2d;">
      <view class="p-5">
        <view class="mb-4 flex items-center justify-between">
          <text class="text-base text-white font-bold">
            {{ bedWakePopup === 'bed' ? '🌙 就寝打卡' : '🌅 起床打卡' }}
          </text>
          <view class="rounded-full bg-white/5 p-1.5 active:scale-90" @click="bedWakePopup = null">
            <wd-icon name="close" size="14px" color="#9ca3af" />
          </view>
        </view>
        <view class="space-y-3">
          <view
            class="rounded-xl from-purple-500 to-indigo-500 bg-gradient-to-r py-3.5 text-center text-sm text-white font-medium transition-transform active:scale-95"
            @click="confirmBedWake"
          >
            记录当前时间
          </view>
          <view
            class="rounded-xl bg-white/5 border border-white/5 py-3.5 text-center text-sm text-gray-300 font-medium transition-transform active:scale-95"
            @click="openCustomTime"
          >
            选择其他时间
          </view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>
