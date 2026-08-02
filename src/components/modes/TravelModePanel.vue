<script lang="ts" setup>
import DailyHabitCard from '@/components/DailyHabitCard.vue'
// 出差/驻场模式面板
interface Project {
  id: string
  name: string
  client: string
  progress: number
}

interface CheckinRecord {
  date: string
  checkIn: number | null
  checkOut: number | null
}

interface ChecklistItem {
  id: string
  text: string
  checked: boolean
}

interface TimezoneOption {
  id: string
  name: string
}

// 存储键
const STORAGE_KEYS = {
  projects: 'travel_projects',
  checkin: 'travel_checkin',
  checklist: 'travel_checklist',
  timezone: 'travel_timezone',
} as const

// 预设清单项
const PRESET_CHECKLIST: string[] = ['身份证', '充电器', '笔记本电脑', '换洗衣物', '工牌', '耳机']

// 时区列表
const TIMEZONES: TimezoneOption[] = [
  { id: 'Asia/Shanghai', name: '北京' },
  { id: 'Asia/Tokyo', name: '东京' },
  { id: 'America/New_York', name: '纽约' },
  { id: 'Europe/London', name: '伦敦' },
  { id: 'Europe/Paris', name: '巴黎' },
  { id: 'Australia/Sydney', name: '悉尼' },
]

// 顶部 Tab
type TabId = 'projects' | 'checkin' | 'checklist' | 'timezone'
const tabs = [
  { id: 'projects' as TabId, name: '📋 项目' },
  { id: 'checkin' as TabId, name: '⏰ 打卡' },
  { id: 'checklist' as TabId, name: '🎒 清单' },
  { id: 'timezone' as TabId, name: '🌍 时区' },
]
const activeTab = ref<TabId>('projects')

// 实时时钟
const now = ref(new Date())

// 项目状态
const projects = ref<Project[]>([])
const showProjectPopup = ref(false)
const editingProject = ref<{ id: string | null, name: string, client: string, progress: number }>({
  id: null,
  name: '',
  client: '',
  progress: 0,
})
const isEditingProject = computed(() => editingProject.value.id !== null)

// 打卡状态
const checkin = ref<CheckinRecord>({ date: '', checkIn: null, checkOut: null })

// 清单状态
const checklist = ref<ChecklistItem[]>([])
const newChecklistText = ref('')

// 时区状态
const selectedTimezone = ref('Asia/Shanghai')

// ===== 工具函数 =====
function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function getToday(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function formatTimestamp(ts: number): string {
  const d = new Date(ts)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function formatTimeInZone(date: Date, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date)
    const get = (type: string) => parts.find(p => p.type === type)?.value || ''
    let hour = get('hour')
    if (hour === '24')
      hour = '00'
    return `${get('year')}-${get('month')}-${get('day')} ${hour}:${get('minute')}:${get('second')}`
  }
  catch {
    return ''
  }
}

// ===== 存储读写 =====
function loadProjects() {
  try {
    const data = uni.getStorageSync(STORAGE_KEYS.projects)
    if (data)
      projects.value = JSON.parse(data as string)
  }
  catch {}
}

function saveProjects() {
  uni.setStorageSync(STORAGE_KEYS.projects, JSON.stringify(projects.value))
}

function loadCheckin() {
  try {
    const data = uni.getStorageSync(STORAGE_KEYS.checkin)
    if (data) {
      const record = JSON.parse(data as string) as CheckinRecord
      // 日期变更则重置
      if (record.date !== getToday())
        checkin.value = { date: getToday(), checkIn: null, checkOut: null }
      else
        checkin.value = record
    }
    else {
      checkin.value = { date: getToday(), checkIn: null, checkOut: null }
    }
  }
  catch {
    checkin.value = { date: getToday(), checkIn: null, checkOut: null }
  }
}

function saveCheckin() {
  uni.setStorageSync(STORAGE_KEYS.checkin, JSON.stringify(checkin.value))
}

function loadChecklist() {
  try {
    const data = uni.getStorageSync(STORAGE_KEYS.checklist)
    if (data)
      checklist.value = JSON.parse(data as string)
    else
      initChecklist()
  }
  catch {
    initChecklist()
  }
}

function initChecklist() {
  checklist.value = PRESET_CHECKLIST.map((text, i) => ({
    id: `preset_${i}`,
    text,
    checked: false,
  }))
  saveChecklist()
}

function saveChecklist() {
  uni.setStorageSync(STORAGE_KEYS.checklist, JSON.stringify(checklist.value))
}

function loadTimezone() {
  try {
    const data = uni.getStorageSync(STORAGE_KEYS.timezone)
    if (data)
      selectedTimezone.value = JSON.parse(data as string)
  }
  catch {}
}

function saveTimezone() {
  uni.setStorageSync(STORAGE_KEYS.timezone, JSON.stringify(selectedTimezone.value))
}

// ===== 项目操作 =====
function openAddProject() {
  editingProject.value = { id: null, name: '', client: '', progress: 0 }
  showProjectPopup.value = true
}

function openEditProject(project: Project) {
  editingProject.value = {
    id: project.id,
    name: project.name,
    client: project.client,
    progress: project.progress,
  }
  showProjectPopup.value = true
}

function saveProject() {
  const { id, name, client, progress } = editingProject.value
  if (!name.trim()) {
    uni.showToast({ title: '请输入项目名称', icon: 'none' })
    return
  }
  if (id) {
    const idx = projects.value.findIndex(p => p.id === id)
    if (idx >= 0)
      projects.value[idx] = { id, name: name.trim(), client: client.trim(), progress }
    uni.showToast({ title: '已更新', icon: 'success' })
  }
  else {
    projects.value.push({ id: genId(), name: name.trim(), client: client.trim(), progress })
    uni.showToast({ title: '已添加', icon: 'success' })
  }
  saveProjects()
  showProjectPopup.value = false
}

function deleteProject(project: Project) {
  projects.value = projects.value.filter(p => p.id !== project.id)
  saveProjects()
  uni.showToast({ title: '已删除', icon: 'success' })
}

// ===== 打卡操作 =====
const hasCheckedIn = computed(() => checkin.value.checkIn !== null)
const hasCheckedOut = computed(() => checkin.value.checkOut !== null)
const workHours = computed(() => {
  if (checkin.value.checkIn && checkin.value.checkOut)
    return ((checkin.value.checkOut - checkin.value.checkIn) / 3600000).toFixed(1)
  return null
})

const todayDisplay = computed(() => {
  const d = new Date()
  const weekNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${getToday()} ${weekNames[d.getDay()]}`
})

const checkInTimeStr = computed(() => checkin.value.checkIn ? formatTimestamp(checkin.value.checkIn) : '')
const checkOutTimeStr = computed(() => checkin.value.checkOut ? formatTimestamp(checkin.value.checkOut) : '')

function doCheckIn() {
  if (hasCheckedIn.value)
    return
  checkin.value.date = getToday()
  checkin.value.checkIn = Date.now()
  saveCheckin()
  uni.showToast({ title: '已到岗打卡', icon: 'success' })
}

function doCheckOut() {
  if (!hasCheckedIn.value || hasCheckedOut.value)
    return
  checkin.value.checkOut = Date.now()
  saveCheckin()
  uni.showToast({ title: '已离岗打卡', icon: 'success' })
}

// ===== 清单操作 =====
const checklistCheckedCount = computed(() => checklist.value.filter(i => i.checked).length)
const checklistTotalCount = computed(() => checklist.value.length)

function isPresetItem(id: string): boolean {
  return id.startsWith('preset_')
}

function toggleChecklistItem(item: ChecklistItem) {
  item.checked = !item.checked
  saveChecklist()
}

function addChecklistItem() {
  const text = newChecklistText.value.trim()
  if (!text) {
    uni.showToast({ title: '请输入物品名称', icon: 'none' })
    return
  }
  checklist.value.push({ id: genId(), text, checked: false })
  newChecklistText.value = ''
  saveChecklist()
  uni.showToast({ title: '已添加', icon: 'success' })
}

function removeChecklistItem(item: ChecklistItem) {
  checklist.value = checklist.value.filter(i => i.id !== item.id)
  saveChecklist()
  uni.showToast({ title: '已删除', icon: 'success' })
}

// ===== 时区操作 =====
const targetTimeStr = computed(() => formatTimeInZone(now.value, selectedTimezone.value))
const beijingTimeStr = computed(() => formatTimeInZone(now.value, 'Asia/Shanghai'))
const selectedTimezoneName = computed(() => TIMEZONES.find(t => t.id === selectedTimezone.value)?.name || '')

function switchTimezone(id: string) {
  selectedTimezone.value = id
  saveTimezone()
}

// ===== 生命周期 =====
let clockTimer: ReturnType<typeof setInterval>
let lastDate = getToday()

onMounted(() => {
  loadProjects()
  loadCheckin()
  loadChecklist()
  loadTimezone()
  clockTimer = setInterval(() => {
    now.value = new Date()
    const today = getToday()
    // 跨天自动重置打卡记录
    if (today !== lastDate) {
      lastDate = today
      checkin.value = { date: today, checkIn: null, checkOut: null }
      saveCheckin()
    }
  }, 1000)
})

onUnmounted(() => {
  clearInterval(clockTimer)
})
</script>

<template>
  <view>
    <DailyHabitCard class="mb-4" />
    <!-- 顶部 Tab 切换 -->
    <view class="flex gap-2 animate-fade-in-up">
      <view
        v-for="tab in tabs"
        :key="tab.id"
        class="flex flex-1 items-center justify-center rounded-2xl py-2.5 transition-all duration-300 active:scale-95"
        :class="activeTab === tab.id
          ? 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-md'
          : 'bg-white shadow-sm'"
        @click="activeTab = tab.id"
      >
        <text
          class="text-sm font-medium"
          :class="activeTab === tab.id ? 'text-white' : 'text-gray-500'"
        >
          {{ tab.name }}
        </text>
      </view>
    </view>

    <!-- 分区内容 -->
    <view :key="activeTab" class="mt-4 animate-fade-in-up">
      <!-- ============ 项目 ============ -->
      <template v-if="activeTab === 'projects'">
        <view class="mb-3 flex items-center justify-between">
          <view class="flex items-center gap-2">
            <view class="h-4 w-1 rounded-full from-amber-500 to-orange-500 bg-gradient-to-b" />
            <text class="text-base text-gray-700 font-bold">驻场项目</text>
          </view>
          <view
            class="flex items-center gap-1 rounded-full from-amber-500 to-orange-500 bg-gradient-to-r px-3 py-1.5 active:scale-95"
            @click="openAddProject"
          >
            <wd-icon name="add" size="14px" color="white" />
            <text class="text-xs text-white font-medium">添加</text>
          </view>
        </view>

        <!-- 空状态 -->
        <view
          v-if="projects.length === 0"
          class="flex flex-col items-center rounded-2xl bg-white py-12 shadow-sm"
        >
          <text class="text-5xl">
            ➕
          </text>
          <text class="mt-4 text-sm text-gray-400">暂无项目，点击添加</text>
        </view>

        <!-- 项目列表 -->
        <view v-else class="flex flex-col gap-3">
          <view
            v-for="project in projects"
            :key="project.id"
            class="rounded-2xl bg-white p-4 shadow-sm"
          >
            <view class="flex items-start justify-between">
              <view class="flex-1">
                <text class="text-base text-gray-800 font-bold">{{ project.name }}</text>
                <view class="mt-1 flex items-center gap-1">
                  <wd-icon name="user" size="12px" color="#9ca3af" />
                  <text class="text-xs text-gray-400">{{ project.client || '未设置客户' }}</text>
                </view>
              </view>
              <view class="flex gap-2">
                <view
                  class="rounded-full bg-gray-100 p-1.5 active:scale-90"
                  @click="openEditProject(project)"
                >
                  <wd-icon name="edit" size="14px" color="#6b7280" />
                </view>
                <view
                  class="rounded-full bg-red-50 p-1.5 active:scale-90"
                  @click="deleteProject(project)"
                >
                  <wd-icon name="delete" size="14px" color="#ef4444" />
                </view>
              </view>
            </view>
            <view class="mt-3">
              <view class="mb-1 flex justify-between text-xs">
                <text class="text-gray-400">项目进度</text>
                <text class="text-orange-500 font-medium">{{ project.progress }}%</text>
              </view>
              <view class="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <view
                  class="h-full rounded-full from-amber-400 to-orange-500 bg-gradient-to-r transition-all duration-500"
                  :style="{ width: `${project.progress}%` }"
                />
              </view>
            </view>
          </view>
        </view>

        <!-- 添加/编辑项目弹窗 -->
        <wd-popup
          v-model="showProjectPopup"
          position="bottom"
          :safe-area-inset-bottom="true"
          custom-style="border-top-left-radius: 24px; border-top-right-radius: 24px;"
        >
          <view class="p-5">
            <view class="mb-4 flex items-center justify-between">
              <text class="text-base text-gray-800 font-bold">
                {{ isEditingProject ? '编辑项目' : '添加项目' }}
              </text>
              <view
                class="rounded-full bg-gray-100 p-1 active:scale-90"
                @click="showProjectPopup = false"
              >
                <wd-icon name="close" size="16px" color="#6b7280" />
              </view>
            </view>

            <view class="mb-3">
              <text class="mb-1 block text-xs text-gray-500">项目名称</text>
              <wd-input
                v-model="editingProject.name"
                placeholder="请输入项目名称"
                no-border
              />
            </view>

            <view class="mb-3">
              <text class="mb-1 block text-xs text-gray-500">客户名称</text>
              <wd-input
                v-model="editingProject.client"
                placeholder="请输入客户名称"
                no-border
              />
            </view>

            <view class="mb-5">
              <view class="mb-2 flex justify-between">
                <text class="text-xs text-gray-500">项目进度</text>
                <text class="text-xs text-orange-500 font-medium">{{ editingProject.progress }}%</text>
              </view>
              <wd-slider
                v-model="editingProject.progress"
                :max="100"
                :min="0"
                :step="1"
                active-color="#f97316"
              />
            </view>

            <view class="flex gap-3">
              <view class="flex-1">
                <wd-button block @click="showProjectPopup = false">
                  取消
                </wd-button>
              </view>
              <view class="flex-1">
                <wd-button type="warning" block @click="saveProject">
                  保存
                </wd-button>
              </view>
            </view>
          </view>
        </wd-popup>
      </template>

      <!-- ============ 打卡 ============ -->
      <template v-else-if="activeTab === 'checkin'">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full from-amber-500 to-orange-500 bg-gradient-to-b" />
          <text class="text-base text-gray-700 font-bold">驻场打卡</text>
        </view>

        <view class="mb-2 text-center">
          <text class="text-xs text-gray-400">{{ todayDisplay }}</text>
        </view>

        <!-- 状态卡片 -->
        <view
          class="relative overflow-hidden rounded-2xl from-amber-500 to-orange-500 bg-gradient-to-br p-5 shadow-sm"
        >
          <view class="absolute h-28 w-28 rounded-full bg-white opacity-10 -right-8 -top-8" />
          <view class="relative text-center">
            <!-- 未打卡 -->
            <template v-if="!hasCheckedIn">
              <view class="text-4xl animate-breathe">
                🏢
              </view>
              <text class="mt-3 block text-lg text-white font-bold">未打卡</text>
              <text class="mt-1 block text-xs text-white opacity-80">点击下方按钮开始到岗打卡</text>
            </template>
            <!-- 已到岗 -->
            <template v-else-if="!hasCheckedOut">
              <view class="text-4xl animate-breathe">
                ✅
              </view>
              <text class="mt-3 block text-lg text-white font-bold">已到岗</text>
              <text class="mt-1 block text-xs text-white opacity-80">
                到岗时间 {{ checkInTimeStr }}
              </text>
            </template>
            <!-- 已离岗 -->
            <template v-else>
              <view class="text-4xl animate-breathe">
                🌙
              </view>
              <text class="mt-3 block text-lg text-white font-bold">已离岗</text>
              <view class="mt-1 flex justify-center gap-4 text-xs text-white opacity-90">
                <text>到岗 {{ checkInTimeStr }}</text>
                <text>离岗 {{ checkOutTimeStr }}</text>
              </view>
            </template>
          </view>
        </view>

        <!-- 打卡按钮 -->
        <view class="mt-4 flex gap-3">
          <view
            class="flex-1 rounded-2xl py-3 text-center transition-all"
            :class="hasCheckedIn
              ? 'bg-gray-100'
              : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-md active:scale-95'"
            @click="doCheckIn"
          >
            <text
              class="text-sm font-medium"
              :class="hasCheckedIn ? 'text-gray-400' : 'text-white'"
            >
              到岗打卡
            </text>
          </view>
          <view
            class="flex-1 rounded-2xl py-3 text-center transition-all"
            :class="(!hasCheckedIn || hasCheckedOut)
              ? 'bg-gray-100'
              : 'bg-gradient-to-r from-orange-500 to-red-500 shadow-md active:scale-95'"
            @click="doCheckOut"
          >
            <text
              class="text-sm font-medium"
              :class="(!hasCheckedIn || hasCheckedOut) ? 'text-gray-400' : 'text-white'"
            >
              离岗打卡
            </text>
          </view>
        </view>

        <!-- 工时记录 -->
        <view class="mt-3 rounded-2xl bg-white px-5 py-3 shadow-sm">
          <view class="flex items-center justify-between">
            <view class="flex items-center gap-2">
              <view class="h-2 w-2 rounded-full bg-orange-400" />
              <text class="text-sm text-gray-500">今日工时</text>
            </view>
            <text class="text-sm text-gray-700 font-bold">
              {{ workHours ? `${workHours} 小时` : '暂无记录' }}
            </text>
          </view>
        </view>
      </template>

      <!-- ============ 清单 ============ -->
      <template v-else-if="activeTab === 'checklist'">
        <view class="mb-3 flex items-center justify-between">
          <view class="flex items-center gap-2">
            <view class="h-4 w-1 rounded-full from-amber-500 to-orange-500 bg-gradient-to-b" />
            <text class="text-base text-gray-700 font-bold">差旅清单</text>
          </view>
          <view class="rounded-full bg-orange-50 px-3 py-1">
            <text class="text-xs text-orange-500 font-medium">
              已备 {{ checklistCheckedCount }} / {{ checklistTotalCount }} 件
            </text>
          </view>
        </view>

        <!-- 进度条 -->
        <view class="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
          <view
            class="h-full rounded-full from-amber-400 to-orange-500 bg-gradient-to-r transition-all duration-500"
            :style="{ width: `${checklistTotalCount ? (checklistCheckedCount / checklistTotalCount) * 100 : 0}%` }"
          />
        </view>

        <!-- 清单列表 -->
        <view class="flex flex-col gap-2">
          <view
            v-for="item in checklist"
            :key="item.id"
            class="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm active:scale-[0.98]"
            @click="toggleChecklistItem(item)"
          >
            <!-- 圆形复选框 -->
            <view
              class="h-5 w-5 flex shrink-0 items-center justify-center border-2 rounded-full transition-all"
              :class="item.checked
                ? 'border-orange-500 bg-gradient-to-br from-amber-500 to-orange-500'
                : 'border-gray-300 bg-white'"
            >
              <wd-icon v-if="item.checked" name="check" size="12px" color="white" />
            </view>
            <text
              class="flex-1 text-sm"
              :class="item.checked ? 'text-gray-400 line-through' : 'text-gray-700'"
            >
              {{ item.text }}
            </text>
            <!-- 自定义项可删除 -->
            <view
              v-if="!isPresetItem(item.id)"
              class="rounded-full bg-red-50 p-1 active:scale-90"
              @click.stop="removeChecklistItem(item)"
            >
              <wd-icon name="close" size="12px" color="#ef4444" />
            </view>
          </view>
        </view>

        <!-- 添加物品 -->
        <view class="mt-3 flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
          <wd-input
            v-model="newChecklistText"
            placeholder="添加物品..."
            no-border
            custom-style="flex: 1;"
          />
          <view
            class="h-9 w-9 flex shrink-0 items-center justify-center rounded-full from-amber-500 to-orange-500 bg-gradient-to-r active:scale-90"
            @click="addChecklistItem"
          >
            <wd-icon name="add" size="18px" color="white" />
          </view>
        </view>
      </template>

      <!-- ============ 时区 ============ -->
      <template v-else-if="activeTab === 'timezone'">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full from-amber-500 to-orange-500 bg-gradient-to-b" />
          <text class="text-base text-gray-700 font-bold">时区切换</text>
        </view>

        <!-- 当地时间大卡片 -->
        <view
          class="relative overflow-hidden rounded-2xl from-amber-500 to-orange-500 bg-gradient-to-br p-5 text-center shadow-sm"
        >
          <view class="absolute h-28 w-28 rounded-full bg-white opacity-10 -right-8 -top-8" />
          <view class="relative">
            <view class="flex items-center justify-center gap-1">
              <wd-icon name="location" size="14px" color="white" />
              <text class="text-sm text-white opacity-90">{{ selectedTimezoneName }}</text>
            </view>
            <text class="mt-2 block text-2xl text-white font-bold font-mono">
              {{ targetTimeStr }}
            </text>
            <text class="mt-1 block text-xs text-white opacity-70">当地时间</text>
          </view>
        </view>

        <!-- 时间对比 -->
        <view class="grid grid-cols-2 mt-3 gap-3">
          <view class="rounded-2xl bg-white p-4 text-center shadow-sm">
            <text class="text-xs text-gray-400">当地时间</text>
            <text class="mt-1 block text-sm text-orange-500 font-bold">
              {{ selectedTimezoneName }}
            </text>
            <text class="mt-2 block text-xs text-gray-700 font-mono">{{ targetTimeStr }}</text>
          </view>
          <view class="rounded-2xl bg-white p-4 text-center shadow-sm">
            <text class="text-xs text-gray-400">北京时间</text>
            <text class="mt-1 block text-sm text-gray-500 font-bold">北京</text>
            <text class="mt-2 block text-xs text-gray-700 font-mono">{{ beijingTimeStr }}</text>
          </view>
        </view>

        <!-- 时区选择 -->
        <view class="mt-4">
          <text class="mb-2 block text-xs text-gray-500">选择目标时区</text>
          <view class="grid grid-cols-3 gap-2">
            <view
              v-for="tz in TIMEZONES"
              :key="tz.id"
              class="rounded-2xl py-2.5 text-center transition-all duration-300 active:scale-95"
              :class="selectedTimezone === tz.id
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-md'
                : 'bg-white shadow-sm'"
              @click="switchTimezone(tz.id)"
            >
              <text
                class="text-sm font-medium"
                :class="selectedTimezone === tz.id ? 'text-white' : 'text-gray-600'"
              >
                {{ tz.name }}
              </text>
            </view>
          </view>
        </view>
      </template>
    </view>
  </view>
</template>
