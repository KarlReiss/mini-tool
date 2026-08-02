<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { limsAppSignAllListUsingGet } from '@/app/service'

defineOptions({ name: 'TrainingList' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '学习记录',
  },
})

interface TrainingItem {
  dataId: string
  title: string
  description: string
  createTime: string
  signStatus: string
}

const { zPagingRef, dataList, onBack, navTo } = useZPaging()

const firstLoaded = ref(false)
const totalCount = ref(0)

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  // tb_lab_info（实验记录签字）, lims_visit_request（来访申请签字）, tb_lims_training_learn_record（学习记录签字）
  type: 'tb_lims_training_learn_record',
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

function onDetail(item: TrainingItem) {
  navTo(`/pages-sub/tab3/training/training-detail?dataId=${item.dataId}`)
}

onShow(() => {
  setTimeout(() => zPagingRef.value?.refresh(), 250)
})
</script>

<template>
  <z-paging
    ref="zPagingRef"
    v-model="dataList"
    paging-class="bg-[#F7F8FA]"
    :fixed="true" :auto="false"
    :show-refresher-when-reload="true"
    :auto-scroll-to-top-when-reload="false"
    :auto-clean-list-when-reload="true"
    safe-area-inset-bottom
    empty-view-text="暂无学习记录签字"
    :loading-more-no-more-text="`已加载完，共${totalCount}条记录`"
    @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="学习记录" left-arrow @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="px-4 pt-4">
      <view
        v-for="item in dataList"
        :key="item.dataId"
        class="mb-4 cursor-pointer bg-white p-4"
        @click="onDetail(item)"
      >
        <view class="mb-2 flex items-center justify-between">
          <text class="text-sm text-gray-800 font-medium">{{ item.title }}</text>
          <text
            class="absolute right-0.5 top-1 w-10 rounded-full px-2 py-0.5 text-xs"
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
