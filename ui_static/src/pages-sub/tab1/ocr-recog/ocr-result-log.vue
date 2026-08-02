<!-- eslint-disable style/max-statements-per-line -->
<script lang="ts" setup>
import { initMd, md, mdRenderHtml } from '@/app/providers/utilities/chat'
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'
import { deleteRecord, getRecordList } from '@/app/api'
import { EventsConfigs } from '@/hooks/event'
import { computed, ref } from 'vue'

defineOptions({
  name: 'OcrResultLog',
})

const emit = defineEmits<{
  close: []
}>()

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '',
  },
})

interface OcrLogItem {
  id: string
  title: string
  filePath: string
  content: string
  checked: boolean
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

const {
  onlineFileUrl,
  zPagingRef, dataList,
  onBack, onNotify,
  onPreviewImage, onCopy,
} = useZPaging()

const firstLoaded = ref(false); const totalCount = ref(0)
const detailInfo = ref<OcrLogItem | boolean>(false)
const isAllSelect = ref<boolean>(false)
const useMarkdown = ref<any>(null)

const queryParams = ref({
  pageNo: 1,
  pageSize: 10,
})

const allDisabled = computed(() => dataList.value.length === 0)
const selectedCount = computed(() => dataList.value.filter((row: any) => row.checked).length)

function queryList(pageNo: number = 1, pageSize: number = 10): void {
  queryParams.value.pageNo = pageNo
  queryParams.value.pageSize = pageSize

  getRecordList(queryParams.value)
    .then((resp: any) => {
      totalCount.value = resp?.data?.total || 0
      zPagingRef.value?.complete(
        resp?.data?.records.map((row: any) => ({
          ...row,
          checked: isAllSelect.value,
          status: row.status || (row.content ? 'SUCCESS' : 'PENDING'),
        })) || false,
      )
    })
    .catch(() => {
      zPagingRef.value?.complete(false)
    })
    .finally(() => {
      firstLoaded.value = true
    })
}

function assistantContent(content: string): string {
  if (!content)
    return ''
  return mdRenderHtml(content, useMarkdown.value)
}

function onToggle(item: any): void {
  const newChecked = !item.checked
  dataList.value.forEach((sp: any) => {
    sp.checked = sp.id === item.id ? newChecked : sp.checked
  })
  const sel = dataList.value.filter((row: any) => row.checked)
  isAllSelect.value = dataList.value.length === sel.length
}

function onView(item: any): void {
  detailInfo.value = item
}

function onClose(): void {
  if (detailInfo.value) {
    detailInfo.value = false
  }
  else {
    onBack()
    // emit('close')
  }
}

function onRemove(): void {
  if (dataList.value.length === 0) {
    onNotify('没有可以删除的记录', 'danger')
    return
  }

  const values = JSON.parse(JSON.stringify(dataList.value.filter((row: any) => row.checked)))
  if (values.length === 0) {
    onNotify('没有选择记录', 'danger')
    return
  }

  uni.showLoading({ title: '删除中...', mask: true })

  values.map((row: any) => row.id).forEach((id: string, idx: number) => {
    deleteRecord(id)
      .then((res: any) => {
        if (res.success && idx === values.length - 1) {
          dataList.value = dataList.value.filter((row: any) => !row.checked)
          onNotify('删除成功', 'success')
          isAllSelect.value = false
          const { emit } = useEventBus()
          emit(EventsConfigs.eventBus.refreshList)
        }
      })
      .catch((err: any) => { console.error(err) })
      .finally(() => {
        if (idx === values.length - 1) {
          uni.hideLoading()
        }
      })
  })
}

function formatFileSize(bytes: number): string {
  if (!bytes)
    return ''
  if (bytes < 1024)
    return `${bytes}B`
  if (bytes < 1024 * 1024)
    return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`
}

function onDelete(): void {
  const { emit } = useEventBus()
  if (detailInfo.value.id) {
    deleteRecord(detailInfo.value.id).then((res: any) => {
      if (res.success){
        dataList.value = dataList.value.filter((row: any) => row.id != detailInfo.value)
        onNotify('删除成功', 'success'); zPagingRef.value?.refresh()
        emit(EventsConfigs.eventBus.refreshList);
      }
    }).catch((err: any) => { console.error(err) }).finally(() => { uni.hideLoading() })
  }
  else {
    emit(EventsConfigs.eventBus.refreshList);
  }
}

onShow(() => {
  setTimeout(() => {
    useMarkdown.value = initMd(md)
    zPagingRef.value?.refresh()
  }, 450)
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :show-refresher-when-reload="!detailInfo" :auto-scroll-to-top-when-reload="false" :auto-clean-list-when-reload="!detailInfo"
    :hide-empty-view="!!detailInfo" :refresher-enabled="!detailInfo" :loading-more-enabled="!detailInfo"
    empty-view-text="暂无分析记录" :loading-more-no-more-text="`已加载完，共${totalCount}条记录`" @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top :title="detailInfo ? '识别记录详情' : '识别记录'" left-arrow @click-left="onClose" />
    </template>

    <!-- Detail View -->
    <view v-if="detailInfo" class="log-detail-page">
      <view v-if="detailInfo?.filePath" class="log-detail-img-card">
        <view class="log-detail-img-wrap" @click="onPreviewImage(onlineFileUrl + (detailInfo?.filePath?.replace('/opt/upFiles/', '') || ''))">
          <image
            class="log-detail-img"
            :src="onlineFileUrl + (detailInfo?.filePath?.replace('/opt/upFiles/', '') || '')"
            mode="aspectFit"
          />
        </view>
        <view class="log-detail-badge">
          <view v-if="detailInfo?.status === 'SUCCESS'" class="status-badge-sm status-success-sm">
            <text class="status-dot" />识别成功
          </view>
          <view v-else class="status-badge-sm status-warning-sm">
            <text class="status-dot" />部分识别
          </view>
        </view>
      </view>

      <view v-if="detailInfo?.ocrParsedBlocks && detailInfo?.ocrParsedBlocks.length > 0" class="log-detail-card">
        <view class="log-detail-card-header">
          <text class="i-fa-edit" style="color: var(--md-primary);" />
          <text class="log-detail-card-title">提取内容</text>
        </view>
        <view class="log-detail-card-body">
          <template v-for="(item, idx) in detailInfo?.ocrParsedBlocks" :key="idx">
            <view
              v-if="[
                'table', 'doc_title', 'text', 'figure_title', 'header',
                'paragraph_title', 'vision_footnote', 'image'
              ].includes(item.block_label)"
              class="parsed-block-item"
            >
              <view>
                <view class="parsed-block-tag">
                  <text>{{ item.block_label }}</text>
                </view>
                <wd-icon name="copy" size="24px" @click="onCopy(item.content)" />
              </view>
              <MpHtml :content="item.content" class="parsed-block-body" />
            </view>
          </template>
        </view>
      </view>

      <view v-if="detailInfo?.content" class="log-detail-card">
        <view class="log-detail-card-header">
          <text class="i-fa-file-text-o" style="color: var(--md-primary);" />
          <text class="log-detail-card-title">全文内容</text>
        </view>
        <view class="log-detail-card-body">
          <MpHtml :content="assistantContent(detailInfo?.content)" class="parsed-block-body" />
        </view>
      </view>
    </view>
    <!-- List View -->
    <view v-else class="log-list-page">
      <view v-if="!firstLoaded">
        <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
      </view>
      <view v-else-if="dataList.length > 0" class="log-list">
        <view
          v-for="item in dataList"
          :key="item.id"
          class="log-list-item"
          :class="{ 'log-list-item-checked': item.checked }"
        >
          <view class="log-list-check" @click="onToggle(item)">
            <wd-checkbox v-model="item.checked" shape="circle" style="pointer-events: none;" />
          </view>
          <view class="log-list-body" @click="onView(item)">
            <view class="log-list-icon">
              <text class="i-fa-file-text-o text-xl" style="color: var(--md-primary);" />
            </view>
            <view class="log-list-content">
              <view class="log-list-top">
                <text class="log-list-name">{{ item.fileName || '未命名' }}</text>
                <!-- <view v-if="item.status === 'SUCCESS'" class="status-tag status-tag-success">
                  <text class="status-tag-dot" />成功
                </view>
                <view v-else class="status-tag status-tag-warning">
                  <text class="status-tag-dot" />部分
                </view> -->
              </view>
              <view class="log-list-meta">
                <text>{{ item.createTime || '' }}</text>
                <text v-if="item.fileSize">{{ formatFileSize(item.fileSize) }}</text>
              </view>
            </view>
            <text class="i-carbon-chevron-right rIcon text-sm" style="color: var(--md-text-muted); flex-shrink: 0;" />
          </view>
        </view>
      </view>
    </view>

    <template #bottom>
      <view v-if="!detailInfo" class="log-bottom-bar">
        <view class="log-bottom-left mr-32rpx">
          <wd-checkbox
            v-model="isAllSelect" :disabled="allDisabled" shape="circle"
            @change="({ value }: any) => {
              if (dataList.length === 0) { return }
              dataList.forEach((sp: any) => { sp.checked = value })
            }"
          >
            全选
          </wd-checkbox>
        </view>
        <wd-button type="danger" variant="plain" :disabled="selectedCount === 0" @click="onRemove()"><text class="i-fa-trash-o mr-1" />删除 {{ selectedCount }}</wd-button>
      </view>      
      <view v-if="detailInfo" class="border-t border-[#eee] bg-white px-4 py-3">
        <wd-button type="danger" variant="plain" custom-class="ocr-action-btn ocr-action-cancel !mr-3" @click="onDelete()"><text class="i-fa-close mr-1" />删除</wd-button>
        <wd-button
          v-if="detailInfo.content || detailInfo.ocrParsedText"
          class="ocr-action-btn ocr-action-copy"
          @click="onCopy(detailInfo.content || detailInfo.ocrParsedText)"
        >
          <text class="i-fa-copy mr-1" />复制
        </wd-button>
      </view>
    </template>
  </z-paging>
</template>

<style lang="scss" scoped>
.log-list-page { padding: 24rpx 30rpx 30rpx; }
.log-list { display: flex; flex-direction: column; gap: 20rpx; }
.log-list-item {
  background: #ffffff; border-radius: 18px; display: flex;
  align-items: center; position: relative; padding: 8rpx 8rpx 8rpx 60rpx;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.05); transition: all 0.2s;
  &.log-list-item-checked { box-shadow: 0 2px 12px rgba(9, 87, 222, 0.12); }
}

.log-list-check { position: absolute; top: 50%; left: 8rpx; transform: translateY(-50%); }
.rIcon { position: absolute; top: 50%; right: 8rpx; transform: translateY(-50%); }
.log-list-body { position: relative; gap: 16rpx; width: calc(100% - 0rpx); padding: 20rpx 12rpx 20rpx 80rpx; cursor: pointer; }
.log-list-icon { position: absolute; top: 50%; left: 4rpx; transform: translateY(-50%); width: 72rpx; height: 72rpx; border-radius: 14px; background: var(--md-primary-light); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

.log-list-content {
  flex: 1;
  min-width: 0;

  .log-list-top {
    display: flex;
    align-items: center;
    gap: 10rpx;
    margin-bottom: 4rpx;

    .log-list-name {
      font-size: 26rpx;
      font-weight: 500;
      color: var(--md-text-primary);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .log-list-meta {
    display: flex;
    align-items: center;
    gap: 16rpx;
    font-size: 22rpx;
    color: var(--md-text-muted);
  }
}

.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  font-size: 18rpx;
  font-weight: 500;
  padding: 2rpx 12rpx;
  border-radius: 12px;
  flex-shrink: 0;

  .status-tag-dot {
    width: 8rpx;
    height: 8rpx;
    border-radius: 50%;
  }
}

.status-tag-success {
  background: var(--md-success-light);
  color: var(--md-success);

  .status-tag-dot {
    background: var(--md-success);
  }
}

.status-tag-warning {
  background: var(--md-accent-light);
  color: var(--md-accent);

  .status-tag-dot {
    background: var(--md-accent);
  }
}

.log-bottom-bar {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 12rpx 30rpx;
  background: #ffffff;
  border-top: 1px solid #f0f2f5;
  height: 100rpx;
}

.log-delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  background: var(--md-danger-light);
  color: var(--md-danger);
  border: none;
  border-radius: 12px;
  padding: 14rpx 28rpx;
  font-size: 24rpx;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s;

  &:active {
    transform: scale(0.97);
  }

  &:disabled {
    opacity: 0.4;
  }

  .log-delete-count {
    font-weight: 400;
  }
}

.log-detail-page {
  padding: 24rpx 30rpx 30rpx;
}

.log-detail-img-card {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);
  margin-bottom: 24rpx;

  .log-detail-img-wrap {
    aspect-ratio: 16/10;
    background: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: center;

    .log-detail-img {
      max-width: 100%;
      max-height: 100%;
    }
  }

  .log-detail-badge {
    padding: 12rpx 24rpx;
    border-top: 1px solid #f0f2f5;
  }
}

.status-badge-sm {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  font-size: 22rpx;
  font-weight: 500;
  padding: 4rpx 16rpx;
  border-radius: 16px;

  .status-dot {
    width: 10rpx;
    height: 10rpx;
    border-radius: 50%;
  }
}

.status-success-sm {
  background: var(--md-success-light);
  color: var(--md-success);

  .status-dot {
    background: var(--md-success);
  }
}

.status-warning-sm {
  background: var(--md-accent-light);
  color: var(--md-accent);

  .status-dot {
    background: var(--md-accent);
  }
}

.log-detail-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);
  margin-bottom: 24rpx;

  .log-detail-card-header {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 24rpx 24rpx 0;

    .log-detail-card-title {
      font-size: 28rpx;
      font-weight: 600;
      color: var(--md-text-primary);
    }
  }

  .log-detail-card-body {
    padding: 20rpx 24rpx 24rpx;
  }
}

.parsed-block-item {
  margin-bottom: 20rpx;

  &:last-child {
    margin-bottom: 0;
  }

  .parsed-block-tag {
    display: inline-block;
    font-size: 20rpx;
    color: var(--md-primary);
    font-weight: 500;
    padding: 2rpx 12rpx;
    background: var(--md-primary-light);
    border-radius: 8px;
    margin-bottom: 8rpx;
  }

  .parsed-block-body {
    font-size: 26rpx;
    color: var(--md-text-secondary);
    line-height: 1.6;
  }
}

.log-detail-card {
  overflow-x: auto;
}

.ocr-result-bottom {
  padding: 20rpx 30rpx;
  background: #ffffff;
  border-top: 1px solid #f0f2f5;
  .wd-button+.wd-button{  
    margin-left: 12rpx
  }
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


.log-detail-card ::v-deep table {
  border-collapse: collapse;
  width: auto;
  min-width: 100%;
  font-size: 13px;
  table-layout: auto;
}

.log-detail-card ::v-deep td,
.log-detail-card ::v-deep th {
  border: 1px solid #d9d9d9;
  padding: 6px 10px;
  text-align: left;
  word-break: break-word;
  vertical-align: middle;
}

.log-detail-card ::v-deep th {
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
