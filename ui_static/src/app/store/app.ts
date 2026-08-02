import { defineStore } from 'pinia'
import { ref } from 'vue'
import { EventsConfigs } from '@/hooks/event'

const dicTypeData = [
  { dictId: 11, dictName: '', dictType: '' },
]
const dicKeys = dicTypeData.map(item => item.dictType).join(',')

export const useAppStore = defineStore(
  EventsConfigs.pinia.app,
  () => {
    // 定义应用配置
    const appConfig = ref<any>({})
    // 定义字典数据
    const dicData = ref<any>({})

    /**
     * 公共参数
     */
    const initAppConfig = () => {
      // getAppConfig().then(async (res) => {
      //   if (res.code === 200) {
      //     const af = JSON.parse(JSON.stringify(res.data))
      //     set(af, 'oneOptions', af.oneVipOptions.filter((item: any) => item.vipDay == '一次'))
      //     // 缓存配置信息
      //     appConfig.value = af
      //     await addCache(EventsConfigs.cacheKeys.appConfig, af)
      //   }
      // })
    }

    return {
      appConfig,
      dicData,
      initAppConfig,
    }
  },
  {
    persist: true,
  },
)
