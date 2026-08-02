<script setup lang="ts">
import { LOGIN_PAGE } from '@/app/router/config'

definePage({
  style: {
    navigationBarTitleText: '注册',
  },
})

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const agree = ref(false)

function doRegister() {
  if (!username.value.trim()) {
    uni.showToast({ title: '请输入账号', icon: 'none' })
    return
  }
  if (!password.value.trim()) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }
  if (password.value.length < 6) {
    uni.showToast({ title: '密码至少6位', icon: 'none' })
    return
  }
  if (password.value !== confirmPassword.value) {
    uni.showToast({ title: '两次密码不一致', icon: 'none' })
    return
  }
  if (!agree.value) {
    uni.showToast({ title: '请同意协议', icon: 'none' })
    return
  }

  loading.value = true
  setTimeout(() => {
    loading.value = false
    uni.showToast({ title: '注册成功', icon: 'success' })
    setTimeout(() => uni.navigateTo({ url: LOGIN_PAGE }), 800)
  }, 1200)
}

function goLogin() {
  uni.navigateBack()
}
</script>

<template>
  <view class="min-h-screen bg-[#0b0f1a] pt-safe">
    <view class="m-auto max-w-[480px] px-6 py-8">
      <!-- 头部 -->
      <view class="text-center mt-4 mb-8">
        <view class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
          <text class="text-3xl">✨</text>
        </view>
        <text class="block mt-4 text-xl font-bold text-white">注册</text>
        <text class="block mt-1 text-xs text-gray-400">创建你的账号</text>
      </view>

      <!-- 表单 -->
      <view class="rounded-2xl bg-[#141b2d] border border-white/5 p-5">
        <view class="mb-1.5">
          <text class="text-xs text-gray-400">账号</text>
        </view>
        <view class="rounded-xl bg-[#0f1623] border border-white/5 px-4 py-3 flex items-center gap-3">
          <text class="text-base">👤</text>
          <input
            v-model="username"
            type="text"
            placeholder="请输入账号"
            placeholder-class="text-gray-600"
            class="flex-1 text-sm text-white bg-transparent"
          />
        </view>

        <view class="mt-4 mb-1.5">
          <text class="text-xs text-gray-400">密码</text>
        </view>
        <view class="rounded-xl bg-[#0f1623] border border-white/5 px-4 py-3 flex items-center gap-3">
          <text class="text-base">🔒</text>
          <input
            v-model="password"
            type="password"
            placeholder="至少6位"
            placeholder-class="text-gray-600"
            class="flex-1 text-sm text-white bg-transparent"
          />
        </view>

        <view class="mt-4 mb-1.5">
          <text class="text-xs text-gray-400">确认密码</text>
        </view>
        <view class="rounded-xl bg-[#0f1623] border border-white/5 px-4 py-3 flex items-center gap-3">
          <text class="text-base">🔐</text>
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="再次输入密码"
            placeholder-class="text-gray-600"
            class="flex-1 text-sm text-white bg-transparent"
          />
        </view>

        <!-- 协议 -->
        <view class="mt-4 flex items-start gap-2" @click="agree = !agree">
          <view
            class="w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center mt-0.5"
            :class="agree ? 'bg-emerald-500 border-emerald-500' : 'border-gray-600'"
          >
            <text v-if="agree" class="text-[10px] text-white font-bold">✓</text>
          </view>
          <text class="text-xs text-gray-400">
            已阅读并同意
            <text class="text-emerald-400">《用户协议》</text>
            和
            <text class="text-emerald-400">《隐私政策》</text>
          </text>
        </view>

        <!-- 注册 -->
        <view
          class="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-center text-sm font-semibold text-white active:scale-[0.98] transition-all"
          :class="{ 'opacity-60': loading }"
          @click="!loading && doRegister()"
        >
          <text v-if="loading">注册中...</text>
          <text v-else>注 册</text>
        </view>

        <!-- 登录 -->
        <view class="mt-4 text-center">
          <text class="text-xs text-gray-400">已有账号？</text>
          <text class="text-xs text-emerald-400 font-medium ml-1" @click="goLogin">去登录</text>
        </view>
      </view>
    </view>
  </view>
</template>
