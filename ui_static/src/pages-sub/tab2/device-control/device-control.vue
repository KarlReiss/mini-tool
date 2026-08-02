<script lang="ts" setup>
import { limsAppEnvDeviceListUsingGet, limsAppEnvDeviceRemoteSwitchUsingPost } from '@/app/service'
import type { EnvDeviceVO } from '@/app/service/types'

defineOptions({
  name: 'DeviceControl',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '设备远程控制',
  },
})

const { zPagingRef, dataList, onBack } = useZPaging()

const firstLoaded = ref(false)

const pendingDeviceId = ref('')
const pendingAction = ref<'0' | '1'>('0')
const pendingOperator = ref('')
const showReasonModal = ref(false)
const modalTitle = ref('')

interface DeviceItem {
  deviceId: string
  name: string
  icon: string
  location: string
  info: string
  status: string
  active: boolean
  temp: string
  humidity: string
  electricity: string
  runStatus: string
  tempRange: string
  lastDataTime: string
}

const deviceIconMap: Record<string, string> = {
  培养箱: 'i-fa-leaf',
  冰箱: 'i-carbon-snowflake',
  超低温: 'i-carbon-snowflake',
  深低温: 'i-carbon-snowflake',
  灭菌: 'i-fa-fire',
  紫外: 'i-carbon-sun',
  温湿度: 'i-carbon-temperature-celsius',
  记录仪: 'i-carbon-temperature-celsius',
  离心: 'i-carbon-circle-dash',
  振荡: 'i-carbon-renew',
}

function getDeviceIcon(name: string): string {
  for (const [key, icon] of Object.entries(deviceIconMap)) {
    if (name?.includes(key))
      return icon
  }
  return 'i-fa-toggle-on'
}

function mapDevice(item: EnvDeviceVO): DeviceItem {
  const name = item.deviceName || item.deviceNo || '未知设备'
  const tempRange = (item.tempHigh != null && item.tempLow != null)
    ? `${item.tempLow}~${item.tempHigh}°C`
    : ''
  const electricityMap: Record<string, string> = { '0': '无电', '1': '低', '2': '中', '3': '较高', '4': '满' }
  return {
    deviceId: item.deviceId || '',
    name,
    icon: getDeviceIcon(name),
    location: item.address || '',
    info: item.sn ? `SN: ${item.sn}` : (item.deviceNo || ''),
    status: item.onlineStatus === '在线' ? 'online' : 'offline',
    active: item.switchStatus === '开启',
    temp: item.currentTemp != null ? `${item.currentTemp}°C` : '',
    humidity: item.currentHumidity != null ? `${item.currentHumidity}%` : '',
    electricity: electricityMap[item.electricity || ''] || '',
    runStatus: item.runStatus || '',
    tempRange,
    lastDataTime: item.lastDataTime || '',
  }
}

function queryList(pageNo: number, pageSize: number) {
  limsAppEnvDeviceListUsingGet({
    params: { pageNo, pageSize },
  }).then((res: any) => {
    const records = (res?.data?.records || []).map(mapDevice)
    zPagingRef.value?.complete(records)
  }).catch(() => {
    zPagingRef.value?.complete(false)
  }).finally(() => {
    firstLoaded.value = true
  })
}

function toggleDevice(deviceId: string) {
  const device = dataList.value.find((d: DeviceItem) => d.deviceId === deviceId)
  if (!device) return

  const wasActive = device.active
  pendingDeviceId.value = deviceId
  pendingAction.value = wasActive ? '0' : '1'
  pendingOperator.value = wasActive ? '关闭' : '开启'
  modalTitle.value = `您是否确认${pendingOperator.value}设备`
  showReasonModal.value = true
}

function onReasonConfirm(reason: string) {
  const device = dataList.value.find((d: DeviceItem) => d.deviceId === pendingDeviceId.value)
  if (!device) {
    showReasonModal.value = false
    return
  }

  const wasActive = device.active

  uni.showLoading({
    title: '处理中...',
    mask: true,
  })

  limsAppEnvDeviceRemoteSwitchUsingPost({
    body: {
      deviceId: pendingDeviceId.value,
      action: pendingAction.value,
      operator: pendingOperator.value,
      reason,
    },
  }).then((res: any) => {
    console.log('res', res)
    if (res?.success) {
      device.active = !wasActive
      uni.showToast({ title: '操作成功', icon: 'success' })
    }
    else {
      uni.showToast({ title: res?.message || '操作失败', icon: 'error' })
    }
  }).catch(() => {
    uni.showToast({ title: '操作失败', icon: 'error' })
  }).finally(() => {
    uni.hideLoading()
  })
}

onShow(() => {
  setTimeout(() => zPagingRef.value?.refresh(), 250)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :show-refresher-when-reload="true" :auto-scroll-to-top-when-reload="false" :auto-clean-list-when-reload="true"
    empty-view-text="暂无设备数据" @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="设备远程控制" left-arrow @click-left="onBack()" />
    </template>
    <view v-if="!firstLoaded" class="px-4 pt-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="px-4 pt-3">
      <project-device-control-item
        v-for="device in dataList"
        :key="device.deviceId"
        :device="device"
        @toggle="toggleDevice"
      />
    </view>
    <cus-modal-input
      v-model:visible="showReasonModal"
      :title="modalTitle"
      placeholder="请输入操作理由（必填）"
      :confirm-text="pendingOperator === '关闭' ? '确认关闭' : '确认开启'"
      cancel-text="取消"
      @confirm="onReasonConfirm"
    />
  </z-paging>
</template>
