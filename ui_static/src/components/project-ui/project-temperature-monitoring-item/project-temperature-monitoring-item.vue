<template>
  <view class="liItem" :class="[statusClass]" :style="hideMb ? 'margin-bottom: 0;' : ''" @click="onView(item.sn)">
    <view class="item-name">
      {{ item.deviceName }}
    </view>
    <view class="item-sn">
      <text>设备SN：</text>{{ item.sn }}
    </view>
    <view class="item-temperature">
      <view class="temperature-box">
        <view class="temperature-box-label temperature">
          {{ item.currentTemperature }}℃
        </view>
        <view class="temperature-box-name">
          温度
        </view>
      </view>
      <view class="temperature-box">
        <view class="temperature-box-label">
          {{ item.temperatureLow }}~{{ item.temperatureHigh }}℃
        </view>
        <view class="temperature-box-name">
          预警范围
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

defineOptions({
  name: 'ProjectTemperatureMonitoringItem',
})

const props = withDefaults(defineProps<Props>(), {
  hideMb: false,
  item: () => ({
    id: '1',
    deviceName: '',
    sn: '800640220648',
    currentTemperature: '20.7',
    temperatureHigh: '35',
    temperatureLow: '0',
    tenantIds: null,
    timeCode: '01',
    type: 'ydg',
    warning: null,
  }),
})

interface TemperatureItem {
  id: string
  deviceName: string
  sn: string
  currentTemperature: string | number
  temperatureHigh: string | number
  temperatureLow: string | number
  tenantIds: string | null
  timeCode: string
  type: string
  warning: string | null
}

interface Props {
  hideMb?: boolean
  item?: TemperatureItem
}

const statusClass = computed(() => {
  const { warning, currentTemperature, temperatureHigh, temperatureLow } = props.item
  const a = Number(currentTemperature)
  const b = Number(temperatureHigh)
  const c = Number(temperatureLow)

  // 检查是否为有效数字
  if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c)) {
    return ''
  }
  if (a < c) {
    return 'blue'
  }
  else if (a > b) {
    return 'red'
  }
  else {
    return ''
  }
})

function objToStr(obj: Record<string, any>): string {
  let str = ''
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      str += `${key}=${obj[key]}&`
    }
  }
  // 去掉最后一个 &
  return str.slice(0, -1)
}

function onView(sn: string) {
  uni.navigateTo({
    url: `/pages-sub/tab5/temperature-monitoring/temperature-monitoring-detail?${objToStr(props.item)}`,
  })
}
</script>

<style lang="scss" scoped>
.liItem {
  background-color: white;
  width: 100%;
  padding: 32rpx;
  border-radius: 12rpx;
  position: relative;
  overflow: hidden;
  margin-bottom: 20rpx;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 12rpx;
    background-color: #fff;
    transform: scaleY(0.5);
    transform-origin: 0 0;
  }

  &.blue {
    &::after {
      background-color: #0d70f3;
    }

    .item-temperature {
      .temperature-box {
        .temperature {
          color: #0d70f3;
        }
      }
    }
  }

  &.red {
    &::after {
      background-color: #e72929;
    }

    .item-temperature {
      .temperature-box {
        .temperature {
          color: #e72929;
        }
      }
    }
  }

  .item-name {
    font-size: 32rpx;
    color: #222222;
    line-height: 50rpx;
    font-size: bold;
    margin-bottom: 8rpx;
  }

  .item-sn {
    font-size: 28rpx;
    color: #4b4b4e;
    line-height: 40rpx;
    margin-bottom: 24rpx;

    text {
      font-size: bold;
    }
  }

  .item-temperature {
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f0f2f7;
    border-radius: 12rpx;

    .temperature-box {
      width: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24rpx;

      .temperature-box-label {
        font-size: 36rpx;
        color: #222222;
        line-height: 50rpx;
        font-size: bold;
      }

      .temperature-box-name {
        font-size: 28rpx;
        color: #4b4b4e;
        line-height: 40rpx;
      }
    }
  }
}
</style>
