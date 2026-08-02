<script lang="ts" setup>
import { LOGIN_PAGE } from '@/app/router/config'
import { useTokenStore, useUserStore } from '@/app/store'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

defineOptions({
  name: 'Tab5',
})

definePage({
  style: {
    'navigationStyle': 'custom',
    'navigationBarTitleText': '我的',
    'mp-alipay': {
      defaultTitle: '我的',
      transparentTitle: 'always',
      titlePenetrate: 'YES',
      titleBarColor: '#ffffff',
    },
  },
})

const tokenStore = useTokenStore()
const userStore = useUserStore()
const { userInfo } = storeToRefs(userStore)

const { zPagingRef, dataList, staticFileUrl, navTo } = useZPaging()
const firstLoaded = ref(true)

const menuList = ref([
  { name: '服务协议', icon: 'i-carbon-document', path: `/pages-sub/project-pages/article/article?type=1&name=用户服务协议` },
  { name: '设置', icon: 'i-carbon-settings', path: `/pages-sub/tab5/setting/setting` },
])

const userName = computed(() => {
  if (!tokenStore.hasLogin)
    return '尊敬的用户'
  return userInfo.value?.realname || userInfo.value?.username || '尊敬的用户'
})

const orgName = computed(() => {
  if (!tokenStore.hasLogin)
    return ''
  return userInfo.value?.orgName
})

function onJump(menu: any) {
  if (!menu.path) {
    uni.showToast({ title: menu.name, icon: 'none' })
    return
  }
  navTo(menu.path)
}

function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    confirmColor: '#ef4444',
    success: async (res) => {
      if (res.confirm) {
        try {
          await tokenStore.logout()
          uni.showToast({ title: '退出登录成功', icon: 'success' })
        }
        catch {
          uni.showToast({ title: '退出登录失败', icon: 'error' })
        }
      }
    },
  })
}

function handleLogin() {
  navTo(LOGIN_PAGE)
}

function handleEditProfile() {
  if (!tokenStore.hasLogin) {
    handleLogin()
    return
  }
  navTo('/pages-sub/tab5/profile-edit/profile-edit')
}

const isWeixin = computed(() => {
  // #ifdef MP-WEIXIN
  return true
  // #endif
  // #ifndef MP-WEIXIN
  return false
  // #endif
})

function queryList(pageNo: number, pageSize: number) {
  zPagingRef.value?.endRefresh()
  firstLoaded.value = true
  uni.hideLoading()
}
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F0F4F9] pb-120rpx" :fixed="true" :auto="false"
    :refresher-enabled="false" :auto-show-back-to-top="true" :loading-more-enabled="false" :show-refresher-when-reload="false"
    hide-empty-view @query="queryList"
  >
    <!-- <template #top> -->
    <wd-navbar safe-area-inset-top title="我的" custom-class="!bg-transparent" fixed style="--wot-navbar-color: white" />
    <!-- </template> -->

    <view class="profile-hero">
      <view class="hero-grad" />
      <view class="hero-blob-1" />
      <view class="hero-blob-2" />
    </view>

    <view class="relative z-10 px-32rpx -mt-120rpx">
      <view class="profile-card">
        <view class="flex items-center gap-6">
          <view class="relative" @click="handleEditProfile">
            <view class="profile-avatar-wrap">
              <image
                v-if="(tokenStore.hasLogin && userInfo?.avatar) && userInfo.avatar"
                :src="userInfo.avatar"
                class="profile-avatar"
                mode="aspectFill"
              />
              <view v-else class="avatar-ring">
                <view class="avatar-circle">
                  <text class="i-fa-user text-2xl text-white" />
                </view>
              </view>
            </view>
            <view v-if="tokenStore.hasLogin" class="online-badge">
              <text class="i-fa-circle text-xs text-white" style="font-size: 6px;" />
            </view>
          </view>

          <view class="min-w-0 flex-1" @click="handleEditProfile">
            <view class="flex items-center gap-3">
              <text class="profile-name">{{ userName }}</text>
            </view>
            <text class="profile-org">云南省肿瘤医院实验室管理系统</text>
            <view v-if="tokenStore.hasLogin" class="flex items-center gap-3">
              {{ orgName }}
            </view>

            <view v-if="!tokenStore.hasLogin" class="mt-5">
              <button class="login-btn" @click="handleLogin">
                立即登录
              </button>
            </view>
          </view>
        </view>
      </view>

      <view class="menu-section">
        <view
          v-for="(menu, idx) in menuList" :key="idx" class="menu-item"
          :class="{ 'menu-item-border': idx < menuList.length - 1 }"
          @click="onJump(menu)"
        >
          <view class="menu-icon-wrap">
            <text :class="[menu.icon]" class="menu-icon text-lg" />
          </view>
          <text class="menu-name">{{ menu.name }}</text>
          <text class="i-carbon-chevron-right ml-auto text-sm text-gray-300" />
        </view>
      </view>

      <view class="version-info">
        <text class="version-text">云研智管 LIMS v1.0.0</text>
      </view>
    </view>
  </z-paging>
</template>

<style lang="scss" scoped>
.profile-avatar-wrap {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  overflow: hidden;
  border: 4px solid #ffffff;
  box-shadow: 0 4px 16px rgba(9, 87, 222, 0.15);

  .profile-avatar {
    width: 100%;
    height: 100%;
  }
}
.avatar-ring {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #0957de, #0fc6c2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .avatar-circle {
    width: 128rpx;
    height: 128rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
.profile-hero {
  position: relative;
  height: 360rpx;
  overflow: hidden;

  .hero-grad {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #0957de 0%, #0fc6c2 50%, #f0f4f9 100%);
  }

  .hero-blob-1 {
    position: absolute;
    right: -80rpx;
    top: -80rpx;
    width: 320rpx;
    height: 320rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
  }

  .hero-blob-2 {
    position: absolute;
    left: -60rpx;
    bottom: -60rpx;
    width: 240rpx;
    height: 240rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.05);
  }
}

.profile-card {
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 36rpx 32rpx;
  box-shadow: 0 8px 32px rgba(9, 87, 222, 0.12);
}

.online-badge {
  position: absolute;
  bottom: 4rpx;
  right: 4rpx;
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: var(--md-success);
  border: 3px solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-name {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--md-text-primary);
  line-height: 1.3;
}

.role-tag {
  background: linear-gradient(135deg, #e8f0fe, #e6faf9);
  border-radius: 16px;
  padding: 4rpx 16rpx;

  .role-tag-text {
    font-size: 22rpx;
    color: var(--md-primary);
    font-weight: 500;
  }
}

.profile-org {
  display: block;
  font-size: 24rpx;
  color: var(--md-text-secondary);
  margin-top: 6rpx;
}

.login-btn {
  background: linear-gradient(135deg, var(--md-primary), var(--md-teal));
  border: none;
  border-radius: 40px;
  padding: 14rpx 40rpx;
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 600;
  line-height: 1;
  display: inline-flex;
  align-items: center;
}

.logout-btn {
  background: #fee2e2;
  border: none;
  border-radius: 40px;
  padding: 14rpx 40rpx;
  font-size: 26rpx;
  color: var(--md-danger);
  font-weight: 600;
  line-height: 1;
  display: inline-flex;
  align-items: center;
}

.menu-section {
  margin: 36rpx 0 0;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(9, 87, 222, 0.06);

  .menu-item {
    display: flex;
    align-items: center;
    padding: 30rpx 32rpx;
    transition: background 0.15s;

    &:active {
      background: #f8f9fb;
    }

    &.menu-item-border {
      border-bottom: 1px solid #f0f2f5;
    }

    .menu-icon-wrap {
      width: 64rpx;
      height: 64rpx;
      border-radius: 14px;
      background: #f0f4f9;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 24rpx;

      .menu-icon {
        color: var(--md-primary);
      }
    }

    .menu-name {
      font-size: 26rpx;
      font-weight: 500;
      color: var(--md-text-primary);
    }
  }
}

.version-info {
  padding: 48rpx 0;
  text-align: center;

  .version-text {
    font-size: 22rpx;
    color: var(--md-text-muted);
  }
}
</style>
