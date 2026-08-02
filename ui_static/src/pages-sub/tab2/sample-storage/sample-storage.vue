<script lang="ts" setup>
import { limsAppFrameworkStoragePageUsingGet } from '@/app/service'

defineOptions({
  name: 'SampleStorage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '样本存储',
  },
})

const { zPagingRef, dataList, onBack, navTo } = useZPaging()

const firstLoaded = ref(false)
const iconMap: Record<string, string> = {
  冰箱: 'i-carbon-snowflake',
  冷藏: 'i-carbon-temperature',
  液氮: 'i-fa-fire-extinguisher',
  石蜡: 'i-fa-archive',
  切片: 'i-fa-th-large',
  培养: 'i-fa-leaf',
  refrigerator: 'i-carbon-snowflake',
  cold_cabinet: 'i-carbon-temperature',
  liquid_nitrogen: 'i-fa-archive',
  paraffin_cabinet: 'i-fa-archive',
  slide_cabinet: 'i-fa-th-large',
}

const gradientMap: Record<string, string> = {
  冰箱: 'from-blue-500 to-cyan-400',
  冷藏: 'from-teal-500 to-emerald-400',
  液氮: 'from-indigo-500 to-violet-400',
  石蜡: 'from-orange-500 to-yellow-400',
  切片: 'from-purple-500 to-pink-400',
  培养: 'from-green-500 to-lime-400',
  refrigerator: 'from-blue-500 to-cyan-400',
  cold_cabinet: 'from-teal-500 to-emerald-400',
  liquid_nitrogen: 'from-indigo-500 to-violet-400',
  paraffin_cabinet: 'from-orange-500 to-yellow-400',
  slide_cabinet: 'from-purple-500 to-pink-400',
}

function getIcon(name: string) {
  for (const [key, icon] of Object.entries(iconMap)) {
    // eslint-disable-next-line style/max-statements-per-line
    if (name?.includes(key)) { return icon }
  }
  return 'i-fa-database'
}

function getGradient(name: string) {
  for (const [key, gradient] of Object.entries(gradientMap)) {
    if (name?.includes(key)) return gradient
  }
  return 'from-gray-500 to-gray-400'
}

function mapDevice(item: any) {
  return {
    ...item,
    icon: getIcon(item.deviceName || ''),
    gradient: getGradient(item.deviceName || ''),
  }
}

function queryList(pageNo: number, pageSize: number) {
  limsAppFrameworkStoragePageUsingGet({
    params: { pageNo: String(pageNo), pageSize: String(pageSize) },
  }).then((res: any) => {
    const records = (res?.data?.records || res?.data || []).map(mapDevice)
    zPagingRef.value?.complete(records)
  }).catch((err: any) => {
    console.error('[sample-storage] API error:', err)
    zPagingRef.value?.complete(false)
  }).finally(() => {
    firstLoaded.value = true
  })
}

function onGoDetail(device: any) {
  // navTo(`/pages-sub/tab2/sample-storage/storage-detail/storage-detail?item=${encodeURIComponent(JSON.stringify(device))}`)
}

onShow(() => {
  setTimeout(() => zPagingRef.value?.refresh(), 250)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :show-refresher-when-reload="true" :auto-scroll-to-top-when-reload="false" :auto-clean-list-when-reload="true"
    empty-view-text="暂无存储设备" @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="样本存储" left-arrow @click-left="onBack()" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="px-4 pt-3 space-y-3">
      <project-storage-device-item
        v-for="device in dataList"
        :key="device.deviceId || device.id"
        :device="device"
        @click="onGoDetail"
      />
    </view>
  </z-paging>
</template>
