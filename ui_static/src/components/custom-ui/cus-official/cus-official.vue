<script lang="ts" setup>
defineOptions({
  name: 'CusOfficial',
})

function route() {
  uni.navigateTo({
    url: '/pagesC/follow/follow',
  })
}
</script>

<template>
  <view class="rounded-3 bg-white p-6">
    <view class="pb-5">
      <view class="mb-5 flex items-center">
        <wd-icon name="following" size="32rpx" class="mr-5" />
        <view class="text-4xl font-bold">
          关注【基因派】微信公众号
        </view>
      </view>
      <view class="bg-[#F2F2F2] p-5">
        <view class="flex items-center py-1.5">
          <wd-icon name="check" size="32rpx" class="mr-4" />
          <text class="text-4">账号动态，实时提醒</text>
        </view>
        <view class="flex items-center py-1.5">
          <wd-icon name="check" size="32rpx" class="mr-4" />
          <text class="text-4">权威专家，健康科普</text>
        </view>
      </view>
    </view>
    <view
      class="h-[72rpx] flex items-center justify-center rounded-full text-3.5 text-white font-medium"
      style="background: linear-gradient(135deg, #00DEFF 0%, #0C5FFF 100%)"
      @click="route"
    >
      立即关注
    </view>
  </view>
</template>
