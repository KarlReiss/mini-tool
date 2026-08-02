<script lang="ts" setup>
import { ref } from 'vue'
import { limsAppDictGetDictItemsDictCodeUsingGet, limsAppLabInfoDoSignUsingPost, limsAppSignDetailUsingGet } from '@/app/service'
import { EventsConfigs } from '@/hooks/event'

defineOptions({ name: 'TrainingDetail' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '学习记录详情',
  },
})

const { zPagingRef, onlineFileUrl, onBack, onNotify, onPreviewImage } = useZPaging()

const dataId = ref('')
const detail = ref<any>(null)
const firstLoaded = ref(false)
const signPopupVisible = ref(false)
const materialCategoryOptions = ref<{ label: string, value: string }[]>([])

function getMaterialCategoryList() {
  limsAppDictGetDictItemsDictCodeUsingGet({ params: { dictCode: 'material_category' } }).then((res: any) => {
    console.log('limsAppDictGetDictItemsDictCodeUsingGet res::', res.success && res.data)
    if (res.success && res.data) {
      materialCategoryOptions.value = res.data.map((u: any) => ({ label: u.text, value: u.value }))
    }
  }).catch((_err) => {

  })
}

function getDictByValue(value: string) {
  const some = materialCategoryOptions.value.find((row: any) => row.value === value)
  return some?.label || ''
}

function fetchDetail() {
  if (!dataId.value)
    return
  limsAppSignDetailUsingGet({
    params: { type: 'tb_lims_training_learn_record', dataId: dataId.value },
  }).then((resp: any) => {
    if (resp?.success && resp?.data) {
      detail.value = resp.data
    }
  }).finally(() => {
    firstLoaded.value = true
  })
}

function handleSignConfirm(data: { base64: string }) {
  uni.showLoading({ title: '提交中...', mask: true })
  signPopupVisible.value = false
  limsAppLabInfoDoSignUsingPost({
    body: {
      dataId: dataId.value,
      type: 'tb_lims_training_learn_record',
      signData: data.base64
    }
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
  getMaterialCategoryList()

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
      <wd-navbar safe-area-inset-top title="学习记录详情" left-arrow @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <template v-else>
      <view class="p-4">
        <!-- 学习资料卡片 -->
        <view class="mb-4 overflow-hidden rounded-xl bg-white">
          <image
            v-if="detail?.coverPath"
            :src="onlineFileUrl + detail.coverPath"
            mode="aspectFill"
            class="h-40 w-full"
          />
          <view class="p-4">
            <view class="mb-2 flex items-start justify-between">
              <text class="flex-1 text-lg text-gray-800 font-semibold leading-6">{{ detail?.title }}</text>
              <text
                class="ml-2 shrink-0 self-start rounded-full px-2.5 py-0.5 text-xs font-medium"
                :class="detail?.learnStatus === '2' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'"
              >bb
                {{ detail?.learnStatus === '2' ? '已完成' : '学习中' }}
              </text>
            </view>
            <view v-if="detail?.category" class="mb-2">
              <text class="flex-1 text-sm text-gray-500 leading-6">{{ getDictByValue(detail?.category) }}</text>
            </view>

            <!-- 学习统计 -->
            <view class="grid grid-cols-2 mt-3 gap-3 rounded-xl bg-gray-50 p-3">
              <view class="text-center">
                <text class="block text-lg text-primary font-bold">{{ detail?.studyCount || 0 }}</text>
                <text class="text-xs text-gray-500">学习次数</text>
              </view>
              <view class="text-center">
                <text class="block text-lg text-primary font-bold">{{ detail?.progress || 0 }}%</text>
                <text class="text-xs text-gray-500">学习进度</text>
              </view>
            </view>

            <!-- 进度条 -->
            <view class="mt-3">
              <view class="mb-1 flex items-center justify-between text-xs text-gray-500">
                <text>学习进度</text>
                <text>{{ detail?.progress || 0 }}%</text>
              </view>
              <view class="h-2 overflow-hidden rounded-full bg-gray-200">
                <view
                  class="h-full rounded-full"
                  :class="detail?.progress === 100 ? 'bg-green-500' : 'bg-gradient-to-r from-blue-500 to-cyan-400'"
                  :style="{ width: `${detail?.progress || 0}%` }"
                />
              </view>
            </view>

            <!-- 上次学习时间 -->
            <view v-if="detail?.lastStudyTime" class="mt-3 flex items-center text-xs text-gray-400">
              <text class="i-fa-clock-o mr-1" />
              <text>上次学习：{{ detail?.lastStudyTime }}</text>
            </view>
          </view>
        </view>

        <!-- 签字区域 -->
        <view class="rounded-xl bg-white p-4">
          <view class="mb-3 flex items-center" :class="detail?.signStatus === '1' || detail?.signStatus === '3' ? 'justify-between' : ''">
            <text class="flex items-center text-gray-800 font-semibold">
              <text
                class="mr-1.5"
                :class="detail?.signStatus === '1' || detail?.signStatus === '3' ? 'i-fa-check-circle text-green-500' : 'i-fa-pencil text-gray-400'"
              />
              电子签名
            </text>
            <text
              v-if="detail?.signStatus === '1' || detail?.signStatus === '3'"
              class="rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-600"
            >
              已签字
            </text>
            <text
              v-else
              class="rounded-full bg-yellow-50 px-2 py-0.5 text-xs text-yellow-600"
            >
              待签字
            </text>
          </view>

          <view v-if="detail?.signStatus === '1' || detail?.signStatus === '3'">
            <view class="rounded-xl bg-gray-50 p-0 text-center">
              <image
                v-if="detail?.signature || detail?.signData || detail?.signDataBase64"
                :src="detail?.signature || detail?.signData || detail?.signDataBase64"
                mode="widthFix" class="mx-auto pb-2"
                @click="onPreviewImage(detail?.signature || detail?.signData || detail?.signDataBase64)"
              />
              <text v-if="detail?.userName" class="block text-sm text-gray-600">{{ detail?.userName }}</text>
              <text v-if="detail?.updateTime" class="mt-1 block text-xs text-gray-400">
                <text class="i-fa-clock-o mr-1" />{{ detail?.updateTime }}
              </text>
            </view>
          </view>

          <view v-else>
            <text class="mb-3 block text-sm text-gray-500">完成学习后，请签字确认学习记录。</text>
            <wd-button round type="primary" block @click="signPopupVisible = true">
              <text class="i-fa-pencil mr-2" />去签字
            </wd-button>
          </view>
        </view>
      </view>
    </template>

    <cus-sign :visible="signPopupVisible" title="学习记录签字" @confirm="handleSignConfirm" @close="signPopupVisible = false" />
  </z-paging>
</template>
