<script setup lang="ts">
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
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4">
      <!-- 头部：当前模式 -->
      <view class="mt-4 flex items-center gap-3">
        <view :class="`w-10 h-10 rounded-xl bg-gradient-to-br ${MODE_LIST.find(m => m.id === currentMode)?.gradient} flex items-center justify-center`">
          <text class="text-xl">{{ MODE_LIST.find(m => m.id === currentMode)?.icon }}</text>
        </view>
        <view class="flex-1">
          <view class="flex items-center gap-2">
            <text class="text-base font-bold text-main">{{ MODE_LIST.find(m => m.id === currentMode)?.name }}</text>
            <view class="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30">
              <text class="text-[10px] text-emerald-500 dark:text-emerald-400">运行中</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 选择模式 -->
      <view class="mt-5 grid grid-cols-2 gap-3">
        <view
          v-for="mode in MODE_LIST"
          :key="mode.id"
          class="rounded-2xl p-4 active:scale-[0.97] transition-all border"
          :class="currentMode === mode.id
            ? `bg-gradient-to-br ${mode.gradient} border-white/20 shadow-lg`
            : 'bg-card border-card'"
          @click="handleQuickSwitch(mode.id)"
        >
          <view class="flex items-center justify-between">
            <view
              class="w-10 h-10 rounded-xl flex items-center justify-center"
              :class="currentMode === mode.id ? 'bg-white/25' : 'bg-card-sub'"
            >
              <text class="text-lg">{{ mode.icon }}</text>
            </view>
            <view
              v-if="currentMode === mode.id"
              class="px-2 py-0.5 rounded-full bg-white/25"
            >
              <text class="text-[10px] font-bold text-white">当前</text>
            </view>
          </view>
          <text
            class="mt-3 block text-sm font-bold"
            :class="currentMode === mode.id ? 'text-white' : 'text-main'"
          >{{ mode.name }}</text>
        </view>
      </view>

      <!-- 默认模式 -->
      <view class="mt-5">
        <view
          class="rounded-2xl bg-card border border-card p-4 flex items-center justify-between active:bg-card-sub transition-colors"
          @click="showDefaultModePicker = true"
        >
          <text class="text-sm text-sub">默认启动模式</text>
          <view class="flex items-center gap-1.5">
            <text class="text-sm text-sub">{{ defaultModeConfig.icon }} {{ defaultModeConfig.name }}</text>
            <text class="text-faint">›</text>
          </view>
        </view>
      </view>

      <!-- 默认模式弹窗 -->
      <wd-popup
        v-model="showDefaultModePicker"
        position="bottom"
        :safe-area-inset-bottom="true"
        custom-style="border-top-left-radius: 24px; border-top-right-radius: 24px;"
        :custom-style="`border-top-left-radius: 24px; border-top-right-radius: 24px; ${$theme === 'dark' ? 'background:#141b2d;' : 'background:#ffffff;'}`"
      >
        <view class="m-auto max-w-[480px] p-4">
          <view class="mb-4 text-center text-base font-bold text-main">选择默认模式</view>
          <view
            v-for="mode in MODE_LIST"
            :key="mode.id"
            class="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 active:scale-[0.98] transition-all"
            :class="defaultMode === mode.id ? `bg-gradient-to-r ${mode.gradient}` : 'bg-card-sub'"
            @click="changeDefaultMode(mode.id)"
          >
            <text class="text-xl">{{ mode.icon }}</text>
            <text
              class="flex-1 text-sm font-medium"
              :class="defaultMode === mode.id ? 'text-white' : 'text-sub'"
            >
              {{ mode.name }}
            </text>
            <wd-icon v-if="defaultMode === mode.id" name="check" size="18px" color="#fff" />
          </view>
          <view class="mt-3">
            <wd-button block @click="showDefaultModePicker = false">关闭</wd-button>
          </view>
        </view>
      </wd-popup>
    </view>
  </view>
</template>
