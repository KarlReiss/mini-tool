<script lang="ts" setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { getRealTimeCurve } from '@/app/api'

defineOptions({
  name: 'TemperatureMonitoringEcharts',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '温度监控',
  },
})

interface TemperatureInfo {
  id: string
  deviceName: string
  sn: string
  currentTemperature: number | string
  temperatureHigh: number | string
  temperatureLow: number | string
  tenantIds: string
  timeCode: string
  type: string
  warning: string
}

interface TemperatureData {
  date: string
  temperature: number
}

const {
  zPagingRef,
  dataList,
  onBack,
} = useZPaging<TemperatureData>()

const firstLoaded = ref(false)
const sn = ref('')
const eChartsRef = ref()

const info = ref<TemperatureInfo>({
  id: '',
  deviceName: '',
  sn: '',
  currentTemperature: '',
  temperatureHigh: '',
  temperatureLow: '',
  tenantIds: '',
  timeCode: '',
  type: '',
  warning: '',
})

const warnTip = computed(() => {
  const { temperatureLow, temperatureHigh } = info.value
  if (['string', 'number'].includes(typeof temperatureLow)) {
    return `${temperatureLow}~${temperatureHigh}℃`
  }
  return `${temperatureHigh}℃`
})

const echartsStyle = computed(() => {
  return `width:${dataList.value.length > 5 ? dataList.value.length * 60 : 480}rpx;`
})

const echartsOptions = ref({
  grid: {
    left: '2%',
    right: '16%',
    top: '10%',
    bottom: '25%',
    containLabel: true,
  },
  tooltip: {
    trigger: 'item',
    formatter: (params: any) => {
      const time = params[0].name
      const temp = params[0].value
      return `
        <div style="text-align: left;">
          <p>时间：${time}</p>
          <p>温度：${temp}℃</p>
        </div>
      `
    },
  },
  xAxis: {
    type: 'category',
    data: [] as string[],
    axisLabel: {
      formatter: (value: string) => {
        const timeParts = value.split(':')
        const prefix = `${timeParts[0]}:`
        const minute = timeParts[1]
        const suffix = `:${timeParts[2]}`
        return `{prefixStyle|${prefix}}{minuteStyle|${minute}}{suffixStyle|${suffix}}`
      },
      interval: 0,
      rotate: 288,
      fontSize: 10,
      rich: {
        prefixStyle: { color: '#333', fontSize: 10 },
        minuteStyle: { color: '#ff4400', fontSize: 11, fontWeight: 'bold' },
        suffixStyle: { color: '#333', fontSize: 10 },
      },
    },
    axisTick: {
      lineStyle: {
        color: '#ccc',
        width: 1,
      },
      show: true,
      interval: 0,
      length: 4,
      alignWithLabel: true,
    },
    axisLine: {
      lineStyle: {
        color: '#ccc',
        width: 1,
      },
    },
    boundaryGap: [0.05, 0.05],
    interval: 0,
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}℃',
      margin: 10,
    },
    splitLine: {
      show: true,
      lineStyle: { color: '#F1F1F1' },
    },
    axisTick: {
      lineStyle: {
        color: '#ccc',
        width: 1,
      },
      show: true,
      interval: 0,
      length: 4,
    },
    axisLine: {
      lineStyle: {
        color: '#ccc',
        width: 1,
      },
    },
  },
  series: {
    data: [] as number[],
    type: 'line',
    showBackground: false,
    backgroundStyle: { color: '#3b7eff' },
    selectedMode: 'single',
    select: {
      itemStyle: {
        color: '#ffffff',
        borderColor: '#ff0000',
        borderWidth: 3,
        shadowBlur: 10,
        shadowColor: 'rgba(255,0,0,0.5)',
      },
    },
    itemStyle: { color: '#3b7eff', borderColor: '#3b7eff', borderWidth: 1 },
    emphasis: { disabled: true },
  },
})

function onInitChart(): void {
  if (eChartsRef.value) {
    eChartsRef.value.init(echartsOptions.value)
  }
  setTimeout(() => {
    nextTick(async () => {
      if (dataList.value && dataList.value.length > 0) {
        const items = dataList.value.length > 16 ? dataList.value.slice(0, 16) : dataList.value
        echartsOptions.value.xAxis.data = items.map(r => r.date)
        echartsOptions.value.series.data = items.map(r => r.temperature)
      }
      eChartsRef.value.setOption(echartsOptions.value)
    })
  }, 1060)
}

function getDetail(): void {
  uni.showLoading({ title: '加载中...', mask: true })
  getRealTimeCurve(sn.value)
    .then((resp) => {
      if (resp.data) {
        const { dateList, temperatureList } = resp.data
        const rows = dateList.map((date: string, idx: number) => ({
          date,
          temperature: temperatureList[idx],
        }))
        if (rows.length > 0) {
          onInitChart()
        }
        zPagingRef.value?.complete(rows)
      }
    })
    .catch(() => {})
    .finally(() => {
      setTimeout(() => {
        firstLoaded.value = true
      }, 350)
      uni.hideLoading()
    })
}

function queryList(pageNo: number = 1, pageSize: number = 10): void {
  zPagingRef.value?.endRefresh()
  getDetail()
  uni.hideLoading()
}

onLoad((options: any) => {
  if (options) {
    for (const key in options) {
      if (options.hasOwnProperty(key) && info.value.hasOwnProperty(key)) {
        (info.value as any)[key] = options[key]
        if (key === 'currentTemperature')
          info.value.currentTemperature = Number(info.value.currentTemperature)
        if (key === 'temperatureHigh')
          info.value.temperatureHigh = Number(info.value.temperatureHigh)
        if (key === 'temperatureLow')
          info.value.temperatureLow = Number(info.value.temperatureLow)
      }
    }

    nextTick(() => {
      sn.value = options.sn || ''
      setTimeout(async () => {
        if (options.sn) {
          getDetail()
        }
      }, 1050)
    })
  }
})

onShow(() => {
  setTimeout(async () => {
    eChartsRef.value?.init(echartsOptions.value)
  }, 250)
})
</script>

<template>
  <z-paging
    ref="zPagingRef"
    v-model="dataList"
    paging-class="bg-white"
    :fixed="true" :auto="false"
    :show-refresher-when-reload="true"
     safe-area-inset-bottom
    empty-view-text="暂无数据"
    :loading-more-no-more-text="`已加载完，共${dataList.length}条记录`"
    :auto-scroll-to-top-when-reload="false"
    :loading-more-enabled="false"
    hide-empty-view
    @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="温度监控" left-arrow @click-left="onBack" />
    </template>

    <view class="bg-white p-10.5 px-2.5">
      <view class="rounded-2.5 bg-white">
        <view class="h-90">
          <e-chart
            ref="eChartsRef"
            :option="echartsOptions"
            width="100%"
            canvas-id="e-chartsSnId"
          />
        </view>
      </view>
    </view>
  </z-paging>
</template>
