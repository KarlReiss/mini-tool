<script lang="ts" setup>
import { limsAppHazardousReceiveInboundUsingPost, limsAppHazardousReceiveScanBatchNumberUsingGet } from '@/app/service'
import { parseTime } from '@/app/providers'
import { computed, reactive, ref } from 'vue'

defineOptions({
  name: 'ChemicalInbound',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '危化品入库',
  },
})

const { onBack, onCusScan, onNotify } = useZPaging()

const showStartTime = ref(false)
const loading = ref(false)
const itemId = ref('')
const fromList = ref(false)
const scanned = ref(false)

const form = reactive({
  batchNumber: '',
  number: 1,
  startTimeValue: new Date().getTime(),
  startTime: '',
  detail: '',
  procureName: '',
  procureSpec: '',
  unit: '',
  supplierName: '',
  hazardousType: '',
  hazardousTypeValue: 0,
  hazardousPackType: '',
  hazardousPackTypeValue: 0,
  receiveNumber: 0,
  inventoryNumber: 0,
  maxInbound: 0,
  addressName: '',
  addressPosition: '',
})
const formDisabled = computed(() => scanned.value && form.maxInbound <= 0)

function onStartDateConfirm(event: any) {
  const timestamp = typeof event === 'number' ? event : event.value
  const d = new Date(timestamp)
  form.startTime = parseTime(d, '{y}-{m}-{d}')
  form.startTimeValue = timestamp
}

function resetForm() {
  itemId.value = ''
  scanned.value = false
  Object.assign(form, {
    batchNumber: '',
    number: 1,
    startTime: '',
    detail: '',
    procureName: '',
    procureSpec: '',
    unit: '',
    supplierName: '',
    hazardousType: '',
    hazardousTypeValue: 0,
    hazardousPackType: '',
    hazardousPackTypeValue: 0,
    receiveNumber: 0,
    inventoryNumber: 0,
    maxInbound: 0,
    addressName: '',
    addressPosition: '',
  })
}

function scanBatchNumber(batchNumber: string) {
  onNotify({ message: '扫码识别中...', type: 'primary' })
  limsAppHazardousReceiveScanBatchNumberUsingGet({
    params: { batchNumber },
  }).then((res: any) => {
    const data = res?.data || res
    if (data?.receive) {
      const r = data.receive
      itemId.value = r.id || ''
      Object.assign(form, {
        batchNumber: r.batchNumber || batchNumber,
        procureName: r.procureName || '',
        procureSpec: r.procureSpec || '',
        unit: r.procureUnit || '',
        supplierName: r.supplierName || '',
        hazardousType: r.hazardousType_dictText || '',
        hazardousTypeValue: r.hazardousType || 0,
        hazardousPackType: r.hazardousPackType_dictText || '',
        hazardousPackTypeValue: r.hazardousPackType || 0,
        receiveNumber: r.receiveNumber || 0,
        inventoryNumber: r.inventoryNumber || 0,
        maxInbound: data.maxInbound || 0,
        number: data.maxInbound > 0 ? data.maxInbound : 1,
        startTime: r.startTime || '',
      })
      scanned.value = true
      onNotify({ message: '扫码成功，请确认信息', type: 'success' })
    }
    else {
      resetForm()
      onNotify({ message: '未找到该批次号对应的采购单', type: 'danger' })
    }
  }).catch(() => {
    resetForm()
    onNotify({ message: '未找到该批次号对应的采购单', type: 'danger' })
  })
}

function onScan() {
  onCusScan((result) => {
    form.batchNumber = result
    scanBatchNumber(result)
  })
}

function onSubmit() {
  if (!itemId.value) {
    onNotify({ message: '请先扫码获取采购单信息', type: 'danger' })
    return
  }
  if (!form.number || form.number <= 0) {
    onNotify({ message: '请输入有效的入库数量', type: 'danger' })
    return
  }
  if (form.number > form.maxInbound) {
    onNotify({ message: `入库数量不能超过可入库量 ${form.maxInbound}`, type: 'danger' })
    return
  }
  if (!form.startTime) {
    onNotify({ message: '请选择生产日期', type: 'danger' })
    return
  }
  if (!form.addressName) {
    onNotify({ message: '请输入入库地点', type: 'danger' })
    return
  }
  if (!form.addressPosition) {
    onNotify({ message: '请输入库存位置', type: 'danger' })
    return
  }

  loading.value = true
  limsAppHazardousReceiveInboundUsingPost({
    body: {
      id: itemId.value,
      number: form.number,
      batchNumber: form.batchNumber || undefined,
      startTime: form.startTime || undefined,
      detail: form.detail || undefined,
      hazardousType: form.hazardousTypeValue || undefined,
      hazardousPackType: form.hazardousPackTypeValue || undefined,
      addressName: form.addressName || undefined,
      addressPosition: form.addressPosition || undefined,
    },
  }).then(() => {
    loading.value = false
    onNotify({ message: '入库成功', type: 'success' })
    setTimeout(() => onBack(), 500)
  }).catch(() => {
    loading.value = false
    onNotify({ message: '入库失败，请重试', type: 'danger' })
  })
}

onLoad((options) => {
  if (options?.id) {
    itemId.value = options.id as string
  }
  if (options?.item) {
    try {
      const item = JSON.parse(decodeURIComponent(options.item as string))
      fromList.value = true
      scanned.value = true
      Object.assign(form, {
        batchNumber: item.batchNumber || '',
        procureName: item.procureName || '',
        procureSpec: item.procureSpec || '',
        unit: item.procureUnit || '',
        supplierName: item.supplierName || '',
        hazardousType: item.hazardousType_dictText || '',
        hazardousTypeValue: item.hazardousType || 0,
        hazardousPackType: item.hazardousPackType_dictText || '',
        hazardousPackTypeValue: item.hazardousPackType || 0,
        receiveNumber: item.receiveNumber || 0,
        inventoryNumber: item.inventoryNumber || 0,
        maxInbound: (item.receiveNumber || 0) - (item.inventoryNumber || 0),
        number: (item.receiveNumber || 0) - (item.inventoryNumber || 0) || 1,
      })
    }
    catch {}
  }
  if (options?.code) {
    form.batchNumber = decodeURIComponent(options.code)
    scanBatchNumber(decodeURIComponent(options.code))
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
      <wd-navbar safe-area-inset-top title="危化品入库" left-arrow @click-left="onBack" />
    </template>
    <view class="p-4">
      <!-- 扫码区域 -->
      <!-- <view v-if="!fromList" class="mb-4 rounded-16rpx bg-white p-4 shadow-sm">
        <view class="w-full overflow-hidden rounded-2xl bg-dark" style="aspect-ratio: 16 / 9;" @click="onScan">
          <view class="relative h-full flex items-center justify-center">
            <view class="text-center"><wd-icon name="scan" size="80rpx" custom-class="text-white opacity-50" /><text class="mt-2 block text-sm text-white opacity-70">对准试剂标签扫码</text></view>
            <view class="absolute left-1/2 top-1/2 border-4 border-blue rounded-xl opacity-70 -translate-x-1/2 -translate-y-1/2" style="width: 70%; height: 60%;" />
          </view>
        </view>
      </view> -->
      <!-- 提示 -->
      <view v-if="!scanned && !fromList" class="mt-4 rounded-16rpx bg-blue-50 p-4 text-center">
        <text class="text-sm text-blue-600">请扫描危化品标签上的批次码获取采购单信息</text>
      </view>
      <view v-if="!scanned && fromList" class="mt-4 rounded-16rpx bg-orange-50 p-4 text-center">
        <text class="text-sm text-orange-600">未找到采购单信息，请重新扫码</text>
      </view>

      <!-- 采购单信息 -->
      <view v-if="scanned" class="mb-4 rounded-16rpx bg-white p-4 shadow-sm">
        <view class="mb-3 flex items-center gap-2 text-30rpx text-gray-800 font-semibold">
          <view class="h-8rpx w-8rpx rounded-full bg-red-500" />
          采购单信息
        </view>
        <view class="space-y-2">
          <view class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">物料名称</text>
            <text class="text-sm text-gray-800 font-medium">{{ form.procureName || '--' }}</text>
          </view>
          <view class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">规格</text>
            <text class="text-sm text-gray-800">{{ form.procureSpec }} {{ form.unit }}</text>
          </view>
          <view class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">批次号</text>
            <text class="text-sm text-gray-800">{{ form.batchNumber || '--' }}</text>
          </view>
          <view v-if="form.supplierName" class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">供应商</text>
            <text class="text-sm text-gray-800">{{ form.supplierName }}</text>
          </view>
          <view v-if="form.hazardousType" class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">危化品类型</text>
            <text class="text-sm text-red-600">{{ form.hazardousType }}</text>
          </view>
          <view v-if="form.hazardousPackType" class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">包装方式</text>
            <text class="text-sm text-gray-800">{{ form.hazardousPackType }}</text>
          </view>
          <view class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">采购数量</text>
            <text class="text-sm text-gray-800">{{ form.receiveNumber }}</text>
          </view>
          <view class="flex justify-between border-b border-gray-100 py-2">
            <text class="text-sm text-gray-500">已入库</text>
            <text class="text-sm text-orange-600">{{ form.inventoryNumber }}</text>
          </view>
          <view class="flex justify-between py-2">
            <text class="text-sm text-gray-500">可入库量</text>
            <text class="text-sm text-green-600 font-medium">{{ form.maxInbound }}</text>
          </view>
        </view>
      </view>

      <!-- 入库表单 -->
      <view class="mb-4 rounded-16rpx bg-white p-4 shadow-sm">
        <view class="mb-3 flex items-center gap-2 text-30rpx text-gray-800 font-semibold">
          <view class="h-8rpx w-8rpx rounded-full bg-red-500" />
          入库信息
        </view>
        <view v-if="scanned && form.maxInbound <= 0" class="mb-3 rounded-xl bg-orange-50 p-3">
          <text class="text-sm text-orange-600">该批次已全部入库，无需重复操作</text>
        </view>
        <wd-cell-group border>
          <wd-cell title="入库数量" right required>
            <view class="flex items-center gap-2">
              <wd-input-number v-model="form.number" :min="1" :max="form.maxInbound || 999" :disabled="formDisabled" long-press />
            </view>
          </wd-cell>
          <wd-cell
            :value="form.startTime || '请选择'"
            title="生产日期"
            required
            :is-link="!formDisabled"
            :clickable="!formDisabled"
            @click="!formDisabled && (showStartTime = true)"
          />
          <wd-datetime-picker
            v-model="form.startTimeValue" v-model:visible="showStartTime" :z-index="99999"
            type="date" label="生产日期" @confirm="onStartDateConfirm"
          />
          <wd-cell title="入库地点" right required>
            <wd-input v-model="form.addressName" placeholder="如：2号楼3层危化品柜" :disabled="formDisabled" clearable />
          </wd-cell>
          <wd-cell title="库存位置" right required>
            <wd-input v-model="form.addressPosition" placeholder="如：A区-3层-05号" :disabled="formDisabled" clearable />
          </wd-cell>
          <wd-cell title="备注" right>
            <wd-textarea v-model="form.detail" placeholder="请输入备注信息" :disabled="formDisabled" />
          </wd-cell>
        </wd-cell-group>
      </view>
    </view>
    <template #bottom>
      <view v-show="!showStartTime" class="flex gap-4 border-t border-[#eee] bg-white px-4 py-3">
        <wd-button custom-class="flex-1" plain @click="onBack">
          取消
        </wd-button>
        <wd-button v-if="!fromList" custom-class="flex-1" icon="scan" block @click="onScan">
          扫码入库
        </wd-button>
        <wd-button custom-class="flex-1" :loading="loading" :disabled="!scanned || formDisabled" @click="onSubmit">
          确认入库
        </wd-button>
      </view>
    </template>
  </z-paging>
</template>

<style lang="scss" scoped>
::v-deep .wd-input {
  padding: 0 24rpx;
}
::v-deep .wd-textarea {
  padding: 0 24rpx;
}
::v-deep .wd-input__inner {
  height: 40rpx;
  min-height: 40rpx;
}
</style>
