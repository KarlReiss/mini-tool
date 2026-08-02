<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useThemeStore } from '@/app/store'
import Tabbar from '@/app/tabbar/index.vue'
import { isPageTabbar } from '@/app/tabbar/store'
import { currRoute } from '@/app/providers'

const themeStore = useThemeStore()

const isCurrentPageTabbar = ref(false)
onLaunch(() => {
  console.log('App Launch', import.meta.env)
})

// eslint-disable-next-line style/max-statements-per-line
onBeforeMount(() => { console.log('App beforeMount') })
onMounted(() => { })
onShow(() => {
  console.log('App Show')
  const { path } = currRoute()
  // “蜡笔小开心”提到本地是 '/pages/tabs/tab1/tab1'，线上是 '/' 导致线上 tabbar 不见了
  // 所以这里需要判断一下，如果是 '/' 就当做首页，也要显示 tabbar
  if (path === '/' || path === '/pages/tabs/tab1/tab1') {
    isCurrentPageTabbar.value = true
  }
  else {
    isCurrentPageTabbar.value = isPageTabbar(path)
  }
})
onUnmounted(() => { })
// eslint-disable-next-line style/max-statements-per-line
onHide(() => { console.log('App Hide') })

const helloKuRoot = ref('Hello AppKuVue')

const exposeRef = ref('this is form app.Ku.vue')

defineExpose({
  exposeRef,
})
</script>

<template>
  <wd-config-provider :theme-vars="themeStore.themeVars" :theme="themeStore.theme">
    <wd-notify />
    <wd-toast />
    <wd-dialog />
    <view class="hidden text-center">
      {{ helloKuRoot }}，这里可以配置全局的东西
    </view>
    <view class="w-full p-safe" :class="[{ '!pb-120rpx !h-[calc(100vh_-_120rpx)]': isCurrentPageTabbar, '!h-[100vh]': !isCurrentPageTabbar }]">
      <KuRootView />
    </view>
    <Tabbar v-if="isCurrentPageTabbar" />
  </wd-config-provider>
</template>
