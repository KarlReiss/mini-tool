<script lang="ts" setup>
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'
import { deleteRecord, getRecordList, saveOcrInfo, uploadRecognize } from '@/app/api'
import { useUpload } from '@/app/providers/uploadFile'
import { reactive, ref } from 'vue'
import { useTokenStore, useUserStore } from '@/app/store'
import { storeToRefs } from 'pinia'

defineOptions({
  name: 'OcrRecogPage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: 'OCR识别',
  },
})

interface OcrInfo {
  imgPath: string
  content: string
  filePath: string
  title: string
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
  baseUrl,
  staticFileUrl,
  onlineFileUrl,
  emptyImg,
  zPagingRef,
  dataList,
  navTo,
  onBack,
  onNotify,
  onCopy,
  getFileExt,
  onPreviewImage,
} = useZPaging()

const firstLoaded = ref(false)
const fileList = ref<any[]>([])
const showOcrResultLog = ref(false)
const fileValue = ref('')
const recentRecords = ref<any[]>([])

const info = reactive<OcrInfo | any>({
  imgPath: '',
  ocrParsedBlocks: [],
  ocrParsedText: '',
  content: '',
  filePath: '',
  title: '',
})

const hasParsedContent = computed(() => {
  return info?.ocrParsedBlocks && info.ocrParsedBlocks.length > 0
})

function onDelete(): void {
  const { emit } = useEventBus()
  if (info?.id) {
    deleteRecord(info?.id).then(() => {
      emit(EventsConfigs.eventBus.refreshList)
      onResultClose(false)
    }).catch((err: any) => { console.error(err) }).finally(() => {
      uni.hideLoading()
    })
  }
  else {
    emit(EventsConfigs.eventBus.refreshList)
    onResultClose(false)
  }
}

function onResultSave(): void {
  onResultClose(true)
}

function onResultCopy(): void {
  onCopy(info.content || info.ocrParsedText)
}

const tokenStore = useTokenStore()
const userStore = useUserStore()
const { userInfo } = storeToRefs(userStore)
const userName = computed(() => {
  if (!tokenStore.hasLogin)
    return '微信用户'
  return userInfo.value?.realname || userInfo.value?.username || '微信用户'
})

const uploadUrl = `${baseUrl}/sys/common/upload`

function resetInfo() {
  info.imgPath = ''
  info.content = ''
  info.filePath = ''
  info.title = ''
  info.ocrParsedBlocks = []
  info.ocrParsedText = ''
}

function handleUploadResult(res: any, sourceType: Array<'album' | 'camera'>, isCrop = false) {
  uni.showLoading({ title: '识别中...', mask: true })
  if (res.success) {
    const fileUrl = res.message.indexOf('http') < -1 ? `${onlineFileUrl}${res.message}` : res.message
    // eslint-disable-next-line style/max-statements-per-line
    if (!isCrop) { fileValue.value = fileUrl }
    const today = new Date()
    const sourceTypeMap = {
      album: '相册',
      camera: '拍照',
    }
    const some = {
      filePath: res.tempFilePath,
      formData: { filePath: res.message, fileName: `${sourceTypeMap[sourceType[0]]}_${userName.value}_${today.getTime()}.${getFileExt(res.message)}` },
    }
    console.log('handleUploadResult some:::', some)
    uploadRecognize(some).then((ocrRes: any) => {
      if (ocrRes.success) {
        const blocks = isCrop ? JSON.parse(ocrRes.data.ocrParsedBlocks) : ocrRes.data.ocrParsedBlocks
        // eslint-disable-next-line style/max-statements-per-line
        info.ocrParsedBlocks = blocks; info.ocrParsedText = ocrRes.data.ocrParsedText || ''
        // eslint-disable-next-line style/max-statements-per-line
        info.content = ''; info.title = ocrRes.data.fileName; info.id = ocrRes.data?.id
        // eslint-disable-next-line style/max-statements-per-line
        if (isCrop) { info.imgPath = fileUrl }
        else { info.filePath = fileUrl }
        // eslint-disable-next-line style/max-statements-per-line
        setTimeout(() => { zPagingRef.value?.refresh() }, 450)
      }
    }).finally(() => { uni.hideLoading() })
  }
  else {
    onNotify('上传异常', 'danger')
    uni.hideLoading()
  }
}

const isCropMode = ref(false)

function createUploadHandler(sourceType: Array<'album' | 'camera'>) {
  return useUpload(uploadUrl, 'file', { biz: 'ocr' }, {
    sourceType,
    onSuccess: (res: any) => {
      console.log('createUploadHandler', res)
      handleUploadResult(res, sourceType, isCropMode.value)
    },
    onError: () => {
      onNotify('上传异常', 'danger')
      uni.hideLoading()
    },
  })
}

const { run: runCameraUpload } = createUploadHandler(['camera'])
const { run: runAlbumUpload } = createUploadHandler(['album'])

function queryList(pageNo: number = 1, pageSize: number = 10): void {
  getRecordList({ pageNo, pageSize }).then((resp: any) => {
    if (resp?.success && resp?.data?.records) {
      recentRecords.value = resp?.data?.records.length >= 3 ? resp.data.records.slice(0, 3) : resp.data.records
    }
  }).finally(() => {
    zPagingRef.value?.endRefresh()
    firstLoaded.value = true
  })
}

function onOcrResultLogShow(): void {
  // showOcrResultLog.value = true
  navTo('/pages-sub/tab1/ocr-recog/ocr-result-log')
}

function onOcrResultLogClose(): void {
  showOcrResultLog.value = false
}

function onCameraChoose(): void {
  isCropMode.value = false
  runCameraUpload()
}

function onAlbumChoose(): void {
  isCropMode.value = false
  runAlbumUpload()
}

function onCropperClose(): void {
  fileList.value = []
  fileValue.value = ''
  resetInfo()
}

function onCropSave(event: any): void {
  const filePath = event.url || event.tempFilePath
  isCropMode.value = true
  runCameraUpload(filePath)
}

function onResultClose(isAll: boolean): void {
  if (isAll) {
    uni.showLoading({ title: '保存中...', mask: true })
    saveOcrInfo(info)
      .then((res: any) => {
        if (res.success) {
          onNotify('保存成功', 'success')
          fileValue.value = ''
          resetInfo()
          showOcrResultLog.value = true
        }
      })
      .finally(() => {
        uni.hideLoading()
      })
  }
  else {
    resetInfo()
  }
}

function viewRecord(item: any): void {
  // eslint-disable-next-line style/max-statements-per-line
  info.title = item.fileName; info.id = item.id; fileValue.value = info.filePath
  info.filePath = onlineFileUrl + (item.filePath?.replace('/opt/upFiles/', '') || '')
  info.imgPath = onlineFileUrl + (item.filePath?.replace('/opt/upFiles/', '') || '')
  // eslint-disable-next-line style/max-statements-per-line
  info.content = item.content; info.ocrParsedBlocks = item.ocrParsedBlocks || []
  info.ocrParsedText = item.ocrParsedText || ''
}

onShow(() => {
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 450)
})

useEventBus({
  name: EventsConfigs.eventBus.refreshList,
  callback: () => {
    setTimeout(() => {
      zPagingRef.value?.refresh()
    }, 450)
  },
})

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

function onCusBack() {
  if (fileValue.value && (info.content || hasParsedContent)) {
    fileValue.value = ''
    info.imgPath = ''
    info.ocrParsedBlocks = []
    info.ocrParsedText = ''
    info.content = ''
    info.filePath = ''
    info.title = ''
  }
  else {
    onBack()
  }
}
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" :refresher-enabled="false"
    :auto-show-back-to-top="true" :auto-scroll-to-top-when-reload="false" :loading-more-enabled="false" :show-refresher-when-reload="false"
    hide-empty-view @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="OCR识别" left-arrow @click-left="onCusBack" />
    </template>

    <!-- Loading Skeleton -->
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>

    <!-- OCR Result View -->
    <view v-else-if="fileValue && (info.content || hasParsedContent)" class="ocr-result-page">
      <!-- Preview Image -->
      <view v-if="info.imgPath || info.filePath" class="result-preview-card" @click="onPreviewImage(info.imgPath || info.filePath)">
        <view class="result-preview-img-wrap">
          <image class="result-preview-img" :src="info.imgPath || info.filePath" mode="aspectFit" />
        </view>
      </view>

      <!-- Parsed Blocks -->
      <view v-if="hasParsedContent" class="result-content-card">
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
          <MpHtml :content="info.content" class="parsed-block-content" />
        </view>
      </view>
    </view>

    <!-- Upload & History View -->
    <view v-else class="ocr-page">
      <!-- Upload Card -->
      <view class="card-white mb-6">
        <view class="upload-area" @click="onAlbumChoose()">
          <view class="text-center">
            <text class="i-fa-camera mb-3 inline-block text-4xl" style="color: #a0aec0;" />
            <text class="upload-hint">点击拍照或上传文件</text>
          </view>
        </view>
        <view class="upload-actions">
          <button class="ocr-btn ocr-btn-primary" @click="onCameraChoose()">
            <text class="i-fa-camera mr-1" />拍照识别
          </button>
          <button class="ocr-btn ocr-btn-secondary" @click="onAlbumChoose()">
            <text class="i-fa-upload mr-1" />上传文件
          </button>
        </view>
      </view>

      <!-- History Card -->
      <view class="card-white">
        <view class="history-header">
          <view class="history-header-left">
            <text class="i-carbon-time text-lg" style="color: var(--md-primary);" />
            <text class="history-title">最近识别</text>
          </view>
          <text class="history-more" @click="onOcrResultLogShow()"> 查看全部 </text>
        </view>

        <view v-if="recentRecords.length > 0" class="history-list">
          <view
            v-for="(item, idx) in recentRecords"
            :key="idx"
            class="history-item"
            @click="viewRecord(item)"
          >
            <view class="history-item-icon">
              <text class="i-fa-file-text-o text-lg" style="color: var(--md-primary);" />
            </view>
            <view class="history-item-content">
              <text class="history-item-name">{{ item.fileName || '未命名' }}</text>
              <view class="history-item-meta">
                <text class="history-item-date">{{ item.createTime || '' }}</text>
                <text v-if="item.status === 'SUCCESS'" class="text-xs text-green-600">· 识别成功</text>
                <text v-else class="text-xs text-yellow-600">· 部分识别</text>
              </view>
            </view>
            <text class="i-carbon-chevron-right text-sm" style="color: var(--md-text-muted);" />
          </view>
        </view>

        <view v-else class="empty-section">
          <wd-empty :icon="emptyImg" tip="暂无识别记录" />
          <text class="empty-hint">点击上方按钮开始识别</text>
        </view>
      </view>
    </view>

    <!-- Bottom Actions -->
    <template #bottom>
      <view v-if="fileValue && (info.content || hasParsedContent)" class="border-t border-[#eee] bg-white px-4 py-3">
        <wd-button type="danger" variant="plain" custom-class="ocr-action-btn ocr-action-cancel !mr-3" @click="onDelete()">
          <text class="i-fa-close mr-1" />删除
        </wd-button>
        <wd-button v-if="info.content" custom-class="ocr-action-btn ocr-action-save !mr-3" @click="onResultSave()">
          <text class="i-fa-save mr-1" />保存
        </wd-button>
        <wd-button v-if="info.content || info.ocrParsedText" custom-class="ocr-action-btn ocr-action-copy" @click="onResultCopy()">
          <text class="i-fa-copy mr-1" />复制
        </wd-button>
      </view>
    </template>
  </z-paging>
</template>

<style lang="scss" scoped>
.ocr-page {
  padding: 24rpx 30rpx 30rpx;
}

/* OCR Result Styles */
.ocr-result-page {
  padding: 24rpx 30rpx 30rpx;
}

.result-nav-save {
  cursor: pointer;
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
  }

  .result-content-body {
    padding: 20rpx 24rpx 24rpx;
    overflow-x: auto;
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

.card-white {
  background: #ffffff;
  border-radius: 16px;
  padding: 28rpx 24rpx;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.upload-area {
  background: #f8fafc;
  border: 2px dashed #d0d7e2;
  border-radius: 16px;
  aspect-ratio: 16/9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
  cursor: pointer;
  transition: border-color 0.2s;

  &:active {
    border-color: var(--md-primary);
  }
}

.upload-hint {
  display: block;
  font-size: 26rpx;
  color: #94a3b8;
  font-weight: 500;
  margin-top: 12rpx;
}

.upload-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}

.ocr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  border: none;
  border-radius: 14px;
  padding: 20rpx 24rpx;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: transform 0.15s;

  &:active {
    transform: scale(0.97);
  }
}

.ocr-btn-primary {
  background: linear-gradient(135deg, var(--md-primary), var(--md-teal));
  color: #ffffff;
  box-shadow: 0 4px 16px rgba(9, 87, 222, 0.2);
}

.ocr-btn-secondary {
  background: #f0f5ff;
  border: 1px solid #e0eaff;
  color: var(--md-primary);
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;

  .history-header-left {
    display: flex;
    align-items: center;
    gap: 10rpx;
  }

  .history-title {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--md-text-primary);
  }

  .history-more {
    font-size: 24rpx;
    color: var(--md-primary);
    font-weight: 500;
  }
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx;
  background: #f8fafc;
  border-radius: 14px;
  cursor: pointer;
  transition: background 0.15s;

  &:active {
    background: #f0f4f9;
  }

  .history-item-icon {
    width: 72rpx;
    height: 72rpx;
    border-radius: 12px;
    background: var(--md-primary-light);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .history-item-content {
    flex: 1;
    min-width: 0;

    .history-item-name {
      font-size: 26rpx;
      font-weight: 500;
      color: var(--md-text-primary);
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .history-item-meta {
      display: flex;
      align-items: center;
      gap: 6rpx;
      margin-top: 4rpx;

      .history-item-date {
        font-size: 22rpx;
        color: var(--md-text-muted);
      }
    }
  }
}

.empty-section {
  text-align: center;
  padding: 40rpx 0;

  .empty-icon {
    margin-bottom: 16rpx;
  }

  .empty-text {
    display: block;
    font-size: 28rpx;
    color: var(--md-text-muted);
    font-weight: 500;
  }

  .empty-hint {
    display: block;
    font-size: 24rpx;
    color: #c0c7d4;
    margin-top: 8rpx;
  }
}
.ocr-table-wrapper {
  overflow-x: auto;
}

.ocr-table-wrapper ::v-deep table {
  border-collapse: collapse;
  width: auto;
  min-width: 100%;
  font-size: 13px;
  table-layout: auto;
}

.ocr-table-wrapper ::v-deep td,
.ocr-table-wrapper ::v-deep th {
  border: 1px solid #d9d9d9;
  padding: 6px 10px;
  text-align: left;
  word-break: break-word;
  vertical-align: middle;
}

.ocr-table-wrapper ::v-deep th {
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
