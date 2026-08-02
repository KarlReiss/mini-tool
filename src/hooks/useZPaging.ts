import { onLoad } from '@dcloudio/uni-app'
import { computed, reactive, ref } from 'vue'
import { useBase } from './useBase'

// 检查当前页面是否需要登录
export function useZPaging() {
  const baseInfo = useBase()

  /**
   * 导航高度
   */
  const headerBarHeight = computed((): number => {
    // #ifdef APP-PLUS || H5
    return 44
    // #endif
    // #ifdef MP-WEIXIN
    // 小程序特别处理，让导航栏高度 = 胶囊高度 + 两倍胶囊顶部与状态栏底部的距离之差(相当于同时获得了导航栏底部与胶囊底部的距离)
    // 此方法有缺陷，暂不用(会导致少了几个px)，采用直接固定值的方式
    // return menuButtonInfo.height + (menuButtonInfo.top - this.statusBarHeight) * 2;//导航高度
    const height = uni.getSystemInfoSync().platform === 'ios' ? 44 : 48
    return height
    // #endif
  })

  /*
  *状态栏高度
  */
  const statusBarHeight = computed((): number | undefined => {
    return uni.getSystemInfoSync().statusBarHeight
  })

  /**
   * mgTop
   */
  const mgTop = computed((): number => {
    let sh = statusBarHeight.value
    if (sh === undefined)
      sh = 0
    return sh + headerBarHeight.value
  })
  /**
   * 下拉刷新距离
   */
  const refresherThreshold = ref<any>(uni.getSystemInfoSync().platform === 'ios' ? 90 : 70)
  onLoad((options: any) => {
  })

  /**
   * 下拉刷新
   */
  const onPDownRefresh = (): void => { }
  const zPagingRef = ref()
  const dataList = ref([])

  const listQuery = reactive<any>({ })

  return {
    ...baseInfo,
    mgTop: mgTop.value,
    refresherThreshold,
    zPagingRef,
    listQuery,
    dataList,
    onPDownRefresh,
  }
}
