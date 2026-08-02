<script lang="ts" setup>
import { initMd, md, mdRenderHtml } from '@/app/providers/utilities/chat'
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'
import { deleteRecord } from '@/app/api'
import { computed, ref } from 'vue'

defineOptions({
  name: 'OcrResult',
})

const props = defineProps<{
  info: OcrInfo
}>()

const emit = defineEmits<{
  copy: []
  close: [isAll: boolean]
}>()

interface OcrInfo {
  title: string
  filePath: string
  content: string
  imgPath: string
  avgConfidence: any
  blockCount: any
  createBy: any
  createTime: any
  delFlag: any
  errorMsg: any
  fileName: any
  fileSize: any
  fileType: any
  id: any
  ocrDurationMs: any
  ocrParsedBlocks: any
  ocrParsedText: any
  ocrRawResponse: any
  ocrRequestTime: any
  ocrResponseTime: any
  pageCount: any
  status: any
  tableCount: any
  textLength: any
  updateBy: any
  updateTime: any
}

const {
  zPagingRef,
  dataList,
  navTo,
  onBack,
  onNotify,
  onPreviewImage,
} = useZPaging()
const firstLoaded = ref(true)
const useMarkdown = ref<any>(null)

const hasParsedContent = computed(() => {
  return props.info?.ocrParsedBlocks && props.info.ocrParsedBlocks.length > 0
})

function queryList(pageNo: number = 1, pageSize: number = 10): void {
}

function assistantContent(content: string): string {
  if (!content)
    return ''
  return mdRenderHtml(content, useMarkdown.value)
}

function onClose(isAll: boolean = false): void {
  emit('close', isAll)
}

function onDelete(): void {
  const { emit } = useEventBus()
  if (props.info?.id) {
    deleteRecord(props.info?.id).then((res: any) => {
      emit(EventsConfigs.eventBus.refreshList); onClose()
    }).catch((err: any) => { console.error(err) }).finally(() => { uni.hideLoading() })
  }
  else {
    emit(EventsConfigs.eventBus.refreshList); onClose()
  }
}

function onSave(): void { onClose(true) }

function onCopy(): void { emit('copy') }

onShow(() => {
  setTimeout(() => {
    useMarkdown.value = initMd(md)
  }, 450)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :refresher-enabled="false" :auto-show-back-to-top="true" :auto-scroll-to-top-when-reload="false" :loading-more-enabled="false"
    :show-refresher-when-reload="false" hide-empty-view @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="识别结果" left-arrow @click-left="onClose">
        <template #right>
          <view class="result-nav-save" @click="onSave">
            <text class="text-sm font-medium" style="color: var(--md-primary);">保存</text>
          </view>
        </template>
      </wd-navbar>
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="ocr-result-page">
      <!-- Preview Image -->
      <view v-if="info.imgPath || info.filePath" class="result-preview-card" @click="onPreviewImage(info.imgPath || info.filePath)">
        <view class="result-preview-img-wrap">
          <image class="result-preview-img" :src="info.imgPath || info.filePath" mode="aspectFit" />
        </view>
        <!-- <view class="result-preview-badge"><view class="badge-success"><text class="i-fa-check-circle mr-1" />识别成功 · 置信度 96%</view></view> -->
      </view>
      <!-- Parsed Blocks -->
      <view v-if="hasParsedContent" class="result-content-card">
        <!-- <view class="result-content-header">
          <text class="i-fa-edit text-lg" style="color: var(--md-primary);" />
          <text class="result-content-title">提取内容</text>
          <text class="result-content-hint">点击可编辑</text>
        </view> -->
        <view class="result-content-body">
          <template v-for="(item, idx) in info.ocrParsedBlocks" :key="idx">
            <view
              v-if="['table', 'doc_title', 'text', 'figure_title', 'header', 'paragraph_title', 'vision_footnote', 'image'].includes(item.block_label)"
              class="parsed-block"
            >
              <view>
                <view class="parsed-block-label">
                  <text>{{ blockLabelMap[item.block_label] || item.block_label }}</text>
                </view>
                <wd-icon name="copy" size="24px" @click="onCopy(item.content)" />
              </view>
              <MpHtml :content="item.content" class="parsed-block-content" />
            </view>
          </template>
        </view>
      </view>

      <!-- Raw Markdown Content -->
      <view v-if="info.content" class="result-content-card">
        <view class="result-content-header">
          <text class="i-fa-file-text-o text-lg" style="color: var(--md-primary);" />
          <text class="result-content-title">全文内容</text>
        </view>
        <view class="result-content-body">
          <MpHtml :content="assistantContent(info.content)" class="parsed-block-content" />
        </view>
      </view>
    </view>

    <template #bottom>
      <view class="border-t border-[#eee] bg-white px-4 py-3">
        <wd-button type="danger" variant="plain" custom-class="ocr-action-btn ocr-action-cancel !mr-3" @click="onDelete()">
          <text class="i-fa-close mr-1" />删除
        </wd-button>
        <wd-button v-if="info.content" custom-class="ocr-action-btn ocr-action-save !mr-3" @click="onSave()">
          <text class="i-fa-save mr-1" />保存
        </wd-button>
        <wd-button v-if="info.content || info.ocrParsedText" custom-class="ocr-action-btn ocr-action-copy" @click="onCopy()">
          <text class="i-fa-copy mr-1" />复制
        </wd-button>
      </view>
    </template>
  </z-paging>
</template>

<script lang="ts">
const blockLabelMap: Record<string, string> = {
  doc_title: '文档标题',
  header: '页眉',
  text: '文本',
  table: '表格',
  figure_title: '图标题',
  paragraph_title: '段落标题',
  vision_footnote: '脚注',
  image: '图片',
}
</script>

<style lang="scss" scoped>
.ocr-result-page {
  padding: 24rpx 30rpx 30rpx;
}

.result-preview-card {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);
  margin-bottom: 24rpx;

  .result-preview-img-wrap {
    aspect-ratio: 16/10;
    background: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;

    .result-preview-img {
      max-width: 100%;
      max-height: 100%;
    }
  }

  .result-preview-badge {
    padding: 12rpx 24rpx;
    border-top: 1px solid #f0f2f5;
    display: flex;
    align-items: center;

    .badge-success {
      display: inline-flex;
      align-items: center;
      font-size: 22rpx;
      color: var(--md-success);
      font-weight: 500;
      padding: 4rpx 16rpx;
      background: var(--md-success-light);
      border-radius: 16px;
    }
  }
}

.result-content-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);
  margin-bottom: 24rpx;

  .result-content-header {
    display: flex;
    align-items: center;
    gap: 10rpx;
    padding: 24rpx 24rpx 0;

    .result-content-title {
      font-size: 28rpx;
      font-weight: 600;
      color: var(--md-text-primary);
    }

    .result-content-hint {
      margin-left: auto;
      font-size: 22rpx;
      color: var(--md-text-muted);
    }
  }

  .result-content-body {
    padding: 20rpx 24rpx 24rpx;
  }
}

.parsed-block {
  margin-bottom: 20rpx;

  &:last-child {
    margin-bottom: 0;
  }

  .parsed-block-label {
    display: inline-block;
    font-size: 20rpx;
    color: var(--md-primary);
    font-weight: 500;
    padding: 2rpx 14rpx;
    background: var(--md-primary-light);
    border-radius: 8px;
    margin-bottom: 8rpx;
  }

  .parsed-block-content {
    font-size: 26rpx;
    color: var(--md-text-secondary);
    line-height: 1.6;
  }
}

.ocr-result-bottom {
  padding: 20rpx 30rpx;
  background: #ffffff;
  border-top: 1px solid #f0f2f5;
}
.ocr-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx; border: none; 
  padding: 18rpx 28rpx;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: transform 0.15s;
  flex: 1;

  &:active {
    transform: scale(0.97);
  }
}

.ocr-action-cancel {
  background: #f0f2f5;
  color: var(--md-text-secondary);
}

.ocr-action-save {
  background: linear-gradient(135deg, var(--md-primary), var(--md-teal));
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(9, 87, 222, 0.2);
}

.ocr-action-copy {
  background: var(--md-primary-light);
  color: var(--md-primary);
}

.result-content-body {
  overflow-x: auto;
}

.result-content-body ::v-deep table {
  border-collapse: collapse;
  width: auto;
  min-width: 100%;
  font-size: 13px;
  table-layout: auto;
}

.result-content-body ::v-deep td,
.result-content-body ::v-deep th {
  border: 1px solid #d9d9d9;
  padding: 6px 10px;
  text-align: left;
  word-break: break-word;
  vertical-align: middle;
}

.result-content-body ::v-deep th {
  background: #fafafa;
  font-weight: 600;
}

/* ---- 高亮块 ---- */
.block-highlight {
  position: absolute;
  border: 2px solid #1890ff;
  background-color: rgba(24, 144, 255, 0.08);
  pointer-events: none;
  z-index: 5;
  line-height: normal;
}

.block-highlight--active {
  border-color: #ff4d4f;
  background-color: rgba(255, 77, 79, 0.08);
}
</style>
