<script lang="ts" setup>
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'
import {
  limsAppLabInfoDoSignUsingPost,
  limsAppSafetyNoticeListUsingGet,
  limsAppSignDetailUsingGet,
} from '@/app/service'
import type { SafetyNotice } from '@/app/service/types'
import { EventsConfigs } from '@/hooks/event'
import { ref } from 'vue'

defineOptions({ name: 'VisitDetail' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '来访申请详情',
  },
})

const {
  zPagingRef,
  onBack,
  onNotify,
  onPreviewImage,
  openFile,
  getFileTypeInfo,
} = useZPaging()

const dataId = ref('')
const detail = ref<any>({
  applicantName: '',
  phone: '',
  idType: '',
  idNumber: '',
  labId: '',
  labName: '',
  visitStartTimeValue: new Date().getTime(),
  visitStartTime: '',
  visitEndTimeValue: new Date().getTime(),
  visitEndTime: '',
  escort: '',
  escortId: '',
  escortName: '',
  reason: '',
  agreements: {} as Record<string, boolean>,
  signature: '',
})
const firstLoaded = ref(false)
const signPopupVisible = ref(false)

const agreementsList = ref<SafetyNotice[]>([])
const articlePopupVisible = ref(false)
const currentArticle = ref<SafetyNotice | any>(null)

function getSafetyNoticeList() {
  // eslint-disable-next-line style/max-statements-per-line
  if (!detail.value?.labId) { agreementsList.value = []; return }
  try {
    limsAppSafetyNoticeListUsingGet({ params: { labId: detail.value?.labId } }).then((res: any) => {
      if (res.success && res.data) {
        console.log('agreementsList.value res.data', res.data)
        agreementsList.value = res.data.map((row: any) => {
          return ({
            ...row,
            files: row.filePath?.trim()
              ? row.filePath.split(',').map(url => getFileTypeInfo(url))
              : [],
          })
        })
        console.log('agreementsList.value', agreementsList.value)
      }
    })
  }
  catch (err) {
    console.error('err ::', err)
  }
}

function fetchDetail() {
  // eslint-disable-next-line style/max-statements-per-line
  if (!dataId.value) { return }
  limsAppSignDetailUsingGet({
    params: { type: 'lims_visit_request', dataId: dataId.value },
  }).then((resp: any) => {
    if (resp?.success && resp?.data) {
      // eslint-disable-next-line style/max-statements-per-line
      detail.value = resp.data; getSafetyNoticeList()
    }
  }).finally(() => { firstLoaded.value = true })
}

const articleKey = ref<number>(0)
function onArticle(item: SafetyNotice | any) {
  // eslint-disable-next-line style/max-statements-per-line
  currentArticle.value = item; articleKey.value++; articlePopupVisible.value = true
  console.log('onArticle', articlePopupVisible.value, item)
}

function onOpen(item: any) {
  openFile(item.url)
}

function handleSignConfirm(data: { base64: string }) {
  uni.showLoading({ title: '提交中...', mask: true })
  signPopupVisible.value = false
  limsAppLabInfoDoSignUsingPost({
    body: {
      dataId: dataId.value,
      type: 'lims_visit_request',
      signData: data.base64,
    },
  }).then((resp: any) => {
    uni.hideLoading()
    if (resp.code === 200) {
      // eslint-disable-next-line style/max-statements-per-line
      onNotify('签字成功', 'success'); signPopupVisible.value = false
      // eslint-disable-next-line style/max-statements-per-line
      const { emit } = useEventBus(); emit(EventsConfigs.eventBus.refreshSign)
      fetchDetail()
    }
    else {
      onNotify(resp.msg || '签字失败', 'danger')
    }
  }).catch(() => {
    uni.hideLoading()
    if (detail.value) {
      detail.value.signStatus = '0'
    }
    signPopupVisible.value = false
  })
}

onLoad((options: any) => {
  dataId.value = options.dataId
  fetchDetail()
})
</script>

<template>
  <z-paging
    ref="zPagingRef" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :refresher-enabled="false" :loading-more-enabled="false" :show-refresher-when-reload="false"
    :auto-clean-list-when-reload="true" hide-empty-view
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="来访申请详情" left-arrow @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <template v-else>
      <view class="p-4">
        <view class="mb-4 rounded-16rpx bg-white p-4 shadow-sm">
          <text class="mb-3 block text-gray-800 font-semibold">{{ detail?.applicantName }}来访</text>
          <view class="text-sm text-gray-600 space-y-2">
            <view v-if="detail?.phone" class="relative min-h-6 pl-25">
              <view class="absolute left-1 top-0 w-23 text-right">
                <text class="i-fa-phone mr-2 text-gray-400" />联系电话：
              </view>
              {{ detail?.phone }}
            </view>
            <view class="relative min-h-6 pl-25">
              <view class="absolute left-1 top-0 w-23 text-right">
                <text class="i-fa-user mr-2 text-gray-400" />来访人：
              </view>
              {{ detail?.applicantName }}
            </view>
            <view class="relative min-h-6 pl-25">
              <view class="absolute left-1 top-0 w-23 text-right">
                <text class="i-fa-id-card mr-2 text-gray-400" />证件号：
              </view>
              {{ detail?.idNumber }}
            </view>
            <view class="relative min-h-6 pl-25">
              <view class="absolute left-1 top-0 w-23 text-right">
                <text class="i-fa-map-marker mr-2 text-gray-400" />访问区域：
              </view>
              {{ detail?.labName }}
            </view>
            <view class="relative min-h-6 pl-25">
              <view class="absolute left-1 top-0 w-23 text-right">
                <text class="i-fa-calendar mr-2 text-gray-400" />来访时间：
              </view>
              {{ detail?.visitStartTime }} ~ {{ detail?.visitEndTime }}
            </view>
            <view v-if="detail?.escortName" class="relative min-h-6 pl-25">
              <view class="absolute left-1 top-0 w-23 text-right">
                <text class="i-fa-user-plus mr-2 text-gray-400" />陪同人：
              </view>
              {{ detail?.escortName }}
            </view>
            <view class="relative min-h-6 pl-25">
              <view class="absolute left-1 top-0 w-23 text-right">
                <text class="i-fa-pencil mr-2 text-gray-400" />来访事由：
              </view>
              {{ detail?.reason }}
            </view>
          </view>
        </view>

        <view v-if="agreementsList && agreementsList.length > 0" class="mb-4 bg-white p-4">
          <text class="mb-3 block text-gray-800 font-semibold">安全须知</text>
          <view class="space-y-2">
            <view v-for="item in agreementsList" :key="item.id" class="flex items-center rounded-xl bg-gray-50 p-2">
              <view class="line-clamp-1 flex flex-1 cursor-pointer items-center">
                <text class="text-sm text-gray-700">{{ item.title }}</text>
              </view>
              <wd-text type="primary" class="ml-2 text-sm" text="查看详情" @click="onArticle(item)" />
            </view>
          </view>
        </view>

        <view v-if="detail?.signStatus === '0' || detail?.signStatus === '2'" class="rounded-16rpx bg-white p-4 shadow-sm">
          <text class="mb-3 block text-sm text-gray-700 font-medium">电子签名</text>
          <wd-button round type="primary" block @click="signPopupVisible = true">
            <text class="i-fa-check mr-2" />确认签字
          </wd-button>
        </view>

        <view v-else class="rounded-16rpx bg-white p-4 shadow-sm">
          <text class="mb-3 flex items-center text-gray-800 font-semibold"><text class="i-fa-check-circle mr-2 text-green-500" />已签字</text>
          <view class="rounded-xl bg-gray-50 p-0 text-center">
            <image
              v-if="detail?.signature || detail?.signData || detail?.signDataBase64"
              :src="detail?.signature || detail?.signData || detail?.signDataBase64" mode="widthFix" class="mx-auto pb-2"
              @click="onPreviewImage(detail?.signature || detail?.signData || detail?.signDataBase64)"
            />
            <text class="block text-sm text-gray-600">{{ detail?.applicantName }}</text>
            <text class="mt-1 block text-xs text-gray-400"><text class="i-fa-clock-o mr-1" />{{ detail?.updateTime }}</text>
          </view>
        </view>
      </view>
    </template>

    <wd-popup v-model="articlePopupVisible" position="bottom" custom-style="height: 70vh; border-radius: 24rpx 24rpx 0 0;">
      <view class="h-full flex flex-col">
        <view class="w-[calc(100%-16rpx)] flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <text class="text-32rpx text-gray-900 font-bold">{{ currentArticle?.title }}</text>
          <wd-icon name="close" size="24" @click="articlePopupVisible = false" />
        </view>
        <scroll-view scroll-y>
          <view class="flex-1 p-4" v-if="articlePopupVisible">
            <mp-html :key="articleKey" :content="currentArticle?.content || ''" />
            <view class="space-y-2">
              <view v-for="item in currentArticle?.files" :key="item.id" class="flex items-start justify-between rounded-xl bg-gray-50 p-2">
                <view class="flex flex-1 cursor-pointer items-center">
                  <text class="text-sm text-gray-700">{{ item.name }}</text>
                </view>
                <wd-text type="primary" class="ml-2 text-sm" text="查看" @click="onOpen(item)" />
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </wd-popup>
    <cus-sign :visible="signPopupVisible" title="来访申请签字" @confirm="handleSignConfirm" @close="signPopupVisible = false" />
  </z-paging>
</template>

<style lang="scss" scoped>
div {
  position: absolute;
}
</style>
