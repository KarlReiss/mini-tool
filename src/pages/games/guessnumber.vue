<script lang="ts" setup>
import { ref, computed, nextTick, watch } from 'vue'

defineOptions({ name: 'GuessNumber' })
definePage({ type: 'page', style: { navigationBarTitleText: '猜数字' } })

const maxRange = ref(100)
const target = ref(0)
const guess = ref('')
const attempts = ref(0)
const hints = ref<{ id: number; text: string; type: 'high' | 'low' | 'correct' }[]>([])
const gameOver = ref(false)
const gameStarted = ref(false)
const difficulty = ref<'easy' | 'normal' | 'hard'>('normal')
const confettiShow = ref(false)
let hintId = 0

const rangeMap = { easy: 50, normal: 100, hard: 500 }
const attemptMap = { easy: 10, normal: 7, hard: 10 }

const maxAttempts = computed(() => attemptMap[difficulty.value])

const rangePercent = computed(() => {
  if (!gameStarted.value || hints.value.length === 0) return 50
  // 根据提示动态展示当前猜测范围（视觉化）
  let lo = 1
  let hi = maxRange.value
  for (const h of hints.value) {
    const m = h.text.match(/(\d+)/)
    if (!m) continue
    const n = parseInt(m[1])
    if (h.type === 'low') lo = Math.max(lo, n + 1)
    else if (h.type === 'high') hi = Math.min(hi, n - 1)
  }
  return ((lo + hi) / 2 - 1) / (maxRange.value - 1) * 100
})

function startGame() {
  maxRange.value = rangeMap[difficulty.value]
  target.value = Math.floor(Math.random() * maxRange.value) + 1
  attempts.value = 0
  hints.value = []
  guess.value = ''
  gameOver.value = false
  gameStarted.value = true
  confettiShow.value = false
}

function makeGuess() {
  if (gameOver.value) return
  const num = parseInt(guess.value)
  if (isNaN(num) || num < 1 || num > maxRange.value) {
    uni.showToast({ title: `请输入 1-${maxRange.value} 的数字`, icon: 'none' })
    return
  }

  attempts.value++
  const id = ++hintId

  if (num === target.value) {
    hints.value.unshift({ id, text: `🎉 ${num} 猜对了！`, type: 'correct' })
    gameOver.value = true
    confettiShow.value = true
    setTimeout(() => { confettiShow.value = false }, 3000)
    saveScore(true)
  } else if (num < target.value) {
    hints.value.unshift({ id, text: `📈 ${num} 太小了，往上猜！`, type: 'low' })
  } else {
    hints.value.unshift({ id, text: `📉 ${num} 太大了，往下猜！`, type: 'high' })
  }

  if (attempts.value >= maxAttempts.value && !gameOver.value) {
    hints.value.unshift({ id: ++hintId, text: `💀 游戏结束！答案是 ${target.value}`, type: 'correct' })
    gameOver.value = true
    saveScore(false)
  }

  guess.value = ''
}

function changeDifficulty(d: 'easy' | 'normal' | 'hard') {
  difficulty.value = d
  gameStarted.value = false
  gameOver.value = false
  hints.value = []
  attempts.value = 0
}

// 排行榜
const LEADERBOARD_KEY = 'guessnumber_leaderboard'

function saveScore(win: boolean) {
  if (!win) return
  const scores = getLeaderboard()
  scores.push({
    attempts: attempts.value,
    difficulty: difficulty.value,
    date: new Date().toLocaleDateString('zh-CN'),
  })
  scores.sort((a, b) => {
    if (a.difficulty !== b.difficulty) {
      const order = { hard: 0, normal: 1, easy: 2 }
      return order[a.difficulty as keyof typeof order] - order[b.difficulty as keyof typeof order]
    }
    return a.attempts - b.attempts
  })
  uni.setStorageSync(LEADERBOARD_KEY, JSON.stringify(scores.slice(0, 10)))
  leaderboard.value = getLeaderboard()
}

function getLeaderboard() {
  try { return JSON.parse(uni.getStorageSync(LEADERBOARD_KEY) as string || '[]') } catch { return [] }
}

const leaderboard = ref(getLeaderboard())
const diffLabels = { easy: '简单(1-50)', normal: '普通(1-100)', hard: '困难(1-500)' }
const diffColors = {
  easy: 'from-emerald-400 to-green-500',
  normal: 'from-blue-400 to-cyan-500',
  hard: 'from-rose-500 to-red-600',
}
const diffEmoji = { easy: '🌱', normal: '⚡', hard: '🔥' }
</script>

<template>
  <view class="min-h-screen bg-gradient-to-br from-rose-100 via-pink-50 to-purple-100 pt-safe relative overflow-hidden">
    <!-- 装饰气球 -->
    <view class="pointer-events-none absolute inset-0 overflow-hidden">
      <view class="absolute top-8 left-6 text-4xl opacity-20 animate-float">🎈</view>
      <view class="absolute top-32 right-8 text-3xl opacity-20 animate-float delay-2">🎯</view>
      <view class="absolute top-60 left-10 text-3xl opacity-15 animate-float delay-4">💡</view>
      <view class="absolute bottom-40 right-12 text-4xl opacity-15 animate-float delay-3">🎪</view>
    </view>

    <!-- 彩带特效 -->
    <view v-if="confettiShow" class="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <view
        v-for="i in 30"
        :key="i"
        class="absolute w-3 h-4 rounded-sm"
        :class="[
          ['bg-rose-400', 'bg-amber-400', 'bg-emerald-400', 'bg-sky-400', 'bg-purple-400', 'bg-pink-400'][i % 6],
        ]"
        :style="{
          left: (i * 3.3) + '%',
          top: '-20px',
          animation: `confetti-piece 2.4s ease-in ${i * 0.05}s forwards`,
          '--tx': ((i % 10 - 5) * 40) + 'px',
          '--tr': ((i % 4) * 180) + 'deg',
        }"
      />
    </view>

    <view class="relative m-auto max-w-[480px] p-4">
      <!-- 难度选择 -->
      <view v-if="!gameStarted" class="space-y-4">
        <view class="rounded-3xl bg-white/80 backdrop-blur-sm p-8 shadow-xl border border-white/60 text-center animate-fade-in-up">
          <view class="relative inline-block">
            <text class="text-7xl animate-breathe inline-block">🎯</text>
            <view class="absolute -top-2 -right-3 text-3xl animate-sparkle">✨</view>
          </view>
          <text class="block text-2xl font-black text-gray-700 mt-4">猜数字游戏</text>
          <text class="block text-sm text-gray-400 mt-2">在限定次数内猜出目标数字，越难奖励越多！</text>
        </view>

        <view class="space-y-3 animate-slide-in-bottom delay-1">
          <view
            v-for="(label, key) in diffLabels"
            :key="key"
            class="press-lift rounded-2xl bg-white p-5 shadow-md border border-white/60 relative overflow-hidden"
            :class="difficulty === key ? 'ring-4 ring-offset-2' : ''"
            :style="{
              '--tw-ring-color': key === 'easy' ? '#10b981' : key === 'normal' ? '#3b82f6' : '#ef4444',
            }"
            @click="difficulty = key as any"
          >
            <!-- 背景装饰色条 -->
            <view :class="`absolute top-0 bottom-0 left-0 w-1.5 rounded-l-2xl bg-gradient-to-b ${diffColors[key as keyof typeof diffColors]}`" />
            <view class="flex items-center justify-between pl-3">
              <view class="flex items-center gap-4">
                <view :class="`w-14 h-14 rounded-2xl bg-gradient-to-br ${diffColors[key as keyof typeof diffColors]} flex items-center justify-center shadow-lg`">
                  <text class="text-3xl">{{ diffEmoji[key as keyof typeof diffEmoji] }}</text>
                </view>
                <view>
                  <text class="text-base font-black text-gray-700 block">{{ label }}</text>
                  <view class="flex items-center gap-2 mt-1">
                    <view class="flex gap-0.5">
                      <text
                        v-for="s in (key === 'easy' ? 1 : key === 'normal' ? 2 : 3)"
                        :key="s"
                        class="text-xs"
                      >⭐</text>
                    </view>
                    <text class="text-xs text-gray-400">{{ attemptMap[key as keyof typeof attemptMap] }} 次机会</text>
                  </view>
                </view>
              </view>
              <view
                class="w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all"
                :class="difficulty === key ? `border-transparent bg-gradient-to-br ${diffColors[key as keyof typeof diffColors]} shadow-lg scale-110` : 'border-gray-300 bg-white'"
              >
                <text v-if="difficulty === key" class="text-white text-sm font-black">✓</text>
              </view>
            </view>
          </view>
        </view>

        <view
          class="press-3d rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 py-4 text-center text-white font-black text-lg shadow-xl shadow-pink-500/30 animate-slide-in-bottom delay-2"
          @click="startGame"
        >
          <view class="flex items-center justify-center gap-2">
            <text class="animate-breathe">🚀</text>
            <text>开始挑战</text>
            <text class="animate-breathe">🎯</text>
          </view>
        </view>

        <!-- 开始前也显示排行榜 -->
        <view v-if="leaderboard.length > 0" class="rounded-2xl bg-white/70 backdrop-blur-sm p-4 shadow-md border border-white/60 animate-slide-in-bottom delay-3">
          <text class="text-sm font-black text-gray-700 flex items-center gap-2">🏆 猜对排行榜 TOP 5</text>
          <view class="mt-3 space-y-2">
            <view
              v-for="(s, i) in leaderboard.slice(0, 5)"
              :key="i"
              class="flex items-center justify-between rounded-xl px-3 py-2 transition-all"
              :class="i === 0 ? 'bg-gradient-to-r from-yellow-100 to-amber-50 ring-1 ring-yellow-200' : 'bg-white/80'"
            >
              <view class="flex items-center gap-2">
                <text class="text-sm w-6 text-center" :class="i === 0 ? 'text-yellow-500 text-lg' : i === 1 ? 'text-gray-400' : i === 2 ? 'text-amber-600' : 'text-gray-400'">
                  {{ i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}` }}
                </text>
                <text class="text-xs font-medium text-gray-600">{{ diffLabels[s.difficulty as keyof typeof diffLabels] }}</text>
              </view>
              <view class="flex items-center gap-3">
                <text class="text-sm font-black" :class="s.difficulty === 'hard' ? 'text-rose-500' : s.difficulty === 'normal' ? 'text-blue-500' : 'text-emerald-500'">{{ s.attempts }} 次</text>
                <text class="text-xs text-gray-400 w-16 text-right">{{ s.date }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 游戏中 -->
      <view v-else class="space-y-4">
        <!-- 状态栏 -->
        <view class="rounded-2xl bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-white/60 animate-fade-in-up">
          <view class="flex items-center justify-between">
            <view class="text-center">
              <text class="text-[10px] text-gray-400 block">🎯 范围</text>
              <text class="text-base font-black text-blue-500">1-{{ maxRange }}</text>
            </view>
            <view class="text-center">
              <text class="text-[10px] text-gray-400 block">📊 已猜</text>
              <text class="text-base font-black text-orange-500">{{ attempts }}/{{ maxAttempts }}</text>
            </view>
            <view class="text-center">
              <text class="text-[10px] text-gray-400 block">💎 剩余</text>
              <text
                class="text-base font-black transition-all"
                :class="maxAttempts - attempts <= 2 ? 'text-red-500 animate-breathe scale-110' : 'text-emerald-500'"
              >{{ maxAttempts - attempts }}</text>
            </view>
            <view
              class="press-lift rounded-xl bg-gray-100 hover:bg-gray-200 px-3 py-2 text-xs text-gray-600 font-semibold"
              @click="gameStarted = false"
            >
              🏃 退出
            </view>
          </view>

          <!-- 范围进度条（可视化猜测区间） -->
          <view class="mt-4">
            <view class="h-2.5 rounded-full bg-gray-100 overflow-hidden relative">
              <view
                class="h-full rounded-full bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 transition-all duration-500 relative"
                :style="{ width: rangePercent + '%' }"
              >
                <view class="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-progress-flow bg-[length:40px_100%]" />
              </view>
              <!-- 目标标记（游戏结束时显示） -->
              <view
                v-if="gameOver"
                class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-red-500 border-2 border-white shadow-lg flex items-center justify-center animate-bounce-in"
                :style="{ left: ((target - 1) / (maxRange - 1) * 100) + '%' }"
              >
                <text class="text-[10px] text-white font-black">🎯</text>
              </view>
            </view>
            <view class="flex justify-between mt-1">
              <text class="text-[10px] text-gray-400">1</text>
              <text class="text-[10px] text-gray-500 font-semibold">目标在范围中附近</text>
              <text class="text-[10px] text-gray-400">{{ maxRange }}</text>
            </view>
          </view>
        </view>

        <!-- 输入区 -->
        <view v-if="!gameOver" class="rounded-2xl bg-white/80 backdrop-blur-sm p-5 shadow-lg border border-white/60 animate-slide-in-bottom delay-1">
          <text class="text-xs text-gray-400 block mb-3 font-semibold">💭 输入你猜的数字</text>
          <view class="flex gap-3">
            <input
              v-model="guess"
              type="number"
              :placeholder="`输入 1-${maxRange} 之间的整数`"
              class="flex-1 rounded-2xl bg-gradient-to-r from-gray-50 to-white px-5 py-4 text-xl font-black text-gray-700 outline-none ring-1 ring-gray-200 focus:ring-2 focus:ring-pink-400 transition-all shadow-inner"
              @confirm="makeGuess"
            />
            <view
              class="press-3d rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 px-7 flex items-center text-white font-black shadow-lg shadow-pink-500/30"
              @click="makeGuess"
            >
              猜！
            </view>
          </view>
          <!-- 快捷数字 -->
          <view class="mt-3 flex flex-wrap gap-2">
            <view
              v-for="n in [Math.floor(maxRange / 4), Math.floor(maxRange / 2), Math.floor(maxRange * 3 / 4)]"
              :key="n"
              class="press-lift rounded-xl bg-gray-50 px-3 py-1.5 text-xs text-gray-500 border border-gray-100"
              @click="guess = String(n)"
            >
              {{ n }}
            </view>
          </view>
        </view>

        <!-- 游戏结束 -->
        <view
          v-if="gameOver"
          class="rounded-3xl bg-white/90 backdrop-blur-sm p-6 shadow-2xl border animate-slide-in-bottom"
          :class="hints[0]?.type === 'correct' && hints[0]?.text.includes('猜对') ? 'border-emerald-200' : 'border-rose-200'"
        >
          <view class="text-center">
            <view class="relative inline-block">
              <text class="text-7xl" :class="hints[0]?.type === 'correct' && hints[0]?.text.includes('猜对') ? 'animate-win-burst inline-block' : 'animate-shake inline-block'">
                {{ hints[0]?.type === 'correct' && hints[0]?.text.includes('猜对') ? '🎉' : '💀' }}
              </text>
              <view
                v-if="hints[0]?.type === 'correct' && hints[0]?.text.includes('猜对')"
                class="absolute -top-2 -right-2 text-3xl animate-sparkle"
              >✨</view>
            </view>
            <text
              class="block text-xl font-black mt-4"
              :class="hints[0]?.type === 'correct' && hints[0]?.text.includes('猜对') ? 'text-emerald-500' : 'text-rose-500'"
            >
              {{ hints[0]?.type === 'correct' && hints[0]?.text.includes('猜对') ? `太棒了！仅用 ${attempts} 次猜对！` : '挑战失败，再接再厉！' }}
            </text>
            <text class="block text-sm text-gray-400 mt-2">
              正确答案是 <text class="font-black text-gray-700 text-base">{{ target }}</text>
            </text>
            <view class="mt-5 flex gap-3">
              <view
                class="flex-1 press-3d rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 py-3 text-center text-white font-black shadow-lg shadow-blue-500/30"
                @click="startGame"
              >
                🔄 再来一局
              </view>
              <view
                class="flex-1 press-lift rounded-2xl bg-gray-100 py-3 text-center text-gray-600 font-bold"
                @click="gameStarted = false"
              >
                🎚 换难度
              </view>
            </view>
          </view>
        </view>

        <!-- 提示历史 -->
        <view v-if="hints.length > 0" class="rounded-2xl bg-white/80 backdrop-blur-sm p-4 shadow-lg border border-white/60 animate-slide-in-bottom delay-2">
          <text class="text-xs text-gray-500 block mb-3 font-bold flex items-center gap-2">
            📜 猜测记录
            <text class="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500">{{ hints.length }}</text>
          </text>
          <view class="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            <view
              v-for="(hint, i) in hints"
              :key="hint.id"
              class="rounded-xl px-4 py-3 text-sm font-semibold shadow-sm animate-slide-in-right flex items-center gap-3"
              :class="[
                hint.type === 'correct'
                  ? 'bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-600 border border-emerald-100'
                  : hint.type === 'high'
                  ? 'bg-gradient-to-r from-rose-50 to-red-50 text-rose-500 border border-rose-100'
                  : 'bg-gradient-to-r from-blue-50 to-sky-50 text-blue-500 border border-blue-100',
              ]"
              :style="{ animationDelay: i * 0.03 + 's' }"
            >
              <text class="text-base">
                {{ hint.type === 'correct' ? (hint.text.includes('猜对') ? '🎊' : '💀') : hint.type === 'high' ? '📉' : '📈' }}
              </text>
              <text class="flex-1">{{ hint.text }}</text>
              <text class="text-[10px] opacity-60">#{{ hints.length - i }}</text>
            </view>
          </view>
        </view>

        <!-- 排行榜 -->
        <view
          v-if="leaderboard.length > 0"
          class="rounded-2xl bg-white/70 backdrop-blur-sm p-4 shadow-md border border-white/60 animate-slide-in-bottom delay-3"
        >
          <text class="text-sm font-black text-gray-700 flex items-center gap-2">🏆 猜对排行榜</text>
          <view class="mt-3 space-y-2">
            <view
              v-for="(s, i) in leaderboard.slice(0, 5)"
              :key="i"
              class="flex items-center justify-between rounded-xl px-3 py-2 transition-all"
              :class="i === 0 ? 'bg-gradient-to-r from-yellow-100 to-amber-50 ring-1 ring-yellow-200' : 'bg-white/80'"
            >
              <view class="flex items-center gap-2">
                <text class="text-sm w-6 text-center">
                  {{ i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}` }}
                </text>
                <text class="text-xs font-medium text-gray-600">{{ diffLabels[s.difficulty as keyof typeof diffLabels] }}</text>
              </view>
              <view class="flex items-center gap-3">
                <text
                  class="text-sm font-black"
                  :class="s.difficulty === 'hard' ? 'text-rose-500' : s.difficulty === 'normal' ? 'text-blue-500' : 'text-emerald-500'"
                >{{ s.attempts }} 次</text>
                <text class="text-xs text-gray-400 w-16 text-right">{{ s.date }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
