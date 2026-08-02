<script lang="ts" setup>
defineOptions({ name: 'Settings' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '设置',
  },
})

import { DEFAULT_SCHEDULE, getSchedule, saveSchedule } from '@/app/providers/workSchedule'
import type { WorkSchedule } from '@/app/providers/workSchedule'

const schedule = ref<WorkSchedule>(getSchedule())
const breakIntervalStr = ref(String(schedule.value.breakInterval))

watch(breakIntervalStr, (val) => {
  const num = Number(val)
  if (!isNaN(num) && num > 0) {
    schedule.value.breakInterval = num
  }
})

const weekLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const weekValues = [0, 1, 2, 3, 4, 5, 6]

function isWorkDayChecked(day: number): boolean {
  return schedule.value.workDays.includes(day)
}

function toggleWorkDay(day: number) {
  const idx = schedule.value.workDays.indexOf(day)
  if (idx >= 0) {
    schedule.value.workDays.splice(idx, 1)
  }
  else {
    schedule.value.workDays.push(day)
    schedule.value.workDays.sort()
  }
}

function handleSave() {
  saveSchedule(schedule.value)
  uni.showToast({ title: '保存成功', icon: 'success' })
}

function handleReset() {
  schedule.value = { ...DEFAULT_SCHEDULE, workDays: [...DEFAULT_SCHEDULE.workDays] }
  breakIntervalStr.value = String(DEFAULT_SCHEDULE.breakInterval)
  saveSchedule(schedule.value)
  uni.showToast({ title: '已恢复默认', icon: 'success' })
}
</script>

<template>
  <view class="min-h-screen bg-gray-50">
    <view class="m-auto max-w-[480px] px-4 py-4">
      <!-- 工作日程 -->
      <view class="mb-2 flex items-center gap-2">
        <view class="h-4 w-1 rounded-full bg-green-500" />
        <text class="text-base font-bold text-gray-700">
          工作日程
        </text>
      </view>

      <wd-cell-group title="上午时段" border>
        <wd-datetime-picker
          v-model="schedule.morningStart"
          type="time"
          label="上班时间"
        />
        <wd-datetime-picker
          v-model="schedule.morningEnd"
          type="time"
          label="下班时间"
        />
      </wd-cell-group>

      <wd-cell-group title="下午时段" border class="mt-4">
        <wd-datetime-picker
          v-model="schedule.afternoonStart"
          type="time"
          label="上班时间"
        />
        <wd-datetime-picker
          v-model="schedule.afternoonEnd"
          type="time"
          label="下班时间"
        />
      </wd-cell-group>

      <wd-cell-group title="工作日" border class="mt-4">
        <wd-cell title="选择工作日" center>
          <view class="flex flex-wrap gap-2">
            <view
              v-for="(label, index) in weekLabels"
              :key="weekValues[index]"
              class="flex items-center gap-1"
            >
              <wd-switch
                size="20px"
                :model-value="isWorkDayChecked(weekValues[index])"
                @change="toggleWorkDay(weekValues[index])"
              />
              <text class="text-xs text-gray-600">{{ label }}</text>
            </view>
          </view>
        </wd-cell>
      </wd-cell-group>

      <wd-cell-group title="休息提醒" border class="mt-4">
        <wd-cell title="休息间隔（分钟）" center>
          <wd-input
            v-model="breakIntervalStr"
            type="number"
            placeholder="40"
            no-border
            align="right"
          />
        </wd-cell>
      </wd-cell-group>

      <view class="mt-6 flex gap-3 px-4">
        <view class="flex-1">
          <wd-button type="success" block @click="handleSave">
            保存
          </wd-button>
        </view>
        <view class="flex-1">
          <wd-button block @click="handleReset">
            恢复默认
          </wd-button>
        </view>
      </view>
    </view>
  </view>
</template>