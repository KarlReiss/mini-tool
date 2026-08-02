import { onLoad } from '@dcloudio/uni-app'
import { useNotify, useToast } from '@wot-ui/ui'
import { onMounted, ref } from 'vue'
import { HOME_PAGE, isArray } from '@/app/providers'
import { useAppStore, useUserStore } from '@/app/store'
// 仅在 H5 或 App 端导入 jsQR（条件编译）
// #ifdef H5 || APP-PLUS
import jsQR from 'jsqr'
// #endif
const baseUrl = import.meta.env.BASE_URL
const kkFileViewUrl = import.meta.env.VITE_KKFILEVIEW_BASEURL
const onlineFileUrl = import.meta.env.VITE_APP_ONLINEFILEPATH || ''
const staticFileUrl = import.meta.env.VITE_APP_STATICPATH || ''
const emptyImg = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJYAAACWCAMAAAAL34HQAAALeGlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNi4wLWMwMDIgNzkuMTY0NDg4LCAyMDIwLzA3LzEwLTIyOjA2OjUzICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIiB4bWxuczpleGlmPSJodHRwOi8vbnMuYWRvYmUuY29tL2V4aWYvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHhtcDpDcmVhdGVEYXRlPSIyMDIyLTAyLTIyVDIxOjIxOjQ1KzA4OjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDI0LTAxLTEzVDE5OjA5OjQwKzA4OjAwIiB4bXA6TW9kaWZ5RGF0ZT0iMjAyNC0wMS0xM1QxOTowOTo0MCswODowMCIgZGM6Zm9ybWF0PSJpbWFnZS9wbmciIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6ZWQwMWYzNWQtOWRjOC00MDBiLWEyMmQtNjM5OGZiNzVhNGRiIiB4bXBNTTpEb2N1bWVudElEPSJhZG9iZTpkb2NpZDpwaG90b3Nob3A6ZDhlMzQ3ZmEtMDY2My1jYTRiLTgzNTctNTk4YjBkNGIzOTU2IiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6ZDA4MDI4MDItMzUyYS04NTRhLTkxYjctNmRlNmQ1MmViM2QwIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIiBwaG90b3Nob3A6SUNDUHJvZmlsZT0ic1JHQiBJRUM2MTk2Ni0yLjEiIHRpZmY6T3JpZW50YXRpb249IjEiIHRpZmY6WFJlc29sdXRpb249IjMwMDAwMDAvMTAwMDAiIHRpZmY6WVJlc29sdXRpb249IjMwMDAwMDAvMTAwMDAiIHRpZmY6UmVzb2x1dGlvblVuaXQ9IjIiIGV4aWY6Q29sb3JTcGFjZT0iMSIgZXhpZjpQaXhlbFhEaW1lbnNpb249IjMwMCIgZXhpZjpQaXhlbFlEaW1lbnNpb249IjMwMCI+IDx4bXBNTTpIaXN0b3J5PiA8cmRmOlNlcT4gPHJkZjpsaSBzdEV2dDphY3Rpb249ImNyZWF0ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6ZDA4MDI4MDItMzUyYS04NTRhLTkxYjctNmRlNmQ1MmViM2QwIiBzdEV2dDp3aGVuPSIyMDIyLTAyLTIyVDIxOjIxOjQ1KzA4OjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjQwNjg2NzJkLWY5NDMtOTU0Mi1iMDBiLTVlMDExNmE1NmIzZSIgc3RFdnQ6d2hlbj0iMjAyNC0wMS0xM1QxMDoyNjoxNiswODowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDphYmJkZmUyZC0xY2Q2LTJiNDgtYjUyNS05YzlhZjdlNjA4NDMiIHN0RXZ0OndoZW49IjIwMjQtMDEtMTNUMTE6MjM6NDArMDg6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE5IChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY29udmVydGVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJmcm9tIGFwcGxpY2F0aW9uL3ZuZC5hZG9iZS5waG90b3Nob3AgdG8gaW1hZ2UvcG5nIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJkZXJpdmVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJjb252ZXJ0ZWQgZnJvbSBhcHBsaWNhdGlvbi92bmQuYWRvYmUucGhvdG9zaG9wIHRvIGltYWdlL3BuZyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6YTQ5MjM5MDAtNDhiZC03YTQ1LWI4NGItYmVlZTVjOWUxYTM1IiBzdEV2dDp3aGVuPSIyMDI0LTAxLTEzVDExOjIzOjQwKzA4OjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOmVkMDFmMzVkLTlkYzgtNDAwYi1hMjJkLTYzOThmYjc1YTRkYiIgc3RFdnQ6d2hlbj0iMjAyNC0wMS0xM1QxOTowOTo0MCswODowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIDIyLjAgKE1hY2ludG9zaCkiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDx4bXBNTTpEZXJpdmVkRnJvbSBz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'

function buildUrlWithQueryAndParams(basePath, query, params) {
  let path = basePath
  if (params) {
    Object.keys(params).forEach((key) => {
      path = path.replace(`:${key}`, encodeURIComponent(params[key]))
    })
  }

  if (query) {
    const queryString = Object.entries(query)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value as string)}`)
      .join('&')
    if (queryString) {
      path += `?${queryString}`
    }
  }

  return path
}

function normalizeOptions(options: string | { url: string, query?: any, params?: any, success?: () => void, fail?: (err: any) => void, complete?: () => void }) {
  if (typeof options === 'string') {
    const { url, query } = parseUrlWithQuery(options)
    return { url, query, params: {}, success: () => {}, fail: (_err: any) => {}, complete: () => {} }
  }

  const { url, query: urlQuery } = parseUrlWithQuery(options.url || '')
  const mergedQuery = { ...urlQuery, ...options.query }

  return {
    url,
    query: mergedQuery,
    params: {},
    success: () => {},
    fail: (_err: any) => {},
    complete: () => {},
    ...options,
  }
}

function parseUrlWithQuery(fullUrl: string) {
  const urlParts = fullUrl.split('?')
  const url = urlParts[0]
  const queryString = urlParts[1] || ''

  const query: Record<string, string> = {}
  if (queryString) {
    const pairs = queryString.split('&')
    for (const pair of pairs) {
      const [key, value] = pair.split('=')
      if (key) {
        query[key] = decodeURIComponent(value || '')
      }
    }
  }

  return { url, query }
}

// 检查当前页面是否需要登录
export function useBase() {
  const toast = useToast()
  const { showNotify, closeNotify } = useNotify()
  const notifySafeHeight = ref<any>(0)
  const getHeight = () => {
    const statusBarHeight = uni.getSystemInfoSync().statusBarHeight
    const customHeight = uni.getMenuButtonBoundingClientRect ? uni.getMenuButtonBoundingClientRect() : { height: 0, top: 0 }
    const navigationBarHeight = customHeight.height + (customHeight.top - statusBarHeight) * 2
    notifySafeHeight.value = `${(navigationBarHeight + statusBarHeight)}px`
    return notifySafeHeight.value == '0px' ? 50 : notifySafeHeight.value
  }

  function onNotify(args, type: 'primary' | 'success' | 'danger' | 'warning' = 'primary', duration = 1500) {
    showNotify({ type, safeHeight: getHeight(), zIndex: 999999, duration, ...(typeof args === 'object' ? args : { message: args }) })
  }

  function onThreeChange(pickerView, value, columnIndex, resolve) {
    const item = value[columnIndex]
    if (columnIndex === 0) {
      pickerView.setColumnData(1, item.children)
      pickerView.setColumnData(2, item.children[0].children)
    }
    else if (columnIndex === 1) {
      pickerView.setColumnData(2, item.children)
    }
    resolve()
  }

  function onTwoChange(pickerView, value, columnIndex, resolve) {
    const item = value[columnIndex]
    if (columnIndex === 0) {
      pickerView.setColumnData(1, item.children)
    }
    resolve()
  }

  function onItemsFormat(items, join = '/') {
    if (isArray(items)) {
      return items.map((item) => {
        return item.label
      }).join(join)
    }
    return ''
  }

  const onDateFormat = (items, split: 'zh' | 'en' = 'en') => {
    if (split === 'zh') {
      return `${items[0].label}年${items[1].label}月${items[2].label}日`
    }
    return `${items[0].label}-${items[1].label}-${items[2].label}`
    //  return `${items[0].label}年${items[1].label}月${items[2].label}日 ${items[3].label}:${items[4].label}`
  }

  const onDatetimeFormatter = (type, value) => {
    switch (type) {
      case 'year': return `${value}年`
      case 'month': return `${value}月`
      case 'date': return `${value}日`
      case 'hour': return `${value}时`
      case 'minute': return `${value}分`
      default: return value
    }
  }

  const onTimeFormat = (items) => {
    return `${items[0].label}年${items[1].label}月${items[2].label}日 ${items[3].label}:${items[4].label}:${items[5]?.label || '00'}`
  }

  function checkEmpty(some) {
    for (const key in some) {
      if (
        typeof some[key] != 'number'
        && (some[key] === ''
          || some[key] === null
          || some[key] === undefined
          || (typeof some[key] == 'object' && some[key].length === 0)
          || key === 'uuid')
      ) {
        delete some[key]
      }
      if (typeof some[key] === 'object') {
        checkEmpty(some[key])
      }
    }
    return some
  }

  function checkObject(some) {
    const hasEmpty = (str: string) => {
      if (typeof str != 'number' && typeof str != 'boolean') {
        return !str || str == null
      }
      return false
    }
    for (const key in some) {
      if (some[key] == null || some[key] === undefined) {
        some[key] = ''
      }

      if (typeof some[key] == 'object') {
        some[key] = checkObject(some[key])
      }
    }
    return some
  }

  const openMsg = (msg: any, callback?: any) => {
    uni.showModal({
      title: msg,
      showCancel: false,
      confirmText: '我知道了',
      success: callback,
    })
  }

  /**
   * 事件处理程序
   */
  const eventHandle = (): void => { }

  /**
   * 备用事件处理程序
   */
  const eventHandleBack = (): void => { }
  const routeQuery = ref<any>({})
  onLoad((options: any) => {
    if (typeof options === 'object') {
      const keys = Object.keys(options)
      if (keys.length > 0) {
        keys.forEach((key) => {
          routeQuery.value[key] = options[key]
        })
      }
    }
  })

  onMounted(() => {
    // setTimeout(async () => {
    //   showNotify({
    //     safeHeight: 60, type: 'primary', zIndex: 99999,
    //     message: `${getGreeting()}，欢迎来到云研智管`,
    //   })
    // }, 100)
  })

  // eslint-disable-next-line style/max-statements-per-line
  const miniConfig = () => { return {} }
  const currentDicInfo = () => {
    const { dicData } = useAppStore()
    const checkOptions = (list: Array<any>) => {
      return list?.filter((txt: any) => txt !== '不限').map((txt: any) => ({ value: txt, label: txt })) || []
    }
    return {
      ...dicData,
      checkOptions,
    }
  }

  const currentUser = () => {
    const { userInfo } = useUserStore()
    return userInfo
  }

  const onCopy = (txt: string, tip?: string) => {
    uni.setClipboardData({
      data: txt,
      showToast: false,
      success: () => {
        let txt = tip || '复制成功'
        if (typeof tip === 'string' && tip.includes('复制')) {
          txt = `${tip}`
        }
        onNotify({ message: txt, type: 'primary' })
      },
      fail: () => {
        onNotify({ message: '复制失败，请重试', type: 'danger' })
      },
    })
  }

  const navTo = (options: string | { url: string, query?: any, params?: any, success?: () => void, fail?: (err: any) => void, complete?: () => void }) => {
    const normalizedOptions = normalizeOptions(options)
    const { url, query, params, success, fail, complete } = normalizedOptions
    const pages = getCurrentPages()
    const maxDepth = 5 // 设置最大页面深度

    if (pages.length >= maxDepth) {
      console.warn('Page stack overflow prevented')
      if (fail) {
        fail({ errMsg: 'Page stack overflow prevented' })
      }
      return
    }

    const fullUrl = buildUrlWithQueryAndParams(url, query, params)

    uni.navigateTo({
      url: fullUrl,
      success,
      fail,
      complete,
    })
  }

  const redirectTo = (options: string | { url: string, query?: any, params?: any, success?: () => void, fail?: (err: any) => void, complete?: () => void }) => {
    const normalizedOptions = normalizeOptions(options)
    const { url, query, params, success, fail, complete } = normalizedOptions
    const fullUrl = buildUrlWithQueryAndParams(url, query, params)

    uni.redirectTo({
      url: fullUrl,
      success,
      fail,
      complete,
    })
  }

  const reLaunch = (options: string | { url: string, query?: any, params?: any, success?: () => void, fail?: (err: any) => void, complete?: () => void }) => {
    const normalizedOptions = normalizeOptions(options)
    const { url, query, params, success, fail, complete } = normalizedOptions
    const fullUrl = buildUrlWithQueryAndParams(url, query, params)

    uni.reLaunch({
      url: fullUrl,
      success,
      fail,
      complete,
    })
  }

  const switchTab = (options: string | { url: string, query?: any, params?: any, success?: () => void, fail?: (err: any) => void, complete?: () => void }) => {
    const normalizedOptions = normalizeOptions(options)
    const { url, query, params, success, fail, complete } = normalizedOptions
    const fullUrl = buildUrlWithQueryAndParams(url, query, params)
    uni.switchTab({
      url: fullUrl,
      success,
      fail,
      complete,
    })
  }

  const onBack = (options?: any) => {
    const pages = getCurrentPages()
    console.log('onBack', pages)
    if (options) {
      return
    }
    if (pages.length > 1) {
      if (options) {
        uni.navigateBack({
          delta: options?.delta || 1,
          success: options?.success,
          fail: options?.fail,
          complete: options?.complete,
        })
      }
      else {
        uni.navigateBack({
          delta: 1,
          success: options?.success,
          fail: options?.fail,
          complete: options?.complete,
        })
      }
    }
    else { uni.reLaunch({ url: HOME_PAGE }) }
  }
  /**
   * 唯一的扫码入口方法
   * @param callback 扫码成功后的回调，参数为解码结果字符串
   */
  const onCusScan = (callback: (result: string) => void): void => {
  // ========== 微信小程序 ==========
  // #ifdef MP-WEIXIN
    uni.scanCode({
      onlyFromCamera: true, /* 只使用相机（可改为 false 允许相册） */
      scanType: ['qrCode', 'barCode'],
      success: (res) => { callback(res.result || '') },
      fail: () => { /* uni.showToast({ title: '已取消扫码', icon: 'none' }) */ },
    })
    // #endif

    // ========== H5 和 App ==========
    // #ifdef H5 || APP-PLUS
    uni.chooseImage({
      count: 1,
      sourceType: ['album', 'camera'], // 允许拍照或从相册选择
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0]
        // H5 端：直接获取 File 对象
        // #ifdef H5
        const file = res.tempFiles[0]
        decodeQRFromFile(file, callback)
        // #endif

        // App 端：使用 plus.io 读取本地文件
        // #ifdef APP-PLUS
        decodeQRFromAppPath(tempFilePath, callback)
      // #endif
      },
      fail: () => { /* uni.showToast({ title: '已取消扫码', icon: 'none' }) */ },
    })
  // #endif
  }

  // ========== 以下为内部辅助函数（条件编译） ==========

  // #ifdef H5
  /** H5 端：从 File 对象读取为 DataURL */
  function decodeQRFromFile(file: File, callback: (result: string) => void): void {
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      decodeQRFromImageUrl(dataUrl, callback)
    }
    reader.readAsDataURL(file)
  }
  // #endif

  // #ifdef APP-PLUS
  /** App 端：从本地路径读取文件为 Base64 */
  function decodeQRFromAppPath(path: string, callback: (result: string) => void): void {
    plus.io.resolveLocalFileSystemURL(
      path,
      (entry: any) => {
        entry.file(
          (file) => {
            const reader = new plus.io.FileReader()
            reader.onload = (e: any) => {
              const base64 = e.target?.result as string
              decodeQRFromImageUrl(base64, callback)
            }
            reader.readAsDataURL(file)
          },
          () => {
            uni.showToast({ title: '读取文件失败', icon: 'none' })
          },
        )
      },
      () => {
        uni.showToast({ title: '文件系统错误', icon: 'none' })
      },
    )
  }
  // #endif

  // #ifdef H5 || APP-PLUS
  /** 统一的图片解码核心（使用 jsQR） */
  function decodeQRFromImageUrl(imageUrl: string, callback: (result: string) => void): void {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        uni.showToast({ title: 'Canvas 初始化失败', icon: 'none' })
        return
      }
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0, img.width, img.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert', // 可改为 'attemptBoth' 提高模糊图片识别率
      })

      if (code?.data) {
        callback(code.data)
      }
      else {
        uni.showToast({ title: '未识别到二维码/条形码', icon: 'none' })
      }
    }
    img.onerror = () => {
      uni.showToast({ title: '图片加载失败', icon: 'none' })
    }
    img.src = imageUrl
  }
  // #endif

  const onPreviewImage = (urls: any, current: number = 1) => {
    uni.previewImage({
      current,
      urls: typeof urls === 'string' ? [urls] : urls,
    })
  }

  /**
   * 获取文件后缀（扩展名）
   * @param {string} filename - 文件名、路径或 URL
   * @param {boolean} includeDot - 是否包含点号，默认 false
   * @returns {string} 文件后缀（小写），若无后缀则返回空字符串
   *
   * @example
   * getFileExt('photo.jpg')               // 'jpg'
   * getFileExt('photo.jpg', true)         // '.jpg'
   * getFileExt('image.JPEG')              // 'jpeg'
   * getFileExt('archive.tar.gz')          // 'gz'
   * getFileExt('https://example.com/file.pdf?size=large') // 'pdf'
   * getFileExt('README')                  // ''
   * getFileExt('.gitignore')              // ''
   * getFileExt('folder/file.css')         // 'css'
   */
  const getFileExt = (filename, includeDot = false) => {
    // 空值或非字符串处理
    if (!filename || typeof filename !== 'string') {
      return ''
    }

    // 去除 URL 查询参数和哈希
    // eslint-disable-next-line prefer-const
    let clean = filename.split('?')[0].split('#')[0]

    // 提取最后一段（处理路径）
    const parts = clean.split('/')
    const baseName = parts[parts.length - 1]

    // 处理隐藏文件（如 .gitignore）或文件名以点开头的情况
    // 如果文件名以点开头且没有其他点，则视为无后缀
    if (baseName.startsWith('.') && !baseName.includes('.', 1)) {
      return ''
    }

    // 查找最后一个点号的位置
    const lastDotIndex = baseName.lastIndexOf('.')
    // 如果没有点号，或者点号在开头（且后面还有内容，如 .tar.gz 的情况）
    if (lastDotIndex <= 0) {
      return ''
    }

    // 获取后缀（不含点）
    const ext = baseName.slice(lastDotIndex + 1)

    // 如果后缀为空，返回空字符串
    if (!ext) {
      return ''
    }

    return includeDot ? `.${ext.toLowerCase()}` : ext.toLowerCase()
  }

  /**
   * 小程序统一文件打开方法（支持微信 / 支付宝 / 百度等）
   * @param {string} filePath - 文件路径（网络URL 或 本地临时路径）
   * @param {object} options - 可选参数
   * @param {string} options.fileName - 文件名（如果不传，则从路径解析）
   * @param {Function} options.onFail - 打开失败时的回调
   * @param {Function} options.onSuccess - 打开成功时的回调
   * @param {boolean} options.showToast - 是否自动弹出提示（默认 true）
   */
  function openFile(filePath, options: any = {}) {
    const { fileName, onFail, onSuccess, showToast = true } = options

    // 1. 参数校验
    if (!filePath) {
      wx.showToast({ title: '文件地址无效', icon: 'none' })
      return
    }

    // 2. 提取文件信息
    const typeInfo = getFileTypeInfo(filePath)
    const { category, label, ext } = typeInfo
    const displayName = fileName || filePath.split('/').pop() || '文件'

    // 3. 判断是否为网络 URL（以 http:// 或 https:// 开头）
    const isNetwork = /^https?:\/\//i.test(filePath)

    // ---------- 按类型分别处理 ----------
    const handleByCategory = () => {
      switch (category) {
        case 'image':
          openImage(filePath)
          break
        case 'video':
          openVideo(filePath)
          break
        case 'audio':
          openAudio(filePath)
          break
        case 'document':
          console.log('filePath::', filePath)
          navTo(`/pages-sub/project-pages/web-view/kkfile-view?url=${encodeURIComponent(filePath)}`)
          // openDocument(filePath, displayName)
          break
        case 'archive':
          openArchive(filePath, displayName)
          break
        default:
          // 其他类型（code, executable, other 等）尝试用 openDocument 打开，如果不行则提示
          openOther(filePath, displayName)
          break
      }
    }

    // ---------- 各类型具体实现 ----------

    // 图片：使用 wx.previewImage（支持网络和本地）
    function openImage(url) {
      wx.previewImage({
        urls: [url], // 注意：wx.previewImage 要求传入数组
        fail: (err) => {
          console.error('预览图片失败', err)
          showError('无法预览该图片')
          onFail?.(err)
        },
        success: () => onSuccess?.(),
      })
    }

    // 视频：使用 wx.previewMedia（可预览图片和视频，兼容性好）
    function openVideo(url) {
      wx.previewMedia({
        sources: [{ url, type: 'video' }],
        fail: (err) => {
          console.error('预览视频失败', err)
          // 降级：尝试使用 video 组件播放（需在页面内实现，这里只做提示）
          showError('无法预览该视频，请尝试下载后播放')
          onFail?.(err)
        },
        success: () => onSuccess?.(),
      })
    }

    // 音频：使用 InnerAudioContext 播放（支持网络和本地）
    function openAudio(url) {
      const innerAudioContext = wx.createInnerAudioContext()
      innerAudioContext.src = url
      innerAudioContext.autoplay = true
      innerAudioContext.onPlay(() => {
        wx.showToast({ title: '正在播放', icon: 'none' })
        onSuccess?.()
      })
      innerAudioContext.onError((err) => {
        console.error('播放音频失败', err)
        showError('无法播放该音频')
        onFail?.(err)
      })
      // 播放结束后销毁
      innerAudioContext.onEnded(() => {
        innerAudioContext.destroy()
      })
    }

    // 文档（PDF/Word/Excel/PPT/TXT）：用 wx.openDocument（需先下载网络文件）
    function openDocument(url, name) {
      // 如果是网络 URL，先下载到临时目录，再打开
      if (isNetwork) {
        wx.showLoading({ title: '下载中...' })
        wx.downloadFile({
          url,
          success: (res) => {
            wx.hideLoading()
            if (res.statusCode === 200) {
              const filePath = res.tempFilePath
              wx.openDocument({
                filePath,
                success: () => {
                  wx.showToast({ title: '打开成功', icon: 'success' })
                  onSuccess?.()
                },
                fail: (err) => {
                  console.error('打开文档失败', err)
                  showError('无法打开该文档，请检查文件格式或重试')
                  onFail?.(err)
                },
              })
            }
            else {
              showError('下载文件失败')
              onFail?.(new Error('下载失败'))
            }
          },
          fail: (err) => {
            wx.hideLoading()
            console.error('下载失败', err)
            showError('下载文件失败')
            onFail?.(err)
          },
        })
      }
      else {
        // 本地临时文件直接打开
        wx.openDocument({
          filePath: url,
          success: () => {
            wx.showToast({ title: '打开成功', icon: 'success' })
            onSuccess?.()
          },
          fail: (err) => {
            console.error('打开文档失败', err)
            showError('无法打开该文档')
            onFail?.(err)
          },
        })
      }
    }

    // 压缩包：提示无法预览，提供下载保存功能
    function openArchive(url, name) {
      wx.showModal({
        title: '压缩文件',
        content: `“${name}”为压缩包，小程序无法直接预览，是否下载到本地？`,
        confirmText: '下载',
        success: (res) => {
          if (res.confirm) {
            downloadAndSave(url, name)
          }
        },
      })
    }

    // 其他类型（代码、可执行文件等）：尝试用 openDocument 打开文本类，否则提示下载
    function openOther(url, name) {
      // 如果是文本类（如 .txt, .js, .json 等），可以用 openDocument 尝试
      const textExts = ['txt', 'md', 'json', 'xml', 'html', 'css', 'js', 'ts']
      if (textExts.includes(ext)) {
        openDocument(url, name) // 复用文档逻辑
      }
      else {
        wx.showModal({
          title: '文件无法预览',
          content: `“${name}”暂不支持在小程序内直接查看，是否下载到本地？`,
          confirmText: '下载',
          success: (res) => {
            if (res.confirm) {
              downloadAndSave(url, name)
            }
          },
        })
      }
    }

    // 通用下载保存（利用 wx.downloadFile + wx.saveFile 或 wx.openDocument 保存）
    function downloadAndSave(url, name) {
      wx.showLoading({ title: '下载中...' })
      wx.downloadFile({
        url,
        success: (res) => {
          wx.hideLoading()
          if (res.statusCode === 200) {
            const fs = wx.getFileSystemManager()
            if (fs.saveFile) {
              fs.saveFile({
                tempFilePath: res.tempFilePath,
                success: (saveRes) => {
                  wx.showToast({ title: '已保存到本地', icon: 'success' })
                  // 可选择打开文件（如果支持）
                  wx.openDocument({
                    filePath: saveRes.savedFilePath,
                    fail: () => {
                      // 无法打开则只提示保存成功
                    },
                  })
                  onSuccess?.()
                },
                fail: (err) => {
                  console.error('保存失败', err)
                  showError('保存文件失败')
                  onFail?.(err)
                },
              })
            }
          }
          else {
            showError('下载失败')
            onFail?.(new Error('下载失败'))
          }
        },
        fail: (err) => {
          wx.hideLoading()
          console.error('下载失败', err)
          showError('下载失败')
          onFail?.(err)
        },
      })
    }

    // 错误提示辅助
    function showError(msg) {
      if (showToast) {
        wx.showToast({ title: msg || '操作失败', icon: 'none' })
      }
    }

    // 执行主流程
    handleByCategory()
  }

  /**
   * 根据文件路径/名称获取文件类型分类信息
   * @param {string} filePath - 文件路径或文件名
   * @returns {{ category: string, label: string, ext: string }}
   */
  function getFileTypeInfo(filePath) {
    if (!filePath || typeof filePath !== 'string') {
      return { category: 'other', label: '未知文件', ext: '', name: '', url: '' }
    }

    // 1. 提取文件名（去除路径）
    const fileName = filePath.split('/').pop() || ''
    // 2. 提取扩展名（去除查询参数 ?v=1）
    const ext = fileName.includes('.')
      ? fileName.split('.').pop()?.split('?')[0]?.toLowerCase() || ''
      : ''

    // 3. 定义分类映射表
    const typeMap = {
      // 图片
      image: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico', 'tiff', 'tif', 'avif', 'heic'],
      // 视频
      video: ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'flv', 'webm', 'm4v', 'rmvb', '3gp', 'ts'],
      // 音频
      audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a', 'ape'],
      // 压缩文件
      archive: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'tgz', 'z', 'cab', 'iso'],
      // 文档（PDF/Word/Excel/PPT/TXT等）
      document: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'csv', 'xmind', 'vsd', 'wps'],
      // 代码文件
      code: ['js', 'ts', 'jsx', 'tsx', 'vue', 'css', 'scss', 'less', 'html', 'htm', 'xml', 'json', 'java', 'py', 'cpp', 'c', 'go', 'php', 'rb', 'swift', 'kt', 'rs', 'sql', 'sh'],
      // 可执行文件 / 系统文件
      executable: ['exe', 'msi', 'app', 'deb', 'rpm', 'bat', 'cmd', 'com'],
    }

    // 4. 反向构建快速查找对象（优化性能）
    const extToCategory = {}
    for (const [category, exts] of Object.entries(typeMap)) {
      // eslint-disable-next-line style/max-statements-per-line
      exts.forEach((e) => { extToCategory[e] = category })
    }

    // 5. 查找分类
    const category = extToCategory[ext] || 'other'

    // 6. 分类对应中文标签
    const labelMap = {
      image: '图片',
      video: '视频',
      audio: '音频',
      archive: '压缩包',
      document: '文档',
      code: '代码',
      executable: '可执行文件',
      other: '其他文件',
    }
    let url = filePath.trim()
    // eslint-disable-next-line style/max-statements-per-line
    if (!url) { url = '' }
    else { url = onlineFileUrl + url }
    let name = ''
    // eslint-disable-next-line style/max-statements-per-line
    if (!filePath || typeof filePath !== 'string') { name = '' }
    else { name = filePath.substring(filePath.lastIndexOf('/') + 1) }

    return {
      category, // 英文标识：image / video / ...
      label: labelMap[category] || '其他文件', // 中文显示名
      ext, // 扩展名（小写）
      name,
      url,
    }
  }

  return {
    toast,
    notifySafeHeight: getHeight() || 0,
    onNotify,
    closeNotify,
    baseUrl,
    kkFileViewUrl,
    onlineFileUrl,
    staticFileUrl,
    emptyImg,
    openFile,
    getFileTypeInfo,
    eventHandle,
    eventHandleBack,
    openMsg,
    onThreeChange,
    onTwoChange,
    onItemsFormat,
    onDateFormat,
    onTimeFormat,
    onDatetimeFormatter,
    checkEmpty,
    checkObject,
    routeQuery: routeQuery.value,
    miniConfig,
    currentDicInfo,
    currentUser,
    onCopy,
    navTo,
    redirectTo,
    reLaunch,
    switchTab,
    onBack,
    onPreviewImage,
    onCusScan,
    getFileExt,
  }
}
