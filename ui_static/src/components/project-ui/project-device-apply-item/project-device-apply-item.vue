<template>
  <view class="mb-4 overflow-hidden rounded-16rpx bg-white shadow-sm">
    <view class="relative min-h-auto flex gap-3 p-3 pl-260rpx">
      <view class="absolute left-3 top-3 h-160rpx w-220rpx shrink-0 overflow-hidden rounded-12rpx bg-gray-100">
        <image class="h-full w-full" mode="aspectFill" :src="item.deviceImg" />
      </view>
      <view class="min-w-0 py-1">
        <view>
          <view class="mb-1">
            <text class="min-w-0 flex-1 truncate text-30rpx text-gray-900 font-medium">{{ item.deviceName }}</text>
          </view>
          <view class="mb-1 flex items-center gap-1">
            <text class="i-carbon-code text-22rpx text-gray-400" />
            <text class="truncate text-24rpx text-gray-500">{{ item.deviceCode || '暂无编号' }}</text>
          </view>
          <view class="mb-1 flex items-center gap-1">
            <text class="i-carbon-location text-22rpx text-gray-400" />
            <text class="truncate text-24rpx text-gray-500">{{ item.deviceAddress || '暂无地址' }}</text>
          </view>
        </view>
        <view v-if="item.priceDesc" class="truncate text-22rpx text-gray-400">
          收费标准：{{ item.priceDesc }}
        </view>
      </view>
    </view>
    <view class="flex justify-end border-t border-gray-100 px-4 py-2.5">
      <wd-button size="small" type="primary" @click.stop="onView(item.id, item.deviceId)">
        去预约
      </wd-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
defineOptions({
  name: 'ProjectDeviceApplyItem',
})

const props = withDefaults(defineProps<Props>(), {
  hideLine: false,
  item: () => ({}),
})

const { onlineFileUrl, staticFileUrl, navTo } = useBase()

interface DeviceApplyItem {
  id: string
  deviceId: string
  deviceName: string
  deviceImg: string
  deviceCode: string
  priceDesc: string
  deviceAddress: string
}

interface Props {
  hideLine?: boolean
  item?: DeviceApplyItem
}

function onView(id: string, deviceId: string) {
  navTo(`/pages-sub/tab1/device/detail?instrumentId=${id}&deviceId=${deviceId}`)
}
</script>
