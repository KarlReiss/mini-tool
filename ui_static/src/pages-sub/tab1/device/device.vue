<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { getDeviceList } from '@/app/api'

defineOptions({
  name: 'DeviceListPage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '设备预约',
  },
})

const { zPagingRef, onlineFileUrl, staticFileUrl, dataList, onBack } = useZPaging()

const firstLoaded = ref(false)
const totalCount = ref(0)
const searchKeyword = ref('')

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceName: '',
})

function queryList(pageNo: number, pageSize: number) {
  queryParams.pageNo = pageNo
  queryParams.pageSize = pageSize
  getDeviceList(queryParams).then((resp: any) => {
    const records = resp?.data?.records || resp?.data || []
    totalCount.value = resp?.data?.total || records.length
    zPagingRef.value?.complete(records.map(row=>({
      ...row, 
      deviceImg: row.deviceImg ? row.deviceImg.includes('http') ? row.deviceImg : onlineFileUrl + row.deviceImg
        : `${staticFileUrl}imgs/devcieCover.png`
    })), true)
  }).catch(() => {
    zPagingRef.value?.complete([], true)
  }).finally(() => {
    firstLoaded.value = true
    uni.hideLoading()
  })
}

function onSearch() {
  queryParams.deviceName = searchKeyword.value
  setTimeout(() => zPagingRef.value?.refresh(), 250)
}

onShow(() => {
  setTimeout(() => zPagingRef.value?.refresh(), 250)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F7F8FA]" :fixed="true" :auto="false" :show-refresher-when-reload="true"
    :auto-scroll-to-top-when-reload="false" :auto-clean-list-when-reload="true" safe-area-inset-bottom empty-view-text="暂无设备"
    :loading-more-no-more-text="`已加载完，共${totalCount}条记录`" @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="设备预约" left-arrow @click-left="onBack" />
      <view class="px-3 pb-3">
        <wd-search v-model="searchKeyword" placeholder="搜索设备名称" clearable hide-cancel variant="light" custom-class="flex-1 px-0" @clear="onSearch" @search="onSearch" />
      </view>
    </template>
    <view v-if="!firstLoaded" class="px-4 pt-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="px-4">
      <project-device-apply-item v-for="item in dataList" :key="item.id" :item="item" />
    </view>
  </z-paging>
</template>
