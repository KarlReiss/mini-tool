<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { getReserveList } from '@/app/api'

defineOptions({
  name: 'ReservePage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '我的预约',
  },
})

interface ReserveItem {
  id: string
  deviceName: string
  reserveTime: string
  deviceReserveStatus: number
  deviceReserveStatus_dictText: string
}

const {
  zPagingRef, onlineFileUrl, staticFileUrl,
  dataList, onBack,
} = useZPaging()

const totalCount = ref(0)
const firstLoaded = ref(false)
const queryParams = ref({ pageNo: 1, pageSize: 10 })

function queryList(pageNo: number = 1, pageSize: number = 10): void {
  queryParams.value.pageNo = pageNo
  queryParams.value.pageSize = pageSize
  getReserveList(queryParams.value).then((resp: any) => {
    const records = resp?.data?.records || resp?.data || []
    totalCount.value = resp?.data?.total || 0
    zPagingRef.value?.complete(records.map(row=>({
      ...row,  deviceImg: row.deviceImg ? row.deviceImg.includes('http') ? row.deviceImg : onlineFileUrl + row.deviceImg : `${staticFileUrl}imgs/devcieCover.png`
    })) || false)
  }).catch(() => {
    zPagingRef.value?.complete([])
  }).finally(() => {
    setTimeout(() => { firstLoaded.value = true }, 350)
  })
}

onShow(() => {
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 250)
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
    empty-view-text="暂无预约数据"
    :loading-more-no-more-text="`已加载完，共${totalCount}条记录`"
    @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="我的预约" left-arrow @click-left="onBack" />
    </template>
    <view class="px-4 pt-4">
      <wd-skeleton v-if="!firstLoaded" :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
      <project-reserve-item v-for="(item, idx) in dataList" :key="item.id" :item="item" :hide-line="dataList.length - 1 === idx" />
    </view>
  </z-paging>
</template>
