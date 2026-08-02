import { HOME_PAGE } from '@/app/providers'
import { useUserStore } from '@/app/store'
import { useShareStore } from '@/app/store/share'

export default {
  onLoad() { // 创建时设置统一页面的默认值
    const { setShareParams } = useShareStore()
    const { userInfo } = useUserStore()
    setShareParams({ path: HOME_PAGE, param: `${userInfo?.scene?`scene=${userInfo?.scene}`:''}` })
  },
  onShareAppMessage() { // 发送给朋友
    const { shareQuery } = useShareStore()
    const params = shareQuery()
    console.log('onShareAppMessage：', params)
    return params
  },
  onShareTimeline() { // 分享到朋友圈
    const { shareQuery } = useShareStore()
    const params = shareQuery()
    console.log('onShareAppMessage：', params)
    return params
  },
  onUnload() { // 关闭页面时重置
    const { setShareParams } = useShareStore()
    setShareParams()
  },
}
