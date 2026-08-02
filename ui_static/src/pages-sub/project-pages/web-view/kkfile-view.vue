<script lang="ts" setup>
import { encode } from 'js-base64'
import { ref } from 'vue'

defineOptions({ name: 'KkFileView' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '文件预览',
  },
})

const { kkFileViewUrl, onlineFileUrl, onBack } = useBase()

const previewUrl = ref('')

function getKKFileUrl(url: string) {
  const fullUrl = url.indexOf('http') === 0 ? url : onlineFileUrl + url
  return `${kkFileViewUrl}${encodeURIComponent(encode(fullUrl))}`
}

onLoad((options) => {
  if (options?.url) {
    const fileUrl = decodeURIComponent(options.url as string)
    console.log('fileUrl::', fileUrl)
    previewUrl.value = getKKFileUrl(fileUrl)
    console.log('previewUrl.value::', previewUrl.value)
  }
})
</script>

<template>
  <view class="h-full w-full">
    <wd-navbar safe-area-inset-top title="文件预览" left-arrow  @click-left="onBack" />
    <web-view v-if="previewUrl" :src="previewUrl" class="h-full" />
  </view>
</template>
