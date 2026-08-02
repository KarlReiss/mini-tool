import Clipboard from 'clipboard'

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

const AppCoreModule = {
  mpType: 'app',
  beforeCreate: () => { console.log('App beforeCreate') },
  created: () => { console.log('App created') },
  onLaunch: (options) => {
    // eslint-disable-next-line node/prefer-global/process
    console.log('App Launch', process.env.VUE_APP_PLATFORM)
    // #ifdef MP-WEIXIN
    updateMpWeixin();
    // #endif
    // #ifndef MP-WEIXIN
    // eslint-disable-next-line style/max-statements-per-line
    (<any>window).askMoreChat = (text) => { uni.$emit(EventsConfigs.eventNames.askMoreChat, { q: text }) }
    (<any>window).copyCode = (codeId) => {
      console.log('codeId', codeId)
      // eslint-disable-next-line style/max-statements-per-line
      const clipboard = new Clipboard(`#${codeId}`, { text(trigger) { return trigger?.outerText.replace(/复制\n/g, '\n') } })
      // eslint-disable-next-line style/max-statements-per-line
      clipboard.on('success', (_event) => { uni.showToast({ title: '复制成功', icon: 'success' }); clipboard.destroy() })
      // eslint-disable-next-line style/max-statements-per-line
      clipboard.on('error', (_event) => { uni.showToast({ title: '复制失败', icon: 'error' }); clipboard.destroy() })
    }
    // #endif
    // eslint-disable-next-line style/max-statements-per-line
    requestInterceptor(); setTimeout(() => { initData(options) }, 5000)
  },
  beforeMount: () => { console.log('App beforeMount') },
  onShow: () => { console.log('App Show') },
  onHide: () => { console.log('App Hide') },
}

export default AppCoreModule
