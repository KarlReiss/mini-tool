<script lang="ts" setup>
import { limsAppLabInfoDoSignUsingPost, limsAppSignDetailUsingGet } from '@/app/service'
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'
import { EventsConfigs } from '@/hooks/event'
import { computed, nextTick, ref } from 'vue'

defineOptions({ name: 'ExperimentDetail' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '实验记录详情',
  },
})

const { zPagingRef, onlineFileUrl, onBack, onNotify, onPreviewImage } = useZPaging()

const dataId = ref('')
const detail = ref<any>(null)
const firstLoaded = ref(false)
const signPopupVisible = ref(false)
const screenWidth = ref(375)
const screenHeight = ref(667)
const scale = ref(1)
const needScale = ref(false)
const contentHeight = ref(0)

// 获取屏幕尺寸
try {
  const sysInfo = uni.getSystemInfoSync()
  screenWidth.value = (sysInfo.windowWidth - 64) || 375
  screenHeight.value = sysInfo.windowHeight || 667
}
catch (e) {
  console.error('获取系统信息失败', e)
}

// 单位转换系数（基于 96dpi）
const UNIT_PX: Record<string, (val: number) => number> = {
  px: v => v,
  pt: v => v * 1.333,
  in: v => v * 96,
  pc: v => v * 16,
  mm: v => v * 3.78,
  cm: v => v * 37.8,
  em: v => v * 16,
  rem: v => v * 16,
  ex: v => v * 8,
  ch: v => v * 8,
  vw: v => v * screenWidth.value / 100,
  vh: v => v * screenHeight.value / 100,
  vmin: v => v * Math.min(screenWidth.value, screenHeight.value) / 100,
  vmax: v => v * Math.max(screenWidth.value, screenHeight.value) / 100,
}

// 所有支持的单位（排除 px）
const RELATIVE_UNITS = Object.keys(UNIT_PX).filter(u => u !== 'px').join('|')

// 检测内容是否包含非 px 单位
function hasRelativeUnits(content: string): boolean {
  if (!content)
    return false
  return new RegExp(`\\d+(?:\\.\\d+)?\\s*(?:${RELATIVE_UNITS})`, 'i').test(content)
}

// 将任意单位转为 px
function toPx(num: number, unit: string): number {
  const converter = UNIT_PX[unit.toLowerCase()]
  return converter ? converter(num) : num
}

// 提取内容中最大的宽度值，转换为 px
function getMaxWidthPx(content: string): number {
  let maxPx = 0
  const regex = new RegExp(`width:\\s*(\\d+(?:\\.\\d+)?)\\s*(${RELATIVE_UNITS})`, 'gi')
  let match
  while ((match = regex.exec(content)) !== null) {
    const px = toPx(Number(match[1]), match[2])
    if (px > maxPx)
      maxPx = px
  }
  return maxPx
}

// 是否需要缩放
const isNeedScale = computed(() => hasRelativeUnits(detail.value?.content || ''))

// 计算缩放比例
function calcScale() {
  nextTick(() => {
    if (!isNeedScale.value) {
      needScale.value = false
      return
    }
    const content = detail.value?.content || ''
    const maxContentWidth = getMaxWidthPx(content)

    // 如果内容宽度超过屏幕宽度，需要缩放
    if (maxContentWidth > screenWidth.value) {
      needScale.value = true
      scale.value = screenWidth.value / maxContentWidth
    }
    else {
      needScale.value = false
      scale.value = 1
    }
  })
}

// MpHtml 加载完成后获取内容高度
function onMpHtmlLoad() {
  setTimeout(() => {
    nextTick(() => {
      if (!needScale.value)
        return
      // #ifdef H5
      const el = document.querySelector('.mp-html-content')
      if (el) {
        contentHeight.value = el.scrollHeight / scale.value
      }
      // #endif
      // #ifdef MP-WEIXIN
      uni.createSelectorQuery().select('.mp-html-content').boundingClientRect((rect: any) => {
        console.log('onMpHtmlLoad:::', rect)
        if (rect) {
          contentHeight.value = rect.height / scale.value
        }
      }).exec()
      // #endif
    })
  }, 350)
}

function checkContent(content: string): any {
  if (!content) return content
  return content.replace(/src="\/yinpe-bioblank\/sys\/common\/static\//g, `src="${onlineFileUrl}`)
}

function fetchDetail() {
  // eslint-disable-next-line style/max-statements-per-line
  if (!dataId.value) { return }
  limsAppSignDetailUsingGet({
    params: { type: 'tb_lab_info', dataId: dataId.value },
  }).then((resp: any) => {
    if (resp?.success && resp?.data) {
      detail.value = resp.data
      detail.value.content = checkContent(detail.value.content);
      calcScale()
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
      type: 'tb_lab_info',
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
      <wd-navbar safe-area-inset-top title="实验记录详情" left-arrow @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <template v-else>
      <view class="p-4">
        <view class="mb-4 rounded-xl bg-white p-4">
          <text v-if="detail?.title" class="mb-3 block text-lg text-gray-800 font-semibold">{{ detail?.title }}</text>
          <view class="text-sm text-gray-600 space-y-2">
            <p v-if="detail?.description"><text class="i-fa-flask mr-2 text-gray-400" />{{ detail?.description }}</p>
            <p v-if="detail?.createTime"><text class="i-fa-calendar mr-2 text-gray-400" />{{ detail?.createTime }}</p>
          </view>
        </view>
        <view v-if="detail?.content" class="mb-4 overflow-hidden rounded-xl bg-white p-4">
          <view
            v-if="needScale"
            class="scale-wrapper"
            :style="{
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              width: `calc(100% / ${scale})`,
              height: contentHeight ? `${contentHeight * scale}px` : 'auto',
            }"
          >
            <MpHtml :content="detail?.content" class="mp-html-content h-full w-full" @load="onMpHtmlLoad" />
          </view>
          <MpHtml v-else :content="detail?.content" class="mp-html-content h-full w-full" />
        </view>
        <view v-if="detail?.signStatus === 1" class="rounded-xl bg-white p-4">
          <text class="mb-3 flex items-center text-gray-800 font-semibold">
            <text class="i-fa-check-circle mr-2 text-green-500" />实验签名
          </text>
          <view class="rounded-xl bg-gray-50 p-0 text-center">
            <image
              v-if="detail?.signature || detail?.signData || detail?.signDataBase64"
              :src="detail?.signature || detail?.signData || detail?.signDataBase64"
              mode="widthFix" class="mx-auto pb-2"
              @click="onPreviewImage(detail?.signature || detail?.signData || detail?.signDataBase64)"
            />
            <text class="block text-sm text-gray-600">{{ detail?.userName }}</text>
            <text v-if="detail?.updateTime" class="mt-1 block text-xs text-gray-400">
              <text class="i-fa-clock-o mr-1" />{{ detail?.updateTime }}
            </text>
          </view>
        </view>
      </view>
    </template>
    <cus-sign :visible="signPopupVisible" title="实验记录签字" @confirm="handleSignConfirm" @close="signPopupVisible = false" />

    <template #bottom>
      <view v-show="!signPopupVisible && detail?.signStatus === 0" class="flex gap-4 border-t border-[#eee] bg-white px-4 py-3">
        <wd-button round type="primary" block @click="signPopupVisible = true">
          <text class="i-fa-pencil mr-2" />去签字
        </wd-button>
      </view>
    </template>
  </z-paging>
</template>

<style lang="scss" scoped>
.mp-html-content {
  overflow-x: hidden;

  :deep(img) {
    max-width: 100% !important;
    height: auto !important;
  }

  :deep(video) {
    max-width: 100% !important;
  }

  :deep(table) {
    width: 100% !important;
    max-width: 100% !important;
  }

  :deep(th),
  :deep(td) {
    padding: 6px 8px !important;
    overflow-wrap: break-word;
  }

  :deep(pre),
  :deep(.ql-syntax),
  :deep(code) {
    overflow-x: auto;
    max-width: 100% !important;
    white-space: pre-wrap;
  }
}

.scale-wrapper {
  transform-origin: top left;
}
</style>
