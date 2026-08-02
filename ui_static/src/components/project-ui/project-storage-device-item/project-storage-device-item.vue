<template>
  <view class="mb-4 rounded-16px bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)]" @click="emit('click', device)">
    <view class="mb-3 flex items-center justify-between">
      <view class="flex items-center">
        <view class="mr-3 h-12 w-12 flex items-center justify-center rounded-xl" :class="`bg-gradient-to-br ${device.gradient}`">
          <text :class="device.icon" class="text-xl text-white" />
        </view>
        <view>
          <text class="text-gray-800 font-semibold">{{ device.deviceName }}({{ device.deviceTypeName }})</text>
          <text class="block text-xs text-gray-500">样本类型：{{ device.sampleTypes }}</text>
        </view>
      </view>
      <!-- <text class="i-carbon-chevron-right text-gray-400" /> -->
    </view>
    <view class="flex justify-around rounded-xl bg-gray-50 p-3 text-center">
      <view><text class="block text-lg text-green-600 font-bold">{{ device.availableCapacity }}</text><text class="text-xs text-gray-500">可用</text></view>
      <view class="border-l border-gray-200" />
      <view><text class="block text-lg text-orange-600 font-bold">{{ device.usedCapacity }}</text><text class="text-xs text-gray-500">已用</text></view>
      <view class="border-l border-gray-200" />
      <view><text class="block text-lg text-gray-600 font-bold">{{ device.totalCapacity }}</text><text class="text-xs text-gray-500">总量</text></view>
    </view>
  </view>
</template>

<script lang="ts" setup>
defineOptions({
  name: 'ProjectStorageDeviceItem',
})

defineProps<{
  device: StorageDevice | any
}>()

const emit = defineEmits<{
  click: [device: StorageDevice]
}>()

interface StorageDevice {
  deviceId: string
  deviceName: string
  deviceType?: string
  deviceTypeName?: string
  icon?: string
  gradient?: string
  sampleTypes?: string
  available?: number
  used?: number
  total?: number
}
</script>
