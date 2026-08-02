<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue'
import { getTemperatureDevice } from '@/app/api'

defineOptions({
  name: 'TemperatureMonitoringPage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '温度监控',
  },
})

interface TemperatureItem {
  id: string
  deviceName: string
  temperature: number
  status: number
  createTime: string
}

interface TabItem {
  name: string
  value: string
}

const {
  zPagingRef,
  dataList,
  onBack,
  onNotify,
} = useZPaging()

const firstLoaded = ref(false)
const totalCount = ref(0)
const selCate = ref(0)

const tabList = ref<TabItem[]>([
  { name: '液氮罐', value: 'ydg' },
  { name: '冰箱', value: 'bx' },
])

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceName: '',
  type: 'ydg',
})

function queryList(pageNo: number = 1, pageSize: number = 10): void {
  queryParams.pageNo = pageNo
  queryParams.pageSize = pageSize

  const params = {
    ...queryParams,
    type: queryParams.type,
    deviceName: queryParams.deviceName,
  }

  getTemperatureDevice(params)
    .then((resp: any) => {
      totalCount.value = resp?.data?.total || 0
      zPagingRef.value?.complete(resp?.data?.records || false)
    })
    .catch(() => {
      zPagingRef.value?.complete(false)
    })
    .finally(() => {
      setTimeout(() => {
        firstLoaded.value = true
      }, 350)
      uni.hideLoading()
    })
}

function onToggle(item: any, idx: number): void {
  selCate.value = idx
}

function onTabClick(item: TabItem): void {
  const { name, value } = item
  queryParams.type = value
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 250)
}

function onSearch(event: any): void {
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 250)
}

onShow(() => {
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 250)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F7F8FA]" :fixed="true" :auto="false" :show-refresher-when-reload="true"
    :auto-scroll-to-top-when-reload="false" :auto-clean-list-when-reload="true" safe-area-inset-bottom empty-view-text="暂无数据"
    :loading-more-no-more-text="`已加载完，共${totalCount}条记录`" @query="queryList"
  >
    <template #top>
      <view class="bg-transparent">
        <wd-navbar safe-area-inset-top title="温度监控" left-arrow @click-left="onBack" />

        <wd-tabs v-model="queryParams.type" @change="onTabClick">
          <wd-tab v-for="item in tabList" :key="item.value" :title="item.name" :value="item.value" />
        </wd-tabs>

        <view class="px-4 py-2">
          <wd-input
            v-model="queryParams.deviceName" placeholder="请输入设备名称"
            prefix-icon="search" clearable custom-class="h-70rpx"
            @clear="onSearch" @confirm="onSearch"
          />
        </view>
      </view>
    </template>

    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>

    <view v-else-if="dataList.length > 0" class="p-5">
      <project-temperature-monitoring-item v-for="(item, idx) in dataList" :key="item.id" :item="item" :hide-mb="dataList.length - 1 === idx" />
    </view>
  </z-paging>
</template>
