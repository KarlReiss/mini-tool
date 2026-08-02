<script lang="ts" setup>
import { ref } from 'vue'

defineOptions({
  name: 'StorageDetail',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '存储设备详情',
  },
})

const { onBack, navTo } = useZPaging()

interface StorageDetailInfo {
  id: number
  name: string
  icon: string
  gradient: string
  sampleType: string
  available: number
  used: number
  total: number
  deviceName: string
  shelfCount: number
  layersPerShelf: number
  boxesPerLayer: number
  boxSpec: string
  boxRows: number
  boxCols: number
}

interface ShelfInfo {
  id: number
  name: string
  layers: LayerInfo[]
}

interface LayerInfo {
  id: number
  name: string
  boxes: BoxInfo[]
}

interface BoxInfo {
  id: number
  name: string
  usedSlots: number
  totalSlots: number
}

const detail = ref<StorageDetailInfo>({
  id: 0,
  name: '',
  icon: '',
  gradient: '',
  sampleType: '',
  available: 0,
  used: 0,
  total: 0,
  deviceName: '',
  shelfCount: 0,
  layersPerShelf: 0,
  boxesPerLayer: 0,
  boxSpec: '',
  boxRows: 9,
  boxCols: 9,
})

const usagePercent = ref(0)
const shelves = ref<ShelfInfo[]>([])
const expandedShelf = ref<number | null>(null)
const expandedLayer = ref<number | null>(null)

const mockDetails: Record<number, Partial<StorageDetailInfo>> = {
  1: { deviceName: '超低温冰箱-01', shelfCount: 6, layersPerShelf: 4, boxesPerLayer: 5, boxSpec: '9×9 81格', boxRows: 9, boxCols: 9 },
  2: { deviceName: '冷藏柜-01', shelfCount: 4, layersPerShelf: 3, boxesPerLayer: 4, boxSpec: '8×8 64格', boxRows: 8, boxCols: 8 },
  3: { deviceName: '切片柜-01', shelfCount: 8, layersPerShelf: 5, boxesPerLayer: 6, boxSpec: '10×10 100格', boxRows: 10, boxCols: 10 },
  4: { deviceName: '石蜡柜-01', shelfCount: 3, layersPerShelf: 3, boxesPerLayer: 4, boxSpec: '6×6 36格', boxRows: 6, boxCols: 6 },
  5: { deviceName: '液氮罐-01', shelfCount: 2, layersPerShelf: 3, boxesPerLayer: 3, boxSpec: '5×5 25格', boxRows: 5, boxCols: 5 },
}

function generateShelves(): ShelfInfo[] {
  const result: ShelfInfo[] = []
  const { shelfCount, layersPerShelf, boxesPerLayer, boxRows, boxCols } = detail.value
  const totalSlots = boxRows * boxCols
  for (let s = 1; s <= shelfCount; s++) {
    const layers: LayerInfo[] = []
    for (let l = 1; l <= layersPerShelf; l++) {
      const boxes: BoxInfo[] = []
      for (let b = 1; b <= boxesPerLayer; b++) {
        const usedSlots = Math.floor(Math.random() * totalSlots)
        boxes.push({ id: s * 1000 + l * 100 + b, name: `${s}-${l}-${b}`, usedSlots, totalSlots })
      }
      layers.push({ id: s * 100 + l, name: `第${l}层`, boxes })
    }
    result.push({ id: s, name: `冻存架${s}`, layers })
  }
  return result
}

function toggleShelf(id: number) {
  expandedShelf.value = expandedShelf.value === id ? null : id
  expandedLayer.value = null
}

function toggleLayer(id: number) {
  expandedLayer.value = expandedLayer.value === id ? null : id
}

function onGoBoxDetail(box: BoxInfo) {
  const boxParam = {
    ...box,
    deviceName: detail.value.deviceName,
    sampleType: detail.value.sampleType,
    boxRows: detail.value.boxRows,
    boxCols: detail.value.boxCols,
    boxSpec: detail.value.boxSpec,
  }
  navTo(`/pages-sub/tab2/sample-storage/storage-box-detail/storage-box-detail?item=${encodeURIComponent(JSON.stringify(boxParam))}`)
}

onLoad((options: any) => {
  if (options?.item) {
    try {
      const item = JSON.parse(decodeURIComponent(options.item as string))
      Object.assign(detail.value, item)
      const mock = mockDetails[item.id] || {}
      Object.assign(detail.value, mock)
      usagePercent.value = detail.value.total > 0 ? Math.round((detail.value.used / detail.value.total) * 100) : 0
      shelves.value = generateShelves()
    }
    catch {}
  }
})
</script>

<template>
  <z-paging
    ref="zPagingRef" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :refresher-enabled="false" :auto-scroll-to-top-when-reload="false" :loading-more-enabled="false"
    :show-refresher-when-reload="false" :auto-clean-list-when-reload="true" hide-empty-view
  >
    <template #top>
      <wd-navbar safe-area-inset-top :title="detail.name + '详情'" left-arrow custom-class="!bg-transparent" @click-left="onBack" />
    </template>
    <view class="p-4">
      <view class="rounded-16rpx bg-white p-4 shadow-sm mb-4">
        <view class="mb-4 flex items-center border-b border-gray-100 pb-4">
          <view class="mr-3 h-12 w-12 flex items-center justify-center rounded-xl" :class="`bg-gradient-to-br ${detail.gradient}`">
            <text :class="detail.icon" class="text-xl text-white" />
          </view>
          <view>
            <text class="text-gray-800 font-semibold text-34rpx">{{ detail.name }}</text>
            <text class="block text-xs text-gray-500">样本类型：{{ detail.sampleType }}</text>
          </view>
        </view>

        <view class="mb-4">
          <text class="mb-3 block text-28rpx text-gray-800 font-semibold">基本信息</text>
          <view class="space-y-3">
            <view class="flex items-center justify-between border-b border-gray-50 pb-3">
              <text class="text-26rpx text-gray-400">设备名称</text>
              <text class="text-26rpx text-gray-800 font-medium">{{ detail.deviceName || '--' }}</text>
            </view>
            <view class="flex items-center justify-between border-b border-gray-50 pb-3">
              <text class="text-26rpx text-gray-400">样本类型</text>
              <text class="text-26rpx text-gray-800 font-medium">{{ detail.sampleType || '--' }}</text>
            </view>
            <view class="flex items-center justify-between border-b border-gray-50 pb-3">
              <text class="text-26rpx text-gray-400">可存放冻存架</text>
              <text class="text-26rpx text-gray-800 font-medium">{{ detail.shelfCount || '--' }} 架</text>
            </view>
            <view class="flex items-center justify-between border-b border-gray-50 pb-3">
              <text class="text-26rpx text-gray-400">冻存架层数</text>
              <text class="text-26rpx text-gray-800 font-medium">{{ detail.layersPerShelf || '--' }} 层/架</text>
            </view>
            <view class="flex items-center justify-between border-b border-gray-50 pb-3">
              <text class="text-26rpx text-gray-400">每层存放冻存盒</text>
              <text class="text-26rpx text-gray-800 font-medium">{{ detail.boxesPerLayer || '--' }} 盒</text>
            </view>
            <view class="flex items-center justify-between">
              <text class="text-26rpx text-gray-400">冻存盒规格</text>
              <text class="text-26rpx text-gray-800 font-medium">{{ detail.boxSpec || '--' }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="rounded-16rpx bg-white p-4 shadow-sm mb-4">
        <text class="mb-4 block text-28rpx text-gray-800 font-semibold">存储容量</text>
        <view class="space-y-3">
          <view class="flex items-center justify-between">
            <text class="text-26rpx text-gray-400">总容量</text>
            <text class="text-26rpx text-gray-800 font-medium">{{ detail.total }} 份</text>
          </view>
          <view class="h-5 w-full rounded-full bg-gray-200">
            <view class="h-5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" :style="{ width: usagePercent + '%' }" />
          </view>
          <view class="flex items-center justify-between text-xs text-gray-500">
            <text>已用 {{ detail.used }} 份</text>
            <text>可用 {{ detail.available }} 份</text>
          </view>
        </view>
      </view>

      <view class="rounded-16rpx bg-white p-4 shadow-sm">
        <text class="mb-4 block text-28rpx text-gray-800 font-semibold">冻存盒列表</text>
        <view class="space-y-3">
          <view v-for="shelf in shelves" :key="shelf.id" class="rounded-12rpx border border-gray-100 overflow-hidden">
            <view class="flex items-center justify-between bg-gray-50 px-3 py-2 cursor-pointer" @click="toggleShelf(shelf.id)">
              <view class="flex items-center">
                <text class="i-fa-th-large text-gray-400 mr-2" />
                <text class="text-26rpx text-gray-700 font-medium">{{ shelf.name }}</text>
              </view>
              <text :class="expandedShelf === shelf.id ? 'i-fa-chevron-up' : 'i-fa-chevron-down'" class="text-gray-400 text-xs" />
            </view>
            <view v-if="expandedShelf === shelf.id" class="px-3 pb-2">
              <view v-for="layer in shelf.layers" :key="layer.id" class="mt-2">
                <view class="flex items-center justify-between py-1.5 cursor-pointer" @click="toggleLayer(layer.id)">
                  <text class="text-24rpx text-gray-500">{{ layer.name }}</text>
                  <text :class="expandedLayer === layer.id ? 'i-fa-chevron-up' : 'i-fa-chevron-down'" class="text-gray-400 text-xs" />
                </view>
                <view v-if="expandedLayer === layer.id" class="grid grid-cols-5 gap-2 mt-1">
                  <view
                    v-for="box in layer.boxes"
                    :key="box.id"
                    class="flex flex-col items-center justify-center rounded-8rpx p-2 cursor-pointer"
                    :class="box.usedSlots > 0 ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'"
                    @click="onGoBoxDetail(box)"
                  >
                    <text class="text-20rpx font-medium" :class="box.usedSlots > 0 ? 'text-blue-600' : 'text-gray-500'">{{ box.name }}</text>
                    <text class="text-18rpx mt-0.5" :class="box.usedSlots > 0 ? 'text-blue-400' : 'text-gray-400'">{{ box.usedSlots }}/{{ box.totalSlots }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </z-paging>
</template>
