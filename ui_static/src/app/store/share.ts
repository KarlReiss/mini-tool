import { defineStore } from 'pinia'
import { EventsConfigs } from '@/hooks/event'
import { HOME_PAGE } from '@/app/providers'
import { useUserStore } from './user'

const shareParamsState: Page.ShareAppMessageOption | Page.ShareTimelineContent | Page.CustomShareContent | any = {
  title: import.meta.env.VITE_APP_TITLE,
  path: HOME_PAGE,
  // imageUrl: `${import.meta.env.VITE_STATIC_FILE_URL}logo.png`,
  imageUrl: '',
  desc: '',
  content: '每日更新',
  success: (res: any) => {
    uni.showToast({
      title: '分享成功',
      icon: 'success',
    })
  },
  fail: (_err: any) => {
    uni.showToast({
      title: '分享失败',
      icon: 'error',
    })
  },
}
export const useShareStore = defineStore(
  EventsConfigs.pinia.share,
  () => {
    // 定义分享状态
    const shareParams = ref<Page.ShareAppMessageOption | Page.ShareTimelineContent | Page.CustomShareContent | any>({ ...shareParamsState })

    /**
     * 获取分享参数
     */
    const shareQuery = () => shareParams.value

    // eslint-disable-next-line jsdoc/require-returns-check
    /**
     * 分享到XXXX
     * @param value 设置分享参数
     * @returns
     */
    const setShareParams = (value?: any) => {
      const homePath = HOME_PAGE
      if (value) {
        shareParams.value.imageUrl = value?.imageUrl || shareParamsState.imageUrl
        shareParams.value.desc = value?.desc || shareParamsState.desc
        shareParams.value.content = value?.content || shareParamsState.content
        const isScene = value?.scene !== null && value?.scene !== undefined && value?.scene !== ''
        if (value?.path) {
          if (value?.param != null&&value?.param != ''&&value?.param != undefined)
            shareParams.value.path = `${value?.path}?${value?.param}${isScene ? `&scene=${value?.scene}` : ''}`
          else shareParams.value.path = `${shareParams.value.path}${isScene ? `?scene=${value?.scene}` : ''}`
        }
        else {
          if (value?.param != null&&value?.param != ''&&value?.param != undefined)
            shareParams.value.path = `${homePath}?${value?.param}${isScene ? `&scene=${value?.scene}` : ''}`
          else shareParams.value.path = `${homePath}${isScene ? `?scene=${value.scene}` : ''}`
        }
      }
      else {
        const { userInfo } = useUserStore()
        const user = userInfo?.user
        const isScene = user && user?.scene !== null && user?.scene !== undefined && user?.scene !== ''
        shareParams.value = {
          ...shareParamsState,
          path: `${homePath}${isScene ? `?scene=${user.scene}` : ''}`,
        }
      }
      shareParams.value = { ...shareParams.value }
    }

    return {
      shareParams,
      shareQuery,
      setShareParams,
    }
  },
  {
    persist: true,
  },
)
