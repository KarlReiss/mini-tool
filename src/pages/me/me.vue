<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useMode } from '@/hooks/useMode'
import { useThemeStore, type ThemeMode } from '@/app/store'
import { getTodayCups, WATER_DAILY_GOAL } from '@/app/providers/waterReminder'
import { countCompletedMealsToday, calcSleepDurationHours, getTodaySleep } from '@/app/providers/mealManager'

defineOptions({ name: 'Profile' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '我的',
  },
})

const themeStore = useThemeStore()
const { theme, mode: themeMode } = storeToRefs(themeStore)
const { currentMode } = useMode()

const todayCups = getTodayCups()
const todayMeals = countCompletedMealsToday()
const todaySleep = getTodaySleep()
const sleepHours = calcSleepDurationHours(todaySleep)

const modeLabel: Record<string, string> = {
  work: '工作中',
  fitness: '健身',
  travel: '旅行',
  advanced: '高级',
}

/* ================= 主题切换 ================= */
const themeOptions: { label: string; value: ThemeMode; icon: string }[] = [
  { label: '白天', value: 'light', icon: '☀️' },
  { label: '夜间', value: 'dark', icon: '🌙' },
  { label: '跟随系统', value: 'system', icon: '🔄' },
]

function setTheme(next: ThemeMode) {
  themeStore.setMode(next)
}

/* ================= 操作说明（前端 JSON 数据库） ================= */
interface HelpItem {
  id: string
  icon: string
  title: string
  summary: string
  steps: string[]
  tips?: string[]
}

const HELP_CENTER: HelpItem[] = [
  {
    id: 'mode',
    icon: '🧩',
    title: '如何切换模式',
    summary: '工作、旅行、健身、高级四种模式自由切换',
    steps: [
      '1. 点击首页右上角的「切换 ›」按钮',
      '2. 或点击底部 Tab「模式」进入模式中心',
      '3. 选择你需要的模式卡片即可立即生效',
      '4. 高级模式下还可在首页切换学习/实践子模式',
    ],
    tips: ['不同模式下首页会展示对应的专属功能面板'],
  },
  {
    id: 'tools',
    icon: '🧰',
    title: '工具箱使用',
    summary: '番茄钟、喝水提醒、便签、记账等快速入口',
    steps: [
      '1. 底部 Tab 栏点击「工具」进入工具箱',
      '2. 点任意图标即可打开对应小工具',
      '3. 首页上方也有常用工具的快捷入口',
      '4. 所有工具数据都保存在本地，无需联网',
    ],
    tips: ['每天必备聚合了喝水/吃饭/睡觉三大追踪功能'],
  },
  {
    id: 'pomodoro',
    icon: '🍅',
    title: '番茄钟用法',
    summary: '25分钟专注 + 5分钟休息循环',
    steps: [
      '1. 进入番茄钟，选择专注时长',
      '2. 点击「开始」按钮启动倒计时',
      '3. 结束后自动进入休息时间',
      '4. 可在工作设置中自定义每轮时长和间隔',
    ],
    tips: ['连续专注4轮后建议休息15-30分钟'],
  },
  {
    id: 'water',
    icon: '💧',
    title: '喝水提醒记录',
    summary: '每日8杯目标，一键记录喝水量',
    steps: [
      '1. 点「+ 喝一杯」每点一下按钮',
      '2. 顶部进度环显示当日完成进度',
      '3. 长按可撤销上一步操作',
      '4. 历史记录保留最近7天趋势图表',
    ],
    tips: ['默认每天8杯，可在设置页自定义目标'],
  },
  {
    id: 'notes',
    icon: '📝',
    title: '快捷便签',
    summary: '随手记录想法和待办',
    steps: [
      '1. 输入内容后点「保存」',
      '2. 点卡片上的删除按钮移除便签',
      '3. 支持按时间倒序查看最近记录',
      '4. 所有数据保存在本地存储',
    ],
  },
  {
    id: 'theme',
    icon: '🌙',
    title: '主题切换',
    summary: '白天/夜间/跟随系统三种主题模式',
    steps: [
      '1. 打开「我的」页面',
      '2. 在下方主题区域选择：☀️白天 / 🌙夜间 / 🔄跟随系统',
      '3. 切换后全局颜色立即更新',
      '4. 主题偏好会自动保存，下次启动自动生效',
    ],
  },
  {
    id: 'games',
    icon: '🎮',
    title: '小游戏中心',
    summary: '工作间隙放松一下',
    steps: [
      '1. 首页或工具箱点击「🎮 游戏」进入',
      '2. 选择喜欢的游戏卡片',
      '3. 点击「开始」即可游玩',
      '4. 点左上角返回即可退出',
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: '工作时间设置',
    summary: '自定义上班/下班时间与休息间隔',
    steps: [
      '1. 进入我的 → 常用功能 → 工作设置',
      '2. 设置上午、下午的上下班时间',
      '3. 设置工作间隔（分钟）控制番茄钟休息提醒',
      '4. 保存后自动应用到番茄钟和休息提醒',
    ],
  },
  {
    id: 'daily',
    icon: '📋',
    title: '每天必备追踪',
    summary: '喝水、吃饭、睡觉每日记录',
    steps: [
      '1. 工具箱 → 每天必备',
      '2. 点对应区块的「+」按钮即可打卡',
      '3. 支持查看过去7天趋势图',
      '4. 首页「我的」页面顶部查看今日进度',
    ],
  },
  {
    id: 'faq',
    icon: '❓',
    title: '常见问题',
    summary: '数据、权限与常见问题解答',
    steps: [
      'Q: 数据会丢失吗？\nA: 数据保存在本地存储，卸载 APP/小程序删除时会清除',
      'Q: 支持哪些平台？\nA: H5、微信小程序、APP 都可以使用',
      'Q: 需要登录吗？\nA: 大部分功能无需登录即可使用',
    ],
  },
]

/* ================= 菜单 ================= */
const menuGroups = [
  {
    title: '常用功能',
    items: [
      { icon: '🏠', label: '模式中心', path: '/pages/modes/index', color: 'from-blue-500 to-indigo-500' },
      { icon: '🧰', label: '工具箱', path: '/pages/tools/index', color: 'from-emerald-500 to-teal-500' },
      { icon: '🎮', label: '小游戏', path: '/pages/games/index', color: 'from-purple-500 to-pink-500' },
    ],
  },
  {
    title: '其他',
    items: [
      { icon: '⚙️', label: '工作设置', path: '/pages/settings/settings', color: 'from-amber-500 to-orange-500' },
      { icon: 'ℹ️', label: '关于', path: '/pages/about/about', color: 'from-slate-500 to-gray-600' },
    ],
  },
]

function go(url: string) {
  uni.navigateTo({ url })
}

function handleItemClick(item: any) {
  if (item.path)
    go(item.path)
}

/* ================= 说明中心展开控制 ================= */
const activeHelpId = ref<string | null>(null)
function toggleHelp(id: string) {
  activeHelpId.value = activeHelpId.value === id ? null : id
}
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4">
      <!-- 用户卡片 -->
      <view class="mt-4 rounded-3xl bg-hero border border-card p-5">
        <view class="flex items-center gap-4">
          <view class="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <text class="text-xl">👤</text>
          </view>
          <view class="flex-1 min-w-0">
            <view class="flex items-center gap-2">
              <text class="text-base font-bold text-main truncate">
                用户
              </text>
              <view class="px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/30">
                <text class="text-[10px] text-blue-500 dark:text-blue-400">{{ modeLabel[currentMode] || '模式' }}</text>
              </view>
            </view>
            <text class="mt-1 text-xs text-muted truncate">
              Lv.1 · 使用 1 天
            </text>
          </view>
        </view>
      </view>

      <!-- 今日数据 -->
      <view class="mt-4 grid grid-cols-3 gap-3">
        <view class="rounded-2xl bg-card border border-card p-3 text-center">
          <text class="text-xl">💧</text>
          <view class="mt-0.5 text-lg font-bold text-main">{{ todayCups }}<text class="text-xs text-muted font-normal">/{{ WATER_DAILY_GOAL }}</text></view>
          <text class="mt-0.5 text-[10px] text-muted">喝水</text>
        </view>
        <view class="rounded-2xl bg-card border border-card p-3 text-center">
          <text class="text-xl">🍽️</text>
          <view class="mt-0.5 text-lg font-bold text-main">{{ todayMeals }}<text class="text-xs text-muted font-normal">/3</text></view>
          <text class="mt-0.5 text-[10px] text-muted">吃饭</text>
        </view>
        <view class="rounded-2xl bg-card border border-card p-3 text-center">
          <text class="text-xl">�</text>
          <view class="mt-0.5 text-lg font-bold text-main">{{ sleepHours }}<text class="text-xs text-muted font-normal">h</text></view>
          <text class="mt-0.5 text-[10px] text-muted">睡觉</text>
        </view>
      </view>

      <!-- 主题切换（用户说的"找个地方放着黑/白天模式切换 -->
      <view class="mt-5">
        <view class="mb-2 flex items-center gap-2 px-1">
          <view class="w-1 h-3.5 rounded-full bg-gradient-to-b from-amber-500 to-orange-500" />
          <text class="text-sm font-semibold text-sub">主题</text>
        </view>
        <view class="rounded-2xl bg-card border border-card overflow-hidden">
          <view class="flex divide-x divide-solid border-divider">
            <view
              v-for="opt in themeOptions"
              :key="opt.value"
              class="flex-1 flex flex-col items-center gap-1 py-3 active:bg-white/5 transition-colors"
              :class="{ 'bg-card-sub': themeMode === opt.value }"
              @click="setTheme(opt.value)"
            >
              <text class="text-xl">{{ opt.icon }}</text>
              <text class="text-[11px]" :class="themeMode === opt.value ? 'text-main font-semibold' : 'text-muted'">
                {{ opt.label }}
              </text>
            </view>
          </view>
          <view class="px-4 py-2.5 text-[11px] text-faint border-t border-divider">
            当前：{{ theme === 'dark' ? '🌙 夜间模式' : '☀️ 白天模式' }}
            <template v-if="themeMode === 'system'">（跟随系统）</template>
          </view>
        </view>
      </view>

      <!-- 菜单 -->
      <view v-for="(group, gi) in menuGroups" :key="gi" class="mt-5">
        <view class="mb-2 flex items-center gap-2 px-1">
          <view class="w-1 h-3.5 rounded-full bg-gradient-to-b from-blue-500 to-purple-500" />
          <text class="text-sm font-semibold text-sub">{{ group.title }}</text>
        </view>
        <view class="rounded-2xl bg-card border border-card overflow-hidden">
          <view
            v-for="(item, ii) in group.items"
            :key="ii"
            class="flex items-center gap-3 px-4 py-3 active:bg-white/5 transition-colors"
            :class="{ 'border-t border-divider': ii > 0 }"
            @click="handleItemClick(item)"
          >
            <view
              class="w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center"
              :class="item.color"
            >
              <text class="text-base">{{ item.icon }}</text>
            </view>
            <text class="flex-1 text-sm text-sub">{{ item.label }}</text>
            <text class="text-faint">›</text>
          </view>
        </view>
      </view>

      <!-- 操作说明中心（前端 JSON 数据源） -->
      <view class="mt-5">
        <view class="mb-2 flex items-center gap-2 px-1">
          <view class="w-1 h-3.5 rounded-full bg-gradient-to-b from-emerald-500 to-teal-500" />
          <text class="text-sm font-semibold text-sub">操作说明中心</text>
          <text class="ml-auto text-[10px] text-faint">{{ HELP_CENTER.length }} 篇</text>
        </view>
        <view class="rounded-2xl bg-card border border-card overflow-hidden">
          <view
            v-for="(h, hi) in HELP_CENTER"
            :key="h.id"
            class="active:bg-white/5 transition-colors"
            :class="{ 'border-t border-divider': hi > 0 }"
          >
            <view
              class="flex items-center gap-3 px-4 py-3"
              @click="toggleHelp(h.id)"
            >
              <view class="w-9 h-9 rounded-xl bg-card-sub flex items-center justify-center shrink-0">
                <text class="text-base">{{ h.icon }}</text>
              </view>
              <view class="flex-1 min-w-0">
                <text class="block text-sm font-medium text-main">{{ h.title }}</text>
                <text class="block mt-0.5 text-[11px] text-muted truncate">{{ h.summary }}</text>
              </view>
              <text
                class="text-faint transition-transform duration-200"
                :class="{ 'rotate-90': activeHelpId === h.id }"
              >›</text>
            </view>
            <!-- 展开的详情 -->
            <view
              v-show="activeHelpId === h.id"
              class="px-4 pb-4 pt-1 border-t border-divider"
            >
              <view class="pl-12 space-y-1.5">
                <view
                  v-for="(s, si) in h.steps"
                  :key="si"
                  class="text-[12px] leading-relaxed text-sub whitespace-pre-line"
                >{{ s }}</view>
              </view>
              <view v-if="h.tips && h.tips.length" class="mt-3 ml-12 rounded-xl bg-card-sub px-3 py-2">
                <view
                  v-for="(tip, ti) in h.tips"
                  :key="ti"
                  class="text-[11px] text-muted"
                >💡 {{ tip }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部 -->
      <view class="mt-8 text-center">
        <text class="text-[11px] text-faint">超级助手 v1.0.0</text>
      </view>
    </view>
  </view>
</template>
