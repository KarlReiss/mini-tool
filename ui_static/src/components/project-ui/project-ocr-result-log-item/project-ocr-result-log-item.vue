<template>
  <view class="ocr-log-item" :class="{ 'ocr-log-item-checked': item.checked }">
    <view class="ocr-log-check" @click="onToggle">
      <wd-checkbox :model-value="item.checked" shape="circle" @click.stop="onToggle" />
    </view>
    <view class="ocr-log-body" @click="onView">
      <view class="ocr-log-icon">
        <text class="i-fa-file-text-o text-xl" style="color: var(--md-primary);" />
      </view>
      <view class="ocr-log-content">
        <view class="ocr-log-top">
          <text class="ocr-log-name">{{ item.index }}.{{ item.fileName || '未命名' }}</text>
          <view v-if="item.status === 'SUCCESS'" class="ocr-log-status ocr-log-status-success">
            <text class="ocr-log-status-dot" />成功
          </view>
          <view v-else class="ocr-log-status ocr-log-status-warning">
            <text class="ocr-log-status-dot" />部分
          </view>
        </view>
        <text class="ocr-log-date">{{ item.createTime || '' }}</text>
      </view>
      <text class="i-carbon-chevron-right text-sm" style="color: var(--md-text-muted); flex-shrink: 0;" />
    </view>
  </view>
</template>

<script lang="ts" setup>
defineOptions({
  name: 'ProjectOcrResultLogItem',
})

const props = withDefaults(defineProps<Props>(), {
  hideLine: false,
  item: null,
})

const emit = defineEmits<{
  toggle: [item: OcrResultLogItem]
  view: [item: OcrResultLogItem]
}>()

interface OcrResultLogItem {
  index: number
  checked: boolean
  id: string
  title: string
  filePath: string
  content: string
  avgConfidence: any
  blockCount: any
  createBy: any
  createTime: any
  delFlag: any
  errorMsg: any
  fileName: any
  fileSize: any
  fileType: any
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

interface Props {
  hideLine?: boolean
  item?: OcrResultLogItem
}

function onToggle() {
  emit('toggle', props.item)
}

function onView() {
  emit('view', props.item)
}
</script>

<style lang="scss" scoped>
.ocr-log-item {
  background: #ffffff;
  border-radius: 18px;
  display: flex;
  align-items: center;
  padding: 8rpx 8rpx 8rpx 20rpx;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.05);
  margin-bottom: 20rpx;
  transition: all 0.2s;

  &:last-child {
    margin-bottom: 0;
  }

  &.ocr-log-item-checked {
    box-shadow: 0 2px 12px rgba(9, 87, 222, 0.12);
  }
}

.ocr-log-check {
  margin-right: 12rpx;
}

.ocr-log-body {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 20rpx 20rpx 0;
  cursor: pointer;
}

.ocr-log-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 14px;
  background: var(--md-primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ocr-log-content {
  flex: 1;
  min-width: 0;

  .ocr-log-top {
    display: flex;
    align-items: center;
    gap: 10rpx;
    margin-bottom: 4rpx;

    .ocr-log-name {
      font-size: 26rpx;
      font-weight: 500;
      color: var(--md-text-primary);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .ocr-log-date {
    font-size: 22rpx;
    color: var(--md-text-muted);
  }
}

.ocr-log-status {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  font-size: 18rpx;
  font-weight: 500;
  padding: 2rpx 12rpx;
  border-radius: 12px;
  flex-shrink: 0;

  .ocr-log-status-dot {
    width: 8rpx;
    height: 8rpx;
    border-radius: 50%;
  }
}

.ocr-log-status-success {
  background: var(--md-success-light);
  color: var(--md-success);

  .ocr-log-status-dot {
    background: var(--md-success);
  }
}

.ocr-log-status-warning {
  background: var(--md-accent-light);
  color: var(--md-accent);

  .ocr-log-status-dot {
    background: var(--md-accent);
  }
}
</style>
