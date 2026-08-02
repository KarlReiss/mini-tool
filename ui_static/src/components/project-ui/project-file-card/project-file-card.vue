<template>
  <view class="fileBox" :class="[mode || 'large', { border }]">
    <view class="fileIcon" @click="onView">
      <wd-loading v-if="['waiting', 'uploading', 'analysis'].includes(file.status)" color="#3c9cff" :size="mode === 'large' ? '56rpx' : mode === 'samll' ? '48rpx' : '50rpx'" />
      <wd-image
        v-else
        :src="imgPath"
        webp
        :show-loading="['waiting', 'uploading', 'analysis'].includes(file.status)"
        :width="mode === 'large' ? '56rpx' : mode === 'samll' ? '48rpx' : '50rpx'"
        :height="mode === 'large' ? '56rpx' : mode === 'samll' ? '48rpx' : '50rpx'"
      />
    </view>
    <view class="fileInfo" @click="onView">
      <view class="fileName">
        {{ file.name }}
      </view>
      <view class="fileSummary" :style="styleName">
        {{ summaryName }}
      </view>
    </view>
    <view v-if="closable" class="fileIconClose" @click="onClosable()">
      <wd-icon name="close-circle-fill" color="red" size="32rpx" />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { formatFileSize, getFileExt } from '@/app/providers/uploadFile'

defineOptions({
  name: 'ProjectFileCard',
})

const props = withDefaults(defineProps<Props>(), {
  border: false,
  mode: 'large',
  closable: false,
  file: () => ({
    uiid: '',
    type: '',
    time: '',
    size: 0,
    thumb: '',
    name: '',
    title: '',
    filePath: '',
    content: '',
    status: 'waiting',
  }),
})

const emit = defineEmits<{
  del: []
}>()

interface FileItem {
  uiid: string
  type: string
  time: string
  size: number
  thumb: string
  name: string
  title: string
  filePath: string
  content: string
  status: 'waiting' | 'uploading' | 'analysis' | 'upload-fail' | 'fail' | 'success' | 'uploaded'
}

interface Props {
  border?: boolean
  mode?: 'large' | 'samll' | 'default'
  closable?: boolean
  file?: FileItem
}

const styleName = computed(() => {
  const { status } = props.file
  let name = ''
  switch (status) {
    case 'waiting':
    case 'uploading':
    case 'analysis':
      name = 'color:#3c9cff'
      break
    case 'upload-fail':
    case 'fail':
      name = 'color:red'
      break
    case 'success':
    case 'uploaded':
    default:
      name = ''
      break
  }
  return name
})

const imgPath = computed(() => {
  const { name, status, filePath } = props.file
  const ext = getFileExt(name, false)
  let icon = `${import.meta.env.VITE_SERVER_BASEURL}static/imgs/`

  switch (status) {
    case 'waiting':
    case 'uploading':
    case 'analysis':
      icon += 'ai-chat-loading.apng'
      break
    case 'upload-fail':
    case 'fail':
      icon += 'ai-chat-loaded.apng'
      break
    case 'success':
    case 'uploaded':
    default:
      switch (ext) {
        case 'tif':
        case 'pjp':
        case 'jfif':
        case 'ico':
        case 'tiff':
        case 'gif':
        case 'svg':
        case 'xbm':
        case 'jxl':
        case 'jpeg':
        case 'svgz':
        case 'jpg':
        case 'webp':
        case 'png':
        case 'bmp':
        case 'pjpeg':
        case 'avif':
          if (filePath) {
            icon = `${import.meta.env.VITE_SERVER_BASEURL}${filePath.replace('/opt/upFiles/', '')}`
          }
          else {
            icon += 'ai-chat-loaded.apng'
          }
          break
        case 'doc':
        case 'docx':
        case 'txt':
          icon += 'icon-doc.png'
          break
        case 'pdf':
          icon += 'icon-pdf.png'
          break
        case 'csv':
        case 'tsv':
        case 'xls':
        case 'xlsx':
        case 'xlsm':
          icon += 'icon-xlsx.png'
          break
        case 'ppt':
        case 'pptx':
          icon += 'ai-chat-loaded.apng'
          break
        default:
          icon += 'ai-chat-loaded.apng'
          break
      }
      break
  }
  return icon
})

const summaryName = computed(() => {
  const { name, status, size } = props.file
  const ext = getFileExt(name)
  let txt = ''
  switch (status) {
    case 'waiting':
    case 'uploading':
      txt = '上传中...'
      break
    case 'analysis':
      txt = '解析中...'
      break
    case 'upload-fail':
      txt = '上传失败'
      break
    case 'fail':
      txt = '系统服务异常'
      break
    case 'success':
    case 'uploaded':
    default:
      txt = `${ext} ${formatFileSize(size)}`
      break
  }
  return txt
})

function showPreviewImage(url: string) {
  uni.previewImage({
    urls: [url],
    current: url,
  })
}

function onView() {
  const { name, filePath, status } = props.file
  if (!['success', 'uploaded'].includes(status)) {
    return
  }
  const ext = getFileExt(name, false)
  switch (ext) {
    case 'tif':
    case 'pjp':
    case 'jfif':
    case 'ico':
    case 'tiff':
    case 'gif':
    case 'svg':
    case 'xbm':
    case 'jxl':
    case 'jpeg':
    case 'svgz':
    case 'jpg':
    case 'webp':
    case 'png':
    case 'bmp':
    case 'pjpeg':
    case 'avif':
      showPreviewImage(`${import.meta.env.VITE_SERVER_BASEURL}${filePath.replace('/opt/upFiles/', '')}`)
      break
    case 'doc':
    case 'docx':
    case 'txt':
    case 'pdf':
    case 'csv':
    case 'tsv':
    case 'xls':
    case 'xlsx':
    case 'xlsm':
    case 'ppt':
    case 'pptx':
      uni.showLoading({ title: '正在加载中...', mask: true })
      uni.downloadFile({
        url: `${import.meta.env.VITE_SERVER_BASEURL}${filePath.replace('/opt/upFiles/', '')}`,
        success: (res) => {
          const tempFilePath = res.tempFilePath
          uni.openDocument({
            filePath: tempFilePath,
            showMenu: true,
            success: () => {
              console.log('打开文档成功')
              uni.hideLoading()
            },
          })
        },
        complete: () => {
          uni.hideLoading()
        },
      })
      break
  }
}

function onClosable() {
  emit('del')
}
</script>

<style lang="scss" scoped>
.fileBox {
  position: relative;
  width: 332rpx;
  height: 136rpx;
  padding: 20rpx 28rpx 20rpx 90rpx;
  border-radius: 20rpx 4rpx 20rpx 20rpx;

  &.border {
    border: 1rpx solid #e6e9f1;
  }

  &.default {
    width: 280rpx;
    height: 110rpx;
    padding: 12rpx 24rpx 12rpx 80rpx;
    border-radius: 20rpx;

    .fileIcon {
      left: 16rpx;
      width: 42rpx;
      height: 42rpx;
    }

    .fileInfo {
      .fileName {
        font-size: 24rpx;
        line-height: 50rpx;
      }

      .fileSummary {
        font-size: 20rpx;
        line-height: 34rpx;
      }
    }
  }

  &.small {
    width: 250rpx;
    height: 110rpx;
    padding: 12rpx 24rpx 12rpx 70rpx;
    border-radius: 20rpx;

    .fileIcon {
      left: 12rpx;
      width: 48rpx;
      height: 48rpx;
    }

    .fileInfo {
      .fileName {
        font-size: 22rpx;
        line-height: 48rpx;
      }

      .fileSummary {
        font-size: 20rpx;
        line-height: 34rpx;
      }
    }

    .fileIconClose {
      top: 12rpx;
      right: 12rpx;
    }
  }

  .fileIcon {
    position: absolute;
    left: 18rpx;
    top: 50%;
    transform: translateY(-50%);
    width: 56rpx;
    height: 56rpx;
  }

  .fileIconClose {
    position: absolute;
    top: 16rpx;
    right: 16rpx;
    width: 32rpx;
    height: 32rpx;
  }

  .fileInfo {
    .fileName {
      color: #222;
      font-weight: bold;
      font-size: 32rpx;
      line-height: 50rpx;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      text-align: left;
    }

    .fileSummary {
      color: #9699a1;
      font-weight: 400;
      font-size: 24rpx;
      line-height: 34rpx;
      text-align: left;
    }
  }
}
</style>
