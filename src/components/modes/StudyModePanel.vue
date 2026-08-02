<script lang="ts" setup>
import DailyHabitCard from '@/components/DailyHabitCard.vue'
import DiceDigit from '@/components/DiceDigit.vue'
// 学习模式面板：知识分类 + 番茄计时 + 进度统计 + 目标管理

interface Category {
  id: string
  name: string
  color: string
  emoji: string
}

interface StudyRecord {
  id: string
  categoryId: string
  date: string
  duration: number
  createdAt?: number
}

const STORAGE_CATEGORIES = 'study_categories'
const STORAGE_RECORDS = 'study_records'
const STORAGE_GOAL = 'study_goal'

const PRESET_CATEGORIES: Category[] = [
  { id: 'fe', name: '前端', color: '#3b82f6', emoji: '🌐' },
  { id: 'be', name: '后端', color: '#10b981', emoji: '⚙️' },
  { id: 'algo', name: '算法', color: '#f59e0b', emoji: '🧮' },
  { id: 'eng', name: '英语', color: '#ef4444', emoji: '📖' },
  { id: 'other', name: '其他', color: '#8b5cf6', emoji: '📝' },
]

const presetDurations = [15, 25, 45, 60]
const goalPresets = [30, 60, 90, 120, 180, 240, 360]
const emojiPresets = ['🌐', '⚙️', '🧮', '📖', '📝', '💻', '🎨', '📊', '🎯', '🔬', '🎵', '🌱', '💡', '📚', '🧠', '🚀']
const colorPresets = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1']

const categories = ref<Category[]>([])
const records = ref<StudyRecord[]>([])
const goal = ref<number>(120)

const selectedCategoryId = ref<string>('')
const totalTimerSeconds = ref<number>(25 * 60)
const timerSeconds = ref<number>(25 * 60)
const elapsedSeconds = ref<number>(0)
const isRunning = ref<boolean>(false)
const showCelebration = ref<boolean>(false)

const showGoalPopup = ref<boolean>(false)
const goalInputStr = ref<string>('120')
const showCategoryPopup = ref<boolean>(false)
const newCategoryName = ref<string>('')
const newCategoryEmoji = ref<string>('💡')
const newCategoryColor = ref<string>(colorPresets[0])

let timerId: ReturnType<typeof setInterval> | null = null

// ---------- helpers ----------
function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function formatDuration(minutes: number): string {
  if (minutes >= 60)
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
  return `${minutes}m`
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function getCategoryById(id: string): Category | undefined {
  return categories.value.find(c => c.id === id)
}

// ---------- storage ----------
function saveCategories() {
  uni.setStorageSync(STORAGE_CATEGORIES, JSON.stringify(categories.value))
}

function saveRecords() {
  uni.setStorageSync(STORAGE_RECORDS, JSON.stringify(records.value))
}

function saveGoalStorage() {
  uni.setStorageSync(STORAGE_GOAL, JSON.stringify(goal.value))
}

function loadData() {
  const cats = uni.getStorageSync(STORAGE_CATEGORIES)
  if (cats) {
    try {
      const parsed = JSON.parse(cats as string)
      categories.value = Array.isArray(parsed) && parsed.length > 0 ? parsed : [...PRESET_CATEGORIES]
    }
    catch {
      categories.value = [...PRESET_CATEGORIES]
    }
  }
  else {
    categories.value = [...PRESET_CATEGORIES]
    saveCategories()
  }

  const recs = uni.getStorageSync(STORAGE_RECORDS)
  if (recs) {
    try {
      const parsed = JSON.parse(recs as string)
      records.value = Array.isArray(parsed) ? parsed : []
    }
    catch {
      records.value = []
    }
  }

  const g = uni.getStorageSync(STORAGE_GOAL)
  if (g) {
    try {
      const parsed = Number(JSON.parse(g as string))
      goal.value = Number.isFinite(parsed) && parsed > 0 ? parsed : 120
    }
    catch {
      goal.value = 120
    }
  }
  else {
    goal.value = 120
  }

  if (categories.value.length > 0 && !selectedCategoryId.value)
    selectedCategoryId.value = categories.value[0].id
}

// ---------- computed ----------
const selectedCategory = computed(() => getCategoryById(selectedCategoryId.value))

const timerDisplay = computed(() => {
  const m = Math.floor(timerSeconds.value / 60)
  const s = timerSeconds.value % 60
  return `${pad(m)}:${pad(s)}`
})

const timerMinutesVal = computed(() => Math.floor(timerSeconds.value / 60))
const timerSecVal = computed(() => timerSeconds.value % 60)

const elapsedDisplay = computed(() => {
  const m = Math.floor(elapsedSeconds.value / 60)
  const s = elapsedSeconds.value % 60
  return `${pad(m)}:${pad(s)}`
})

const todayRecords = computed(() => records.value.filter(r => r.date === todayStr()))

const todayTotalMinutes = computed(() => todayRecords.value.reduce((sum, r) => sum + r.duration, 0))

const todayPercent = computed(() => {
  if (goal.value <= 0)
    return 0
  return Math.min(100, Math.round(todayTotalMinutes.value / goal.value * 100))
})

const goalReached = computed(() => todayTotalMinutes.value >= goal.value)

function categoryTotalMinutes(catId: string): number {
  return records.value.filter(r => r.categoryId === catId).reduce((sum, r) => sum + r.duration, 0)
}

function categoryTodayMinutes(catId: string): number {
  return records.value
    .filter(r => r.categoryId === catId && r.date === todayStr())
    .reduce((sum, r) => sum + r.duration, 0)
}

function categoryTodayPercent(catId: string): number {
  if (goal.value <= 0)
    return 0
  return Math.min(100, Math.round(categoryTodayMinutes(catId) / goal.value * 100))
}

// ---------- timer ----------
function startInterval() {
  if (timerId)
    return
  timerId = setInterval(() => {
    timerSeconds.value--
    elapsedSeconds.value++
    if (timerSeconds.value <= 0)
      autoComplete()
  }, 1000)
}

function stopInterval() {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
}

function addRecord(categoryId: string, duration: number) {
  const record: StudyRecord = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    categoryId,
    date: todayStr(),
    duration,
    createdAt: Date.now(),
  }
  records.value.unshift(record)
  saveRecords()
}

function autoComplete() {
  stopInterval()
  isRunning.value = false
  const minutes = Math.round(elapsedSeconds.value / 60)
  if (minutes > 0) {
    addRecord(selectedCategoryId.value, minutes)
    uni.showToast({ title: `学习完成! +${minutes}分钟`, icon: 'none' })
    showCelebration.value = true
    setTimeout(() => {
      showCelebration.value = false
    }, 2500)
  }
  timerSeconds.value = totalTimerSeconds.value
  elapsedSeconds.value = 0
}

function selectCategory(id: string) {
  if (isRunning.value) {
    uni.showToast({ title: '计时中无法切换分类', icon: 'none' })
    return
  }
  selectedCategoryId.value = id
}

function setPresetDuration(minutes: number) {
  if (isRunning.value) {
    uni.showToast({ title: '计时中无法修改时长', icon: 'none' })
    return
  }
  totalTimerSeconds.value = minutes * 60
  timerSeconds.value = minutes * 60
  elapsedSeconds.value = 0
}

function toggleTimer() {
  if (!selectedCategoryId.value) {
    uni.showToast({ title: '请先选择分类', icon: 'none' })
    return
  }
  if (timerSeconds.value <= 0) {
    timerSeconds.value = totalTimerSeconds.value
    elapsedSeconds.value = 0
  }
  isRunning.value = !isRunning.value
  if (isRunning.value)
    startInterval()
  else
    stopInterval()
}

function resetTimer() {
  stopInterval()
  isRunning.value = false
  timerSeconds.value = totalTimerSeconds.value
  elapsedSeconds.value = 0
}

function completeTimer() {
  if (elapsedSeconds.value === 0) {
    uni.showToast({ title: '还未开始计时', icon: 'none' })
    return
  }
  stopInterval()
  isRunning.value = false
  const minutes = Math.round(elapsedSeconds.value / 60)
  if (minutes > 0) {
    addRecord(selectedCategoryId.value, minutes)
    uni.showToast({ title: `已记录 +${minutes}分钟`, icon: 'success' })
  }
  else {
    uni.showToast({ title: '学习时间太短，未记录', icon: 'none' })
  }
  timerSeconds.value = totalTimerSeconds.value
  elapsedSeconds.value = 0
}

function startTimerForCategory(id: string) {
  if (isRunning.value) {
    uni.showToast({ title: '请先完成当前计时', icon: 'none' })
    return
  }
  selectedCategoryId.value = id
  const cat = getCategoryById(id)
  uni.showToast({ title: `已选择 ${cat?.name || ''}，点击开始计时`, icon: 'none' })
}

// ---------- goal ----------
function openGoalPopup() {
  goalInputStr.value = String(goal.value)
  showGoalPopup.value = true
}

function saveGoal() {
  const val = Number(goalInputStr.value)
  if (!Number.isFinite(val) || val < 1) {
    uni.showToast({ title: '请输入有效分钟数', icon: 'none' })
    return
  }
  goal.value = Math.round(val)
  saveGoalStorage()
  showGoalPopup.value = false
  uni.showToast({ title: '目标已保存', icon: 'success' })
}

// ---------- category ----------
function openCategoryPopup() {
  newCategoryName.value = ''
  newCategoryEmoji.value = '💡'
  newCategoryColor.value = colorPresets[0]
  showCategoryPopup.value = true
}

function addCategory() {
  const name = newCategoryName.value.trim()
  if (!name) {
    uni.showToast({ title: '请输入分类名称', icon: 'none' })
    return
  }
  const newCat: Category = {
    id: `cat_${Date.now()}`,
    name,
    color: newCategoryColor.value,
    emoji: newCategoryEmoji.value,
  }
  categories.value.push(newCat)
  saveCategories()
  showCategoryPopup.value = false
  uni.showToast({ title: '已添加分类', icon: 'success' })
}

onMounted(() => {
  loadData()
})

onUnmounted(() => {
  stopInterval()
})
</script>

<template>
  <view>
    <DailyHabitCard class="mb-4" />
    <!-- Section 1: 今日学习总览 -->
    <view
      class="relative overflow-hidden rounded-3xl from-purple-500 to-pink-500 bg-gradient-to-br shadow-lg animate-fade-in-up"
    >
      <view class="absolute h-32 w-32 rounded-full bg-white opacity-10 -right-10 -top-10" />
      <view class="absolute h-28 w-28 rounded-full bg-white opacity-10 -bottom-12 -left-8" />
      <view class="relative px-6 py-6">
        <view class="flex items-center justify-between">
          <text class="text-base text-white font-bold">今日学习总览</text>
          <view class="rounded-full bg-white/20 px-2 py-1 active:scale-95" @click="openGoalPopup">
            <wd-icon name="setting" size="16px" color="#fff" />
          </view>
        </view>

        <view class="mt-4 flex items-center gap-4">
          <!-- 自定义环形进度 -->
          <view
            class="relative h-24 w-24 flex items-center justify-center rounded-full"
            :style="{ background: `conic-gradient(#ffffff ${todayPercent * 3.6}deg, rgba(255,255,255,0.25) ${todayPercent * 3.6}deg)` }"
          >
            <view class="absolute inset-2 flex flex-col items-center justify-center rounded-full from-purple-500 to-pink-500 bg-gradient-to-br">
              <text class="text-xl text-white font-bold">{{ todayPercent }}%</text>
              <text class="text-[10px] text-white opacity-80">达成</text>
            </view>
          </view>

          <view class="flex-1">
            <view class="flex items-baseline gap-1">
              <text class="text-4xl text-white font-bold">{{ todayTotalMinutes }}</text>
              <text class="text-sm text-white opacity-80">分钟</text>
            </view>
            <text class="mt-1 text-xs text-white opacity-80">目标 {{ goal }} 分钟</text>
            <view class="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
              <view
                class="h-full rounded-full bg-white transition-all duration-500"
                :style="{ width: `${todayPercent}%` }"
              />
            </view>
            <view v-if="goalReached" class="mt-2 text-xs text-white font-bold animate-breathe">
              🎉 今日目标已达成!
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- Section 2: 学习计时器 -->
    <view
      id="study-timer"
      class="mt-4 rounded-3xl bg-white p-5 shadow-sm animate-fade-in-up"
      :class="{ 'animate-breathe': isRunning }"
    >
      <view class="flex items-center justify-between">
        <text class="text-base text-gray-700 font-bold">学习计时器</text>
        <view
          v-if="selectedCategory"
          class="rounded-full px-3 py-1"
          :style="{ backgroundColor: `${selectedCategory.color}20` }"
        >
          <text class="text-xs" :style="{ color: selectedCategory.color }">
            {{ selectedCategory.emoji }} {{ selectedCategory.name }}
          </text>
        </view>
      </view>

      <!-- 分类选择 pills -->
      <view class="mt-3 overflow-x-auto">
        <view class="flex gap-2 whitespace-nowrap">
          <view
            v-for="cat in categories"
            :key="cat.id"
            class="shrink-0 rounded-full px-3 py-1.5 text-xs transition-all active:scale-95"
            :style="selectedCategoryId === cat.id
              ? { backgroundColor: cat.color }
              : { backgroundColor: '#f3f4f6' }"
            @click="selectCategory(cat.id)"
          >
            <text :style="{ color: selectedCategoryId === cat.id ? '#fff' : '#6b7280' }">
              {{ cat.emoji }} {{ cat.name }}
            </text>
          </view>
        </view>
      </view>

      <!-- 倒计时显示 -->
      <view class="mt-5 flex flex-col items-center">
        <view class="flex items-center">
          <DiceDigit
            class="text-6xl font-bold"
            :class="isRunning ? 'text-purple-500' : 'text-gray-800'"
            :value="timerMinutesVal"
          />
          <text
            class="text-6xl font-bold font-mono"
            :class="isRunning ? 'text-purple-500' : 'text-gray-800'"
          >:</text>
          <DiceDigit
            class="text-6xl font-bold"
            :class="isRunning ? 'text-purple-500' : 'text-gray-800'"
            :value="timerSecVal"
          />
        </view>
        <view v-if="isRunning || elapsedSeconds > 0" class="mt-1 text-xs text-gray-400">
          已学 {{ elapsedDisplay }}
        </view>
      </view>

      <!-- 预设时长 -->
      <view class="mt-4 flex justify-center gap-2">
        <view
          v-for="d in presetDurations"
          :key="d"
          class="rounded-xl px-3 py-1.5 text-xs transition-all active:scale-95"
          :class="totalTimerSeconds === d * 60
            ? 'bg-purple-500 text-white'
            : 'bg-gray-100 text-gray-500'"
          @click="setPresetDuration(d)"
        >
          <text>{{ d }}分</text>
        </view>
      </view>

      <!-- 控制按钮 -->
      <view class="mt-5 flex gap-2">
        <view
          class="flex-1 rounded-xl py-3 text-center transition-all active:scale-95"
          :class="isRunning
            ? 'from-amber-400 to-orange-400 bg-gradient-to-r'
            : 'from-purple-500 to-pink-500 bg-gradient-to-r'"
          @click="toggleTimer"
        >
          <text class="text-sm text-white font-bold">{{ isRunning ? '暂停' : '开始' }}</text>
        </view>
        <view
          class="flex-1 rounded-xl bg-gray-100 py-3 text-center transition-all active:scale-95"
          @click="resetTimer"
        >
          <text class="text-sm text-gray-600 font-bold">重置</text>
        </view>
        <view
          class="flex-1 rounded-xl bg-green-500 py-3 text-center transition-all active:scale-95"
          @click="completeTimer"
        >
          <text class="text-sm text-white font-bold">完成</text>
        </view>
      </view>
    </view>

    <!-- Section 3: 分类进度 -->
    <view class="mt-4 animate-fade-in-up">
      <view class="mb-2 flex items-center justify-between">
        <view class="flex items-center gap-2">
          <view class="h-4 w-1 rounded-full from-purple-500 to-pink-500 bg-gradient-to-b" />
          <text class="text-base text-gray-700 font-bold">分类进度</text>
        </view>
        <view
          class="rounded-full from-purple-500 to-pink-500 bg-gradient-to-r px-3 py-1 active:scale-95"
          @click="openCategoryPopup"
        >
          <text class="text-xs text-white">+ 添加分类</text>
        </view>
      </view>

      <view class="grid grid-cols-2 gap-3">
        <view
          v-for="cat in categories"
          :key="cat.id"
          class="rounded-2xl bg-white p-3 shadow-sm transition-all active:scale-95"
          :style="{ borderLeft: `4px solid ${cat.color}` }"
          @click="startTimerForCategory(cat.id)"
        >
          <view class="flex items-center gap-1">
            <text class="text-lg">{{ cat.emoji }}</text>
            <text class="text-sm text-gray-700 font-bold">{{ cat.name }}</text>
          </view>
          <view class="mt-2">
            <text class="text-xs text-gray-400">累计</text>
            <text class="ml-1 text-sm text-gray-700 font-bold">{{ formatDuration(categoryTotalMinutes(cat.id)) }}</text>
          </view>
          <view class="mt-1">
            <text class="text-xs text-gray-400">今日</text>
            <text class="ml-1 text-sm font-bold" :style="{ color: cat.color }">{{ categoryTodayMinutes(cat.id) }}分</text>
          </view>
          <view class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <view
              class="h-full rounded-full transition-all duration-500"
              :style="{ width: `${categoryTodayPercent(cat.id)}%`, backgroundColor: cat.color }"
            />
          </view>
        </view>
      </view>
    </view>

    <!-- Section 4: 学习记录 -->
    <view class="mt-4 animate-fade-in-up">
      <view class="mb-2 flex items-center gap-2">
        <view class="h-4 w-1 rounded-full from-purple-500 to-pink-500 bg-gradient-to-b" />
        <text class="text-base text-gray-700 font-bold">今日记录</text>
        <text class="text-xs text-gray-400">{{ todayRecords.length }} 条</text>
      </view>

      <view v-if="todayRecords.length === 0" class="flex flex-col items-center rounded-2xl bg-white py-10">
        <text class="text-4xl">📚</text>
        <text class="mt-3 text-sm text-gray-400">今天还没有学习记录，开始第一次学习吧! 📚</text>
      </view>

      <view v-else class="space-y-2">
        <view
          v-for="rec in todayRecords"
          :key="rec.id"
          class="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm"
        >
          <view class="flex items-center gap-2">
            <text class="text-lg">{{ getCategoryById(rec.categoryId)?.emoji || '📝' }}</text>
            <view class="flex flex-col">
              <text class="text-sm text-gray-700 font-medium">{{ getCategoryById(rec.categoryId)?.name || '未知' }}</text>
              <text v-if="rec.createdAt" class="text-xs text-gray-400">{{ formatTime(rec.createdAt) }}</text>
            </view>
          </view>
          <text
            class="text-sm font-bold"
            :style="{ color: getCategoryById(rec.categoryId)?.color || '#6b7280' }"
          >
            +{{ rec.duration }}分
          </text>
        </view>
      </view>
    </view>

    <!-- 目标设置弹窗 -->
    <wd-popup v-model="showGoalPopup" position="bottom">
      <view class="rounded-t-3xl bg-white px-6 py-6">
        <text class="text-base text-gray-700 font-bold">设置每日学习目标</text>
        <view class="mt-4">
          <wd-input v-model="goalInputStr" type="number" placeholder="请输入分钟数（如 120）" />
        </view>
        <view class="mt-3 flex flex-wrap gap-2">
          <view
            v-for="g in goalPresets"
            :key="g"
            class="rounded-full px-3 py-1.5 text-xs active:scale-95"
            :class="goalInputStr === String(g)
              ? 'bg-purple-500 text-white'
              : 'bg-gray-100 text-gray-500'"
            @click="goalInputStr = String(g)"
          >
            <text>{{ g }}分</text>
          </view>
        </view>
        <view class="mt-5 flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showGoalPopup = false">
              取消
            </wd-button>
          </view>
          <view class="flex-1">
            <wd-button type="success" block @click="saveGoal">
              保存
            </wd-button>
          </view>
        </view>
      </view>
    </wd-popup>

    <!-- 添加分类弹窗 -->
    <wd-popup v-model="showCategoryPopup" position="bottom">
      <view class="rounded-t-3xl bg-white px-6 py-6">
        <text class="text-base text-gray-700 font-bold">添加学习分类</text>

        <view class="mt-4">
          <text class="text-xs text-gray-400">分类名称</text>
          <view class="mt-1">
            <wd-input v-model="newCategoryName" placeholder="如：设计" :maxlength="10" />
          </view>
        </view>

        <view class="mt-4">
          <text class="text-xs text-gray-400">选择图标</text>
          <view class="mt-2 flex flex-wrap gap-2">
            <view
              v-for="em in emojiPresets"
              :key="em"
              class="h-9 w-9 flex items-center justify-center rounded-full text-lg active:scale-95"
              :class="newCategoryEmoji === em ? 'bg-purple-500' : 'bg-gray-100'"
              @click="newCategoryEmoji = em"
            >
              <text>{{ em }}</text>
            </view>
          </view>
        </view>

        <view class="mt-4">
          <text class="text-xs text-gray-400">选择颜色</text>
          <view class="mt-2 flex flex-wrap gap-2">
            <view
              v-for="c in colorPresets"
              :key="c"
              class="h-8 w-8 flex items-center justify-center rounded-full active:scale-95"
              :style="{ backgroundColor: c }"
              @click="newCategoryColor = c"
            >
              <text v-if="newCategoryColor === c" class="text-xs text-white">✓</text>
            </view>
          </view>
        </view>

        <view class="mt-5 flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showCategoryPopup = false">
              取消
            </wd-button>
          </view>
          <view class="flex-1">
            <wd-button type="success" block @click="addCategory">
              添加
            </wd-button>
          </view>
        </view>
      </view>
    </wd-popup>

    <!-- 完成庆祝动画 -->
    <view
      v-if="showCelebration"
      class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
    >
      <view class="flex flex-col items-center">
        <text class="text-7xl animate-breathe">🎉</text>
        <text class="mt-3 text-2xl text-purple-500 font-bold animate-fade-in-up">学习完成！</text>
      </view>
    </view>
  </view>
</template>
