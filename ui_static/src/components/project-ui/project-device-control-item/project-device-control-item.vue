<template>
  <view class="mb-4 rounded-16px bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
    <view class="mb-3 flex items-center justify-between">
      <view class="flex items-center">
        <view
          class="mr-3 h-12 w-12 flex items-center justify-center rounded-xl"
          :class="device.status === 'online' ? 'bg-blue-100' : 'bg-gray-100'"
        >
          <text
            :class="[device.icon, device.status === 'online' ? 'text-blue-600' : 'text-gray-400']"
            class="text-xl"
          />
        </view>
        <view>
          <text class="text-gray-800 font-medium">{{ device.name }}</text>
          <text class="block text-xs text-gray-500">{{ device.location || '' }}<template v-if="device.location && device.info"> · </template>{{ device.info }}</text>
        </view>
      </view>
      <view @click="onToggle">
        <wd-switch
          v-model="device.active"
          :disabled="device.status !== 'online'"
          class="pointer-events-none"
        />
      </view>
    </view>
    <view class="flex flex-wrap items-center gap-2">
      <text v-if="device.status === 'online'" class="text-xs text-green-600">
        <text class="i-fa-circle mr-1" style="font-size: 8px;" />在线
      </text>
      <text v-else class="text-xs text-gray-500">
        <text class="i-fa-circle mr-1" style="font-size: 8px;" />离线
      </text>
      <text v-if="device.runStatus" class="text-xs" :class="device.runStatus === '正常' ? 'text-green-600' : 'text-red-500'">
        {{ device.runStatus }}
      </text>
      <text v-if="device.temp" class="text-xs text-blue-600">
        <text class="i-carbon-temperature-celsius mr-0.5" />{{ device.temp }}
      </text>
      <text v-if="device.tempRange" class="text-xs text-gray-400">
        阈值 {{ device.tempRange }}
      </text>
      <text v-if="device.electricity" class="text-xs text-amber-500">
        <text class="i-carbon-battery-half mr-0.5" />{{ device.electricity }}
      </text>
      <text v-if="device.lastDataTime" class="text-xs text-gray-400">
        {{ device.lastDataTime }}
      </text>
    </view>
  </view>
</template>

<script lang="ts" setup>
defineOptions({
  name: 'ProjectDeviceControlItem',
})

const props = defineProps<{
  device: DeviceItem | any
}>()

const emit = defineEmits<{
  toggle: [deviceId: string]
}>()

interface DeviceItem {
  deviceId: string
  name: string
  icon?: string
  location?: string
  info?: string
  status?: string
  active?: boolean
  temp?: string
  humidity?: string
  electricity?: string
  runStatus?: string
  tempRange?: string
  lastDataTime?: string
}

function onToggle() {
  if (props.device.status == 'online') {
    emit('toggle', props.device.deviceId)
  }
}
</script>
