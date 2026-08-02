<script lang="ts" setup>
import { ref } from 'vue'
import { getChemicalDetail } from '@/app/api'
import { limsAppHazardousReceiveScanBatchNumberUsingGet } from '@/app/service'

defineOptions({
  name: 'ChemicalDetail',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '危化品详情',
  },
})

const { onBack } = useZPaging()

const receiveStatusMap = {
  '0': '待审批',
  '1': '待入库',
  '2': '部分入库',
  '3': '已入库',
  0: '待审批',
  1: '待入库',
  2: '部分入库',
  3: '已入库',
}
const recordStatusMap = {
  '1': '待申请',
  '2': '审批中',
  '3': '审批通过',
  '4': '撤回',
  '5': '驳回',
  '6': '部分领取',
  '7': '已领取',
  1: '待申请',
  2: '审批中',
  3: '审批通过',
  4: '撤回',
  5: '驳回',
  6: '部分领取',
  7: '已领取',
}

const id = ref('')
const code = ref('')
const detail = ref<any | null>(null)
const firstLoaded = ref(false)

function fetchDetail(code = '') {
  // eslint-disable-next-line style/max-statements-per-line
  function onSuccess(resp: any) { detail.value = resp?.data?.receive || null }
  // eslint-disable-next-line style/max-statements-per-line
  function onError() { uni.showToast({ title: '未找到危化品信息', icon: 'none' }) } function onFinally() { firstLoaded.value = true }
  // eslint-disable-next-line style/max-statements-per-line
  if (code) { limsAppHazardousReceiveScanBatchNumberUsingGet({ params: { batchNumber: code } }).then(onSuccess).catch(onError).finally(onFinally) }
  // eslint-disable-next-line style/max-statements-per-line
  else if (id.value) { getChemicalDetail(id.value).then(onSuccess).catch(onError).finally(onFinally) }
}

onLoad((options: any) => {
  id.value = options.id || ''
  code.value = options.code || ''
  if (code.value) {
    fetchDetail(code.value)
    return
  }
  if (options?.item) {
    firstLoaded.value = true
    try {
      const item = JSON.parse(decodeURIComponent(options.item as string))
      Object.assign(detail.value, { ...item })
      console.log('detail.value::', detail.value)
    }
    catch {}
  }
  else {
    fetchDetail()
  }
})
</script>

<template>
  <z-paging
    ref="zPagingRef" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :refresher-enabled="false" :loading-more-enabled="false" :show-refresher-when-reload="false"
    :auto-clean-list-when-reload="true" hide-empty-view
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="危化品详情" left-arrow custom-class="!bg-transparent" @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="p-4">
      <view class="rounded-16rpx bg-white p-4 shadow-sm">
        <view class="mb-4 flex items-center justify-between border-b border-gray-100 pb-4">
          <text class="text-34rpx text-gray-900 font-bold">{{ detail?.procureName }}</text>
          <text
            class="rounded-full px-3 py-1 text-22rpx"
            :class="detail?.hazardousReceiveStatus == '3' || detail?.hazardousReceiveStatus_dictText === '已入库' ? 'bg-green-100 text-green-500' : detail?.hazardousReceiveStatus_dictText === '已出库' ? 'bg-blue-100 text-blue-500' : 'bg-yellow-100 text-yellow-500'"
          >
            {{ receiveStatusMap[detail?.hazardousReceiveStatus] || detail?.hazardousReceiveStatus_dictText || '--' }}
          </text>
        </view>

        <view class="space-y-3">
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">采购单编号</text>
            <text class="text-26rpx text-gray-800">{{ detail?.procureCode }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">物料编号</text>
            <text class="text-26rpx text-gray-800">{{ detail?.hazardousCode }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">物料名称</text>
            <text class="text-26rpx text-gray-800">{{ detail?.procureName }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">供应商名称</text>
            <text class="text-26rpx text-gray-800">{{ detail?.supplierName }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">批号</text>
            <text class="text-26rpx text-gray-800">{{ detail?.batchNumber }}</text>
          </view>
          <!-- <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">类型</text>
            <text class="text-26rpx text-gray-800">{{ detail?.hazardousType_dictText }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">包装方式</text>
            <text class="text-26rpx text-gray-800">{{ detail?.hazardousPackType_dictText }}</text>
          </view> -->
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">规格</text>
            <text class="text-26rpx text-gray-800">{{ detail?.procureSpec }}</text>
          </view>
          <!-- <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">单位</text>
            <text class="text-26rpx text-gray-800">{{ detail?.procureUnit }}</text>
          </view> -->
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">CAS号</text>
            <text class="text-26rpx text-gray-800">{{ detail?.procureCas }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">采购数量</text>
            <text class="text-26rpx text-gray-800">{{ detail?.receiveNumber }} {{ detail?.procureUnit }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">实际入库</text>
            <text class="text-26rpx text-gray-800">{{ detail?.inventoryNumber }} {{ detail?.procureUnit }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">收货人</text>
            <text class="text-26rpx text-gray-800">{{ detail?.inventoryPerson }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">计划交货时间</text>
            <text class="text-26rpx text-gray-800">{{ detail?.startTime || '--' }}</text>
          </view>
          <view class="flex items-center justify-between border-b border-gray-50 pb-3">
            <text class="text-26rpx text-gray-400">入库时间</text>
            <text class="text-26rpx text-gray-800">{{ detail?.inventoryTime || '--' }}</text>
          </view>
          <view class="flex items-center justify-between">
            <text class="text-26rpx text-gray-400">创建人</text>
            <text class="text-26rpx text-gray-800">{{ detail?.createBy }}</text>
          </view>
        </view>
      </view>
    </view>
  </z-paging>
</template>
