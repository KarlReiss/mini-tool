<script setup lang="ts">
import { useTokenStore } from '@/app/store/token'

defineOptions({ name: 'Login' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '登录',
  },
})

const tokenStore = useTokenStore()
const username = ref('菲鸽')
const password = ref('123456')
const loading = ref(false)
const rememberMe = ref(true)

async function doLogin() {
  if (!username.value.trim()) {
    uni.showToast({ title: '请输入账号', icon: 'none' })
    return
  }
  if (!password.value.trim()) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }

  loading.value = true
  try {
    await tokenStore.login({
      username: username.value.trim(),
      password: password.value.trim(),
    })
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 800)
  }
  catch (error) {
    uni.showToast({ title: '登录失败，请重试', icon: 'none' })
  }
  finally {
    loading.value = false
  }
}

function goRegister() {
  uni.navigateTo({ url: '/pages/auth/register' })
}

function useWxLogin() {
  uni.showToast({ title: '微信登录开发中', icon: 'none' })
}
</script>

<template>
  <view class="min-h-screen bg-[#0b0f1a] pt-safe">
    <view class="m-auto max-w-[480px] px-6 py-8">
      <!-- Logo -->
      <view class="text-center mt-6 mb-8">
        <view class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
          <text class="text-3xl">🚀</text>
        </view>
        <text class="block mt-4 text-xl font-bold text-white">超级助手</text>
        <text class="block mt-1 text-xs text-gray-400">高效生活每一天</text>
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
            placeholder="请输入密码"
            placeholder-class="text-gray-600"
            class="flex-1 text-sm text-white bg-transparent"
          />
        </view>

        <!-- 记住我 -->
        <view class="mt-4 flex items-center justify-between">
          <view class="flex items-center gap-2" @click="rememberMe = !rememberMe">
            <view
              class="w-4 h-4 rounded border flex items-center justify-center"
              :class="rememberMe ? 'bg-blue-500 border-blue-500' : 'border-gray-600'"
            >
              <text v-if="rememberMe" class="text-[10px] text-white font-bold">✓</text>
            </view>
            <text class="text-xs text-gray-400">记住我</text>
          </view>
          <text class="text-xs text-blue-400">忘记密码？</text>
        </view>

        <!-- 登录 -->
        <view
          class="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-center text-sm font-semibold text-white active:scale-[0.98] transition-all"
          :class="{ 'opacity-60': loading }"
          @click="!loading && doLogin()"
        >
          <text v-if="loading">登录中...</text>
          <text v-else>登 录</text>
        </view>

        <!-- 微信登录 -->
        <view
          class="mt-4 w-full py-3 rounded-xl bg-[#07c160] text-center text-sm font-semibold text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          @click="useWxLogin"
        >
          <text class="text-base">💬</text>
          <text>微信登录</text>
        </view>

        <!-- 注册 -->
        <view class="mt-4 text-center">
          <text class="text-xs text-gray-400">还没有账号？</text>
          <text class="text-xs text-blue-400 font-medium ml-1" @click="goRegister">立即注册</text>
        </view>
      </view>

      <!-- 底部 -->
      <view class="mt-8 text-center">
        <text class="text-[11px] text-gray-600">登录即同意《用户协议》和《隐私政策》</text>
        <view class="mt-2">
          <text class="text-[10px] text-gray-700">演示账号：菲鸽 / 123456</text>
        </view>
      </view>
    </view>
  </view>
</template>
