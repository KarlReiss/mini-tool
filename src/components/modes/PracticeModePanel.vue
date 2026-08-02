<script lang="ts" setup>
import DailyHabitCard from '@/components/DailyHabitCard.vue'
// 实践模式面板：看板 + 任务管理 + 技能雷达

// echarts 按需引入（雷达图）
import * as echarts from 'echarts/core'
import { RadarChart } from 'echarts/charts'
import { RadarComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([RadarChart, TooltipComponent, RadarComponent, CanvasRenderer])

type Priority = 'high' | 'medium' | 'low'
type TaskStatus = 'todo' | 'doing' | 'done'

interface Task {
  id: string
  name: string
  priority: Priority
  category: string
  dueDate: string
  status: TaskStatus
  createdAt: number
}

interface Skill {
  id: string
  name: string
  level: number
}

const TASKS_KEY = 'practice_tasks'
const SKILLS_KEY = 'practice_skills'

const priorityConfig: Record<Priority, { label: string, type: 'danger' | 'warning' | 'success', color: string }> = {
  high: { label: '高', type: 'danger', color: '#ef4444' },
  medium: { label: '中', type: 'warning', color: '#eab308' },
  low: { label: '低', type: 'success', color: '#22c55e' },
}

const statusConfig: Record<TaskStatus, { label: string, icon: string, bg: string, accent: string, badge: string }> = {
  todo: { label: '待办', icon: '📌', bg: 'bg-red-50', accent: 'text-red-500', badge: 'bg-red-500' },
  doing: { label: '进行中', icon: '🔄', bg: 'bg-blue-50', accent: 'text-blue-500', badge: 'bg-blue-500' },
  done: { label: '已完成', icon: '✅', bg: 'bg-green-50', accent: 'text-green-500', badge: 'bg-green-500' },
}

const statusOrder: TaskStatus[] = ['todo', 'doing', 'done']

const categoryPresets = ['前端', '后端', '设计', '产品', '其他']

const presetSkills: Skill[] = [
  { id: 's1', name: 'Vue3', level: 75 },
  { id: 's2', name: 'TypeScript', level: 70 },
  { id: 's3', name: 'Node.js', level: 60 },
  { id: 's4', name: 'CSS/UI', level: 80 },
  { id: 's5', name: '工程化', level: 65 },
  { id: 's6', name: '算法', level: 50 },
]

const activeTab = ref<'kanban' | 'skills'>('kanban')
const tasks = ref<Task[]>([])
const skills = ref<Skill[]>([])

// 任务弹窗状态
const showTaskPopup = ref(false)
const editingTaskId = ref<string | null>(null)
const formName = ref('')
const formPriority = ref<Priority>('medium')
const formCategory = ref('前端')
const formDueDate = ref('')

// 技能弹窗状态
const showSkillPopup = ref(false)
const editingSkillId = ref<string | null>(null)
const skillFormName = ref('')
const skillFormLevel = ref(60)

// 雷达图实例
const chartRef = ref<any>(null)
const chartInstance = ref<any>(null)

const tasksByStatus = computed(() => ({
  todo: tasks.value.filter(t => t.status === 'todo'),
  doing: tasks.value.filter(t => t.status === 'doing'),
  done: tasks.value.filter(t => t.status === 'done'),
}))

const avgLevel = computed(() => {
  if (skills.value.length === 0)
    return 0
  const sum = skills.value.reduce((acc, s) => acc + s.level, 0)
  return Math.round(sum / skills.value.length)
})

const isEditTask = computed(() => editingTaskId.value !== null)
const isEditSkill = computed(() => editingSkillId.value !== null)

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function todayStr(): string {
  const d = new Date()
  return formatDate(d.getTime())
}

function formatDate(ts: number): string {
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function addDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return formatDate(d.getTime())
}

function isOverdue(t: Task): boolean {
  if (t.status === 'done' || !t.dueDate)
    return false
  return t.dueDate < todayStr()
}

function loadTasks() {
  try {
    const raw = uni.getStorageSync(TASKS_KEY)
    tasks.value = raw ? JSON.parse(raw) : []
  }
  catch {
    tasks.value = []
  }
}

function saveTasks() {
  uni.setStorageSync(TASKS_KEY, JSON.stringify(tasks.value))
}

function loadSkills() {
  try {
    const raw = uni.getStorageSync(SKILLS_KEY)
    skills.value = raw ? JSON.parse(raw) : []
  }
  catch {
    skills.value = []
  }
}

function saveSkills() {
  uni.setStorageSync(SKILLS_KEY, JSON.stringify(skills.value))
}

function openNewTask() {
  editingTaskId.value = null
  formName.value = ''
  formPriority.value = 'medium'
  formCategory.value = '前端'
  formDueDate.value = addDays(1)
  showTaskPopup.value = true
}

function openEditTask(t: Task) {
  editingTaskId.value = t.id
  formName.value = t.name
  formPriority.value = t.priority
  formCategory.value = t.category
  formDueDate.value = t.dueDate
  showTaskPopup.value = true
}

function saveTask() {
  const name = formName.value.trim()
  if (!name) {
    uni.showToast({ title: '请输入任务名称', icon: 'none' })
    return
  }
  if (!formDueDate.value) {
    uni.showToast({ title: '请选择截止日期', icon: 'none' })
    return
  }
  if (editingTaskId.value) {
    const idx = tasks.value.findIndex(t => t.id === editingTaskId.value)
    if (idx >= 0) {
      tasks.value[idx] = {
        ...tasks.value[idx],
        name,
        priority: formPriority.value,
        category: formCategory.value,
        dueDate: formDueDate.value,
      }
    }
    uni.showToast({ title: '已更新', icon: 'success' })
  }
  else {
    tasks.value.unshift({
      id: genId(),
      name,
      priority: formPriority.value,
      category: formCategory.value,
      dueDate: formDueDate.value,
      status: 'todo',
      createdAt: Date.now(),
    })
    uni.showToast({ title: '已创建', icon: 'success' })
  }
  saveTasks()
  showTaskPopup.value = false
}

function deleteTask(id: string) {
  uni.showModal({
    title: '删除任务',
    content: '确定删除该任务吗？',
    success: (res) => {
      if (res.confirm) {
        tasks.value = tasks.value.filter(t => t.id !== id)
        saveTasks()
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    },
  })
}

function moveForward(id: string) {
  const t = tasks.value.find(x => x.id === id)
  if (!t)
    return
  const idx = statusOrder.indexOf(t.status)
  if (idx < statusOrder.length - 1) {
    t.status = statusOrder[idx + 1]
    saveTasks()
  }
}

function moveBackward(id: string) {
  const t = tasks.value.find(x => x.id === id)
  if (!t)
    return
  const idx = statusOrder.indexOf(t.status)
  if (idx > 0) {
    t.status = statusOrder[idx - 1]
    saveTasks()
  }
}

function selectPriority(p: Priority) {
  formPriority.value = p
}

function selectCategory(c: string) {
  formCategory.value = c
}

function pickQuickDate(days: number) {
  formDueDate.value = addDays(days)
}

function openNewSkill() {
  editingSkillId.value = null
  skillFormName.value = ''
  skillFormLevel.value = 60
  showSkillPopup.value = true
}

function openEditSkill(s: Skill) {
  editingSkillId.value = s.id
  skillFormName.value = s.name
  skillFormLevel.value = s.level
  showSkillPopup.value = true
}

function saveSkill() {
  const name = skillFormName.value.trim()
  if (!name) {
    uni.showToast({ title: '请输入技能名称', icon: 'none' })
    return
  }
  const level = Math.max(0, Math.min(100, Math.round(skillFormLevel.value)))
  if (editingSkillId.value) {
    const idx = skills.value.findIndex(s => s.id === editingSkillId.value)
    if (idx >= 0) {
      skills.value[idx] = { ...skills.value[idx], name, level }
    }
    uni.showToast({ title: '已更新', icon: 'success' })
  }
  else {
    skills.value.push({ id: genId(), name, level })
    uni.showToast({ title: '已添加', icon: 'success' })
  }
  saveSkills()
  showSkillPopup.value = false
}

function deleteSkill(id: string) {
  uni.showModal({
    title: '删除技能',
    content: '确定删除该技能吗？',
    success: (res) => {
      if (res.confirm) {
        skills.value = skills.value.filter(s => s.id !== id)
        saveSkills()
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    },
  })
}

// 构建雷达图配置
function buildRadarOption() {
  const indicators = skills.value.map(s => ({ name: s.name, max: 100 }))
  const data = [{ value: skills.value.map(s => s.level), name: '技能熟练度' }]
  return {
    tooltip: {},
    radar: {
      indicator: indicators,
      radius: '65%',
      axisName: { color: '#666', fontSize: 12 },
      splitArea: {
        areaStyle: {
          color: ['rgba(168, 85, 247, 0.02)', 'rgba(168, 85, 247, 0.06)'],
        },
      },
      splitLine: { lineStyle: { color: 'rgba(168, 85, 247, 0.2)' } },
      axisLine: { lineStyle: { color: 'rgba(168, 85, 247, 0.3)' } },
    },
    series: [{
      type: 'radar',
      data,
      areaStyle: { color: 'rgba(168, 85, 247, 0.3)' },
      lineStyle: { color: '#a855f7', width: 2 },
      itemStyle: { color: '#a855f7' },
    }],
  }
}

// 初始化雷达图
async function initChart() {
  if (!chartRef.value)
    return
  if (chartInstance.value) {
    updateChart()
    return
  }
  chartInstance.value = await chartRef.value.init(echarts)
  updateChart()
}

// 更新雷达图数据
function updateChart() {
  if (!chartInstance.value)
    return
  if (skills.value.length === 0) {
    chartInstance.value.clear()
    return
  }
  chartInstance.value.setOption(buildRadarOption(), true)
}

// 切换到技能 tab 时初始化图表；离开时重置实例以便下次重新初始化
watch(() => activeTab.value, (v) => {
  if (v === 'skills') {
    nextTick(() => {
      setTimeout(() => initChart(), 200)
    })
  }
  else {
    chartInstance.value = null
  }
})

// 技能数据变化时更新图表
watch(skills, () => updateChart(), { deep: true })

onMounted(() => {
  loadTasks()
  loadSkills()
  if (skills.value.length === 0) {
    skills.value = presetSkills.map(s => ({ ...s }))
    saveSkills()
  }
})
</script>

<template>
  <view>
    <DailyHabitCard class="mb-4" />
    <!-- 顶部 Tab 切换 -->
    <view class="flex gap-2 animate-fade-in-up">
      <view
        class="flex flex-1 items-center justify-center gap-1 rounded-2xl py-2.5 transition-all duration-300 active:scale-95"
        :class="activeTab === 'kanban'
          ? 'from-purple-500 to-pink-500 bg-gradient-to-r shadow-md'
          : 'bg-white shadow-sm'"
        @click="activeTab = 'kanban'"
      >
        <text class="text-sm">📋</text>
        <text
          class="text-sm font-medium"
          :class="activeTab === 'kanban' ? 'text-white' : 'text-gray-500'"
        >
          看板
        </text>
      </view>
      <view
        class="flex flex-1 items-center justify-center gap-1 rounded-2xl py-2.5 transition-all duration-300 active:scale-95"
        :class="activeTab === 'skills'
          ? 'from-purple-500 to-pink-500 bg-gradient-to-r shadow-md'
          : 'bg-white shadow-sm'"
        @click="activeTab = 'skills'"
      >
        <text class="text-sm">🎯</text>
        <text
          class="text-sm font-medium"
          :class="activeTab === 'skills' ? 'text-white' : 'text-gray-500'"
        >
          技能
        </text>
      </view>
    </view>

    <!-- 看板视图 -->
    <view v-if="activeTab === 'kanban'" key="kanban" class="mt-4 animate-fade-in-up">
      <!-- 顶部操作栏 -->
      <view class="mb-3 flex items-center justify-between">
        <view class="flex items-center gap-2">
          <view class="h-4 w-1 rounded-full bg-purple-500" />
          <text class="text-base text-gray-700 font-bold">项目看板</text>
        </view>
        <view
          class="flex items-center gap-1 rounded-full from-purple-500 to-pink-500 bg-gradient-to-r px-3 py-1.5 shadow-sm transition-transform active:scale-95"
          @click="openNewTask"
        >
          <wd-icon name="add" size="14px" color="#ffffff" />
          <text class="text-xs text-white font-medium">新建任务</text>
        </view>
      </view>

      <!-- 三列看板 -->
      <view class="flex gap-2">
        <view
          v-for="st in statusOrder"
          :key="st"
          class="flex-1 overflow-hidden rounded-2xl p-2"
          :class="statusConfig[st].bg"
        >
          <!-- 列头 -->
          <view class="mb-2 flex items-center justify-between px-1">
            <view class="flex items-center gap-1">
              <text class="text-xs">{{ statusConfig[st].icon }}</text>
              <text class="text-xs font-bold" :class="statusConfig[st].accent">{{ statusConfig[st].label }}</text>
            </view>
            <view
              class="h-5 min-w-5 flex items-center justify-center rounded-full px-1.5 text-xs text-white font-bold"
              :class="statusConfig[st].badge"
            >
              {{ tasksByStatus[st].length }}
            </view>
          </view>

          <!-- 任务列表 -->
          <view class="flex flex-col gap-2">
            <view
              v-for="t in tasksByStatus[st]"
              :key="t.id"
              class="rounded-xl bg-white p-2.5 shadow-sm transition-transform animate-fade-in-up active:scale-98"
              :style="{ borderLeft: `3px solid ${priorityConfig[t.priority].color}` }"
              @click="openEditTask(t)"
            >
              <!-- 任务名 -->
              <text class="text-sm text-gray-800 font-bold leading-tight">{{ t.name }}</text>

              <!-- 标签行 -->
              <view class="mt-1.5 flex flex-wrap items-center gap-1">
                <wd-tag
                  :type="priorityConfig[t.priority].type"
                  plain
                  round
                  custom-class="!text-10px !px-1.5"
                >
                  {{ priorityConfig[t.priority].label }}
                </wd-tag>
                <wd-tag
                  type="default"
                  plain
                  round
                  custom-class="!text-10px !px-1.5"
                >
                  {{ t.category }}
                </wd-tag>
              </view>

              <!-- 截止日期 -->
              <view class="mt-1.5 flex items-center gap-1">
                <text class="text-xs">📅</text>
                <text
                  class="text-xs"
                  :class="isOverdue(t) ? 'text-red-500 font-bold' : 'text-gray-400'"
                >
                  {{ t.dueDate }}{{ isOverdue(t) ? ' · 逾期' : '' }}
                </text>
              </view>

              <!-- 操作按钮 -->
              <view class="mt-2 flex items-center gap-1 border-t border-gray-100 pt-1.5">
                <view
                  v-if="st !== 'todo'"
                  class="h-6 w-6 flex items-center justify-center rounded-md bg-gray-100 transition-transform active:scale-90"
                  @click.stop="moveBackward(t.id)"
                >
                  <text class="text-xs text-gray-600">←</text>
                </view>
                <view
                  v-if="st !== 'done'"
                  class="h-6 w-6 flex items-center justify-center rounded-md bg-gray-100 transition-transform active:scale-90"
                  @click.stop="moveForward(t.id)"
                >
                  <text class="text-xs text-gray-600">→</text>
                </view>
                <view
                  class="ml-auto h-6 w-6 flex items-center justify-center rounded-md bg-gray-100 transition-transform active:scale-90"
                  @click.stop="deleteTask(t.id)"
                >
                  <text class="text-xs">🗑</text>
                </view>
              </view>
            </view>

            <!-- 空状态 -->
            <view
              v-if="tasksByStatus[st].length === 0"
              class="flex flex-col items-center py-6"
            >
              <text class="text-2xl opacity-40">{{ statusConfig[st].icon }}</text>
              <text class="mt-1 text-xs text-gray-400">暂无任务</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 技能视图 -->
    <view v-else key="skills" class="mt-4 animate-fade-in-up">
      <!-- 综合熟练度卡片 -->
      <view
        class="relative overflow-hidden rounded-3xl from-purple-500 to-pink-500 bg-gradient-to-br px-6 py-5 shadow-lg"
      >
        <view class="absolute h-28 w-28 rounded-full bg-white opacity-10 -right-8 -top-8" />
        <view class="relative flex items-center justify-between">
          <view>
            <text class="text-sm text-white opacity-80">🎯 技能雷达</text>
            <text class="mt-1 block text-3xl text-white font-bold">{{ avgLevel }}%</text>
            <text class="mt-0.5 block text-xs text-white opacity-70">综合熟练度</text>
          </view>
          <view
            class="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-sm transition-transform active:scale-95"
            @click="openNewSkill"
          >
            <wd-icon name="add" size="14px" color="#a855f7" />
            <text class="text-xs text-purple-600 font-medium">添加技能</text>
          </view>
        </view>
      </view>

      <!-- 技能雷达图 -->
      <view class="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full bg-purple-500" />
          <text class="text-base text-gray-700 font-bold">技能雷达</text>
        </view>

        <view v-if="skills.length === 0" class="flex flex-col items-center py-10">
          <text class="text-3xl opacity-40">🎯</text>
          <text class="mt-2 text-sm text-gray-400">暂无技能，点击上方添加</text>
        </view>

        <l-echart
          v-else
          ref="chartRef"
          style="width: 100%; height: 600rpx;"
        />
      </view>

      <!-- 技能管理列表（紧凑编辑/删除） -->
      <view v-if="skills.length > 0" class="mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-2 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full bg-purple-500" />
          <text class="text-base text-gray-700 font-bold">技能管理</text>
        </view>

        <view
          v-for="s in skills"
          :key="s.id"
          class="flex items-center gap-3 border-b border-gray-50 py-2 last:border-0"
        >
          <view class="flex-1">
            <text class="text-sm text-gray-700 font-medium">{{ s.name }}</text>
          </view>
          <view class="w-12 shrink-0 text-right">
            <text class="text-xs text-purple-600 font-bold">{{ s.level }}%</text>
          </view>
          <view
            class="h-6 w-6 flex shrink-0 items-center justify-center rounded-md bg-purple-50 transition-transform active:scale-90"
            @click="openEditSkill(s)"
          >
            <wd-icon name="edit" size="12px" color="#a855f7" />
          </view>
          <view
            class="h-6 w-6 flex shrink-0 items-center justify-center rounded-md bg-gray-100 transition-transform active:scale-90"
            @click="deleteSkill(s.id)"
          >
            <text class="text-xs">🗑</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 新建/编辑任务弹窗 -->
    <wd-popup
      v-model="showTaskPopup"
      position="bottom"
      :safe-area-inset-bottom="true"
      closable
      custom-class="!rounded-t-3xl"
    >
      <view class="px-5 pb-6 pt-2">
        <view class="mb-4 text-center">
          <text class="text-lg text-gray-800 font-bold">
            {{ isEditTask ? '编辑任务' : '新建任务' }}
          </text>
        </view>

        <!-- 任务名称 -->
        <view class="mb-4">
          <text class="mb-1.5 block text-sm text-gray-600 font-medium">任务名称 <text class="text-red-500">*</text></text>
          <wd-input
            v-model="formName"
            placeholder="请输入任务名称"
            clearable
            :maxlength="30"
          />
        </view>

        <!-- 优先级 -->
        <view class="mb-4">
          <text class="mb-1.5 block text-sm text-gray-600 font-medium">优先级</text>
          <view class="flex gap-2">
            <view
              v-for="p in (['high', 'medium', 'low'] as Priority[])"
              :key="p"
              class="flex-1 rounded-xl py-2 text-center transition-all duration-200 active:scale-95"
              :class="formPriority === p
                ? `bg-gradient-to-r ${p === 'high' ? 'from-red-500 to-rose-500' : p === 'medium' ? 'from-amber-500 to-yellow-500' : 'from-green-500 to-emerald-500'} shadow-sm`
                : 'bg-gray-100'"
              @click="selectPriority(p)"
            >
              <text
                class="text-sm font-medium"
                :class="formPriority === p ? 'text-white' : 'text-gray-500'"
              >
                {{ priorityConfig[p].label }}
              </text>
            </view>
          </view>
        </view>

        <!-- 分类 -->
        <view class="mb-4">
          <text class="mb-1.5 block text-sm text-gray-600 font-medium">分类</text>
          <view class="flex flex-wrap gap-2">
            <view
              v-for="c in categoryPresets"
              :key="c"
              class="rounded-full px-3 py-1.5 transition-all duration-200 active:scale-95"
              :class="formCategory === c
                ? 'from-purple-500 to-pink-500 bg-gradient-to-r shadow-sm'
                : 'bg-gray-100'"
              @click="selectCategory(c)"
            >
              <text
                class="text-xs font-medium"
                :class="formCategory === c ? 'text-white' : 'text-gray-500'"
              >
                {{ c }}
              </text>
            </view>
          </view>
        </view>

        <!-- 截止日期 -->
        <view class="mb-6">
          <text class="mb-1.5 block text-sm text-gray-600 font-medium">截止日期</text>
          <view class="mb-2 flex gap-2">
            <view
              class="flex-1 rounded-lg bg-purple-50 py-1.5 text-center transition-transform active:scale-95"
              @click="pickQuickDate(0)"
            >
              <text class="text-xs text-purple-600">今天</text>
            </view>
            <view
              class="flex-1 rounded-lg bg-purple-50 py-1.5 text-center transition-transform active:scale-95"
              @click="pickQuickDate(1)"
            >
              <text class="text-xs text-purple-600">明天</text>
            </view>
            <view
              class="flex-1 rounded-lg bg-purple-50 py-1.5 text-center transition-transform active:scale-95"
              @click="pickQuickDate(3)"
            >
              <text class="text-xs text-purple-600">三天后</text>
            </view>
            <view
              class="flex-1 rounded-lg bg-purple-50 py-1.5 text-center transition-transform active:scale-95"
              @click="pickQuickDate(7)"
            >
              <text class="text-xs text-purple-600">下周</text>
            </view>
          </view>
          <wd-input
            v-model="formDueDate"
            placeholder="YYYY-MM-DD"
          />
        </view>

        <!-- 操作按钮 -->
        <view class="flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showTaskPopup = false">
              取消
            </wd-button>
          </view>
          <view class="flex-1">
            <wd-button type="error" block custom-class="!bg-gradient-to-r !from-purple-500 !to-pink-500" @click="saveTask">
              保存
            </wd-button>
          </view>
        </view>
      </view>
    </wd-popup>

    <!-- 新建/编辑技能弹窗 -->
    <wd-popup
      v-model="showSkillPopup"
      position="bottom"
      :safe-area-inset-bottom="true"
      closable
      custom-class="!rounded-t-3xl"
    >
      <view class="px-5 pb-6 pt-2">
        <view class="mb-4 text-center">
          <text class="text-lg text-gray-800 font-bold">
            {{ isEditSkill ? '编辑技能' : '添加技能' }}
          </text>
        </view>

        <!-- 技能名称 -->
        <view class="mb-6">
          <text class="mb-1.5 block text-sm text-gray-600 font-medium">技能名称 <text class="text-red-500">*</text></text>
          <wd-input
            v-model="skillFormName"
            placeholder="请输入技能名称"
            clearable
            :maxlength="15"
          />
        </view>

        <!-- 熟练度 -->
        <view class="mb-6">
          <view class="mb-2 flex items-center justify-between">
            <text class="text-sm text-gray-600 font-medium">熟练度</text>
            <text class="text-lg text-purple-600 font-bold">{{ Math.round(skillFormLevel) }}%</text>
          </view>
          <view class="px-1">
            <wd-slider
              v-model="skillFormLevel"
              :min="0"
              :max="100"
              :step="1"
              active-color="#a855f7"
            />
          </view>
          <view class="mt-1 flex justify-between text-xs text-gray-400">
            <text>入门</text>
            <text>熟练</text>
            <text>精通</text>
          </view>
        </view>

        <!-- 操作按钮 -->
        <view class="flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showSkillPopup = false">
              取消
            </wd-button>
          </view>
          <view class="flex-1">
            <wd-button type="error" block custom-class="!bg-gradient-to-r !from-purple-500 !to-pink-500" @click="saveSkill">
              保存
            </wd-button>
          </view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>
