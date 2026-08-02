<script setup lang="ts">
defineOptions({ name: 'Settings' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '工作设置',
  },
})

import { DEFAULT_SCHEDULE, getSchedule, saveSchedule } from '@/app/providers/workSchedule'
import type { WorkSchedule } from '@/app/providers/workSchedule'

const schedule = ref<WorkSchedule>(getSchedule())
const breakIntervalStr = ref(String(schedule.value.breakInterval))

watch(breakIntervalStr, (val) => {
  const num = Number(val)
  if (!isNaN(num) && num > 0)
    schedule.value.breakInterval = num
})

const weekLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const weekValues = [0, 1, 2, 3, 4, 5, 6]

function isWorkDayChecked(day: number): boolean {
  return schedule.value.workDays.includes(day)
}

function toggleWorkDay(day: number) {
  const idx = schedule.value.workDays.indexOf(day)
  if (idx >= 0)
    schedule.value.workDays.splice(idx, 1)
  else {
    schedule.value.workDays.push(day)
    schedule.value.workDays.sort()
  }
}

function handleSave() {
  saveSchedule(schedule.value)
  uni.showToast({ title: '已保存', icon: 'success' })
}

function handleReset() {
  schedule.value = { ...DEFAULT_SCHEDULE, workDays: [...DEFAULT_SCHEDULE.workDays] }
  breakIntervalStr.value = String(DEFAULT_SCHEDULE.breakInterval)
  saveSchedule(schedule.value)
  uni.showToast({ title: '已恢复默认', icon: 'success' })
}
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4 py-4">
      <!-- 上午 -->
      <view class="rounded-2xl bg-card border border-card overflow-hidden">
        <view class="px-4 py-3 border-b border-divider">
          <text class="text-sm font-semibold text-sub">上午</text>
        </view>
        <view class="px-4 py-3.5 flex items-center justify-between border-b border-divider">
          <text class="text-sm text-sub">上班</text>
          <wd-datetime-picker v-model="schedule.morningStart" type="time" />
        </view>
        <view class="px-4 py-3.5 flex items-center justify-between">
          <text class="text-sm text-sub">下班</text>
          <wd-datetime-picker v-model="schedule.morningEnd" type="time" />
        </view>
      </view>

      <!-- 下午 -->
      <view class="mt-4 rounded-2xl bg-card border border-card overflow-hidden">
        <view class="px-4 py-3 border-b border-divider">
          <text class="text-sm font-semibold text-sub">下午</text>
        </view>
        <view class="px-4 py-3.5 flex items-center justify-between border-b border-divider">
          <text class="text-sm text-sub">上班</text>
          <wd-datetime-picker v-model="schedule.afternoonStart" type="time" />
        </view>
        <view class="px-4 py-3.5 flex items-center justify-between">
          <text class="text-sm text-sub">下班</text>
          <wd-datetime-picker v-model="schedule.afternoonEnd" type="time" />
        </view>
      </view>

      <!-- 工作日 -->
      <view class="mt-4 rounded-2xl bg-card border border-card overflow-hidden">
        <view class="px-4 py-3 border-b border-divider">
          <text class="text-sm font-semibold text-sub">工作日</text>
        </view>
        <view class="px-4 py-4">
          <view class="flex flex-wrap gap-2">
            <view
              v-for="(label, index) in weekLabels"
              :key="weekValues[index]"
              class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all"
              :class="isWorkDayChecked(weekValues[index])
                ? 'bg-emerald-500/20 border-emerald-500/40'
                : 'bg-card-sub border-card'"
              @click="toggleWorkDay(weekValues[index])"
            >
              <view
                class="w-3.5 h-3.5 rounded border flex items-center justify-center transition-all"
                :class="isWorkDayChecked(weekValues[index])
                  ? 'bg-emerald-500 border-emerald-500'
                  : 'border-gray-500 dark:border-gray-600 bg-transparent'"
              >
                <text v-if="isWorkDayChecked(weekValues[index])" class="text-[9px] text-white font-bold">✓</text>
              </view>
              <text class="text-xs" :class="isWorkDayChecked(weekValues[index]) ? 'text-emerald-500 dark:text-emerald-400' : 'text-muted'">{{ label }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 休息提醒 -->
      <view class="mt-4 rounded-2xl bg-card border border-card overflow-hidden">
        <view class="px-4 py-3 border-b border-divider">
          <text class="text-sm font-semibold text-sub">休息提醒</text>
        </view>
        <view class="px-4 py-3.5 flex items-center justify-between">
          <text class="text-sm text-sub">间隔（分钟）</text>
          <wd-input
            v-model="breakIntervalStr"
            type="number"
            placeholder="40"
            no-border
            align="right"
            custom-style="width: 120px;"
          />
        </view>
      </view>

      <!-- 按钮 -->
      <view class="mt-6 flex gap-3">
        <view class="flex-1">
          <wd-button type="success" block @click="handleSave">保存</wd-button>
        </view>
        <view class="flex-1">
          <wd-button block @click="handleReset">恢复默认</wd-button>
        </view>
      </view>
    </view>
  </view>
</template>
