<script lang="ts" setup>
import DailyHabitCard from '@/components/DailyHabitCard.vue'
import DiceDigit from '@/components/DiceDigit.vue'
import { useMode } from '@/hooks/useMode'

const { fitnessSubMode, switchFitnessSub } = useMode()

// 子模式 tabs
const subTabs = [
  { id: 'home', name: '居家', icon: '🏠' },
  { id: 'outdoor', name: '室外', icon: '🌳' },
  { id: 'gym', name: '健身房', icon: '🏋️' },
] as const

// ===================== 通用工具 =====================
function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}
function genId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
function pad2(n: number): string {
  return String(n).padStart(2, '0')
}
function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m === 0)
    return `${s}秒`
  return `${m}分${pad2(s)}秒`
}
function formatPace(pace: number): string {
  if (!pace || !Number.isFinite(pace) || pace <= 0)
    return '--'
  const min = Math.floor(pace)
  const sec = Math.round((pace - min) * 60)
  return `${min}'${pad2(sec)}"/km`
}
function formatDateShort(date: string): string {
  if (!date)
    return ''
  return date.slice(5).replace(/-/g, '/')
}

// ===================== 居家健身 =====================
interface HomeRecord {
  id: string
  date: string
  exercise: string
  count: number
  duration: number // seconds
}
const HOME_KEY = 'fitness_home_records'

const homePresets = [
  { name: '俯卧撑', emoji: '💪', type: 'rep' as const },
  { name: '深蹲', emoji: '🦵', type: 'rep' as const },
  { name: '平板支撑', emoji: '🧘', type: 'time' as const },
  { name: '仰卧起坐', emoji: '🏃', type: 'rep' as const },
  { name: '弓步蹲', emoji: '🚶', type: 'rep' as const },
  { name: '开合跳', emoji: '⭐', type: 'rep' as const },
]

const homeRecords = ref<HomeRecord[]>([])
const homePopupShow = ref(false)
const homeCurrentEx = ref<typeof homePresets[number] | null>(null)
const homeTimerMode = ref<'countdown' | 'countup'>('countdown')
const homeTimerTotal = ref(60) // 倒计时总秒数
const homeTimerRemain = ref(60) // 倒计时剩余
const homeTimerElapsed = ref(0) // 正计时已过
const homeTimerRunning = ref(false)
const homeRepCount = ref(0)
const homeHistoryOpen = ref(false)
let homeTimerId: ReturnType<typeof setInterval> | null = null

function openHomeTimer(ex: typeof homePresets[number]) {
  homeCurrentEx.value = ex
  homeTimerMode.value = ex.type === 'time' ? 'countup' : 'countdown'
  homeTimerTotal.value = 60
  homeTimerRemain.value = 60
  homeTimerElapsed.value = 0
  homeTimerRunning.value = false
  homeRepCount.value = 0
  homePopupShow.value = true
  clearHomeTick()
}
function setCountdown(sec: number) {
  homeTimerTotal.value = sec
  homeTimerRemain.value = sec
  homeTimerRunning.value = false
  clearHomeTick()
}
function clearHomeTick() {
  if (homeTimerId !== null) {
    clearInterval(homeTimerId)
    homeTimerId = null
  }
}
function toggleHomeTimer() {
  if (homeTimerRunning.value)
    pauseHomeTimer()
  else startHomeTimer()
}
function startHomeTimer() {
  if (homeTimerMode.value === 'countdown' && homeTimerRemain.value <= 0)
    return
  if (homeTimerMode.value === 'countup' && homeTimerElapsed.value >= 7200)
    return
  homeTimerRunning.value = true
  clearHomeTick()
  homeTimerId = setInterval(() => {
    if (homeTimerMode.value === 'countdown') {
      homeTimerRemain.value--
      if (homeTimerRemain.value <= 0) {
        homeTimerRemain.value = 0
        clearHomeTick()
        homeTimerRunning.value = false
        try {
          uni.vibrateShort?.({ type: 'medium' })
        }
        catch {}
        uni.showToast({ title: '时间到！', icon: 'none' })
      }
    }
    else {
      homeTimerElapsed.value++
    }
  }, 1000)
}
function pauseHomeTimer() {
  homeTimerRunning.value = false
  clearHomeTick()
}
function resetHomeTimer() {
  clearHomeTick()
  homeTimerRunning.value = false
  if (homeTimerMode.value === 'countdown')
    homeTimerRemain.value = homeTimerTotal.value
  else homeTimerElapsed.value = 0
}
function incRep(n: number) {
  homeRepCount.value = Math.max(0, homeRepCount.value + n)
}
function completeHomeExercise() {
  if (!homeCurrentEx.value)
    return
  clearHomeTick()
  homeTimerRunning.value = false
  const ex = homeCurrentEx.value
  const duration = ex.type === 'time'
    ? homeTimerElapsed.value
    : (homeTimerTotal.value - homeTimerRemain.value)
  const count = ex.type === 'time'
    ? Math.max(1, Math.round((duration / 60) * 10) / 10)
    : homeRepCount.value
  if (ex.type === 'rep' && count <= 0) {
    uni.showToast({ title: '请输入完成数量', icon: 'none' })
    return
  }
  homeRecords.value.unshift({
    id: genId(),
    date: todayStr(),
    exercise: ex.name,
    count,
    duration,
  })
  saveHomeRecords()
  homePopupShow.value = false
  uni.showToast({ title: '已记录 ✅', icon: 'none' })
}
function loadHomeRecords() {
  try {
    const v = uni.getStorageSync(HOME_KEY)
    if (v)
      homeRecords.value = JSON.parse(v as string) || []
  }
  catch { homeRecords.value = [] }
}
function saveHomeRecords() {
  uni.setStorageSync(HOME_KEY, JSON.stringify(homeRecords.value))
}
function deleteHomeRecord(id: string) {
  homeRecords.value = homeRecords.value.filter(r => r.id !== id)
  saveHomeRecords()
}

const homeTimerDisplay = computed(() => {
  const t = homeTimerMode.value === 'countdown' ? homeTimerRemain.value : homeTimerElapsed.value
  return `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`
})
const homeTimerMinVal = computed(() => {
  const t = homeTimerMode.value === 'countdown' ? homeTimerRemain.value : homeTimerElapsed.value
  return Math.floor(t / 60)
})
const homeTimerSecVal = computed(() => {
  const t = homeTimerMode.value === 'countdown' ? homeTimerRemain.value : homeTimerElapsed.value
  return t % 60
})
const homeTimerProgress = computed(() => {
  if (homeTimerMode.value !== 'countdown' || homeTimerTotal.value <= 0)
    return 0
  return Math.round((1 - homeTimerRemain.value / homeTimerTotal.value) * 100)
})
const homeTodayRecords = computed(() =>
  homeRecords.value.filter(r => r.date === todayStr()),
)
const homeTodaySummary = computed(() => {
  const list = homeTodayRecords.value
  return {
    count: list.length,
    total: list.reduce((s, r) => s + r.count, 0),
    minutes: Math.round(list.reduce((s, r) => s + r.duration, 0) / 60),
  }
})
const homeHistoryList = computed(() => {
  const today = todayStr()
  const map = new Map<string, { date: string, count: number, sec: number, items: number }>()
  for (const r of homeRecords.value) {
    if (r.date === today)
      continue
    const cur = map.get(r.date) || { date: r.date, count: 0, sec: 0, items: 0 }
    cur.count += r.count
    cur.sec += r.duration
    cur.items += 1
    map.set(r.date, cur)
  }
  return Array.from(map.values())
    .sort((a, b) => a.date < b.date ? 1 : -1)
    .slice(0, 7)
})

// ===================== 室外运动 =====================
interface OutdoorRecord {
  id: string
  date: string
  type: 'run' | 'cycle'
  distance: number
  duration: number
  pace: number
}
const OUTDOOR_KEY = 'fitness_outdoor_records'

const outdoorType = ref<'run' | 'cycle'>('run')
const outdoorRecords = ref<OutdoorRecord[]>([])
const outdoorPopupShow = ref(false)
const outdoorForm = reactive({
  distance: '',
  duration: '',
  date: todayStr(),
})

function openOutdoorPopup() {
  outdoorForm.distance = ''
  outdoorForm.duration = ''
  outdoorForm.date = todayStr()
  outdoorPopupShow.value = true
}
function saveOutdoorRecord() {
  const distance = Number.parseFloat(outdoorForm.distance)
  const duration = Number.parseFloat(outdoorForm.duration)
  if (!distance || distance <= 0) {
    uni.showToast({ title: '请输入有效距离', icon: 'none' })
    return
  }
  if (!duration || duration <= 0) {
    uni.showToast({ title: '请输入有效时长', icon: 'none' })
    return
  }
  outdoorRecords.value.unshift({
    id: genId(),
    date: outdoorForm.date || todayStr(),
    type: outdoorType.value,
    distance: Math.round(distance * 100) / 100,
    duration,
    pace: duration / distance,
  })
  saveOutdoorRecords()
  outdoorPopupShow.value = false
  uni.showToast({ title: '已保存 ✅', icon: 'none' })
}
function loadOutdoorRecords() {
  try {
    const v = uni.getStorageSync(OUTDOOR_KEY)
    if (v)
      outdoorRecords.value = JSON.parse(v as string) || []
  }
  catch { outdoorRecords.value = [] }
}
function saveOutdoorRecords() {
  uni.setStorageSync(OUTDOOR_KEY, JSON.stringify(outdoorRecords.value))
}
function deleteOutdoorRecord(id: string) {
  outdoorRecords.value = outdoorRecords.value.filter(r => r.id !== id)
  saveOutdoorRecords()
}
const outdoorPacePreview = computed(() => {
  const d = Number.parseFloat(outdoorForm.distance)
  const t = Number.parseFloat(outdoorForm.duration)
  if (!d || !t || d <= 0)
    return null
  return t / d
})
const outdoorWeekSummary = computed(() => {
  const now = new Date()
  const day = now.getDay() || 7
  const monday = new Date(now)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(now.getDate() - day + 1)
  const list = outdoorRecords.value.filter(r => new Date(`${r.date}T00:00:00`) >= monday)
  return {
    count: list.length,
    distance: Math.round(list.reduce((s, r) => s + r.distance, 0) * 100) / 100,
    duration: Math.round(list.reduce((s, r) => s + r.duration, 0)),
  }
})

// ===================== 健身房 =====================
interface GymSet { weight: number, reps: number }
interface GymSessionExercise { name: string, emoji: string, sets: GymSet[] }
interface GymSession { id: string, date: string, exercises: GymSessionExercise[] }
const GYM_LOG_KEY = 'gym_log'

const gymPresets = [
  { name: '卧推', emoji: '🏋️' },
  { name: '深蹲', emoji: '🦵' },
  { name: '硬拉', emoji: '💪' },
  { name: '推举', emoji: '🤸' },
  { name: '划船', emoji: '🚣' },
  { name: '引体向上', emoji: '🧗' },
  { name: '弯举', emoji: '💪' },
  { name: '三头下压', emoji: '⚡' },
] as const

const gymSessions = ref<GymSession[]>([])
const gymActive = ref<GymSession | null>(null)
const gymCurrentName = ref('')
const gymCurrentEmoji = ref('💪')
const gymCustomName = ref('')
const gymWeight = ref('')
const gymReps = ref('')

function startGymSession() {
  gymActive.value = { id: genId(), date: todayStr(), exercises: [] }
  gymCurrentName.value = ''
  gymCurrentEmoji.value = '💪'
  uni.showToast({ title: '训练开始 💪', icon: 'none' })
}
function selectGymExercise(p: typeof gymPresets[number]) {
  gymCurrentName.value = p.name
  gymCurrentEmoji.value = p.emoji
}
function addCustomExercise() {
  const n = gymCustomName.value.trim()
  if (!n) {
    uni.showToast({ title: '请输入动作名称', icon: 'none' })
    return
  }
  gymCurrentName.value = n
  gymCurrentEmoji.value = '🏃'
  gymCustomName.value = ''
}
function addGymSet() {
  if (!gymActive.value)
    return
  if (!gymCurrentName.value) {
    uni.showToast({ title: '请先选择动作', icon: 'none' })
    return
  }
  const weight = Number.parseFloat(gymWeight.value) || 0
  const reps = Number.parseInt(gymReps.value) || 0
  if (reps <= 0) {
    uni.showToast({ title: '请输入次数', icon: 'none' })
    return
  }
  let ex = gymActive.value.exercises.find(e => e.name === gymCurrentName.value)
  if (!ex) {
    ex = { name: gymCurrentName.value, emoji: gymCurrentEmoji.value, sets: [] }
    gymActive.value.exercises.push(ex)
  }
  ex.sets.push({ weight, reps })
  gymWeight.value = ''
  gymReps.value = ''
}
function removeSet(exName: string, idx: number) {
  if (!gymActive.value)
    return
  const ex = gymActive.value.exercises.find(e => e.name === exName)
  if (!ex)
    return
  ex.sets.splice(idx, 1)
  if (ex.sets.length === 0) {
    gymActive.value.exercises = gymActive.value.exercises.filter(e => e.name !== exName)
  }
}
function finishGymSession() {
  if (!gymActive.value)
    return
  if (gymActive.value.exercises.length === 0) {
    uni.showToast({ title: '请至少添加一组训练', icon: 'none' })
    return
  }
  gymSessions.value.unshift(gymActive.value)
  saveGymSessions()
  gymActive.value = null
  gymCurrentName.value = ''
  uni.showToast({ title: '训练已保存 ✅', icon: 'none' })
}
function cancelGymSession() {
  gymActive.value = null
  gymCurrentName.value = ''
}
function deleteGymSession(id: string) {
  gymSessions.value = gymSessions.value.filter(s => s.id !== id)
  saveGymSessions()
}
function loadGymSessions() {
  try {
    const v = uni.getStorageSync(GYM_LOG_KEY)
    if (v)
      gymSessions.value = JSON.parse(v as string) || []
  }
  catch { gymSessions.value = [] }
}
function saveGymSessions() {
  uni.setStorageSync(GYM_LOG_KEY, JSON.stringify(gymSessions.value))
}
function sessionVolume(s: GymSession): number {
  let v = 0
  for (const ex of s.exercises) {
    for (const set of ex.sets) v += set.weight * set.reps
  }
  return Math.round(v * 10) / 10
}
function sessionSets(s: GymSession): number {
  return s.exercises.reduce((n, e) => n + e.sets.length, 0)
}
const gymTodaySummary = computed(() => {
  const list = gymSessions.value.filter(s => s.date === todayStr())
  const exNames = new Set<string>()
  let totalSets = 0
  let totalVolume = 0
  for (const s of list) {
    for (const ex of s.exercises) {
      exNames.add(ex.name)
      for (const set of ex.sets) {
        totalSets++
        totalVolume += set.weight * set.reps
      }
    }
  }
  return {
    sessions: list.length,
    exercises: exNames.size,
    totalSets,
    totalVolume: Math.round(totalVolume * 10) / 10,
  }
})
const activeSessionVolume = computed(() =>
  gymActive.value ? sessionVolume(gymActive.value) : 0,
)
const activeSessionSets = computed(() =>
  gymActive.value ? sessionSets(gymActive.value) : 0,
)

// ===================== 生命周期 =====================
onMounted(() => {
  loadHomeRecords()
  loadOutdoorRecords()
  loadGymSessions()
})
onUnmounted(() => {
  clearHomeTick()
})
</script>

<template>
  <view>
    <DailyHabitCard class="mb-4" />
    <!-- 子模式 tab bar -->
    <view class="flex gap-2 animate-fade-in-up">
      <view
        v-for="tab in subTabs"
        :key="tab.id"
        class="flex flex-1 items-center justify-center gap-1 rounded-2xl py-2.5 transition-all duration-300 active:scale-95"
        :class="fitnessSubMode === tab.id
          ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-md'
          : 'bg-white shadow-sm'"
        @click="switchFitnessSub(tab.id)"
      >
        <text class="text-sm">{{ tab.icon }}</text>
        <text
          class="text-sm font-medium"
          :class="fitnessSubMode === tab.id ? 'text-white' : 'text-gray-500'"
        >
          {{ tab.name }}
        </text>
      </view>
    </view>

    <!-- ============ 居家健身 ============ -->
    <view v-if="fitnessSubMode === 'home'" key="home" class="mt-4 animate-fade-in-up">
      <view class="mb-3 flex items-center gap-2">
        <view class="h-4 w-1 rounded-full from-green-500 to-emerald-500 bg-gradient-to-b" />
        <text class="text-base text-gray-800 font-bold">居家训练</text>
      </view>

      <!-- 今日概览 -->
      <view class="rounded-2xl from-green-500 to-emerald-500 bg-gradient-to-br p-4 shadow-sm">
        <view class="flex justify-between text-white">
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ homeTodaySummary.count }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              今日项目
            </view>
          </view>
          <view class="w-px bg-white/20" />
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ homeTodaySummary.total }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              总次数
            </view>
          </view>
          <view class="w-px bg-white/20" />
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ homeTodaySummary.minutes }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              训练分钟
            </view>
          </view>
        </view>
      </view>

      <!-- 训练项目 -->
      <view class="mt-4">
        <view class="mb-2 text-sm text-gray-600 font-medium">
          选择训练项目
        </view>
        <view class="grid grid-cols-2 gap-3">
          <view
            v-for="ex in homePresets"
            :key="ex.name"
            class="rounded-2xl bg-white p-4 shadow-sm active:scale-95"
            @click="openHomeTimer(ex)"
          >
            <view class="flex items-center justify-between">
              <view>
                <view class="text-2xl">
                  {{ ex.emoji }}
                </view>
                <view class="mt-2 text-sm text-gray-800 font-medium">
                  {{ ex.name }}
                </view>
                <view class="mt-1 text-xs text-gray-400">
                  {{ ex.type === 'time' ? '计时挑战' : '次数计数' }}
                </view>
              </view>
              <view class="rounded-full bg-green-50 px-3 py-1.5">
                <text class="text-xs text-green-600 font-medium">开始</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 今日记录 -->
      <view v-if="homeTodayRecords.length" class="mt-4">
        <view class="mb-2 text-sm text-gray-600 font-medium">
          今日记录
        </view>
        <view class="rounded-2xl bg-white p-3 shadow-sm">
          <view
            v-for="(r, idx) in homeTodayRecords"
            :key="r.id"
            class="flex items-center justify-between py-2"
            :class="idx !== homeTodayRecords.length - 1 ? 'border-b border-gray-100' : ''"
          >
            <view class="flex items-center gap-2">
              <text class="text-base">
                {{ homePresets.find(p => p.name === r.exercise)?.emoji || '🏃' }}
              </text>
              <text class="text-sm text-gray-700">{{ r.exercise }}</text>
            </view>
            <view class="flex items-center gap-3">
              <text class="text-xs text-gray-400">{{ formatDuration(r.duration) }}</text>
              <text class="text-sm text-green-600 font-bold">
                {{ r.count }}{{ r.exercise === '平板支撑' ? '分' : '次' }}
              </text>
              <view @click.stop="deleteHomeRecord(r.id)">
                <wd-icon name="delete" size="16px" color="#d1d5db" />
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 历史 -->
      <view v-if="homeHistoryList.length" class="mt-4">
        <view
          class="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm"
          @click="homeHistoryOpen = !homeHistoryOpen"
        >
          <view class="flex items-center gap-2">
            <text class="text-base">📅</text>
            <text class="text-sm text-gray-700 font-medium">最近 7 天历史</text>
          </view>
          <text class="text-xs text-gray-400">{{ homeHistoryOpen ? '收起' : '展开' }}</text>
        </view>
        <view v-if="homeHistoryOpen" class="mt-2 space-y-2">
          <view
            v-for="h in homeHistoryList"
            :key="h.date"
            class="flex items-center justify-between rounded-xl bg-white px-4 py-2.5 shadow-sm"
          >
            <text class="text-sm text-gray-600">{{ formatDateShort(h.date) }}</text>
            <view class="flex gap-4 text-xs text-gray-500">
              <text>{{ h.items }}项</text>
              <text>{{ h.count }}次</text>
              <text>{{ Math.round(h.sec / 60) }}分</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!homeRecords.length" class="mt-6 flex flex-col items-center py-8">
        <text class="text-4xl">🏃</text>
        <text class="mt-3 text-sm text-gray-400">还没有训练记录，选择项目开始吧</text>
      </view>
    </view>

    <!-- 居家计时器 popup -->
    <wd-popup v-model="homePopupShow" position="bottom" :safe-area-inset-bottom="true">
      <view v-if="homeCurrentEx" class="px-5 pb-6 pt-4">
        <view class="mb-4 flex items-center justify-between">
          <view class="flex items-center gap-2">
            <text class="text-2xl">{{ homeCurrentEx.emoji }}</text>
            <text class="text-base text-gray-800 font-bold">{{ homeCurrentEx.name }}</text>
          </view>
          <view @click="homePopupShow = false">
            <wd-icon name="close" size="20px" color="#9ca3af" />
          </view>
        </view>

        <!-- 倒计时时长选择 -->
        <view v-if="homeTimerMode === 'countdown'" class="mb-4 flex gap-2">
          <view
            v-for="sec in [30, 60, 90, 120]"
            :key="sec"
            class="flex-1 rounded-xl py-2 text-center text-sm transition-all"
            :class="homeTimerTotal === sec
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow'
              : 'bg-gray-100 text-gray-600'"
            @click="setCountdown(sec)"
          >
            {{ sec }}s
          </view>
        </view>

        <!-- 计时器显示 -->
        <view class="flex flex-col items-center py-4">
          <view class="relative h-48 w-48 flex items-center justify-center">
            <view class="absolute inset-0 border-8 border-gray-100 rounded-full" />
            <view
              v-if="homeTimerMode === 'countdown'"
              class="absolute inset-0 border-8 border-transparent rounded-full transition-transform duration-1000 ease-linear"
              :style="{
                borderTopColor: '#10b981',
                borderRightColor: '#10b981',
                transform: `rotate(${homeTimerProgress * 3.6}deg)`,
              }"
            />
            <view class="relative z-10 text-center">
              <view class="flex items-center justify-center">
                <DiceDigit class="text-5xl text-gray-800 font-bold" :value="homeTimerMinVal" />
                <text class="text-5xl text-gray-800 font-bold font-mono">:</text>
                <DiceDigit class="text-5xl text-gray-800 font-bold" :value="homeTimerSecVal" />
              </view>
              <view class="mt-1 text-xs text-gray-400">
                {{ homeTimerRunning
                  ? '进行中'
                  : (homeTimerMode === 'countdown' && homeTimerRemain === 0 ? '已结束' : '已暂停') }}
              </view>
            </view>
          </view>
        </view>

        <!-- 控制按钮 -->
        <view class="mb-4 flex justify-center gap-3">
          <view
            class="flex-1 rounded-xl py-3 text-center transition-all active:scale-95"
            :class="homeTimerRunning ? 'bg-orange-50' : 'bg-gradient-to-r from-green-500 to-emerald-500'"
            @click="toggleHomeTimer"
          >
            <text
              class="text-sm font-medium"
              :class="homeTimerRunning ? 'text-orange-600' : 'text-white'"
            >
              {{ homeTimerRunning ? '暂停' : '开始' }}
            </text>
          </view>
          <view
            class="flex-1 rounded-xl bg-gray-100 py-3 text-center active:scale-95"
            @click="resetHomeTimer"
          >
            <text class="text-sm text-gray-600 font-medium">重置</text>
          </view>
        </view>

        <!-- 次数输入 (rep 模式) -->
        <view v-if="homeTimerMode === 'countdown' && homeCurrentEx.type === 'rep'" class="rounded-2xl bg-gray-50 p-4">
          <view class="mb-2 text-xs text-gray-500">
            完成次数
          </view>
          <view class="flex items-center justify-between">
            <view
              class="h-10 w-10 flex items-center justify-center rounded-full bg-white text-2xl text-gray-600 shadow-sm active:scale-95"
              @click="incRep(-5)"
            >
              -
            </view>
            <view class="text-4xl text-green-600 font-bold">
              {{ homeRepCount }}
            </view>
            <view
              class="h-10 w-10 flex items-center justify-center rounded-full bg-white text-2xl text-gray-600 shadow-sm active:scale-95"
              @click="incRep(5)"
            >
              +
            </view>
          </view>
          <view class="mt-3 flex justify-center gap-2">
            <view class="rounded-full bg-white px-3 py-1 text-xs text-gray-500 shadow-sm" @click="incRep(1)">
              +1
            </view>
            <view class="rounded-full bg-white px-3 py-1 text-xs text-gray-500 shadow-sm" @click="incRep(10)">
              +10
            </view>
            <view class="rounded-full bg-white px-3 py-1 text-xs text-gray-500 shadow-sm" @click="homeRepCount = 0">
              归零
            </view>
          </view>
        </view>

        <view class="mt-4">
          <wd-button type="success" block @click="completeHomeExercise">
            完成训练并记录
          </wd-button>
        </view>
      </view>
    </wd-popup>

    <!-- ============ 室外运动 ============ -->
    <view v-if="fitnessSubMode === 'outdoor'" key="outdoor" class="mt-4 animate-fade-in-up">
      <view class="mb-3 flex items-center justify-between">
        <view class="flex items-center gap-2">
          <view class="h-4 w-1 rounded-full from-green-500 to-emerald-500 bg-gradient-to-b" />
          <text class="text-base text-gray-800 font-bold">室外运动</text>
        </view>
        <view
          class="rounded-full from-green-500 to-emerald-500 bg-gradient-to-r px-3 py-1.5 active:scale-95"
          @click="openOutdoorPopup"
        >
          <text class="text-xs text-white font-medium">+ 新建记录</text>
        </view>
      </view>

      <!-- 运动类型切换 -->
      <view class="mb-4 flex gap-2">
        <view
          class="flex flex-1 items-center justify-center gap-1 rounded-xl py-2.5 transition-all active:scale-95"
          :class="outdoorType === 'run' ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow' : 'bg-white shadow-sm'"
          @click="outdoorType = 'run'"
        >
          <text>🏃</text>
          <text
            class="text-sm font-medium"
            :class="outdoorType === 'run' ? 'text-white' : 'text-gray-500'"
          >
            跑步
          </text>
        </view>
        <view
          class="flex flex-1 items-center justify-center gap-1 rounded-xl py-2.5 transition-all active:scale-95"
          :class="outdoorType === 'cycle' ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow' : 'bg-white shadow-sm'"
          @click="outdoorType = 'cycle'"
        >
          <text>🚴</text>
          <text
            class="text-sm font-medium"
            :class="outdoorType === 'cycle' ? 'text-white' : 'text-gray-500'"
          >
            骑行
          </text>
        </view>
      </view>

      <!-- 本周汇总 -->
      <view class="rounded-2xl from-green-500 to-emerald-500 bg-gradient-to-br p-4 shadow-sm">
        <view class="mb-2 text-xs text-white opacity-80">
          本周汇总
        </view>
        <view class="flex justify-between text-white">
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ outdoorWeekSummary.count }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              次数
            </view>
          </view>
          <view class="w-px bg-white/20" />
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ outdoorWeekSummary.distance }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              公里
            </view>
          </view>
          <view class="w-px bg-white/20" />
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ outdoorWeekSummary.duration }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              分钟
            </view>
          </view>
        </view>
      </view>

      <!-- 记录列表 -->
      <view v-if="outdoorRecords.length" class="mt-4">
        <view class="mb-2 text-sm text-gray-600 font-medium">
          运动记录
        </view>
        <view class="space-y-2">
          <view
            v-for="r in outdoorRecords"
            :key="r.id"
            class="rounded-2xl bg-white p-4 shadow-sm"
          >
            <view class="flex items-start justify-between">
              <view class="flex items-center gap-3">
                <view class="h-10 w-10 flex items-center justify-center rounded-full bg-green-50">
                  <text class="text-xl">{{ r.type === 'run' ? '🏃' : '🚴' }}</text>
                </view>
                <view>
                  <view class="text-sm text-gray-800 font-medium">
                    {{ r.type === 'run' ? '跑步' : '骑行' }} · {{ r.distance }} km
                  </view>
                  <view class="mt-0.5 text-xs text-gray-400">
                    {{ r.date }} · {{ r.duration }}分钟
                  </view>
                </view>
              </view>
              <view class="text-right">
                <view class="text-sm text-green-600 font-bold">
                  {{ formatPace(r.pace) }}
                </view>
                <view class="mt-0.5 text-xs text-gray-400">
                  配速
                </view>
              </view>
            </view>
            <view class="mt-3 flex justify-end">
              <view
                class="rounded-full bg-red-50 px-3 py-1 text-xs text-red-500 active:scale-95"
                @click="deleteOutdoorRecord(r.id)"
              >
                删除
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="mt-6 flex flex-col items-center py-8">
        <text class="text-4xl">🗺️</text>
        <text class="mt-3 text-sm text-gray-400">还没有运动记录，新建一条吧</text>
      </view>
    </view>

    <!-- 室外新建记录 popup -->
    <wd-popup v-model="outdoorPopupShow" position="bottom" :safe-area-inset-bottom="true">
      <view class="px-5 pb-6 pt-4">
        <view class="mb-4 flex items-center justify-between">
          <text class="text-base text-gray-800 font-bold">
            新建{{ outdoorType === 'run' ? '跑步' : '骑行' }}记录
          </text>
          <view @click="outdoorPopupShow = false">
            <wd-icon name="close" size="20px" color="#9ca3af" />
          </view>
        </view>

        <view class="space-y-3">
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-2 text-xs text-gray-500">
              距离 (km)
            </view>
            <wd-input
              v-model="outdoorForm.distance"
              type="number"
              placeholder="例如 5.2"
              no-border
            />
          </view>
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-2 text-xs text-gray-500">
              时长 (分钟)
            </view>
            <wd-input
              v-model="outdoorForm.duration"
              type="number"
              placeholder="例如 30"
              no-border
            />
          </view>

          <!-- 实时配速 -->
          <view class="rounded-2xl from-green-50 to-emerald-50 bg-gradient-to-br p-4">
            <view class="flex items-center justify-between">
              <text class="text-sm text-gray-600">实时配速</text>
              <text class="text-lg text-green-600 font-bold font-mono">
                {{ outdoorPacePreview ? formatPace(outdoorPacePreview) : '--' }}
              </text>
            </view>
          </view>

          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-2 text-xs text-gray-500">
              日期
            </view>
            <wd-input
              v-model="outdoorForm.date"
              placeholder="YYYY-MM-DD"
              no-border
            />
          </view>
        </view>

        <view class="mt-5">
          <wd-button type="success" block @click="saveOutdoorRecord">
            保存记录
          </wd-button>
        </view>
      </view>
    </wd-popup>

    <!-- ============ 健身房 ============ -->
    <view v-if="fitnessSubMode === 'gym'" key="gym" class="mt-4 animate-fade-in-up">
      <view class="mb-3 flex items-center justify-between">
        <view class="flex items-center gap-2">
          <view class="h-4 w-1 rounded-full from-green-500 to-emerald-500 bg-gradient-to-b" />
          <text class="text-base text-gray-800 font-bold">健身房训练</text>
        </view>
        <view
          v-if="!gymActive"
          class="rounded-full from-green-500 to-emerald-500 bg-gradient-to-r px-3 py-1.5 active:scale-95"
          @click="startGymSession"
        >
          <text class="text-xs text-white font-medium">开始训练</text>
        </view>
        <view
          v-else
          class="rounded-full bg-orange-50 px-3 py-1.5 active:scale-95"
          @click="cancelGymSession"
        >
          <text class="text-xs text-orange-600 font-medium">放弃</text>
        </view>
      </view>

      <!-- 今日概览 -->
      <view class="rounded-2xl from-green-500 to-emerald-500 bg-gradient-to-br p-4 shadow-sm">
        <view class="mb-2 text-xs text-white opacity-80">
          今日训练
        </view>
        <view class="flex justify-between text-white">
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ gymTodaySummary.sessions }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              训练次数
            </view>
          </view>
          <view class="w-px bg-white/20" />
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ gymTodaySummary.exercises }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              动作种类
            </view>
          </view>
          <view class="w-px bg-white/20" />
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ gymTodaySummary.totalSets }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              总组数
            </view>
          </view>
          <view class="w-px bg-white/20" />
          <view class="flex-1 text-center">
            <view class="text-2xl font-bold">
              {{ gymTodaySummary.totalVolume }}
            </view>
            <view class="mt-1 text-xs opacity-80">
              总容量(kg)
            </view>
          </view>
        </view>
      </view>

      <!-- 训练进行中 -->
      <view v-if="gymActive" class="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <view class="flex items-center justify-between">
          <view class="flex items-center gap-2">
            <view class="h-2 w-2 rounded-full bg-green-500 animate-breathe" />
            <text class="text-sm text-gray-700 font-bold">训练中</text>
          </view>
          <view class="text-xs text-gray-400">
            {{ gymActive.exercises.length }}动作 · {{ activeSessionSets }}组 · {{ activeSessionVolume }}kg
          </view>
        </view>

        <!-- 动作选择 -->
        <view class="mt-4">
          <view class="mb-2 text-xs text-gray-500">
            选择动作
          </view>
          <view class="flex flex-wrap gap-2">
            <view
              v-for="p in gymPresets"
              :key="p.name"
              class="rounded-full px-3 py-1.5 text-xs transition-all active:scale-95"
              :class="gymCurrentName === p.name
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                : 'bg-gray-100 text-gray-600'"
              @click="selectGymExercise(p)"
            >
              {{ p.emoji }} {{ p.name }}
            </view>
          </view>

          <!-- 自定义动作 -->
          <view class="mt-3 flex gap-2">
            <view class="flex-1 rounded-xl bg-gray-50 px-3 py-2">
              <input
                v-model="gymCustomName"
                class="text-sm text-gray-700"
                placeholder="自定义动作名称"
                confirm-type="done"
                @confirm="addCustomExercise"
              >
            </view>
            <view
              class="rounded-xl bg-gray-100 px-3 py-2 active:scale-95"
              @click="addCustomExercise"
            >
              <text class="text-xs text-gray-600">添加</text>
            </view>
          </view>
        </view>

        <!-- 当前动作 -->
        <view v-if="gymCurrentName" class="mt-4 rounded-xl bg-green-50 p-3">
          <view class="text-sm text-green-700 font-medium">
            {{ gymCurrentEmoji }} {{ gymCurrentName }}
          </view>
        </view>

        <!-- 添加组 -->
        <view class="mt-3 flex gap-2">
          <view class="flex-1 rounded-xl bg-gray-50 px-3 py-2">
            <input
              v-model="gymWeight"
              type="number"
              class="text-sm text-gray-700"
              placeholder="重量 kg"
            >
          </view>
          <view class="flex-1 rounded-xl bg-gray-50 px-3 py-2">
            <input
              v-model="gymReps"
              type="number"
              class="text-sm text-gray-700"
              placeholder="次数"
            >
          </view>
          <view
            class="rounded-xl from-green-500 to-emerald-500 bg-gradient-to-r px-4 py-2 active:scale-95"
            @click="addGymSet"
          >
            <text class="text-xs text-white font-medium">添加一组</text>
          </view>
        </view>

        <!-- 已添加训练 -->
        <view v-if="gymActive.exercises.length" class="mt-4 space-y-3">
          <view
            v-for="ex in gymActive.exercises"
            :key="ex.name"
            class="rounded-xl bg-gray-50 p-3"
          >
            <view class="mb-2 flex items-center justify-between">
              <text class="text-sm text-gray-700 font-medium">{{ ex.emoji }} {{ ex.name }}</text>
              <text class="text-xs text-gray-400">{{ ex.sets.length }}组</text>
            </view>
            <view class="space-y-1">
              <view
                v-for="(set, idx) in ex.sets"
                :key="idx"
                class="flex items-center justify-between rounded-lg bg-white px-3 py-1.5"
              >
                <view class="flex items-center gap-2">
                  <view class="h-5 w-5 flex items-center justify-center rounded-full bg-green-100 text-xs text-green-600 font-bold">
                    {{ idx + 1 }}
                  </view>
                  <text class="text-xs text-gray-600">{{ set.weight }}kg × {{ set.reps }}次</text>
                </view>
                <view
                  class="text-xs text-gray-400 active:scale-95"
                  @click="removeSet(ex.name, idx)"
                >
                  删除
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="mt-4">
          <wd-button type="success" block @click="finishGymSession">
            完成训练
          </wd-button>
        </view>
      </view>

      <!-- 历史训练 -->
      <view v-if="gymSessions.length" class="mt-4">
        <view class="mb-2 text-sm text-gray-600 font-medium">
          训练历史
        </view>
        <view class="space-y-2">
          <view
            v-for="s in gymSessions"
            :key="s.id"
            class="rounded-2xl bg-white p-4 shadow-sm"
          >
            <view class="flex items-start justify-between">
              <view>
                <view class="text-sm text-gray-800 font-medium">
                  {{ s.date }}
                </view>
                <view class="mt-0.5 text-xs text-gray-400">
                  {{ s.exercises.length }}个动作 · {{ sessionSets(s) }}组
                </view>
              </view>
              <view class="text-right">
                <view class="text-sm text-green-600 font-bold">
                  {{ sessionVolume(s) }} kg
                </view>
                <view class="mt-0.5 text-xs text-gray-400">
                  总容量
                </view>
              </view>
            </view>
            <view class="mt-2 flex flex-wrap gap-1">
              <text
                v-for="ex in s.exercises"
                :key="ex.name"
                class="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500"
              >
                {{ ex.emoji }} {{ ex.name }}
              </text>
            </view>
            <view class="mt-2 flex justify-end">
              <view
                class="rounded-full bg-red-50 px-3 py-1 text-xs text-red-500 active:scale-95"
                @click="deleteGymSession(s.id)"
              >
                删除
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!gymActive && !gymSessions.length" class="mt-6 flex flex-col items-center py-8">
        <text class="text-4xl">🏋️</text>
        <text class="mt-3 text-sm text-gray-400">点击"开始训练"记录你的训练吧</text>
      </view>
    </view>
  </view>
</template>
