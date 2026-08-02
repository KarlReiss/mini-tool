<script lang="ts" setup>
import { ref } from 'vue'
import { appSignDataSubmit } from '@/app/api'
import { limsAppSignDetailUsingGet } from '@/app/service'
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'

defineOptions({
  name: 'DocSignPage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '文件签署',
  },
})

const {
  zPagingRef,
  dataList,
  onBack,
  onNotify,
} = useZPaging()

const dataId = ref<string>('')
const signVisible = ref(false)
const docInfo = ref<any>({})
const firstLoaded = ref(false)

const hasSigned = ref(false)

function fetchDetail() {
  if (!dataId.value) return
  limsAppSignDetailUsingGet({
    params: { type: 'tb_lab_info', dataId: dataId.value },
  }).then((resp: any) => {
    if (resp?.success && resp?.data) {
      docInfo.value = resp.data
      hasSigned.value = !!resp.data.signDataBase64
    }
  }).finally(() => {
    firstLoaded.value = true
  })
}

function onSign(): void {
  signVisible.value = true
}

function onSignClose(): void {
  signVisible.value = false
}

async function onSignConfirm(data: { base64: string }) {
  try {
    if (!dataId.value) {
      onNotify('签署ID不存在', 'danger')
      return
    }
    const submitData = { id: dataId.value, signData: data.base64 }
    uni.showLoading({ title: '提交中...', mask: true })
    await appSignDataSubmit(submitData)
    uni.hideLoading()

    hasSigned.value = true
    signVisible.value = false
    onNotify('签署成功', 'success')
    uni.$emit('app-list-refresh', submitData)
    setTimeout(() => onBack(), 500)
  }
  catch (error) {
    console.error('签署失败：', error)
    uni.hideLoading()
    onNotify('签署失败，请重试', 'danger')
  }
}

onLoad((options: any) => {
  if (options?.id) {
    dataId.value = options.id
    fetchDetail()
  }
})
</script>

<template>
  <z-paging
    ref="zPagingRef"
    v-model="dataList"
    paging-class="bg-[#F0F4F9]"
    :fixed="true" :auto="false"
    :refresher-enabled="false"
    :auto-show-back-to-top="true"
    :loading-more-enabled="false"
    :show-refresher-when-reload="false"
    :auto-clean-list-when-reload="false"
    hide-empty-view
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="文件签署" left-arrow @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="p-4">
      <!-- 文档信息卡片 -->
      <view class="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-3 text-32rpx text-[#1a1a1a] font-semibold leading-tight">
          {{ docInfo.title || '文件签署' }}
        </view>
        <view class="space-y-2">
          <view v-if="docInfo.description" class="text-26rpx text-[#666]">
            {{ docInfo.description }}
          </view>
          <view class="flex items-center gap-2 text-26rpx text-[#999]">
            <text class="i-carbon-user" />
            {{ docInfo.realname || '--' }}
          </view>
          <view class="flex items-center gap-2 text-26rpx text-[#999]">
            <text class="i-carbon-time" />
            {{ docInfo.createTime || '--' }}
          </view>
        </view>
      </view>

      <!-- 文档内容 -->
      <view v-if="docInfo.content" class="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-3 flex items-center gap-2 text-30rpx text-[#1a1a1a] font-semibold">
          <view class="h-8rpx w-8rpx rounded-full bg-[#0d70f3]" />
          文档内容
        </view>
        <view class="overflow-x-auto">
          <MpHtml :content="docInfo.content" />
        </view>
      </view>

      <!-- 签署状态 -->
      <view class="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-3 flex items-center gap-2 text-30rpx text-[#1a1a1a] font-semibold">
          <view class="h-8rpx w-8rpx rounded-full bg-[#0d70f3]" />
          签署状态
        </view>
        <view v-if="hasSigned" class="flex items-center gap-2 rounded-xl bg-green-50 p-3">
          <text class="i-carbon-checkmark-filled text-green-500" />
          <text class="text-26rpx text-green-700">已签署完成</text>
        </view>
        <view v-else class="flex items-center gap-2 rounded-xl bg-orange-50 p-3">
          <text class="i-carbon-warning-filled text-orange-500" />
          <text class="text-26rpx text-orange-700">待您签字确认</text>
        </view>
      </view>

      <!-- 已有签名展示 -->
      <view v-if="hasSigned && docInfo.signDataBase64" class="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-3 flex items-center gap-2 text-30rpx text-[#1a1a1a] font-semibold">
          <view class="h-8rpx w-8rpx rounded-full bg-[#0d70f3]" />
          签署签名
        </view>
        <view class="flex justify-center rounded-xl bg-[#f8f9fb] p-4">
          <image :src="docInfo.signDataBase64" class="h-200rpx" mode="heightFix" />
        </view>
      </view>

      <!-- 签字按钮 -->
      <view v-if="!hasSigned" class="mt-6">
        <wd-button type="primary" round block @click="onSign">
          点击签字
        </wd-button>
      </view>
    </view>

    <!-- cus-sign 签字组件 -->
    <cus-sign :visible="signVisible" title="电子签名" @confirm="onSignConfirm" @close="onSignClose" />
  </z-paging>
</template>
