<script lang="ts" setup>
import { computed, reactive, ref } from 'vue'
import { calculateInterval, useCountdown } from '@/hooks/useCountdown'
import {
  appDeviceReserveExtend,
  closeDevice,
  deviceDetail,
  getAllDayReserve as getAllDayReserveApi,
  getRejectDes,
  openDevice,
  reserveDetail,
  setCancelReserve,
} from '@/app/api'

defineOptions({ name: 'ReserveDetailPage' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '预约详情',
  },
})

interface ReserveTimeItem {
  reserveStartTime: string
  reserveEndTime: string
}

interface ChooseItem {
  year: string
  date: string
  day: string
}

const {
  onlineFileUrl,
  staticFileUrl,
  zPagingRef,
  dataList,
  onBack,
  onNotify,
} = useZPaging()

const firstLoaded = ref(false)
const instrumentId = ref('')
const reserveId = ref('')
const rejectDes = ref('')
const deviceInfo = ref<any>(null)
const reserveInfo = ref<any>(null)

const choose = reactive({
  currIndex: 0,
  list: [] as ChooseItem[],
  isMore: false,
  moreDate: '',
  moreVisible: false,
  minDate: '',
  maxDate: '',
  moreText: true,
})

const time = reactive({
  start: '',
  end: '',
  select: [['00:00']] as string[][],
  selectVisible: false,
  type: '',
})

const cancelReserve = reactive({
  visible: false,
  description: '',
  button: false,
})

const extendSppointment = reactive({
  visible: false,
  description: '',
  button: false,
})

const statusClass = computed(() => {
  const s = reserveInfo.value?.deviceReserveStatus
  if ([1, 2].includes(s!))
    return 'bg-[rgba(13,112,243,0.1)] text-[#0d70f3]'
  if ([4, 5, 6].includes(s!))
    return 'bg-[rgba(3,171,110,0.1)] text-[[#1c64fd]]'
  if ([3, 7, 8, 9].includes(s!))
    return 'bg-[rgba(231,41,41,0.1)] text-[#e72929]'
  return ''
})

const statusText = computed(() => {
  if (!deviceInfo.value)
    return ''
  const text = deviceInfo.value.deviceReserveStatusName || ''
  if (text)
    return text
  const statusMap: Record<number, string> = {
    1: '待审批',
    2: '审批中',
    3: '已取消',
    4: '待上机',
    5: '上机中',
    6: '已上机',
    7: '驳回',
    8: '爽约',
    9: '解除爽约',
  }
  return statusMap[reserveInfo.value.deviceReserveStatus] || ''
})

const detailTimeRange = computed(() => {
  const info = deviceInfo.value
  if (!info)
    return { startTime: -1, endTime: -1 }

  const safeCalc = (val: string) => {
    if (!val)
      return -1
    try {
      const full = val.includes('-') ? val : `${info.reserveDate} ${val}`
      return calculateInterval(full).totalSeconds
    }
    catch { return -1 }
  }

  return {
    startTime: safeCalc(info.reserveStartTime),
    endTime: safeCalc(info.reserveEndTime),
  }
})

const { targetMs: detailCountdownMs, isFinish, onFinish: onDetailCountdownFinish } = useCountdown(() => {
  const sec = detailTimeRange.value.startTime > 0
    ? detailTimeRange.value.startTime
    : detailTimeRange.value.endTime
  return sec * 1000
})

const reserveTimes = computed(() => deviceInfo.value?.reserveTime || '')

function queryList(): void {
  uni.hideLoading()
  zPagingRef.value?.endRefresh()
  getDetail()
}

function formatDate(num: number): string {
  return num < 10 ? `0${num}` : num.toString()
}

function getAnyDate(num: number): string {
  const today = new Date()
  const year = today.getFullYear()
  const currentDate = new Date(today)
  currentDate.setDate(today.getDate() + num)
  const monthStr = formatDate(currentDate.getMonth() + 1)
  const dayStr = formatDate(currentDate.getDate())
  return `${year}-${monthStr}-${dayStr}`
}

function genDateArray(): void {
  const result: ChooseItem[] = []
  const today = new Date()
  const year = today.getFullYear()
  const dayNames = ['日', '一', '二', '三', '四', '五', '六']
  for (let i = 0; i < 4; i++) {
    const currentDate = new Date(today)
    currentDate.setDate(today.getDate() + i)
    const monthStr = formatDate(currentDate.getMonth() + 1)
    const dayStr = formatDate(currentDate.getDate())
    const dateStr = `${monthStr}-${dayStr}`
    result.push({
      year: year.toString(),
      date: dateStr,
      day: i === 0 ? '今天' : `周${dayNames[currentDate.getDay()]}`,
    })
  }
  choose.minDate = getAnyDate(4)
  choose.maxDate = getAnyDate(30)
  choose.list = result
}

function getSelPicker(): void {
  const timeArray: string[] = []
  const str = deviceInfo.value?.canReserveTime as string
  // eslint-disable-next-line style/max-statements-per-line
  if (typeof str !== 'string') { return }
  // eslint-disable-next-line style/max-statements-per-line
  if (typeof str === 'string' && ((str?.indexOf(' - ') < 0 || (str?.indexOf('-') < 0 && str?.indexOf(':') < 0)))) { return }
  const [startTime, endTime] = str.indexOf(' - ') ? str.split(' - ') : str.split('-')

  const startHour = Number.parseInt(startTime.split(':')[0], 10)
  const endHour = Number.parseInt(endTime.split(':')[0], 10)

  const isToday = !choose.isMore && choose.currIndex === 0
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()

  for (let i = startHour; i <= endHour; i++) {
    for (let j = 0; j < 60; j += 30) {
      const hour = i < 10 ? `0${i}` : i.toString()
      const minute = j < 10 ? `0${j}` : j.toString()
      const timeStr = `${hour}:${minute}`

      if (
        (i > startHour
          || (i === startHour && j >= Number.parseInt(startTime.split(':')[1], 10)))
        && (i < endHour || (i === endHour && j <= Number.parseInt(endTime.split(':')[1], 10)))
      ) {
        if (isToday && (i < currentHour || (i === currentHour && j < currentMinute))) {
          continue
        }
        timeArray.push(timeStr)
      }
    }
  }
  const lastTime = timeArray[timeArray.length - 1]
  // eslint-disable-next-line style/max-statements-per-line
  if (lastTime === '23:50') { timeArray.push('23:59') }
  time.select[0] = timeArray.map(t => ({ label: t, value: t }))
}

function getWeekNumber(date: string): string {
  const currDate = new Date(date)
  const dayOfWeek = currDate.getDay()
  const daysOfWeek = ['7', '1', '2', '3', '4', '5', '6']
  return daysOfWeek[dayOfWeek]
}

function checkTime(): boolean {
  const info = deviceInfo.value
  if (!info?.reserveStartTime || !info?.reserveDate)
    return false
  const startTime = new Date(`${info.reserveDate}T${info.reserveStartTime}:00`)
  const currentTime = new Date()
  return startTime.getTime() - currentTime.getTime() > 2 * 60 * 60 * 1000
}

function onCheckStatus(): boolean {
  const status = deviceInfo.value?.deviceReserveStatus
  return ![3, 5, 6, 7].includes(status!)
}

function getReject(): void {
  getRejectDes(reserveId.value).then((res: any) => {
    // eslint-disable-next-line style/max-statements-per-line
    if (res.code === 200) { rejectDes.value = res.result.comment }
  })
}

function onStart(): void {
  openDevice(reserveId.value).then((res: any) => {
    // eslint-disable-next-line style/max-statements-per-line
    if (res.code === 200) { onNotify('开机成功', 'success'); getDetail() }
  })
}

function onClose(): void {
  closeDevice(reserveId.value).then((res: any) => {
    // eslint-disable-next-line style/max-statements-per-line
    if (res.code === 200) { onNotify('关机成功', 'success'); getDetail() }
  })
}

function getAllDayReserve(): void {
  const currentDate = choose.isMore ? choose.moreDate : `${choose.list[choose.currIndex].year}-${choose.list[choose.currIndex].date}`
  getAllDayReserveApi({ currentDate, deviceId: instrumentId.value }).then((resp: any) => {
    if (resp.code === 200) {
      const result = resp.data
      if (result.length <= 4) {
        if (deviceInfo.value) {
          deviceInfo.value.reserveTimeList = result
        }
        choose.moreText = false
      }
      else {
        if (!choose.moreText) {
          // eslint-disable-next-line style/max-statements-per-line
          if (deviceInfo.value) { deviceInfo.value.reserveTimeList = result }
          choose.moreText = false
        }
        else {
          const arr: any[] = []
          // eslint-disable-next-line style/max-statements-per-line
          for (let i = 0; i < 4; i++) { arr.push(result[i]) }
          choose.moreText = true
          if (deviceInfo.value)
            deviceInfo.value.reserveTimeList = arr
        }
      }
    }
  })
}

function getDeviceDetail(): void {
  if (!instrumentId.value)
    return
  deviceDetail(instrumentId.value).then((resp: any) => {
    if (resp.code === 200) {
      const result = resp.data
      if (result) {
        deviceInfo.value = Object.assign((deviceInfo.value ? deviceInfo.value : {}), result)
        deviceInfo.value.deviceImg = result.deviceImg ? result.deviceImg.includes('http') ? result.deviceImg : onlineFileUrl + result.deviceImg : `${staticFileUrl}imgs/devcieCover.png`
        deviceInfo.value.canReserveWeek = result.openList
        deviceInfo.value.canReserveTime = result.openTime
      }
      genDateArray()
      getSelPicker()
      getAllDayReserve()
    }
  }).finally(() => {
    setTimeout(() => {
      firstLoaded.value = true
    }, 1000)
  })
}

function getDetail(): void {
  if (!reserveId.value)
    return
  reserveDetail(reserveId.value).then((resp: any) => {
    if (resp.code === 200 && resp.data) {
      reserveInfo.value = resp.data
      instrumentId.value = resp.data.instrumentId
      if (resp.data.deviceReserveStatus === 7) {
        getReject()
      }
      if (onCheckStatus() && checkTime()) {
        cancelReserve.button = true
      }
      getDeviceDetail()
    }
  })
}

function onDateClick(index: number, currDate: string): void {
  const currentYear = new Date().getFullYear()
  const currenWeek = getWeekNumber(`${currentYear}-${currDate}`)
  const openDate = deviceInfo.value?.canReserveWeek
  if (openDate && openDate.includes(currenWeek)) {
    choose.currIndex = index
    choose.moreDate = ''
    choose.isMore = false
    time.start = ''
    time.end = ''
    getSelPicker()
    getAllDayReserve()
  }
  else { onNotify('该日设备不开放预约', 'danger') }
}

function onConfirmDate(event: any): void {
  choose.moreDate = event[0]
  choose.isMore = true
  choose.moreVisible = false
  time.start = ''
  time.end = ''
  getSelPicker()
  getAllDayReserve()
}

function onTimeClick(type: string): void {
  if (type === 'end' && !time.start) {
    onNotify('请先选择开始时间', 'danger')
    return
  }
  time.type = type
  getSelPicker()
  if (!time.select[0] || time.select[0].length === 0) {
    onNotify('当前无可选择的时间', 'danger')
    return
  }
  if (type === 'end' && time.start) {
    time.select[0] = time.select[0].filter((t: any) => (typeof t === 'object' ? t.value : t) > time.start)
    if (!time.select[0] || time.select[0].length === 0) {
      onNotify('当前无可选择的结束时间', 'danger')
      return
    }
  }
  time.selectVisible = true
}

function currTimeSubmit(event: any): void {
  const val = event.value?.[0]
  time[time.type as 'start' | 'end'] = typeof val === 'object' ? val?.value : val || ''
  time.selectVisible = false
}
function currTimeCancel(): void {
  time.selectVisible = false
}
function onMoreTextClick(): void {
  choose.moreText = false
  getAllDayReserve()
}
function onExtendAppointment(): void {
  extendSppointment.visible = true
}
function onExtendAppointmentCancel(): void {
  extendSppointment.visible = false
}
function onExtendAppointmentSubmit(): void {
  // eslint-disable-next-line style/max-statements-per-line
  if (!time.start) { onNotify('请选择预约开始时间', 'danger'); return }; if (!time.end) { onNotify('请选择预约结束时间', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  if (!extendSppointment.description) { onNotify('请填写延长预约原因', 'danger'); return };
  const reserveDate = choose.isMore ? choose.moreDate : `${choose.list[choose.currIndex].year}-${choose.list[choose.currIndex].date}`
  const pushData = { id: reserveId.value, extendReason: extendSppointment.description, extendStartTime: `${reserveDate} ${time.start}:00`, extendEndTime: `${reserveDate} ${time.end}:00` }
  // eslint-disable-next-line style/max-statements-per-line
  appDeviceReserveExtend(pushData).then((resp: any) => { if (resp.code === 200) { onNotify('延长预约成功', 'success'); getDetail(); extendSppointment.visible = false } })
}

// eslint-disable-next-line style/max-statements-per-line
function onCancelModalClick(): void { cancelReserve.visible = true }; function onCancelModal(): void { cancelReserve.visible = false }
function onSubmitModal(): void {
  // eslint-disable-next-line style/max-statements-per-line
  if (!cancelReserve.description) { onNotify('请填写取消原因', 'danger'); return }
  const pushData = { cancelReason: cancelReserve.description, instrmentReserveId: reserveId.value }
  setCancelReserve(pushData).then((resp: any) => {
    if (resp.code === 200) {
      // eslint-disable-next-line style/max-statements-per-line
      onNotify('取消预约成功', 'success'); getDetail()
      // eslint-disable-next-line style/max-statements-per-line
      cancelReserve.button = false; cancelReserve.visible = false
    }
  })
}

// eslint-disable-next-line style/max-statements-per-line
onLoad((options: any) => { reserveId.value = options.id; getDetail() })
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-white" :fixed="true" :auto="false"
    :refresher-enabled="true" :auto-show-back-to-top="true" :auto-scroll-to-top-when-reload="false"
    :loading-more-enabled="false" :show-refresher-when-reload="false" hide-empty-view @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="预约详情" left-arrow @click-left="onBack" />
    </template>
    <view class="p-[32rpx]">
      <wd-skeleton v-if="!firstLoaded" :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
      <template v-else>
        <!-- 状态条 -->
        <view
          v-if="reserveInfo && [1, 2, 4, 5, 6, 3, 7, 8, 9].includes(reserveInfo.deviceReserveStatus) && statusText"
          class="mb-[12rpx] rounded-[8rpx] p-[20rpx] text-center text-[32rpx] font-medium leading-[40rpx]" :class="statusClass"
        >
          <template v-if="[1, 2, 4, 5, 6].includes(reserveInfo.deviceReserveStatus)">
            {{ statusText }}
          </template>
          <template v-if="[3, 7, 8, 9].includes(reserveInfo.deviceReserveStatus)">
            {{ statusText }}
            <text v-if="[7].includes(reserveInfo.deviceReserveStatus)" class="ml-[12rpx] text-[28rpx] text-[#4b4b4e] font-normal">
              {{ rejectDes }}
            </text>
          </template>
        </view>

        <!-- 倒计时 -->
        <view v-if="detailCountdownMs > 0 && !isFinish" class="mb-4 mt-[12rpx] rounded-[8rpx] bg-[#fff7ed] p-[16rpx] text-center">
          <text class="countdown-glow">{{ detailTimeRange.startTime > 0 ? '距离上机：' : '距离下机：' }}</text>
          <wd-count-down class="countdown-glow inline-flex" :time="detailCountdownMs" format="mm 分 ss 秒" @finish="onDetailCountdownFinish" />
        </view>

        <!-- 预约项目 -->
        <view class="mb-3 overflow-hidden border border-blue-100 rounded-16rpx bg-blue-50 p-24rpx">
          <view class="mb-2 flex items-center justify-between">
            <text class="min-w-0 flex-1 truncate text-30rpx text-gray-800 font-medium">{{ deviceInfo?.deviceName }}</text>
          </view>
          <view class="mb-1 block text-28rpx text-gray-500">
            {{ reserveInfo?.reserveTime }}
          </view>
          <view class="block text-28rpx text-gray-400">
            <text>用途：{{ deviceInfo?.reservePurpose || '暂无' }}</text>
          </view>
        </view>

        <!-- 详情表单 -->
        <view v-if="reserveInfo" class="mt-[8rpx]">
          <view class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">用 户 名：</text>
            {{ reserveInfo.reserveName || '暂无' }}
          </view>
          <view class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">电&emsp;&emsp;话：</text>
            {{ reserveInfo.reservePhone || '暂无' }}
          </view>
          <view class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">部&emsp;&emsp;门：</text>
            {{ reserveInfo.reserveDepartment || '暂无' }}
          </view>
          <view class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">设备编号：</text>
            {{ reserveInfo.deviceCode || '暂无' }}
          </view>
          <view v-if="reserveInfo.deviceAddress" class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">设备地址：</text>
            {{ reserveInfo.deviceAddress }}
          </view>
          <view class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">提交时间：</text>
            {{ reserveInfo.updateTime }}
          </view>
          <view v-if="reserveInfo.projectMentorDictName" class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">团&emsp;&emsp;队：</text>
            {{ reserveInfo.projectMentorDictName }}
          </view>
          <view v-if="reserveInfo.projectMentorDictDetName" class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">导师/学院：</text>
            {{ reserveInfo.projectMentorDictDetName }}
          </view>
          <view v-if="reserveInfo.projectMentorDictRemark" class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">备注信息：</text>
            {{ reserveInfo.projectMentorDictRemark }}
          </view>
          <view v-if="reserveInfo.extendReason" class="relative mt-[12rpx] min-h-[32rpx] pl-[170rpx] text-[28rpx] leading-[32rpx]">
            <text class="absolute left-0 top-0 w-[160rpx] text-right text-[#9699a1] font-normal">延长原因：</text>
            {{ reserveInfo.extendReason }}
          </view>
        </view>
      </template>
    </view>

    <!-- 底部按钮 -->
    <template #bottom>
      <view class="border-t border-[#eee] bg-white px-[32rpx] pb-[32rpx] pt-[24rpx]">
        <view class="flex gap-[20rpx]">
          <view v-if="reserveInfo && [4, 5].includes(reserveInfo.deviceReserveStatus) && reserveInfo.deviceStatus == 0" class="flex-1">
            <wd-button type="primary" round block @click="onStart">
              开机
            </wd-button>
          </view>
          <view v-if="reserveInfo && [5].includes(reserveInfo.deviceReserveStatus) && reserveInfo.deviceStatus == 1" class="flex-1">
            <wd-button type="primary" round block @click="onClose">
              关机
            </wd-button>
          </view>
          <view v-if="reserveInfo && reserveInfo.continueFlag" class="flex-1">
            <wd-button type="primary" round plain block @click="onExtendAppointment">
              延长预约
            </wd-button>
          </view>
          <view v-if="cancelReserve.button" class="flex-1">
            <wd-button type="danger" round plain block @click="onCancelModalClick">
              取消预约
            </wd-button>
          </view>
        </view>
      </view>
    </template>
  </z-paging>

  <!-- 取消预约弹窗 -->
  <wd-popup v-model="cancelReserve.visible" custom-style="border-radius:32rpx;width: 650rpx; padding: 40rpx;">
    <view class="mb-[32rpx] text-center text-[32rpx] font-bold">
      取消预约
    </view>
    <wd-textarea v-model="cancelReserve.description" placeholder="请输入取消原因" />
    <view class="mt-[40rpx] flex gap-[20rpx]">
      <wd-button round plain custom-class="flex-1" @click="onCancelModal">
        取消
      </wd-button>
      <wd-button round type="primary" custom-class="flex-1" @click="onSubmitModal">
        确认
      </wd-button>
    </view>
  </wd-popup>

  <!-- 延长预约弹窗 -->
  <wd-popup v-model="extendSppointment.visible" custom-style="border-radius:32rpx;width: 650rpx; padding: 40rpx;">
    <view class="mb-[32rpx] text-center text-[32rpx] font-bold">
      延长预约
    </view>

    <!-- 已预约时间 -->
    <template v-if="deviceInfo && deviceInfo.reserveTimeList && deviceInfo.reserveTimeList.length > 0">
      <view class="mb-[16rpx] text-[28rpx] font-medium">
        已预约时间
      </view>
      <view class="flex flex-wrap gap-[16rpx]">
        <view
          v-for="(item, idx) in deviceInfo.reserveTimeList" :key="idx"
          class="w-[calc(50%-8rpx)] rounded-[8rpx] bg-[#f0f2f7] p-[16rpx] text-center text-[28rpx] text-[#4b4b4e]"
        >
          {{ `${item.reserveStartTime} - ${item.reserveEndTime}` }}
        </view>
      </view>
    </template>

    <!-- 选择时间 -->
    <view class="mt-[24rpx]">
      <view class="detailDateChoose mb-30rpx flex items-center justify-between">
        <view class="detailDateChooseItem w-48%">
          <view class="detailDateChooseItemTitle mx-auto my-22rpx text-center text-28rpx text-#000000 font-normal leading-32rpx">
            开始时间
          </view>
          <view class="detailDateChooseItemButton border-2rpx border-[rgba(3,171,110,0.5)] rounded-60rpx border-solid py-20rpx text-center text-28rpx text-[#1c64fd] font-normal leading-32rpx" @click="onTimeClick('start')">
            {{ time.start || '请选择' }}
          </view>
        </view>
        <view class="detailDateChooseItem w-48%">
          <view class="detailDateChooseItemTitle mx-auto my-22rpx text-center text-28rpx text-#000000 font-normal leading-32rpx">
            结束时间
          </view>
          <view
            class="detailDateChooseItemButton border-2rpx rounded-60rpx border-solid py-20rpx text-center text-28rpx font-normal leading-32rpx"
            :class="time.start ? 'border-[rgba(3,171,110,0.5)] text-[#1c64fd]' : 'border-[rgba(0,0,0,0.1)] text-#cccccc cursor-not-allowed'"
            @click="onTimeClick('end')"
          >
            {{ time.end || (time.start ? '请选择' : '请先选开始时间') }}
          </view>
        </view>
      </view>
      <wd-textarea v-model="extendSppointment.description" placeholder="请输入延长预约原因" />
    </view>
    <view class="mt-[40rpx] flex gap-[20rpx]">
      <wd-button round plain type="info" custom-class="flex-1" @click="onExtendAppointmentCancel">
        取消
      </wd-button>
      <wd-button round custom-class="flex-1" @click="onExtendAppointmentSubmit">
        确认
      </wd-button>
    </view>
  </wd-popup>

  <!-- 时间选择器 -->
  <wd-picker
    v-if="time.select[0]?.length"
    :visible="time.selectVisible" :columns="time.select"
    :label="time.type === 'start' ? '选择开始时间' : '选择结束时间'"
    @confirm="currTimeSubmit" @cancel="currTimeCancel"
  />

  <!-- 日历选择器 -->
  <wd-calendar
    :visible="choose.moreVisible" :min-date="choose.minDate" :max-date="choose.maxDate"
    @cancel="choose.moreVisible = false" @confirm="onConfirmDate"
  />
</template>

<style lang="scss" scoped>
.countdown-glow {
  color: #f97316;
  animation: detail-text-pulse 1.5s ease-in-out infinite;
}

@keyframes detail-text-pulse {
  0%,
  100% {
    text-shadow:
      0 0 4rpx rgba(249, 115, 22, 0.6),
      0 0 12rpx rgba(249, 115, 22, 0.3);
  }
  50% {
    text-shadow:
      0 0 8rpx rgba(249, 115, 22, 0.9),
      0 0 24rpx rgba(249, 115, 22, 0.5),
      0 0 40rpx rgba(249, 115, 22, 0.2);
  }
}
</style>
