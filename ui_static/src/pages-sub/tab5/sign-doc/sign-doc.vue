<script lang="ts" setup>
import { onShow } from '@dcloudio/uni-app'
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { getSignFileList } from '@/app/api/index'

defineOptions({
  name: 'SignDocPage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '实验记录签字',
  },
})

interface SignDocItem {
  id: string
  fileName: string
  createTime: string
  status: number
}

const {
  zPagingRef,
  dataList,
  onBack,
  onNotify,
  staticFileUrl
} = useZPaging()

const firstLoaded = ref(false)
const totalCount = ref(0)

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  signUserId: '',
  keyword: '',
})

function eventHandle(): void {
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 250)
}

function queryList(pageNo: number = 1, pageSize: number = 10): void {
  queryParams.pageNo = pageNo
  queryParams.pageSize = pageSize

  getSignFileList(queryParams)
    .then((resp: any) => {
      totalCount.value = resp?.data?.total || 0
      zPagingRef.value?.complete(resp?.data?.records || false)
    })
    .catch(() => {
      zPagingRef.value?.complete([], true)
    })
    .finally(() => {
      setTimeout(() => {
        firstLoaded.value = true
      }, 350)
      uni.hideLoading()
    })
}

function onSearch(event: any): void {
  const searchData = event
  queryParams.keyword = searchData
  zPagingRef.value?.refresh()
}

function handleGoSign(id: string): void {
  uni.navigateTo({
    url: `/pages/tabs/tab1/doc-sign?id=${id}&showSign=true`,
  })
}

onShow(() => {
  // 可以在这里添加页面显示时的逻辑
})

onShow(() => {
  uni.$on('app-list-refresh', eventHandle)
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 450)
})

onUnmounted(() => {
  uni.$off('app-list-refresh', eventHandle)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-white" :fixed="true" :auto="false" safe-area-inset-bottom
    :show-refresher-when-reload="true" :auto-scroll-to-top-when-reload="false" :auto-clean-list-when-reload="true"
    empty-view-text="暂无待签署数据" :loading-more-no-more-text="`已加载完，共${totalCount}条记录`" @query="queryList"
  >
    <template #top>
      <view class="relative">
        <image
          class="absolute left-0 right-0 top-0 aspect-[2.435/1] h-auto w-full"
          :src="`${staticFileUrl}imgs/top_bg.png`"
        />
        <wd-navbar safe-area-inset-top title="我的待签署" left-arrow @click-left="onBack" />
        <view class="relative z-10 px-4 py-3">
          <wd-input
            v-model="queryParams.keyword"
            placeholder="请输入文件名称"
            prefix-icon="search"
            clearable custom-class="h-70rpx"
            @change="onSearch"
          />
        </view>
      </view>
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else-if="dataList.length > 0" class="bg-white p-4 pt-0">
      <view class="mt-5 w-full">
        <project-sign-doc-item v-for="(item, idx) in dataList" :key="item.id" :item="item" :hide-line="dataList.length - 1 === idx" />
      </view>
    </view>
  </z-paging>
</template>
