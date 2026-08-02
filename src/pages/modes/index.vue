<script lang="ts" setup>
import { MODE_LIST, getDefaultMode, setDefaultMode, getModeConfig, type AppMode } from '@/app/providers/modeManager'
import { useMode } from '@/hooks/useMode'

defineOptions({ name: 'Modes' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '模式中心',
  },
})

const { currentMode, switchMode } = useMode()
const defaultMode = ref<AppMode>(getDefaultMode())
const showDefaultModePicker = ref(false)

const defaultModeConfig = computed(() => getModeConfig(defaultMode.value))
const currentModeConfig = computed(() => getModeConfig(currentMode.value))

const modeInfoMap: Record<AppMode, string> = {
  work: '倒计时 / 休息提醒 / 喝水提醒',
  travel: '项目跟踪 / 驻场打卡 / 差旅清单 / 时区',
  fitness: '居家 / 室外 / 健身房训练',
  advanced: '学习计时 / 实践看板',
}

function handleQuickSwitch(mode: AppMode) {
  switchMode(mode)
  uni.showToast({ title: `已切换到${getModeConfig(mode).name}`, icon: 'none' })
}

function changeDefaultMode(mode: AppMode) {
  defaultMode.value = mode
  setDefaultMode(mode)
  showDefaultModePicker.value = false
  uni.showToast({ title: '已设置默认模式', icon: 'success' })
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pt-safe">
    <view class="m-auto max-w-[480px] px-4 pb-8">
      <!-- 当前模式卡 -->
      <!-- <view class="mt-4 animate-fade-in-up">
        <view class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-500 p-5 shadow-lg">
          <view class="flex items-center justify-between">
            <view>
              <text class="text-xs text-white/70">当前模式</text>
              <view class="mt-1 flex items-center gap-2">
                <text class="text-2xl">{{ currentModeConfig.icon }}</text>
                <text class="text-xl font-bold text-white">{{ currentModeConfig.name }}</text>
              </view>
              <text class="mt-1 block text-xs text-white/70">{{ modeInfoMap[currentMode] }}</text>
            </view>
            <view class="h-14 w-14 flex items-center justify-center rounded-full bg-white/20">
              <text class="text-3xl">{{ currentModeConfig.icon }}</text>
            </view>
          </view>
        </view>
      </view> -->

      <!-- 模式选择 -->
      <view class="mt-5 animate-fade-in-up">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full bg-blue-500" />
          <text class="text-base font-bold text-gray-700">选择模式</text>
        </view>

        <view class="grid grid-cols-2 gap-3">
          <view
            v-for="mode in MODE_LIST"
            :key="mode.id"
            class="flex flex-col items-center rounded-2xl p-4 transition-all duration-300 active:scale-95"
            :class="currentMode === mode.id ? `bg-gradient-to-br ${mode.gradient} shadow-lg` : 'bg-white shadow-sm'"
            @click="handleQuickSwitch(mode.id)"
          >
            <view
              class="h-12 w-12 flex items-center justify-center rounded-full mb-2"
              :class="currentMode === mode.id ? 'bg-white/30' : 'bg-gray-50'"
            >
              <text class="text-2xl">{{ mode.icon }}</text>
            </view>
            <text
              class="text-sm font-bold"
              :class="currentMode === mode.id ? 'text-white' : 'text-gray-700'"
            >
              {{ mode.name }}
            </text>
            <text
              class="mt-1 text-center text-xs leading-tight"
              :class="currentMode === mode.id ? 'text-white/80' : 'text-gray-400'"
            >
              {{ modeInfoMap[mode.id] }}
            </text>
            <view
              v-if="currentMode === mode.id"
              class="mt-2 rounded-full bg-white/30 px-3 py-0.5 text-xs text-white"
            >
              当前
            </view>
          </view>
        </view>
      </view>

      <!-- 默认模式设置 -->
      <view class="mt-5 animate-fade-in-up">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full bg-green-500" />
          <text class="text-base font-bold text-gray-700">启动设置</text>
        </view>

        <view class="rounded-xl bg-white shadow-sm overflow-hidden">
          <view
            class="flex items-center justify-between p-4"
            @click="showDefaultModePicker = true"
          >
            <view>
              <text class="text-sm font-medium text-gray-700">默认模式</text>
              <text class="mt-0.5 block text-xs text-gray-400">应用启动时默认进入的模式</text>
            </view>
            <view class="flex items-center gap-1">
              <text class="text-sm">{{ defaultModeConfig.icon }} {{ defaultModeConfig.name }}</text>
              <wd-icon name="arrow-right" size="16px" color="#9ca3af" />
            </view>
          </view>
        </view>
      </view>

      <!-- 默认模式选择弹窗 -->
      <wd-popup
        v-model="showDefaultModePicker"
        position="bottom"
        :safe-area-inset-bottom="true"
        custom-style="border-top-left-radius: 24px; border-top-right-radius: 24px;"
      >
        <view class="m-auto max-w-[480px] p-4">
          <view class="mb-1 text-center text-base font-bold text-gray-800">选择默认模式</view>
          <view class="mb-3 text-center text-xs text-gray-400">应用启动时默认进入的模式</view>
          <view
            v-for="mode in MODE_LIST"
            :key="mode.id"
            class="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 transition-all active:scale-95"
            :class="defaultMode === mode.id ? `bg-gradient-to-r ${mode.gradient}` : 'bg-gray-50'"
            @click="changeDefaultMode(mode.id)"
          >
            <text class="text-xl">{{ mode.icon }}</text>
            <text
              class="flex-1 text-sm font-medium"
              :class="defaultMode === mode.id ? 'text-white' : 'text-gray-700'"
            >
              {{ mode.name }}
            </text>
            <wd-icon
              v-if="defaultMode === mode.id"
              name="check"
              size="18px"
              color="#fff"
            />
          </view>
          <view class="mt-3">
            <wd-button block @click="showDefaultModePicker = false">关闭</wd-button>
          </view>
        </view>
      </wd-popup>
    </view>
  </view>
</template>
