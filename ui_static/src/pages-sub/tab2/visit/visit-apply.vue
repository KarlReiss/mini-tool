<script lang="ts" setup>
import MpHtml from 'mp-html/src/uni-app/components/mp-html/mp-html.vue'
import { parseTime } from '@/app/providers'
import {
  limsAppDictGetDictItemsDictCodeUsingGet,
  limsAppLaboratoryListUsingGet,
  limsAppSafetyNoticeListUsingGet,
  limsAppUserSearchUsingGet,
  limsAppVisitAddUsingPost,
} from '@/app/service'
import type { SafetyNotice } from '@/app/service/types'
import { useUserStore } from '@/app/store'
import { reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'

defineOptions({ name: 'VisitApply' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '来访申请',
  },
})

const signPopupVisible = ref(false)
const {
  onBack, onNotify, redirectTo, navTo,
  openFile, getFileTypeInfo
} = useZPaging()

const form = reactive({
  applicantName: '', phone: '', idType: '', idNumber: '', labId: '', labName: '',
  visitStartTimeValue: new Date().getTime(), visitStartTime: '',
  visitEndTimeValue: new Date().getTime(), visitEndTime: '',
  escort: '', escortId: '', escortName: '', reason: '',
  agreements: {} as Record<string, boolean>, signature: '',
})

const agreementsList = ref<SafetyNotice[]>([])
const articlePopupVisible = ref(false)
const currentArticle = ref<SafetyNotice | any>(null)
const articleKey = ref<number>(0)
function onArticle(item: SafetyNotice | any) {
  // eslint-disable-next-line style/max-statements-per-line
  currentArticle.value = item; articleKey.value++; articlePopupVisible.value = true
  console.log('onArticle', articlePopupVisible.value, item)
}

function onOpen(item: any) {
  openFile(item.url)
}

function getSafetyNoticeList() {
  // eslint-disable-next-line style/max-statements-per-line
  if (!form.labId) { agreementsList.value = []; return }
  limsAppSafetyNoticeListUsingGet({ params: { labId: form.labId } }).then((res: any) => {
    if (res.success && res.data) {
      agreementsList.value = res.data.map((row: any) => {
        return ({
          ...row,
          files: row.filePath?.trim()
            ? row.filePath.split(',').map(url => getFileTypeInfo(url))
            : [],
        })
      })
      // eslint-disable-next-line style/max-statements-per-line
      res.data.forEach((item: SafetyNotice) => { form.agreements[item.id!] = false })
    }
  })
}

const idTypeOptions = ref<{ label: string, value: string }[]>([{ label: '无', value: '' }])
const labOptions = ref<{ label: string, value: string }[]>([])

const idTypePickerVisible = ref(false)
const labPickerVisible = ref(false)
const showStartTime = ref(false)
const showEndTime = ref(false)
const today = new Date()
// today.setHours(0, 0, 0, 0)
const minDate = today.getTime()
const escortKeyword = ref('')
const escortOptions = ref<{ label: string, value: string }[]>([])
const escortPickerVisible = ref(false)

function onIdTypeConfirm({ value }) {
  console.log('onLabConfirm::', value)
  form.idType = value[0]
}

function onLabConfirm({ value }) {
  // eslint-disable-next-line style/max-statements-per-line
  console.log('onLabConfirm::', value); form.labId = value
  form.labName = labOptions.value.find(row => row.value === value)?.label
  getSafetyNoticeList()
}

function onStartConfirm(event: any) {
  console.log('onStartConfirm::', event)
  const today = new Date(event.value)
  form.visitStartTimeValue = today.getTime()
  form.visitStartTime = parseTime(today, '{y}-{m}-{d} {h}:{i}:{s}')
  const end = today.setTime(today.getTime() + (1000 * 60 * 120))
  form.visitEndTimeValue = end
  form.visitEndTime = parseTime(end, '{y}-{m}-{d} {h}:{i}:{s}')
}

function onEndConfirm(event: any) {
  console.log('onEndConfirm::', event)
  const today = new Date(event.value)
  form.visitEndTimeValue = today.getTime()
  form.visitEndTime = parseTime(today, '{y}-{m}-{d} {h}:{i}:{s}')
}

function onEscortConfirm({ value }) {
  console.log('onLabConfirm::', value)
  form.escortId = value
  form.escortName = escortOptions.value.find(row => row.value === value)?.label
}

let searchTimer: ReturnType<typeof setTimeout> | null = null

function getIdTypeList() {
  limsAppDictGetDictItemsDictCodeUsingGet({ params: { dictCode: 'idType' } }).then((res: any) => {
    if (res.success && res.data) {
      // [{ label: '无', value: '' }]
      idTypeOptions.value = [].concat(res.data.map((u: any) => ({ label: u.text, value: u.value })) || [])
      form.idType = idTypeOptions.value[0].value
    }
  }).catch((_err) => {

  })
}

function getLaboratoryList() {
  limsAppLaboratoryListUsingGet({}).then((res: any) => {
    if (res.success && res.data) {
      labOptions.value = res.data.map((u: any) => ({ label: u.name, value: u.id }))
    }
  }).catch((_err) => {

  })
}

function onEscortInput(val: string = '') {
  // eslint-disable-next-line style/max-statements-per-line
  if (searchTimer) { clearTimeout(searchTimer) }
  // if (!val) { escortOptions.value = []; return }
  searchTimer = setTimeout(() => {
    limsAppUserSearchUsingGet({ params: { keyword: val } }).then((res: any) => {
      if (res.success && res.data) {
        escortOptions.value = res.data.map((u: any) => ({ label: u.name, value: u.id }))
      }
    })
  }, 300)
}

function handleSignConfirm(data: { base64: string }) {
  uni.showLoading({ title: '提交中...', mask: true })
  signPopupVisible.value = false
  const payload = {
    applicantName: form.applicantName,
    phone: form.phone,
    idType: form.idType,
    idNumber: form.idNumber,
    labId: form.labId,
    visitStartTime: form.visitStartTime,
    visitEndTime: form.visitEndTime,
    reason: form.reason,
    escortId: form.escortId,
    escortName: form.escortName,
    signature: data.base64,
  }

  limsAppVisitAddUsingPost({ body: payload }).then((resp: any) => {
    if (resp.code === 200) {
      onNotify('申请已提交', 'success')
      // eslint-disable-next-line style/max-statements-per-line
      setTimeout(() => { uni.hideLoading(); redirectTo(`/pages-sub/tab2/visit/visit`) }, 1500)
    }
    else {
      uni.hideLoading()
      onNotify(resp.msg || '提交失败', 'danger')
    }
  }).catch(() => {
    uni.hideLoading()
    onNotify('提交失败', 'danger')
  })
}

function handleSubmit() {
  // eslint-disable-next-line style/max-statements-per-line
  if (!form.applicantName) { onNotify('请输入申请人姓名', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  if (!form.phone) { onNotify('请输入手机号', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  if (!/^1[3-9]\d{9}$/.test(form.phone)) { onNotify('请输入正确的手机号', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  if (!form.idType) { onNotify('请选择证件类型', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  if (!form.idNumber) { onNotify('请输入证件号', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  if (!form.labId) { onNotify('请选择进入区域', 'danger'); return }
  // eslint-disable-next-line style/max-statements-per-line
  if (!form.reason) { onNotify('请输入来访事由', 'danger'); return }

  const allAgreed = agreementsList.value.every(item => form.agreements[item.id!])
  if (!allAgreed) {
    onNotify('请阅读并同意所有文件', 'danger')
    return
  }

  signPopupVisible.value = true
}

const userStore = useUserStore()
const { userInfo } = storeToRefs(userStore)

function init() {
  // eslint-disable-next-line style/max-statements-per-line
  getIdTypeList(); getLaboratoryList()
  // eslint-disable-next-line style/max-statements-per-line
  getSafetyNoticeList(); onEscortInput()

  form.applicantName = userInfo.value?.realname || ''
  form.phone = userInfo.value?.telephone || ''
  const today = new Date()
  form.visitStartTimeValue = today.getTime()
  form.visitStartTime = parseTime(today, '{y}-{m}-{d} {h}:{i}:{s}')
  const end = today.setTime(today.getTime() + (1000 * 60 * 120))
  form.visitEndTimeValue = end
  form.visitEndTime = parseTime(end, '{y}-{m}-{d} {h}:{i}:{s}')
}

if (typeof onShow == 'function') {
  onShow(() => {
    init()
  })
}
else {
  init()
}
</script>

<template>
  <z-paging
    ref="zPagingRef" class="min-h-screen" paging-class="bg-[#F0F4F9]" :fixed="true" :auto="false" safe-area-inset-bottom
    :refresher-enabled="false" :loading-more-enabled="false" :show-refresher-when-reload="false" :auto-clean-list-when-reload="false"
    hide-empty-view
  >
    <template #top>
      <wd-navbar safe-area-inset-top title="来访申请" left-arrow @click-left="onBack" />
    </template>
    <view class="min-h-full bg-[#F7F8FA]">
      <view class="p-4">
        <view class="rounded-16rpx bg-white p-4 shadow-sm">
          <wd-cell-group border :title-width="110" asterisk-position="end">
            <wd-cell v-model="form.applicantName" title="申请人" required>
              <wd-input v-model="form.applicantName" placeholder="请输入姓名" align-right clearable />
            </wd-cell>
            <wd-cell v-model="form.phone" title="手机号" required>
              <wd-input v-model="form.phone" type="tel" placeholder="请输入手机号" align-right clearable />
            </wd-cell>
            <wd-cell
              title="证件类型" is-link
              :value="idTypeOptions.find(o => o.value === form.idType)?.label || ''"
              placeholder="请选择证件类型" required
              @click="idTypePickerVisible = true"
            />
            <wd-picker
              v-model:visible="idTypePickerVisible" :z-index="99999"
              :columns="[idTypeOptions]" label="请选择证件类型"
              @confirm="onIdTypeConfirm"
            />
            <wd-cell v-model="form.idNumber" title="证件号" required clearable>
              <wd-input v-model="form.idNumber" type="idcard" placeholder="请输入证件号" align-right clearable />
            </wd-cell>
            <wd-cell title="进入区域" is-link required placeholder="请选择进入区域" :value="form.labName" @click="labPickerVisible = true" />
            <wd-select-picker
              v-model="form.labName" v-model:visible="labPickerVisible" :z-index="99999"
              filterable type="radio" :columns="labOptions" @confirm="onLabConfirm"
            />
            <wd-cell :value="form.visitStartTime" title="来访开始时间" placeholder="请选择" required is-link @click="showStartTime = true" />
            <wd-datetime-picker
              v-model="form.visitStartTimeValue" v-model:visible="showStartTime" :z-index="99999"
              type="datetime" label="来访开始时间" :min-date="minDate" @confirm="onStartConfirm"
            />
            <wd-cell :value="form.visitEndTime" title="来访结束时间" required is-link placeholder="请选择" @click="showEndTime = true" />
            <wd-datetime-picker
              v-model="form.visitEndTimeValue" v-model:visible="showEndTime" :z-index="99999"
              type="datetime" label="来访结束时间" :min-date="minDate" @confirm="onEndConfirm"
            />
            <wd-cell title="陪同人" is-link placeholder="请选择陪同人" :value="form.escortName" @click="escortPickerVisible = true" />
            <wd-select-picker
              v-model="form.escortName" v-model:visible="escortPickerVisible" :z-index="99999"
              filterable type="radio" :columns="escortOptions" @confirm="onEscortConfirm"
            />
            <!-- <wd-picker v-model:visible="escortPickerVisible" :columns="[escortOptions]" label="请选择陪同人" @confirm="onEscortConfirm" /> -->
            <wd-cell title="来访事由" required>
              <wd-textarea v-model="form.reason" placeholder="请输入来访事由" clear-trigger="focus" :maxlength="200" clearable show-word-limit />
            </wd-cell>
          </wd-cell-group>
        </view>

        <view v-if="agreementsList && agreementsList.length > 0" class="mb-4 bg-white p-4">
          <text class="mb-3 block text-gray-800 font-semibold">阅读并同意以下文件</text>
          <view class="space-y-2">
            <view v-for="item in agreementsList" :key="item.id" class="flex items-center rounded-xl bg-gray-50 p-2">
              <view class="line-clamp-1 flex flex-1 cursor-pointer items-center" @click="form.agreements[item.id!] = !form.agreements[item.id!]">
                <wd-checkbox v-model="form.agreements[item.id!]" custom-class="mr-3" style="pointer-events: none;" />
                <text class="text-sm text-gray-700">{{ item.title }}</text>
              </view>
              <wd-text type="primary" class="ml-2 text-sm" text="查看详情" @click="onArticle(item)" />
            </view>
          </view>
        </view>
      </view>
    </view>

    <wd-popup v-model="articlePopupVisible" position="bottom" custom-style="height: 70vh; border-radius: 24rpx 24rpx 0 0;">
      <view class="h-full flex flex-col">
        <view class="w-[calc(100%-16rpx)] flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <text class="text-32rpx text-gray-900 font-bold">{{ currentArticle?.title }}</text>
          <wd-icon name="close" size="24" @click="articlePopupVisible = false" />
        </view>
        <scroll-view scroll-y>
          <view class="flex-1 p-4" v-if="articlePopupVisible">
            <mp-html :key="articleKey" :content="currentArticle?.content || ''" />
            <view class="space-y-2">
              <view v-for="item in currentArticle?.files" :key="item.id" class="flex items-start justify-between rounded-xl bg-gray-50 p-2">
                <view class="flex flex-1 cursor-pointer items-center"><text class="text-sm text-gray-700">{{ item.name }}</text></view>
                <wd-text type="primary" class="ml-2 text-sm" text="查看" @click="onOpen(item)" />
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </wd-popup>

    <cus-sign title="签字" :visible="signPopupVisible" @confirm="handleSignConfirm" @close="signPopupVisible = false" />
    <template #bottom>
      <view v-show="!signPopupVisible && !idTypePickerVisible && !labPickerVisible && !showStartTime && !showEndTime && !escortPickerVisible" class="bg-white px-3 py-2">
        <wd-button round type="primary" block size="large" @click="handleSubmit">
          <text class="i-fa-paper-plane mr-2" />提交申请
        </wd-button>
      </view>
    </template>
  </z-paging>
</template>

<style lang="scss" scoped>
::v-deep .wd-input {
  padding: 0 24rpx;
}
::v-deep .wd-textarea {
  padding: 0 24rpx;
}
::v-deep .wd-input__inner {
  height: 40rpx;
  min-height: 40rpx;
}
// ::v-deep .wd-cell__required, ::v-deep .wd-cell__title, ::v-deep .wd-cell__placeholder { line-height: 36px; }
</style>
