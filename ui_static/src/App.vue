<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app'
import { getCurrentInstance, onMounted, onUnmounted, watchEffect } from 'vue'
import { navigateToInterceptor } from '@/app/router/interceptor'
import { tabbarStore } from '@/app/tabbar/store'
import { permission } from '@/app/router/permission'
import { useThemeStore, useTokenStore, useUserStore } from '@/app/store'

const tokenStore = useTokenStore()
const userStore = useUserStore()
const themeStore = useThemeStore()
const { proxy } = (getCurrentInstance() || {}) as any
const router = proxy?.$router

router && permission.install(router)

// ========== 主题 & 字体缩放 同步 ==========
const darkPageStyle = [
  '--md-bg:#0f172a', '--md-card-bg:#1e293b',
  '--md-text-primary:#f1f5f9', '--md-text-secondary:#94a3b8',
  '--md-text-muted:#64748b', '--md-border:#334155',
  '--md-primary:#3b82f6', '--md-primary-light:#1e3a5f', '--md-primary-dark:#60a5fa',
  '--md-teal:#14b8a6', '--md-teal-light:#134e4a',
  '--md-accent:#fb923c', '--md-accent-light:#3d2a1a',
  '--md-success:#22c55e', '--md-success-light:#133d1e',
  '--md-warning:#eab308', '--md-danger:#ef4444', '--md-danger-light:#3d1a1a',
  '--md-shadow-sm:0 1px 3px rgba(0,0,0,0.3)',
  '--md-shadow:0 2px 12px rgba(0,0,0,0.25)',
  '--md-shadow-lg:0 4px 24px rgba(0,0,0,0.35)',
  '--wot-color-theme:#3b82f6', '--wd-theme-color:#3b82f6', '--wd-color-primary:#3b82f6',
].join(';')

function applyTheme() {
  const isDark = themeStore.theme === 'dark'
  const sizes = themeStore.fontConfig.sizes
  // #ifdef H5
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark)
    try {
      const sysInfo = uni.getSystemInfoSync()
      const rpx2px = (sysInfo?.screenWidth || 375) / 750
      Object.entries(sizes).forEach(([key, val]) => {
        document.documentElement.style.setProperty(`--md-text-${key}`, `${val * rpx2px}px`)
      })
    }
    catch {}
  }
  // #endif
  // #ifdef MP-WEIXIN
  try {
    const pageStyles = Object.entries(sizes)
      .map(([key, val]) => `--md-text-${key}:${val}rpx`)
      .join(';')
    uni.setPageMeta({
      pageStyle: isDark ? `${darkPageStyle};${pageStyles}` : pageStyles,
    })
  }
  catch {}
  // #endif
}

watchEffect(() => { applyTheme() })
themeStore.listenSystemTheme()

// #ifdef MP-WEIXIN
function onDownLoadUpdate(updateManager) {
  // eslint-disable-next-line style/max-statements-per-line
  uni.showLoading({ title: '下载中...', mask: true }); updateManager.onUpdateReady(() => { uni.hideLoading(); updateManager.applyUpdate() })
  // eslint-disable-next-line style/max-statements-per-line
  updateManager.onUpdateFailed(() => { uni.showModal({ title: '已经有新版本了哟~', content: '新版本已经上线啦~，请您删除当前小程序，重新搜索打开哟~' }) })
}

function updateMpWeixin() {
  if (uni.canIUse('getUpdateManager')) {
    const updateManager = uni.getUpdateManager()
    updateManager.onCheckForUpdate((res) => {
      if (res.hasUpdate) {
        uni.showModal({
          title: '更新提示',
          content: '检测到新版本，是否下载新版本并重启小程序？',
          success: (res) => {
            // eslint-disable-next-line style/max-statements-per-line
            if (res.confirm) { onDownLoadUpdate(updateManager) }
            else if (res.cancel) {
              uni.showModal({
                content: '本次版本更新涉及到新的功能添加，旧版本无法正常访问的哦~',
                title: '温馨提示~',
                showCancel: false,
                confirmText: '确定更新',
                // eslint-disable-next-line style/max-statements-per-line
                success: (res) => { if (res.confirm) { onDownLoadUpdate(updateManager) } },
              })
            }
          },
        })
      }
    })
  }
  else {
    uni.showModal({ title: '提示', content: '当前微信版本过低，无法使用该功能，请升级到最新微信版本后重试。' })
  }
}
// #endif

function requestInterceptor() {
  uni.addInterceptor('request', {
    invoke(args) { args.url = args?.url || '' },
    success(args) {
      if (args.statusCode === 400) {
        uni.$emit('z-paging-error-emit', args.data)
        // eslint-disable-next-line style/max-statements-per-line
        uni.hideLoading(); uni.hideNavigationBarLoading()
      }
    },
    fail(error) {
      const { message, errMsg } = error
      console.log('interceptor-fail', error)
      uni.$emit('z-paging-error-emit', errMsg || message || error)
      uni.hideLoading()
      uni.hideNavigationBarLoading()
    },
  })
}

/**
 * 初始化数据
 */
function initData(options) {

}

onLaunch(async (options) => {
  console.log('App.vue onLaunch', options.path, options.query)
  // #ifdef MP-WEIXIN
  updateMpWeixin()
  if (tokenStore.hasLogin) {
    try {
      await tokenStore.wxLogin()
      // uni.showToast({ title: '登录成功', icon: 'success' })
    }
    catch (error) {
      console.error('微信登录失败', error)
    }
  }
  // else {
  //   await userStore.fetchUserInfo()
  // }
  // #endif
  // #ifndef MP-WEIXIN

  // #endif
  // eslint-disable-next-line style/max-statements-per-line
  requestInterceptor(); setTimeout(() => { initData(options) }, 5000)
})
onShow((options) => {
  console.log('App.vue onShow', options.path, options.query)
  themeStore.refreshSystemTheme()
  applyTheme()
  // 处理直接进入页面路由的情况：如h5直接输入路由、微信小程序分享后进入等
  if (options?.path) {
    navigateToInterceptor.invoke({ url: `/${options.path}`, query: options.query })
  }
  else {
    navigateToInterceptor.invoke({ url: '/' })
  }
})
onHide(() => {
  console.log('App Hide')
})

// #ifdef H5
function syncTabbarWhenPageVisible() {
  if (document.visibilityState === 'visible') {
    tabbarStore.syncCurIdxByCurrentPageAsync()
  }
}

onMounted(() => {
  document.addEventListener('visibilitychange', syncTabbarWhenPageVisible)
  window.addEventListener('pageshow', syncTabbarWhenPageVisible)
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', syncTabbarWhenPageVisible)
  window.removeEventListener('pageshow', syncTabbarWhenPageVisible)
})
// #endif
</script>

<style lang="scss">

</style>
