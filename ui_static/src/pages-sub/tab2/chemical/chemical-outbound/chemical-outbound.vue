<script lang="ts" setup>
import { limsAppHazardousRecordOutboundUsingPost, limsAppHazardousRecordScanCodeUsingGet } from '@/app/service'
import { currRoute } from '@/app/providers'
import { reactive, ref } from 'vue'

defineOptions({ name: 'HazardousOutbound' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '危化品出库',
  },
})

const { zPagingRef, dataList, onBack, onCusScan, onNotify } = useZPaging()

const firstLoaded = ref(false)
const loading = ref(false)
const itemId = ref('')
const fromList = ref(false)
const scanned = ref(false)

const totalCount = ref(0)
const currentItem = ref<any | null>(null)

// 已扫码列表
const scannedList = ref<any[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, keyword: '' })

function queryList(pageNo: number, pageSize: number) {
  const { query } = currRoute()
  if (query) {
    if (query?.id) {
      itemId.value = query.id as string
    }
    if (query?.item) {
      try {
        const item = JSON.parse(decodeURIComponent(query.item as string))
        console.log('item::', item)
        // eslint-disable-next-line style/max-statements-per-line
        fromList.value = true; scanned.value = true
        currentItem.value = { ...item }
      }
      catch {}
    }
  }

  zPagingRef.value?.complete(scannedList.value)
  totalCount.value = scannedList.value.length
  firstLoaded.value = true
  uni.hideLoading()
}

function onRemoveScanItem(idx: number) {
  scannedList.value.splice(idx, 1)
  zPagingRef.value?.complete(scannedList.value)
  totalCount.value = scannedList.value.length
  firstLoaded.value = true
  uni.hideLoading()
}

function onConfirmOutbound() {
  if (!currentItem.value)
    return
  // eslint-disable-next-line style/max-statements-per-line
  if (!scannedList.value.length) { onNotify({ message: '请扫码添加条码', type: 'danger' }); return }

  loading.value = true
  const codes = scannedList.value.map(item => item.code)
  limsAppHazardousRecordOutboundUsingPost({
    body: {
      id: currentItem.value.id,
      codeList: codes,
    },
  }).then((res: any) => {
    if (res.success) {
      loading.value = false
      onNotify({ message: '出库成功', type: 'success' })
      setTimeout(() => onBack(), 250)
    }
  }).catch(() => {
    loading.value = false
    onNotify({ message: '出库失败，请重试', type: 'danger' })
  })
}

// eslint-disable-next-line style/max-statements-per-line
function init() { setTimeout(() => zPagingRef.value?.refresh(), 250) };
// eslint-disable-next-line style/max-statements-per-line
if (typeof onShow == 'function') { onShow(() => { init() }) }
else { init() }

function onScanOutbound() {
  onCusScan((code) => {
    const rows = scannedList.value
    if (rows?.findIndex((row: any) => row.code === code) > -1) {
      onNotify({ message: '存在相同条码', type: 'success' })
    }
    else {
      uni.showLoading({ title: '识别中...', mask: true })
      limsAppHazardousRecordScanCodeUsingGet({ params: { code } }).then((res: any) => {
        if (res.success) {
          const item = res.data
          scannedList.value.push({ ...item })
          setTimeout(() => { zPagingRef.value?.refresh() }, 350)
        }
      }).finally(() => { setTimeout(() => uni.hideLoading()) })
    }
  })
}
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F7F8FA]" :fixed="true" :auto="false" :auto-show-back-to-top="true"
    :enable-back-to-top="true" :show-refresher-when-reload="true" :auto-scroll-to-top-when-reload="true" :auto-clean-list-when-reload="true"
    safe-area-inset-bottom empty-view-text="暂无危化品物品数据" :loading-more-no-more-text="`已加载完，共${totalCount}条记录`" @query="queryList"
  >
    <template #top>
      <view class="bg-white">
        <wd-navbar safe-area-inset-top title="危化品出库" left-arrow @click-left="onBack" />
      </view>
      <view v-if="currentItem" class="bg-white p-4">
        <view class="mb-2 flex items-center"><text class="w-120rpx text-24rpx text-gray-400">物料编号</text><text class="ml-2 text-26rpx text-gray-800">{{ currentItem.procureCode }}</text></view>
        <view class="mb-2 flex items-center"><text class="w-120rpx text-24rpx text-gray-400">物料名称</text><text class="ml-2 text-26rpx text-gray-800">{{ currentItem.procureName }}</text></view>
        <view class="mb-2 flex items-center"><text class="w-120rpx text-24rpx text-gray-400">供应商名称</text><text class="ml-2 text-26rpx text-gray-800">{{ currentItem.supplierName }}</text></view>
        <view class="mb-2 flex items-center"><text class="w-120rpx text-24rpx text-gray-400">采购规格</text><text class="ml-2 text-26rpx text-gray-800">{{ currentItem.procureSpec }}/{{ currentItem.procureUnit }}</text></view>
        <view class="grid grid-cols-2 mt-2 gap-2 rounded-12rpx bg-gray-50 p-3 text-24rpx">
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">申请科室：    </view>{{ currentItem.recordDepartName }}  </view>
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">申请人：      </view>{{ currentItem.recordName }}        </view>
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">领用科室：    </view>{{ currentItem.receiveDepartName }} </view>
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">关联科研项目： </view>{{ currentItem.projectName }}      </view>
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">领用人：      </view>{{ currentItem.receiveName }}       </view>
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">申请领用数量： </view>{{ currentItem.recordNumber }} {{ currentItem.procureUnit }}</view>
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">实际领用数量： </view>{{ currentItem.alreadyNumber }} {{ currentItem.procureUnit }}</view>
          <view class="relative min-h-6 pl-23"><view class="absolute left-1 top-0 w-22 text-right">领用时间：     </view>{{ currentItem.recordTime || '--' }}</view>
        </view>
      </view>
    </template>
    <!-- 列表 -->
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <!-- 列表 -->
    <view v-else class="p-3">
      <view v-for="(item, idx) in dataList" :key="item.id" class="relative mb-3 rounded-12rpx bg-white p-3 shadow-sm">
        <wd-icon name="close-circle" size="36px" color="red" class="absolute -right-3 -top-3" @click="onRemoveScanItem(idx)" />
        <view class="mb-2 space-y-1">
          <view class="flex justify-between"><text class="text-xs text-gray-400">物料条码</text><text class="text-sm text-gray-800">{{ item.code }}</text></view>
          <view class="flex justify-between"><text class="text-xs text-gray-400">物料名称</text><text class="text-sm text-gray-800">{{ item.hazardousInventory.procureName }}</text></view>
          <view class="flex justify-between"><text class="text-xs text-gray-400">供应商</text><text class="text-sm text-gray-600">{{ item.hazardousInventory.supplierName }}</text></view>
          <view class="flex justify-between"><text class="text-xs text-gray-400">采购规格</text><text class="text-sm text-gray-600">{{ item.hazardousInventory.procureSpec }}</text></view>
          <view class="flex justify-between"><text class="text-xs text-gray-400">有效期</text><text class="text-sm text-gray-600">{{ item.endTime || '--' }}</text></view>
        </view>
      </view>
    </view>
    <template #bottom>
      <view class="flex gap-4 border-t border-[#eee] bg-white px-4 py-3">
        <wd-button type="primary" icon="scan" round block @click="onScanOutbound">扫码添加</wd-button>
        <wd-button type="primary" round block @click="onConfirmOutbound()">确认出库</wd-button>
      </view>
    </template>
  </z-paging>
</template>
