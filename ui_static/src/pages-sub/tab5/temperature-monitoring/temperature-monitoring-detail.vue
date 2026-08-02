<script lang="ts" setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { getRealTimeCurve } from '@/app/api'

defineOptions({
  name: 'TemperatureMonitoringDetail',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '温度监控详情',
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
const showType = ref<'list' | 'echarts'>('list')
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

function checkRed(temp: number): boolean {
  return temp > Number(info.value.temperatureHigh)
}

function checkBlue(temp: number): boolean {
  return temp < Number(info.value.temperatureLow)
}

function objToStr(obj: Record<string, any>): string {
  let str = ''
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      str += `${key}=${obj[key]}&`
    }
  }
  return str.slice(0, -1)
}

function onEchartsClick(): void {
  const itemStr = objToStr({ ...info.value, detailType: '2' })
  uni.navigateTo({
    url: `/pages-sub/tab5/temperature-monitoring/temperature-monitoring-echarts?${itemStr}`,
  })
}

function onInitChart(rows: TemperatureData[]): void {
  setTimeout(() => {
    if (eChartsRef.value) {
      eChartsRef.value.init(echartsOptions.value)
      setTimeout(async () => {
        if (rows && rows.length > 0) {
          const items = rows.length > 16 ? rows.slice(0, 16) : rows
          echartsOptions.value.xAxis.data = items.map(r => r.date)
          echartsOptions.value.series.data = items.map(r => r.temperature)
        }
        eChartsRef.value.setOption(echartsOptions.value)
      }, 1560)
    }
  }, 1060)
}

function onToggle(): void {
  showType.value = showType.value === 'list' ? 'echarts' : 'list'
  if (showType.value === 'echarts') {
    onInitChart(dataList.value)
  }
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
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F7F8FA]" :fixed="true" :auto="false" :show-refresher-when-reload="true"
    safe-area-inset-bottom :auto-scroll-to-top-when-reload="false" :loading-more-enabled="false" hide-empty-view
    empty-view-text="暂无数据" :loading-more-no-more-text="`已加载完，共${dataList.length}条记录`" @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="温度监控详情" left-arrow @click-left="onBack" />
    </template>

    <view class="p-8">
      <!-- 设备信息卡片 -->
      <view class="relative mb-4 overflow-hidden rounded-3 bg-white p-8">
        <view class="mb-2 text-4 text-[#222222] font-bold leading-6">
          {{ info.deviceName || '-' }}
        </view>
        <view class="mb-2 text-3.5 text-[#4B4B4E] leading-5">
          <text class="font-bold">设备SN：</text>{{ info.sn || '-' }}
        </view>
        <view class="text-3.5 text-[#4B4B4E] leading-5">
          <text class="font-bold">预警范围：</text>{{ warnTip }}
        </view>
      </view>

      <!-- 温度记录 -->
      <view class="min-h-[50vh] rounded-3 bg-white p-9">
        <view class="relative mb-6 h-7.5 text-4 text-[#222] leading-7.5">
          温度记录
          <view
            class="absolute right-0 top-1/2 h-7 inline-flex border border-[#E6E9F1] rounded-7 px-6 text-3 leading-7 -translate-y-1/2"
            @click="onToggle"
          >
            {{ showType === 'list' ? '曲线图' : '列表' }}显示
            <wd-icon name="refresh" size="24rpx" class="ml-3" />
          </view>
        </view>

        <!-- 骨架屏 -->
        <wd-skeleton v-if="!firstLoaded" :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />

        <!-- 列表显示 -->
        <view v-show="showType === 'list'" class="space-y-6">
          <view
            v-for="(item, idx) in dataList"
            :key="idx"
            class="relative rounded-3 bg-[#F0F2F7] p-4 text-3.5 text-[#222222] leading-5"
            :class="{
              'text-[#0D70F3]': checkBlue(item.temperature),
              'text-[#E72929]': checkRed(item.temperature),
            }"
          >
            {{ item.date }}
            <view
              class="absolute right-5 top-1/2 font-bold -translate-y-1/2"
              :class="{
                'text-[#0D70F3]': checkBlue(item.temperature),
                'text-[#E72929]': checkRed(item.temperature),
              }"
            >
              {{ item.temperature }}℃
            </view>
          </view>
        </view>

        <!-- 图表显示 -->
        <view v-show="showType === 'echarts'" class="h-90 rounded-2.5 bg-white" @click.stop="onEchartsClick">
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
    </view>
  </z-paging>
</template>
