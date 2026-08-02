<script lang="ts" setup>
import { limsAppSignCountByTypeUsingGet } from '@/app/service'
import { EventsConfigs } from '@/hooks/event'
import { computed, ref } from 'vue'
import { set } from 'lodash-es'
import { useTokenStore, useUserStore } from '@/app/store'
import { storeToRefs } from 'pinia'

defineOptions({
  name: 'Tab3',
})
const userStore = useUserStore()
const tokenStore = useTokenStore()
const { userInfo } = storeToRefs(userStore)

definePage({
  style: {
    'navigationStyle': 'custom',
    'navigationBarTitleText': '签字',
    'mp-alipay': {
      defaultTitle: '签字',
      transparentTitle: 'always',
      titlePenetrate: 'YES',
      titleBarColor: '#ffffff',
    },
  },
})

const { staticFileUrl, zPagingRef, dataList, navTo } = useZPaging()
const firstLoaded = ref(true)

const isWeixin = computed(() => {
  // #ifdef MP-WEIXIN
  return true
  // #endif
  // #ifndef MP-WEIXIN
  return false
  // #endif
})

const signCategories = ref([
  {
    id: 'tb_lab_info',
    name: '实验记录签字',
    count: 0,
    icon: 'i-fa-flask',
    gradient: 'from-purple-500 to-pink-400',
    path: '/pages-sub/tab3/experiment/experiment',
  },
  {
    id: 'lims_visit_request',
    name: '来访申请签字',
    count: 0,
    icon: 'i-carbon-user-multiple',
    gradient: 'from-blue-500 to-cyan-400',
    path: '/pages-sub/tab2/visit/visit',
  },
  {
    id: 'tb_lims_training_learn_record',
    name: '学习记录签字',
    count: 0,
    icon: 'i-fa-graduation-cap',
    gradient: 'from-green-500 to-emerald-400',
    path: '/pages-sub/tab3/training/training',
  },
])

function queryList(pageNo: number, pageSize: number) {
  zPagingRef.value?.endRefresh()
  if (!tokenStore.hasLogin) {
    firstLoaded.value = true
    return
  }
  if (tokenStore.hasLogin) {
    setTimeout(() => {
      limsAppSignCountByTypeUsingGet({}).then((res: any) => {
        if (res.success) {
          signCategories.value.forEach((row) => {
            const some = res.data.find(x => x.type == row.id)
            set(row, 'count', some?.count || 0)
          })
        }
      }).finally(() => {
        firstLoaded.value = true
        uni.hideLoading()
      })
    }, 250)
  }
}

function onJump(path: string) {
  if (!path) {
    uni.showToast({ title: '敬请期待', icon: 'none' })
    return
  }
  navTo(path)
}

function init() {
  setTimeout(() => {
    zPagingRef.value?.refresh()
  }, 350)
}

useEventBus({
  name: EventsConfigs.eventBus.refreshSign,
  callback: () => {
    init()
  },
})

useEventBus({
  name: EventsConfigs.eventBus.refreshLoginedPage,
  callback: () => {
    init()
  },
})

if (typeof onShow == 'function') {
  onShow(() => {
    init()
  })
}
else {
  init()
}
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9] pb-120rpx" :fixed="true" :auto="false"
    safe-area-inset-bottom :loading-more-enabled="false" :show-refresher-when-reload="false" hide-empty-view
    :auto-clean-list-when-reload="true" @query="queryList"
  >
    <!-- <template #top> -->
    <wd-navbar safe-area-inset-top title="签字" custom-class="!bg-transparent" fixed style="--wot-navbar-color: white;" />
    <!-- </template> -->
    <view class="hero-section" :class="{ 'weixin-mode': isWeixin }">
      <view class="hero-bg" /><view class="hero-pattern-1" /><view class="hero-pattern-2" />
    </view>
    <view class="relative z-10 px-30rpx -mt-120rpx">
      <!-- <text class="page-title">签字</text> -->
      <view class="space-y-5">
        <view v-for="item in signCategories" :key="item.id" class="sign-card" @click="onJump(item.path)">
          <view class="flex items-center justify-between">
            <view class="flex items-center gap-4">
              <view class="sign-icon-wrap" :class="`grad_${item.id}`">
                <text :class="[item.icon]" class="text-xl text-white" />
              </view>
              <view>
                <view class="sign-name">
                  {{ item.name }}
                </view>
                <view class="sign-count">
                  待签字 <text :class="{ on: item.count > 0 }">{{ item.count }}</text> 项
                </view>
              </view>
            </view>
            <text class="i-carbon-chevron-right text-base text-gray-300" />
          </view>
        </view>
      </view>
    </view>
  </z-paging>
</template>

<style lang="scss" scoped>
.hero-section {
  position: relative;
  height: 240rpx;
  overflow: hidden;

  &.weixin-mode {
    height: 320rpx;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #0957de 0%, #0fc6c2 50%, #f0f4f9 100%);
  }

  .hero-pattern-1 {
    position: absolute;
    right: -40rpx;
    top: -40rpx;
    width: 200rpx;
    height: 200rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
  }

  .hero-pattern-2 {
    position: absolute;
    left: -60rpx;
    bottom: -30rpx;
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.05);
  }
}

.page-title {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 24rpx;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.sign-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 32rpx 28rpx;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}

.sign-icon-wrap {
  width: 88rpx;
  height: 88rpx;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.grad_tb_lab_info {
    background: linear-gradient(135deg, #8b5cf6, #ec4899);
  }
  &.grad_lims_visit_request {
    background: linear-gradient(135deg, #0957de, #0fc6c2);
  }
  &.grad_tb_lims_training_learn_record {
    background: linear-gradient(135deg, #10b981, #14b8a6);
  }
}

.sign-name {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: var(--md-text-primary);
}
.sign-count {
  display: block;
  font-size: 24rpx;
  color: var(--md-text-muted);
  margin-top: 4rpx;
  .on {
    color: red;
    font-size: 26rpx;
  }
}
</style>
