<template>
  <view
    class="mb-3 overflow-hidden rounded-16rpx bg-white shadow-sm"
    :class="customClass"
    @click="emit('detail', item)"
  >
    <view v-if="type === 'inbound'" class="flex items-center justify-between border-b border-gray-100 px-4 py-3">
      <text class="text-28rpx text-gray-900 font-medium">{{ item?.procureName }}</text>
      <text class="rounded-full px-3 py-1 text-22rpx" :class="statusClass(item?.reagentReceiveStatus)">
        {{ receiveStatusMap[item?.reagentReceiveStatus] || item?.reagentReceiveStatus_dictText }}
      </text>
    </view>
    <view v-if="type === 'outbound'" class="flex items-center justify-between border-b border-gray-100 px-4 py-3">
      <text class="text-28rpx text-gray-900 font-medium">{{ item?.procureName }}</text>
      <text class="rounded-full px-3 py-1 text-22rpx" :class="statusClass(item?.reagentRecordStatus)">
        {{ recordStatusMap[item?.reagentRecordStatus] || item.reagentRecordStatus_dictText }}
      </text>
    </view>

    <view v-if="type === 'inbound'" class="px-4 py-3">
      <view class="mb-2 flex items-center">
        <text class="w-80rpx text-24rpx text-gray-400">采购单</text>
        <text class="ml-2 text-26rpx text-gray-800">{{ item?.procureCode }}</text>
      </view>
      <view class="mb-2 flex items-center">
        <text class="w-80rpx text-24rpx text-gray-400">供应商</text>
        <text class="ml-2 text-26rpx text-gray-800">{{ item?.supplierName }}</text>
      </view>
      <view class="mb-2 flex items-center">
        <text class="w-80rpx text-24rpx text-gray-400">批次号</text>
        <text class="ml-2 text-26rpx text-gray-800">{{ item?.batchNumber }}</text>
      </view>

      <view class="grid grid-cols-2 mt-2 gap-2 rounded-12rpx bg-gray-50 p-3">
        <view>
          <text class="text-22rpx text-gray-400">采购数量</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.receiveNumber }} {{ item?.procureUnit }}</text>
        </view>
        <view>
          <text class="text-22rpx text-gray-400">实际入库</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.inventoryNumber }} {{ item?.procureUnit }}</text>
        </view>
        <view>
          <text class="text-22rpx text-gray-400">收货人</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.inventoryPerson || '--' }}</text>
        </view>
        <view>
          <text class="text-22rpx text-gray-400">计划交货</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.startTime || '--' }}</text>
        </view>
        <view class="col-span-2">
          <text class="text-22rpx text-gray-400">入库时间</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.inventoryTime || '--' }}</text>
        </view>
      </view>
    </view>
    <view v-if="type === 'outbound'" class="px-4 py-3">
      <view class="mb-2 flex items-center">
        <text class="w-120rpx text-24rpx text-gray-400">物料编号</text>
        <text class="ml-2 text-26rpx text-gray-800">{{ item?.procureCode }}</text>
      </view>
      <view class="mb-2 flex items-center">
        <text class="w-120rpx text-24rpx text-gray-400">供应商名称</text>
        <text class="ml-2 text-26rpx text-gray-800">{{ item?.supplierName }}</text>
      </view>
      <view class="mb-2 flex items-center">
        <text class="w-80rpx text-24rpx text-gray-400">批次号</text>
        <text class="ml-2 text-26rpx text-gray-800">{{ item?.reagentInventory?.batchNumber }}</text>
      </view>
      <view class="mb-2 flex items-center">
        <text class="w-120rpx text-24rpx text-gray-400">采购规格</text>
        <text class="ml-2 text-26rpx text-gray-800">{{ item?.procureSpec }}/{{ item?.procureUnit }}</text>
      </view>
      <view class="grid grid-cols-2 mt-2 gap-2 rounded-12rpx bg-gray-50 p-3">
        <view>
          <text class="text-22rpx text-gray-400">申请领用数量</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.recordNumber || 0 }} {{ item?.procureUnit }}</text>
        </view>
        <view>
          <text class="text-22rpx text-gray-400">实际领用数量</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.alreadyNumber || 0 }} {{ item?.procureUnit }}</text>
        </view>
        <view v-if="item?.recordTime">
          <text class="text-22rpx text-gray-400">领用时间</text>
          <text class="ml-1 text-24rpx text-gray-800">{{ item?.recordTime || '--' }}</text>
        </view>
      </view>
    </view>

    <!-- 入库 tab：待入库时显示入库按钮 -->
    <view
      v-if="type === 'inbound' && item?.batchNumber && (item?.reagentReceiveStatus == 0 || item?.reagentReceiveStatus == 1)"
      class="flex justify-end border-t border-gray-100 px-4 py-2"
    >
      <wd-button size="small" type="primary" plain @click.stop="emit('inbound', item)">
        入库
      </wd-button>
    </view>

    <!-- 出库 tab：显示确认出库按钮 -->
    <view
      v-if="type === 'outbound' && (item?.reagentRecordStatus == 3 || item?.reagentRecordStatus == 6)"
      class="flex justify-end gap-3 border-t border-gray-100 px-4 py-2"
    >
      <wd-button size="small" type="primary" plain @click.stop="emit('outbound', item)">
        确认出库
      </wd-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
defineOptions({
  name: 'ProjectReagentItem',
})

const props = withDefaults(defineProps<{
  item: any
  type?: string
  customClass?: string
}>(), {
  type: 'inbound',
  customClass: '',
})

const emit = defineEmits<{
  detail: [item: any]
  inbound: [item: any]
  outbound: [item: any]
}>()

const receiveStatusMap = {
  0: '待审批',
  1: '待入库',
  2: '部分入库',
  3: '已入库',
  0: '待审批',
  1: '待入库',
  2: '部分入库',
  3: '已入库',
}
const recordStatusMap = {
  1: '待申请',
  2: '审批中',
  3: '审批通过',
  4: '撤回',
  5: '驳回',
  6: '部分领取',
  7: '已领取',
  1: '待申请',
  2: '审批中',
  3: '审批通过',
  4: '撤回',
  5: '驳回',
  6: '部分领取',
  7: '已领取',
}

function statusClass(status: number): string {
  if (status === 0 || status === 1)
    return 'bg-orange-100 text-orange-500'
  if (status === 3)
    return 'bg-green-100 text-green-500'
  return 'bg-gray-100 text-gray-500'
}
</script>
