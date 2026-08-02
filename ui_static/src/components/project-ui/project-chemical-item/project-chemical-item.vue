<template>
  <view
    class="mb-3 overflow-hidden rounded-16rpx bg-white shadow-sm"
    :class="customClass" @click="emit('detail', item)">
    <view v-if="type === 'inbound'" class="flex items-center justify-between border-b border-gray-100 px-4 py-3">
      <text class="text-28rpx text-gray-900 font-medium">{{ item.procureName }}</text>
      <text class="rounded-full px-3 py-1 text-22rpx" :class="statusClass(item.hazardousReceiveStatus)">
        {{ receiveStatusMap[item?.hazardousReceiveStatus] || item.hazardousReceiveStatus_dictText }}
      </text>
    </view>
    <view v-if="type === 'outbound'" class="flex items-center justify-between border-b border-gray-100 px-4 py-3">
      <text class="text-28rpx text-gray-900 font-medium">{{ item.procureName }}</text>
      <text class="rounded-full px-3 py-1 text-22rpx" :class="statusClass(item.hazardousRecordStatus)">
        {{ recordStatusMap[item?.hazardousRecordStatus] || item.hazardousRecordStatus_dictText }}
      </text>
    </view>

    <wd-cell-group v-if="type === 'inbound'" border custom-class="px-3">
      <wd-cell title="采购单" :value="item?.procureCode" />
      <wd-cell title="供应商" :value="item?.supplierName" />
      <wd-cell title="批次号" :value="item?.batchNumber" />
      <!-- <wd-cell title="类型" :value="item?.hazardousType_dictText" /> -->
      <!-- <wd-cell title="包装方式" :value="item?.hazardousPackType_dictText" /> -->
      <!-- <wd-cell title="规格" :value="item?.procureSpec" /> -->
      <wd-cell title="采购数量" :value="`${item.receiveNumber}/${item.procureUnit}`" />
      <wd-cell title="实际入库" :value="`${item.inventoryNumber}/${item.procureUnit}`" />
      <!-- <wd-cell title="收货人" :value="item?.inventoryPerson || '--'" /> -->
      <wd-cell title="计划交货" :value="item?.startTime || '--'" />
      <wd-cell title="入库时间" :value="item?.inventoryTime || '--'" />
    </wd-cell-group>
    <wd-cell-group v-if="type === 'outbound'" border custom-class="px-3">
      <wd-cell title="采购单" :value="item?.procureCode" />
      <wd-cell title="供应商" :value="item?.supplierName" />
      <wd-cell title="批次号" :value="item?.hazardousInventory?.batchNumber" />
      <!-- <wd-cell title="类型" :value="item?.hazardousType_dictText" /> -->
      <!-- <wd-cell title="包装方式" :value="item?.hazardousPackType_dictText" /> -->
      <!-- <wd-cell title="规格" :value="item?.procureSpec" /> -->
      <wd-cell title="采购数量" :value="`${item.recordNumber || 0}/${item.procureUnit}`" />
      <wd-cell title="实际入库" :value="`${item.alreadyNumber || 0}/${item.procureUnit}`" />
      <!-- <wd-cell title="收货人" :value="item?.inventoryPerson || '--'" /> -->
      <wd-cell title="计划交货" :value="item?.startTime || '--'" />
      <wd-cell title="出库时间" :value="item?.recordTime || '--'" />
    </wd-cell-group>
    <view
      v-if="type === 'inbound' && item.batchNumber && (item.hazardousReceiveStatus == 0 || item.hazardousReceiveStatus == 1)"
      class="flex justify-end border-t border-gray-100 px-4 py-2"
    >
      <wd-button size="small" type="primary" plain @click.stop="emit('inbound', item)">
        入库
      </wd-button>
    </view>

    <!-- 出库 tab：显示确认出库按钮 -->
    <view
      v-if="type === 'outbound' && (item.hazardousRecordStatus == 3 || item.hazardousRecordStatus == 6)"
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
  name: 'ProjectChemicalItem',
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

function statusClass(status: number): string {
  if (status === 0 || status === 1)
    return 'bg-orange-100 text-orange-500'
  if (status === 3)
    return 'bg-green-100 text-green-500'
  return 'bg-gray-100 text-gray-500'
}
</script>
