<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useUserStore } from '@/app/store'
import { storeToRefs } from 'pinia'
import { uploadFileUrl, useUpload } from '@/app/providers/uploadFile'
import { limsAppUserEditRealnameUsingPost } from '@/app/service'

defineOptions({ name: 'ProfileEdit' })

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '编辑资料',
  },
})

const { onBack, onNotify, staticFileUrl, onlineFileUrl } = useZPaging()
const userStore = useUserStore()
const { userInfo } = storeToRefs(userStore)

const avatarUrl = ref(userInfo.value?.avatar || '')
const realname = ref(userInfo.value?.realname || '')
const gender = ref(userInfo.value?.sex ?? '')
const saving = ref(false)

const genderOptions = [
  { label: '男', value: '0' },
  { label: '女', value: '1' },
]

const canSave = computed(() => {
  return realname.value.trim().length > 0
})

const { loading: uploading, run: uploadRun } = useUpload<string>(
  uploadFileUrl.USER_AVATAR, 'file', {},
  {
    maxSize: 5, sourceType: ['album'],
    onSuccess: (res) => {
      const url = res?.data?.message || res?.message || res?.data || ''
      if (url) {
        avatarUrl.value = url
        onNotify('头像上传成功', 'success')
      }
    },
    onError: () => {
      onNotify('头像上传失败', 'danger')
    },
  },
)

// eslint-disable-next-line style/max-statements-per-line
function pickAvatar() { uploadRun() }

async function handleSave() {
  if (!canSave.value) {
    onNotify('请输入姓名', 'warning')
    return
  }
  saving.value = true
  try {
    const body = {
      avatar: avatarUrl.value,
      realname: realname.value.trim(),
      // gender: gender.value,
    }
    const res = await limsAppUserEditRealnameUsingPost({ body }) as any
    if (res.code === 200) {
      userStore.setUserInfo({ ...userInfo.value, ...body })
      onNotify('保存成功', 'success')
      setTimeout(() => onBack(), 1000)
    }
    else {
      onNotify(res.msg || '保存失败', 'danger')
    }
  }
  catch {
    onNotify('保存失败', 'danger')
  }
  finally {
    saving.value = false
  }
}

const avatarIcon = computed(()=>{
  const url = avatarUrl.value
  return url ? url.indexOf('http') < 0 ? onlineFileUrl + url : url : `${staticFileUrl}imgs/default_head.png`
})
</script>

<template>
  <view class="min-h-screen bg-[#F0F4F9]">
    <wd-navbar safe-area-inset-top title="编辑资料" left-arrow @click-left="onBack" />

    <view class="p-4">
      <!-- 头像 -->
      <view class="mb-4 rounded-xl bg-white p-6 text-center">
        <text class="mb-4 block text-sm text-gray-500">点击头像更换</text>
        <view class="relative mx-auto" @click="pickAvatar">
          <view class="mx-auto h-36 w-36 overflow-hidden border-4 border-white border-solid rounded-full shadow-[0_2px_12px_rgba(9,87,222,0.15)]">
            <image
              v-if="avatarIcon"
              :src="avatarIcon"
              mode="aspectFill"
              class="h-full w-full"
            />
            <view v-else class="avatar-ring h-full w-full">
              <view class="avatar-circle">
                <text class="i-fa-user text-2xl text-white" />
              </view>
            </view>
          </view>
          <view v-if="uploading" class="mx-auto mt-2 flex items-center justify-center gap-1">
            <text class="i-fa-spinner animate-spin text-[#165DFF]" />
            <text class="text-xs text-primary">上传中...</text>
          </view>
          <view v-else class="mx-auto mt-2 flex items-center justify-center gap-1">
            <text class="i-fa-camera text-xs text-gray-400" />
            <text class="text-xs text-gray-400">更换头像</text>
          </view>
        </view>
      </view>

      <!-- 昵称 -->
      <view class="mb-4 rounded-xl bg-white p-4">
        <text class="mb-2 block text-sm text-gray-500 font-medium">姓名</text>
        <input
          v-model="realname"
          class="w-full rounded-lg bg-gray-50 p-3 text-base text-gray-800"
          placeholder="请输入姓名"
          maxlength="20"
        >
      </view>

      <!-- 性别 -->
      <!-- <view class="mb-4 rounded-xl bg-white p-4">
        <text class="mb-3 block text-sm text-gray-500 font-medium">性别</text>
        <view class="flex gap-3">
          <view
            v-for="opt in genderOptions"
            :key="opt.value"
            class="flex-1 rounded-lg py-3 text-center"
            :class="gender === opt.value ? 'bg-[#165DFF] text-white' : 'bg-gray-50 text-gray-600'"
            @click="gender = opt.value"
          >
            <text :class="gender === opt.value ? 'i-fa-check-circle mr-1' : ''" />
            {{ opt.label }}
          </view>
        </view>
      </view> -->

      <!-- 保存 -->
      <wd-button
        round
        type="primary"
        block
        :loading="saving"
        :disabled="!canSave"
        @click="handleSave"
      >
        保存
      </wd-button>
    </view>
  </view>
</template>
<style lang="scss" scoped>
.avatar-ring {
  width: 144rpx;
  height: 144rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #0957de, #0fc6c2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .avatar-circle {
    width: 132rpx;
    height: 132rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>