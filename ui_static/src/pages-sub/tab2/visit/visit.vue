<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { limsAppSignAllListUsingGet } from '@/app/service'

defineOptions({
  name: 'Visit',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '来访申请签字',
  },
})

interface SignListItem {
  dataId: string
  title: string
  description: string
  createTime: string
  signStatus: number
}

const { zPagingRef, dataList, onBack, navTo } = useZPaging()

const firstLoaded = ref(false)
const totalCount = ref(0)

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  type: 'lims_visit_request',
})

function queryList(pageNo: number, pageSize: number) {
  queryParams.pageNo = pageNo
  queryParams.pageSize = pageSize
  limsAppSignAllListUsingGet({ params: queryParams })
    .then((resp: any) => {
      const records = resp?.data?.records || resp?.rows || []
      totalCount.value = resp?.data?.total || resp?.total || records.length
      zPagingRef.value?.complete(records, true)
    })
    .catch(() => {
      zPagingRef.value?.complete([], true)
    })
    .finally(() => {
      firstLoaded.value = true
      uni.hideLoading()
    })
}

function onDetail(item: SignListItem) {
  navTo(`/pages-sub/tab2/visit/visit-detail?dataId=${item.dataId}`)
}

onShow(() => {
  setTimeout(() => zPagingRef.value?.refresh(), 250)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F7F8FA]" :fixed="true" :auto="false" :auto-show-back-to-top="true"
    :enable-back-to-top="true" :show-refresher-when-reload="true" :auto-scroll-to-top-when-reload="false" :auto-clean-list-when-reload="true"
    safe-area-inset-bottom empty-view-text="暂无来访申请签字" :loading-more-no-more-text="`已加载完，共${totalCount}条记录`" @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="来访申请签字" custom-class="bg-transparent" left-arrow @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="px-4 pt-3 space-y-3">
      <view
        v-for="item in dataList" :key="item.dataId"
        class="cursor-pointer rounded-16rpx bg-white bg-white p-4 shadow-sm"
        @click="onDetail(item)"
      >
        <view class="mb-2 flex items-center justify-between">
          <text class="text-sm text-gray-800 font-medium">{{ item.title }}</text>
          <text
            class="ml-2 shrink-0 rounded-full px-20rpx py-4rpx text-22rpx"
            :class="item.signStatus === 1 ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'"
          >
            {{ item.signStatus === 1 ? '已签' : '待签' }}
          </text>
        </view>
        <text class="mb-2 block text-xs text-gray-500">{{ item.description }}</text>
        <view class="flex items-center text-xs text-gray-400">
          <text class="i-fa-clock-o mr-1" />{{ item.createTime }}
        </view>
      </view>
    </view>
  </z-paging>
</template>
