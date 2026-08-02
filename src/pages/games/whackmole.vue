<script lang="ts" setup>
import { ref, onUnmounted, nextTick } from 'vue'

defineOptions({ name: 'WhackMole' })
definePage({ type: 'page', style: { navigationBarTitleText: '打地鼠' } })

const HOLES = 9
const moles = ref<boolean[]>(Array(HOLES).fill(false))
const moleKeys = ref<number[]>(Array(HOLES).fill(0))
const hitFx = ref<boolean[]>(Array(HOLES).fill(false))
const score = ref(0)
const timeLeft = ref(30)
const isPlaying = ref(false)
const bestScore = ref(0)
const combo = ref(0)
const maxCombo = ref(0)
const scoreFx = ref<{ id: number; val: number; idx: number }[]>([])
let fxId = 0

let moleTimer: ReturnType<typeof setInterval> | null = null
let gameTimer: ReturnType<typeof setInterval> | null = null

const BEST_KEY = 'whackmole_best'
bestScore.value = parseInt(uni.getStorageSync(BEST_KEY) as string) || 0

function startGame() {
  score.value = 0
  combo.value = 0
  maxCombo.value = 0
  timeLeft.value = 30
  isPlaying.value = true
  moles.value = Array(HOLES).fill(false)
  moleKeys.value = Array(HOLES).fill(0)
  scoreFx.value = []

  // 地鼠出现
  moleTimer = setInterval(() => {
    const idx = Math.floor(Math.random() * HOLES)
    if (!moles.value[idx]) {
      moles.value[idx] = true
      moleKeys.value[idx]++
      setTimeout(() => {
        if (moles.value[idx]) {
          moles.value[idx] = false
          combo.value = 0
        }
      }, 800 + Math.random() * 400)
    }
  }, 700)

  // 倒计时
  gameTimer = setInterval(() => {
    timeLeft.value--
    if (timeLeft.value <= 0) endGame()
  }, 1000)
}

function endGame() {
  isPlaying.value = false
  if (moleTimer) { clearInterval(moleTimer); moleTimer = null }
  if (gameTimer) { clearInterval(gameTimer); gameTimer = null }
  moles.value = Array(HOLES).fill(false)

  if (score.value > bestScore.value) {
    bestScore.value = score.value
    uni.setStorageSync(BEST_KEY, String(bestScore.value))
  }
}

function whack(idx: number) {
  if (!isPlaying.value) return
  if (moles.value[idx]) {
    moles.value[idx] = false
    combo.value++
    if (combo.value > maxCombo.value) maxCombo.value = combo.value
    const bonus = Math.floor(combo.value / 3) * 5
    const gained = 10 + bonus
    score.value += gained
    // 击中特效
    hitFx.value[idx] = true
    setTimeout(() => { hitFx.value[idx] = false }, 300)
    // 飘分
    const id = ++fxId
    scoreFx.value.push({ id, val: gained, idx })
    setTimeout(() => {
      scoreFx.value = scoreFx.value.filter(f => f.id !== id)
    }, 800)
  } else {
    combo.value = 0
    score.value = Math.max(0, score.value - 5)
    // 误点震动提示
    const el = document.querySelectorAll('.whack-hole')[idx] as HTMLElement | undefined
    if (el) {
      el.classList.remove('animate-shake')
      void el.offsetWidth
      el.classList.add('animate-shake')
    }
  }
}

onUnmounted(() => {
  if (moleTimer) clearInterval(moleTimer)
  if (gameTimer) clearInterval(gameTimer)
})
</script>

<template>
  <view class="min-h-screen bg-gradient-to-br from-yellow-200 via-amber-100 to-teal-100 pt-safe">
    <!-- 装饰云朵 -->
    <view class="pointer-events-none absolute inset-0 overflow-hidden">
      <view class="absolute top-10 left-8 text-5xl opacity-20 animate-float">☁️</view>
      <view class="absolute top-24 right-12 text-4xl opacity-20 animate-float delay-3">☁️</view>
      <view class="absolute top-52 left-1/3 text-3xl opacity-10 animate-float delay-5">☁️</view>
    </view>

    <view class="relative m-auto max-w-[480px] p-4">
      <!-- 状态栏 -->
      <view class="mb-4 rounded-2xl bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-white/50 animate-fade-in-up">
        <view class="flex items-center justify-between">
          <view class="text-center">
            <text class="text-xs text-gray-400 block">🏆 分数</text>
            <text class="text-2xl font-black text-orange-500 animate-number-pop" :key="score">{{ score }}</text>
          </view>
          <view class="text-center relative">
            <text class="text-xs text-gray-400 block">🔥 连击</text>
            <text
              class="text-2xl font-black transition-all"
              :class="combo >= 5 ? 'text-red-500 animate-glow scale-110' : combo >= 3 ? 'text-orange-500' : 'text-red-400'"
              :key="combo"
            >×{{ combo }}</text>
            <view v-if="combo >= 3" class="absolute -top-1 -right-1 text-yellow-500 animate-sparkle">✨</view>
          </view>
          <view class="text-center">
            <text class="text-xs text-gray-400 block">👑 最高分</text>
            <text class="text-2xl font-black text-yellow-600">{{ bestScore }}</text>
          </view>
          <view class="text-center">
            <text class="text-xs text-gray-400 block">⏱ 剩余</text>
            <text
              class="text-2xl font-black transition-all"
              :class="timeLeft <= 5 ? 'text-red-500 animate-breathe' : 'text-emerald-500'"
            >{{ timeLeft }}s</text>
          </view>
        </view>
      </view>

      <!-- 开始/结束 -->
      <view v-if="!isPlaying" class="mb-4 animate-slide-in-bottom">
        <view v-if="score > 0" class="rounded-2xl bg-white/90 backdrop-blur-sm p-6 text-center mb-4 shadow-xl border border-orange-100">
          <view class="relative inline-block">
            <text class="text-6xl animate-win-burst inline-block">🎉</text>
            <view class="absolute -top-2 -right-2 text-2xl animate-sparkle">✨</view>
            <view class="absolute -bottom-1 -left-2 text-xl animate-sparkle delay-2">⭐</view>
          </view>
          <text class="block text-xl font-black text-orange-500 mt-3">游戏结束！</text>
          <text class="block text-sm text-gray-500 mt-2">
            最终得分: <text class="font-bold text-orange-600 text-lg">{{ score }}</text>
            · 最高连击: <text class="font-bold text-red-500">×{{ maxCombo }}</text>
          </text>
          <view v-if="score >= bestScore && score > 0" class="mt-2 inline-block rounded-full bg-yellow-100 px-4 py-1 text-xs font-bold text-yellow-700 animate-bounce-in">
            🏆 新纪录！
          </view>
        </view>
        <view
          class="press-3d rounded-2xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 py-4 text-center text-white font-black text-lg shadow-lg shadow-orange-500/30"
          @click="startGame"
        >
          <view class="flex items-center justify-center gap-2">
            <text class="animate-breathe">🎮</text>
            <text>{{ score > 0 ? '再来一局' : '开始游戏' }}</text>
            <text class="animate-breathe">🔨</text>
          </view>
        </view>
      </view>

      <!-- 地鼠洞 -->
      <view class="relative rounded-3xl bg-gradient-to-b from-lime-300 via-green-400 to-green-600 p-5 shadow-2xl border-4 border-green-700/50">
        <!-- 草地装饰 -->
        <view class="pointer-events-none absolute -top-3 left-4 text-2xl">🌱</view>
        <view class="pointer-events-none absolute -top-2 left-1/2 text-xl">🌿</view>
        <view class="pointer-events-none absolute -top-4 right-6 text-2xl">🌱</view>
        <view class="pointer-events-none absolute -bottom-2 left-10 text-lg">🌿</view>
        <view class="pointer-events-none absolute -bottom-3 right-14 text-xl">🌱</view>

        <view class="grid grid-cols-3 gap-4">
          <view
            v-for="(mole, i) in moles"
            :key="i"
            class="whack-hole aspect-square flex items-end justify-center rounded-full bg-gradient-to-b from-amber-800 via-amber-900 to-stone-900 shadow-[inset_0_8px_20px_rgba(0,0,0,0.6)] relative overflow-hidden press-lift"
            @click="whack(i)"
          >
            <!-- 洞内阴影 -->
            <view class="absolute inset-3 rounded-full bg-gradient-to-b from-black/60 via-black/40 to-transparent" />

            <!-- 击中星花特效 -->
            <view
              v-if="hitFx[i]"
              class="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
            >
              <text class="text-5xl animate-win-burst">💥</text>
            </view>

            <!-- 飘分 -->
            <view
              v-for="fx in scoreFx.filter(f => f.idx === i)"
              :key="fx.id"
              class="absolute top-0 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
            >
              <text class="text-xl font-black text-yellow-300 drop-shadow-lg animate-float-up">+{{ fx.val }}</text>
            </view>

            <!-- 地鼠 -->
            <view
              v-if="mole"
              :key="moleKeys[i]"
              class="absolute bottom-2 left-1/2 -translate-x-1/2 w-[78%] h-[78%] flex items-end justify-center z-10 animate-mole-pop"
            >
              <view class="relative w-full h-full">
                <!-- 地鼠身体 -->
                <view class="absolute bottom-0 left-1/2 -translate-x-1/2 w-[85%] h-[92%] rounded-t-[50%] bg-gradient-to-b from-amber-500 via-amber-600 to-amber-700 shadow-lg">
                  <!-- 脸 -->
                  <view class="absolute top-[15%] left-1/2 -translate-x-1/2 w-[78%] h-[55%] rounded-[50%] bg-gradient-to-b from-amber-200 to-amber-300">
                    <!-- 眼睛 -->
                    <view class="absolute top-[22%] left-[22%] w-3 h-3 bg-stone-900 rounded-full">
                      <view class="absolute top-0.5 left-0.5 w-1 h-1 bg-white rounded-full" />
                    </view>
                    <view class="absolute top-[22%] right-[22%] w-3 h-3 bg-stone-900 rounded-full">
                      <view class="absolute top-0.5 left-0.5 w-1 h-1 bg-white rounded-full" />
                    </view>
                    <!-- 鼻子 -->
                    <view class="absolute top-[52%] left-1/2 -translate-x-1/2 w-3 h-2 bg-pink-500 rounded-full" />
                    <!-- 嘴巴 -->
                    <view class="absolute top-[70%] left-1/2 -translate-x-1/2 w-4 h-2 border-b-2 border-stone-700 rounded-b-full" />
                    <!-- 腮红 -->
                    <view class="absolute top-[55%] left-[5%] w-2.5 h-1.5 bg-pink-300/60 rounded-full" />
                    <view class="absolute top-[55%] right-[5%] w-2.5 h-1.5 bg-pink-300/60 rounded-full" />
                  </view>
                  <!-- 耳朵 -->
                  <view class="absolute top-[8%] left-[8%] w-3 h-4 rounded-t-full bg-amber-700" />
                  <view class="absolute top-[8%] right-[8%] w-3 h-4 rounded-t-full bg-amber-700" />
                </view>
              </view>
            </view>

            <!-- 洞口前景遮罩 -->
            <view class="absolute bottom-0 left-0 right-0 h-[22%] rounded-b-full bg-gradient-to-t from-amber-900 via-amber-800/90 to-transparent z-[5]" />
          </view>
        </view>
      </view>

      <view class="mt-4 rounded-xl bg-white/60 backdrop-blur-sm p-3 text-center text-xs text-gray-600 shadow-sm border border-white/50 animate-fade-in-up delay-5">
        💡 点击地鼠得 <text class="font-bold text-orange-500">10 分</text>，连击每 3 次额外 <text class="font-bold text-red-500">+5 分</text>，误点 <text class="font-bold text-gray-500">扣 5 分</text>
      </view>
    </view>

    <style>
      @keyframes float-up {
        0% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -60px) scale(1.4); }
      }
      .animate-float-up { animation: float-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    </style>
  </view>
</template>
