<script lang="ts" setup>
import { ref } from 'vue'

defineOptions({
  name: 'StorageBoxDetail',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '冻存盒详情',
  },
})

const { onBack } = useZPaging()

interface BoxDetailInfo {
  id: number
  name: string
  usedSlots: number
  totalSlots: number
  deviceName: string
  sampleType: string
  boxRows: number
  boxCols: number
  boxSpec: string
}

interface SlotInfo {
  row: number
  col: number
  label: string
  hasSample: boolean
  sampleName?: string
  sampleId?: string
  storageDate?: string
}

const boxInfo = ref<BoxDetailInfo>({
  id: 0,
  name: '',
  usedSlots: 0,
  totalSlots: 0,
  deviceName: '',
  sampleType: '',
  boxRows: 9,
  boxCols: 9,
  boxSpec: '',
})

const slots = ref<SlotInfo[]>([])
const selectedSlot = ref<SlotInfo | null>(null)
const showDetail = ref(false)

const mockSamples = [
  '肺癌组织-A01', '肺癌组织-A02', '肺癌组织-A03',
  '肝癌组织-B01', '肝癌组织-B02', '肝癌组织-B03',
  '结肠癌组织-C01', '结肠癌组织-C02', '结肠癌组织-C03',
  '乳腺癌组织-D01', '乳腺癌组织-D02', '乳腺癌组织-D03',
  '胃癌组织-E01', '胃癌组织-E02', '胃癌组织-E03',
  '宫颈癌组织-F01', '宫颈癌组织-F02', '宫颈癌组织-F03',
  '甲状腺癌组织-G01', '甲状腺癌组织-G02',
]

function generateSlots(): SlotInfo[] {
  const result: SlotInfo[] = []
  const { boxRows, boxCols, usedSlots } = boxInfo.value
  const usedSet = new Set<number>()
  while (usedSet.size < usedSlots && usedSet.size < boxRows * boxCols) {
    usedSet.add(Math.floor(Math.random() * boxRows * boxCols))
  }
  const colLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  for (let r = 0; r < boxRows; r++) {
    for (let c = 0; c < boxCols; c++) {
      const idx = r * boxCols + c
      const hasSample = usedSet.has(idx)
      const sampleIdx = idx % mockSamples.length
      result.push({
        row: r,
        col: c,
        label: `${colLabels[r]}${c + 1}`,
        hasSample,
        sampleName: hasSample ? mockSamples[sampleIdx] : undefined,
        sampleId: hasSample ? `S${Date.now().toString(36).slice(-6)}${idx}` : undefined,
        storageDate: hasSample ? '2026-06-10' : undefined,
      })
    }
  }
  return result
}

function onSlotClick(slot: SlotInfo) {
  selectedSlot.value = slot
  showDetail.value = true
}

function closeDetail() {
  showDetail.value = false
  selectedSlot.value = null
}

onLoad((options: any) => {
  if (options?.item) {
    try {
      const item = JSON.parse(decodeURIComponent(options.item as string))
      Object.assign(boxInfo.value, item)
      slots.value = generateSlots()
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
      <wd-navbar safe-area-inset-top :title="'冻存盒 ' + boxInfo.name" left-arrow custom-class="!bg-transparent" @click-left="onBack" />
    </template>
    <view class="p-4">
      <view class="rounded-16rpx bg-white p-4 shadow-sm mb-4">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-28rpx text-gray-800 font-semibold">盒内概览</text>
          <text class="text-24rpx text-gray-500">{{ boxInfo.boxSpec }}</text>
        </view>
        <view class="grid grid-cols-3 gap-3 mb-3">
          <view class="rounded-12rpx bg-green-50 p-3 text-center">
            <text class="block text-lg text-green-600 font-bold">{{ boxInfo.totalSlots - boxInfo.usedSlots }}</text>
            <text class="text-22rpx text-gray-500">空位</text>
          </view>
          <view class="rounded-12rpx bg-blue-50 p-3 text-center">
            <text class="block text-lg text-blue-600 font-bold">{{ boxInfo.usedSlots }}</text>
            <text class="text-22rpx text-gray-500">已存</text>
          </view>
          <view class="rounded-12rpx bg-gray-50 p-3 text-center">
            <text class="block text-lg text-gray-600 font-bold">{{ boxInfo.totalSlots }}</text>
            <text class="text-22rpx text-gray-500">总格</text>
          </view>
        </view>
        <view class="flex items-center justify-between text-xs text-gray-500">
          <view class="flex items-center gap-3">
            <view class="flex items-center gap-1"><view class="h-3 w-3 rounded bg-blue-100 border border-blue-200" /><text>已存</text></view>
            <view class="flex items-center gap-1"><view class="h-3 w-3 rounded bg-gray-50 border border-gray-200" /><text>空位</text></view>
          </view>
          <text>点击格子查看详情</text>
        </view>
      </view>

      <view class="rounded-16rpx bg-white p-4 shadow-sm">
        <text class="mb-3 block text-28rpx text-gray-800 font-semibold">格子布局</text>
        <view class="overflow-x-auto">
          <view class="grid gap-1" :style="{ gridTemplateColumns: `repeat(${boxInfo.boxCols}, 1fr)` }">
            <view
              v-for="slot in slots"
              :key="slot.label"
              class="flex items-center justify-center rounded-6rpx text-18rpx cursor-pointer aspect-square"
              :class="slot.hasSample ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-gray-50 text-gray-400 border border-gray-200'"
              @click="onSlotClick(slot)"
            >
              {{ slot.label }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <wd-popup v-model:visible="showDetail" position="bottom" custom-style="border-radius: 24rpx 24rpx 0 0; max-height: 60vh;">
      <view class="p-4">
        <view class="mb-4 flex items-center justify-between">
          <text class="text-32rpx text-gray-800 font-bold">格位 {{ selectedSlot?.label }}</text>
          <text class="i-fa-close text-gray-400 text-lg cursor-pointer" @click="closeDetail" />
        </view>
        <view v-if="selectedSlot?.hasSample" class="space-y-3">
          <view class="rounded-12rpx bg-blue-50 p-4">
            <view class="mb-2 flex items-center gap-2">
              <view class="h-2 w-2 rounded-full bg-blue-500" />
              <text class="text-28rpx text-gray-800 font-semibold">已存样本</text>
            </view>
            <view class="space-y-2">
              <view class="flex items-center justify-between border-b border-blue-100 pb-2">
                <text class="text-26rpx text-gray-500">样本名称</text>
                <text class="text-26rpx text-gray-800 font-medium">{{ selectedSlot.sampleName }}</text>
              </view>
              <view class="flex items-center justify-between border-b border-blue-100 pb-2">
                <text class="text-26rpx text-gray-500">样本编号</text>
                <text class="text-26rpx text-gray-800 font-medium">{{ selectedSlot.sampleId }}</text>
              </view>
              <view class="flex items-center justify-between border-b border-blue-100 pb-2">
                <text class="text-26rpx text-gray-500">存储设备</text>
                <text class="text-26rpx text-gray-800">{{ boxInfo.deviceName }}</text>
              </view>
              <view class="flex items-center justify-between border-b border-blue-100 pb-2">
                <text class="text-26rpx text-gray-500">样本类型</text>
                <text class="text-26rpx text-gray-800">{{ boxInfo.sampleType }}</text>
              </view>
              <view class="flex items-center justify-between">
                <text class="text-26rpx text-gray-500">存入日期</text>
                <text class="text-26rpx text-gray-800">{{ selectedSlot.storageDate }}</text>
              </view>
            </view>
          </view>
        </view>
        <view v-else class="rounded-12rpx bg-gray-50 p-8 text-center">
          <text class="i-fa-inbox text-gray-300 text-4xl mb-2 block" />
          <text class="text-26rpx text-gray-400">该格位暂无样本</text>
        </view>
      </view>
    </wd-popup>
  </z-paging>
</template>
