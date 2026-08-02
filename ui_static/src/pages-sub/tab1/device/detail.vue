<script lang="ts" setup>
import { getGroup as _getGroup, getTeacher as _getTeacher, deviceDetail, deviceSubmit, getAllDayReserve as getAllDay } from '@/app/api'
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'
import { reactive, ref } from 'vue'

defineOptions({
  name: 'DeviceDetailPage',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '设备详情',
  },
})

interface DeviceInfo {
  name: string
  code: string
  address: string
  price: string
  reserveTime: any[]
  canReserveWeek: string[]
  canReserveTime: string
  deviceImg: string
}

interface Form {
  name: string
  phone: string
  description: string
  group: string
  teacher: string
  school: string
  info: string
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
  navTo,
  redirectTo,
  onBack,
  onNotify,
} = useZPaging()

const firstLoaded = ref(false)
const instrumentId = ref<string>('')
const deviceId = ref<string>('')

const choose = reactive({ currIndex: 0, list: [] as ChooseItem[], isMore: false, moreDate: '', moreVisible: false, minDate: '', maxDate: '', moreText: true })
const time = reactive({ start: '', end: '', select: [[]] as string[][], selectVisible: false, type: '' })
const form = reactive<Form>({ name: '', phone: '', description: '', group: '', teacher: '', school: '', info: '' })
const deviceInfo = reactive<DeviceInfo>({ name: '', code: '', address: '', price: '', reserveTime: [], canReserveWeek: [], canReserveTime: '', deviceImg: '' })

// 修复1：group.list 和 teacher.list 改为一维数组
const group = reactive({ list: [] as any[], currName: '', currCode: '', visible: false })
const teacher = reactive({ list: [] as any[], currName: '', inputVisible: false, visible: false })
const schoolInput = reactive({ visible: false })
function queryList(): void {
  zPagingRef.value?.endRefresh()
  getDeviceDetail(); getGroup()
  uni.hideLoading()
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
    const dayOfWeekStr = `周${dayNames[currentDate.getDay()]}`
    result.push({
      year: year.toString(),
      date: dateStr,
      day: i === 0 ? '今天' : dayOfWeekStr,
    })
  }

  choose.minDate = getAnyDate(0)
  choose.maxDate = getAnyDate(30)
  choose.list = result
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
  const dateStr = `${monthStr}-${dayStr}`
  return `${year}-${dateStr}`
}

function getSelPicker(): void {
  // eslint-disable-next-line style/max-statements-per-line
  const timeArray: string[] = []; const str = deviceInfo.canReserveTime as string
  console.log('str', str)
  // eslint-disable-next-line style/max-statements-per-line
  if (typeof str !== 'string') { return };
  // eslint-disable-next-line style/max-statements-per-line
  if (typeof str === 'string' && ((str?.indexOf(' - ') < 0 || (str?.indexOf('-') < 0 && str?.indexOf(':') < 0)))) { return }
  const [startTime, endTime] = str.indexOf(' - ') ? str.split(' - ') : str.split('-')

  const startHour = Number.parseInt(startTime.split(':')[0], 10)
  const endHour = Number.parseInt(endTime.split(':')[0], 10)

  const isToday = !choose.isMore && choose.currIndex === 0
  // eslint-disable-next-line style/max-statements-per-line
  const now = new Date(); const currentHour = now.getHours(); const currentMinute = now.getMinutes()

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
  // eslint-disable-next-line style/max-statements-per-line
  if (timeArray.length === 0) { onNotify('当前无可选择的时间', 'danger') }
  time.select[0] = timeArray.map(t => ({ label: t, value: t }))
}

function getWeekNumber(date: string): string {
  // eslint-disable-next-line style/max-statements-per-line
  const currDate = new Date(date); const dayOfWeek = currDate.getDay()
  const daysOfWeek = ['7', '1', '2', '3', '4', '5', '6']
  return daysOfWeek[dayOfWeek]
}

function timeIsNotGreaterThan(a: string, b: string): boolean {
  const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }
  return timeToMinutes(a) < timeToMinutes(b)
}

function isTimeDifferenceValid(startTime: string, endTime: string): boolean {
  const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(num => Number.parseInt(num, 10))
    return hours * 60 + minutes
  }
  const diff = Math.abs(timeToMinutes(endTime) - timeToMinutes(startTime))
  return diff >= 30 && diff <= 720
}

function addLineBreakBeforeText(text: string, targets: string[]): string {
  let result = text
  targets.forEach((target) => {
    const regex = new RegExp(target, 'g')
    result = result.replace(regex, `<br />${target}`)
  })
  return result
}

function getDeviceDetail(): void {
  deviceDetail(instrumentId.value).then((resp: any) => {
    if (resp.code === 200) {
      const result = resp.data
      deviceInfo.name = result.deviceName
      deviceInfo.code = result.deviceCode
      deviceInfo.price = addLineBreakBeforeText(result.priceDesc, ['校内', '校外', '不足']) || '暂无价格'
      deviceInfo.address = result.deviceAddress || '暂无设备地址'
      deviceInfo.reserveTime = result.reserveTimeList
      deviceInfo.canReserveWeek = result.openList
      deviceInfo.canReserveTime = result.openTime
      deviceInfo.deviceImg = result.deviceImg
        ? result.deviceImg.includes('http') ? result.deviceImg : onlineFileUrl + result.deviceImg
        : `${staticFileUrl}imgs/devcieCover.png`

      genDateArray()
      getSelPicker()
      getAllDayData()
    }
  }).finally(() => {
    setTimeout(() => {
      firstLoaded.value = true
    }, 1000)
  })
}

function getGroup(): void {
  _getGroup().then((resp: any) => {
    if (resp.code === 200) {
      group.list = resp.data.map(item => ({
        label: item.name,
        value: item.id,
        code: item.code,
      }))
    }
  })
}

function getTeacher(id: string): void {
  _getTeacher(id).then((resp: any) => {
    if (resp.code === 200) {
      teacher.list = resp.data.map(item => ({
        label: item.name || item.realname,
        value: item.id,
      }))
    }
  })
}

// 修复2：兼容 wd-select-picker 的 confirm 事件参数
function onCurrGroup(event: any): void {
  // 当 show-confirm=false 时，直接返回选中的项，不是事件对象
  const { selectedItems, value } = event
  let item = selectedItems
  if (selectedItems && selectedItems.selectedItems) {
    item = selectedItems.selectedItems
  }
  else if (value) {
    item = value
  }
  if (!item) {
    return
  }

  group.currName = selectedItems.label
  group.currCode = selectedItems.code
  form.group = value
  form.teacher = ''
  teacher.currName = ''
  form.school = ''
  form.info = ''

  if (selectedItems.code !== 'xn' && selectedItems.code !== 'xw') {
    teacher.inputVisible = true
    schoolInput.visible = false
    getTeacher(value)
  }
  else {
    teacher.inputVisible = false
    schoolInput.visible = true
  }
}

function onCurrTeacher(event: any): void {
  const { selectedItems, value } = event
  let item = selectedItems
  if (selectedItems && selectedItems.selectedItems) {
    item = selectedItems.selectedItems
  }
  else if (value) {
    item = value
  }
  if (!item) {
    return
  }

  teacher.currName = selectedItems.label
  form.teacher = selectedItems.value
}

function getAllDayData(): void {
  const currentDate = choose.isMore ? choose.moreDate
    : `${choose.list[choose.currIndex].year}-${choose.list[choose.currIndex].date}`
  getAllDay({ currentDate, deviceId: deviceId.value }).then((resp: any) => {
    if (resp.code === 200) {
      const result = resp.data
      if (result.length <= 4) {
        deviceInfo.reserveTime = result
        choose.moreText = false
      }
      else {
        if (!choose.moreText) {
          deviceInfo.reserveTime = result
          choose.moreText = false
        }
        else {
          const arr: any[] = []
          for (let i = 0; i < 4; i++) {
            arr.push(result[i])
          }
          choose.moreText = true
          deviceInfo.reserveTime = arr
        }
      }
    }
  })
}

function onMoreTextClick(): void {
  // eslint-disable-next-line style/max-statements-per-line
  choose.moreText = false; getAllDayData()
}

function resetTimeSelection(): void {
  // eslint-disable-next-line style/max-statements-per-line
  time.start = ''; time.end = ''
}

function onDateClick(index: number, currDate: string): void {
  const currentYear = new Date().getFullYear()
  const currenWeek = getWeekNumber(`${currentYear}-${currDate}`)
  const openDate = deviceInfo.canReserveWeek
  if (openDate.includes(currenWeek)) {
    // eslint-disable-next-line style/max-statements-per-line
    choose.currIndex = index; choose.moreDate = ''; choose.isMore = false
    // eslint-disable-next-line style/max-statements-per-line
    time.start = ''; time.end = ''; getSelPicker(); getAllDayReserve()
  }
  else { onNotify('该日设备不开放预约', 'danger') }
}

function onConfirmDate(event: any): void {
  // eslint-disable-next-line style/max-statements-per-line
  choose.moreDate = event[0]; choose.isMore = true; choose.moreVisible = false
  // eslint-disable-next-line style/max-statements-per-line
  resetTimeSelection(); getSelPicker(); getAllDayData()
}

function onTimeClick(type: string): void {
  // eslint-disable-next-line style/max-statements-per-line
  if (type === 'end' && !time.start) { onNotify('请先选择开始时间', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  time.type = type; getSelPicker()
  // eslint-disable-next-line style/max-statements-per-line
  if (!time.select[0] || time.select[0].length === 0) { onNotify('当前无可选择的时间', 'danger'); return }
  if (type === 'end' && time.start) {
    time.select[0] = time.select[0].filter((t: any) => (typeof t === 'object' ? t.value : t) > time.start)
    // eslint-disable-next-line style/max-statements-per-line
    if (!time.select[0] || time.select[0].length === 0) { onNotify('当前无可选择的结束时间', 'danger'); return }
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

function onSubmit(): void {
  // ... 保持原有的校验逻辑不变（省略重复代码）
  // 注意：确保所有校验使用的变量都存在
  if (!time.start) {
    onNotify('请选择预约开始时间', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (!time.end) {
    onNotify('请选择预约结束时间', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (!timeIsNotGreaterThan(time.start, time.end)) {
    onNotify('预约开始时间不能大于等于预约结束时间', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (!isTimeDifferenceValid(time.start, time.end)) {
    onNotify('使用设备至少三十分钟且不超过十二小时', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (!form.name) {
    onNotify('请输入预约人姓名', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (!form.phone) {
    onNotify('请输入预约人电话', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (!/^1[3-9]\d{9}$/.test(form.phone)) {
    onNotify('请输入正确的电话号码', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (!form.description) {
    onNotify('请输入用途说明', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (form.group === '') {
    onNotify('请选择团队', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if (group.currCode !== 'xn' && group.currCode !== 'xw' && form.teacher === '') {
    onNotify('请选择导师', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }
  if ((group.currCode === 'xn' || group.currCode === 'xw') && form.school === '') {
    onNotify('请填写所在学院', 'danger')
    zPagingRef.value?.scrollToBottom()
    return
  }

  const currDate = choose.list[choose.currIndex]
  const pushData = {
    deviceId: instrumentId.value,
    projectMentorDictDetId: form.teacher,
    projectMentorDictDetName: teacher.currName || form.school,
    projectMentorDictId: form.group,
    projectMentorDictName: group.currName,
    projectMentorRemark: form.info,
    reserveDate: choose.isMore ? choose.moreDate : `${currDate.year}-${currDate.date}`,
    reserveEndTime: `${time.end}:00`,
    reservePurpose: form.description,
    reserveStartTime: `${time.start}:00`,
    reserveName: form.name,
    reservePhone: form.phone,
  }

  uni.showLoading({ title: '预约中...', mask: true })
  deviceSubmit(pushData).then((resp: any) => {
    if (resp.code === 200) {
      onNotify('预约成功，正在跳转', 'success')
      setTimeout(() => {
        uni.hideLoading()
        redirectTo(`/pages-sub/tab5/reserve/detail?id=${resp.data.instrumentId}`)
      }, 2000)
    } else {
      uni.hideLoading()
    }
  }).catch(() => { uni.hideLoading() })
}

onLoad((options: any) => {
  instrumentId.value = options.instrumentId
  deviceId.value = options.deviceId
  getDeviceDetail()
  getGroup()
})
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#f8f9fb]" :fixed="true" :auto="false" safe-area-inset-bottom
    :refresher-enabled="true" :auto-show-back-to-top="true" :auto-scroll-to-top-when-reload="true" :loading-more-enabled="false"
    :show-refresher-when-reload="true" hide-empty-view @query="queryList"
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="详情" custom-class="bg-tr" left-arrow @click-left="onBack" />
    </template>
    <view v-if="!firstLoaded" class="p-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else>
      <!-- 设备图片 -->
      <view class="h-400rpx w-full overflow-hidden">
        <image class="h-full w-full" :src="deviceInfo.deviceImg" mode="aspectFill" />
      </view>
      <!-- 设备信息卡片 -->
      <view class="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-2 text-32rpx text-[#1a1a1a] font-semibold leading-tight">
          {{ deviceInfo.name }}
        </view>
        <view class="mb-1 flex items-center gap-1 text-26rpx text-[#8c8f96]">
          <text class="i-carbon-code" />
          设备编号：{{ deviceInfo.code }}
        </view>
        <view class="flex items-center gap-1 text-26rpx text-[#8c8f96]">
          <text class="i-carbon-location" />
          {{ deviceInfo.address }}
        </view>
      </view>

      <!-- 收费标准卡片 -->
      <view class="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-2 flex items-center gap-2 text-30rpx text-[#1a1a1a] font-semibold">
          <view class="h-8rpx w-8rpx rounded-full bg-[#0d70f3]" />
          收费标准
        </view>
        <view class="pl-6">
          <MpHtml :content="deviceInfo.price" />
        </view>
      </view>

      <!-- 预约信息卡片 -->
      <view class="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <view class="mb-2 flex items-center gap-2 text-30rpx text-[#1a1a1a] font-semibold">
          <view class="h-8rpx w-8rpx rounded-full bg-[#0d70f3]" />预约信息
        </view>

        <!-- 已预约时间 -->
        <view class="mb-3">
          <view class="mb-2 text-28rpx text-[#4b4b4e] font-medium">
            已预约时间
          </view>
          <view v-if="deviceInfo.reserveTime && deviceInfo.reserveTime.length > 0">
            <view
              v-for="(item, idx) in deviceInfo.reserveTime" :key="idx"
              class="mb-1 flex items-center gap-2 rounded-lg bg-[#fff6f0] px-3 py-2 text-26rpx text-[#e67e22]"
            >
              <view class="h-6rpx w-6rpx rounded-full bg-[#e67e22]" />
              {{ `${item.reserveStartTime} - ${item.reserveEndTime}` }}
            </view>
            <view v-if="choose.moreText" class="mt-2 text-center text-26rpx text-[#0d70f3]" @click="onMoreTextClick">
              查看更多
            </view>
          </view>
          <view v-else class="rounded-lg bg-[#f5f6f8] py-6 text-center text-26rpx text-[#9699a1]">
            当日暂无预约
          </view>
        </view>

        <!-- 选择日期 -->
        <view class="mb-4">
          <view class="mb-3 flex items-center justify-between">
            <view class="text-28rpx text-[#4b4b4e] font-medium">
              选择日期
            </view>
            <view v-if="choose.isMore" class="text-26rpx text-[#0d70f3]">
              {{ choose.moreDate }}
            </view>
          </view>

          <view class="flex gap-2">
            <view
              v-for="(item, index) in choose.list"
              :key="index"
              class="min-h-110rpx flex-1 rounded-xl py-3 text-center" :class="[
                index === choose.currIndex && !choose.isMore
                  ? 'bg-[#0d70f3] text-white shadow-sm'
                  : 'bg-[#f5f6f8] text-[#4b4b4e]',
              ]"
              @click="onDateClick(index, item.date)"
            >
              <view class="text-26rpx leading-tight">
                {{ item.date }}
              </view>
              <view class="mt-1 text-24rpx" :class="index === choose.currIndex && !choose.isMore ? 'text-white/80' : 'text-[#9699a1]'">
                {{ item.day }}
              </view>
            </view>
            <view
              class="min-h-110rpx flex-1 rounded-xl py-3 text-center" :class="[
                choose.isMore ? 'bg-[#0d70f3] text-white shadow-sm' : 'bg-[#f5f6f8] text-[#4b4b4e]',
              ]"
              @click="choose.moreVisible = true"
            >
              <view class="text-26rpx leading-tight">
                更多
              </view>
              <view class="mt-1 text-24rpx" :class="choose.isMore ? 'text-white/80' : 'text-[#9699a1]'">
                日期
              </view>
            </view>
          </view>
        </view>

        <!-- 时间选择 -->
        <view>
          <view class="mb-2 text-28rpx text-[#4b4b4e] font-medium">
            选择时间
          </view>
          <view class="flex gap-3">
            <view class="flex-1">
              <view class="mb-1 text-24rpx text-[#9699a1]">
                开始时间
              </view>
              <view
                class="h-64rpx flex items-center justify-center rounded-xl bg-[#f5f6f8] text-28rpx text-[#4b4b4e]"
                @click="onTimeClick('start')"
              >
                {{ time.start || '请选择' }}
              </view>
            </view>
            <view class="flex items-center justify-center text-28rpx text-[#ccc]">
              →
            </view>
            <view class="flex-1">
              <view class="mb-1 text-24rpx text-[#9699a1]">
                结束时间
              </view>
              <view
                class="h-64rpx flex items-center justify-center rounded-xl text-28rpx"
                :class="time.start ? 'bg-[#f5f6f8] text-[#4b4b4e]' : 'bg-[#f0f0f0] text-[#ccc] cursor-not-allowed'"
                @click="onTimeClick('end')"
              >
                {{ time.end || (time.start ? '请选择' : '请先选开始时间') }}
              </view>
            </view>
          </view>
        </view>
      </view>

      <wd-cell-group border custom-class="m-3 rounded-2xl overflow-hidden bg-white">
        <wd-cell title="姓&#x2003;&#x2003;名">
          <wd-input v-model="form.name" placeholder="请输入预约人姓名" clearable compact />
        </wd-cell>
        <wd-cell title="电&#x2003;&#x2003;话">
          <wd-input v-model="form.phone" placeholder="请输入预约人电话" clearable compact />
        </wd-cell>
        <wd-cell title="团&#x2003;&#x2003;队" is-link @click="group.visible = true">
          <wd-input v-model="group.currName" custom-class="h-50rpx" readonly placeholder="请选择团队" clearable compact />
        </wd-cell>
        <wd-cell v-if="teacher.inputVisible" title="导&#x2003;&#x2003;师" is-link @click="teacher.visible = true">
          <wd-input v-model="teacher.currName" custom-class="h-50rpx" readonly placeholder="请选择导师" clearable compact />
        </wd-cell>
        <wd-cell v-if="schoolInput.visible" title="学&#x2003;&#x2003;院">
          <wd-input v-model="form.school" placeholder="请输入所在学院" clearable compact />
        </wd-cell>
        <wd-cell v-if="schoolInput.visible" title="备&#x2003;注">
          <wd-textarea v-model="form.info" placeholder="请输入备注信息" />
        </wd-cell>
        <wd-cell title="用途说明">
          <wd-textarea v-model="form.description" placeholder="请输入用途说明" />
        </wd-cell>
      </wd-cell-group>
    </view>

    <!-- 底部按钮 -->
    <template #bottom>
      <view class="border-t border-[#eee] bg-white px-4 py-3">
        <wd-button type="primary" round block @click="onSubmit">
          提交预约
        </wd-button>
      </view>
    </template>
  </z-paging>
  <wd-select-picker
    v-model="form.group"
    v-model:visible="group.visible"
    title="请选择团队"
    :columns="group.list"
    type="radio"
    :show-confirm="false"
    @cancel="group.visible = false"
    @confirm="onCurrGroup"
  />
  <wd-select-picker
    v-model="form.teacher"
    v-model:visible="teacher.visible"
    title="请选择导师"
    :columns="teacher.list"
    type="radio"
    :show-confirm="false"
    @cancel="teacher.visible = false"
    @confirm="onCurrTeacher"
  />

  <!-- 时间选择器 -->
  <wd-picker
    :visible="time.selectVisible"
    :columns="time.select"
    :label="time.type === 'start' ? '选择开始时间' : '选择结束时间'"
    @confirm="currTimeSubmit"
    @cancel="currTimeCancel"
  />

  <!-- 日历选择器 -->
  <wd-calendar
    :visible="choose.moreVisible"
    :min-date="choose.minDate"
    :max-date="choose.maxDate"
    @cancel="choose.moreVisible = false"
    @confirm="onConfirmDate"
  />
</template>
