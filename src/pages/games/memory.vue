<script lang="ts" setup>
import { ref, computed, nextTick } from 'vue'

defineOptions({ name: 'MemoryGame' })
definePage({ type: 'page', style: { navigationBarTitleText: '翻牌记忆' } })

interface Card {
  id: number
  emoji: string
  flipped: boolean
  matched: boolean
}

const EMOJIS = ['🍎', '🍌', '🍇', '🍊', '🐶', '🐱', '🌟', '🚀', '🎮', '🎸', '🌸', '⚡', '🎯', '🎁', '🦄', '🌈']

const cards = ref<Card[]>([])
const flippedIndices = ref<number[]>([])
const moves = ref(0)
const matchedPairs = ref(0)
const gameOver = ref(false)
const timer = ref(0)
let timerInterval: ReturnType<typeof setInterval> | null = null
const started = ref(false)
const difficulty = ref<'easy' | 'normal' | 'hard'>('normal')
const isProcessing = ref(false)
const showConfetti = ref(false)
const confettiPieces = ref<{ left: number; color: string; delay: number; tx: string; tr: string }[]>([])

function triggerConfetti() {
  const colors = ['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444']
  const pieces: typeof confettiPieces.value = []
  for (let i = 0; i < 70; i++) {
    pieces.push({
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5,
      tx: `${(Math.random() - 0.5) * 160}px`,
      tr: `${Math.random() * 1080}deg`,
    })
  }
  confettiPieces.value = pieces
  showConfetti.value = true
  setTimeout(() => (showConfetti.value = false), 2500)
}

const pairCount = computed(() => {
  if (difficulty.value === 'easy') return 6
  if (difficulty.value === 'normal') return 8
  return 12
})

function initGame() {
  const selected = EMOJIS.slice(0, pairCount.value)
  const doubled = [...selected, ...selected]
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]]
  }

  cards.value = doubled.map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
  }))

  flippedIndices.value = []
  moves.value = 0
  matchedPairs.value = 0
  gameOver.value = false
  timer.value = 0
  started.value = false
  isProcessing.value = false
  showConfetti.value = false
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
}

function startTimer() {
  if (timerInterval) return
  started.value = true
  timerInterval = setInterval(() => { timer.value++ }, 1000)
}

function flipCard(index: number) {
  if (gameOver.value || isProcessing.value) return
  const card = cards.value[index]
  if (card.flipped || card.matched) return
  if (flippedIndices.value.length >= 2) return

  if (!started.value) startTimer()

  card.flipped = true
  flippedIndices.value.push(index)

  if (flippedIndices.value.length === 2) {
    isProcessing.value = true
    moves.value++
    const [i1, i2] = flippedIndices.value
    if (cards.value[i1].emoji === cards.value[i2].emoji) {
      setTimeout(() => {
        cards.value[i1].matched = true
        cards.value[i2].matched = true
        matchedPairs.value++
        flippedIndices.value = []
        isProcessing.value = false
        if (matchedPairs.value === pairCount.value) {
          gameOver.value = true
          if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
          saveScore()
          nextTick(() => triggerConfetti())
        }
      }, 450)
    } else {
      setTimeout(() => {
        cards.value[i1].flipped = false
        cards.value[i2].flipped = false
        flippedIndices.value = []
        isProcessing.value = false
      }, 900)
    }
  }
}

const LEADERBOARD_KEY = 'memory_leaderboard'

function saveScore() {
  const scores = getLeaderboard()
  scores.push({
    moves: moves.value,
    time: timer.value,
    difficulty: difficulty.value,
    date: new Date().toLocaleDateString('zh-CN'),
  })
  scores.sort((a: any, b: any) => {
    if (a.difficulty !== b.difficulty) return 0
    return a.moves - b.moves || a.time - b.time
  })
  uni.setStorageSync(LEADERBOARD_KEY, JSON.stringify(scores.slice(0, 10)))
}

function getLeaderboard() {
  try { return JSON.parse(uni.getStorageSync(LEADERBOARD_KEY) as string || '[]') } catch { return [] }
}

const leaderboard = ref(getLeaderboard())
const filteredLeaderboard = computed(() => leaderboard.value.filter((s: any) => s.difficulty === difficulty.value))

const diffLabels: Record<string, string> = { easy: '简单(6对)', normal: '普通(8对)', hard: '困难(12对)' }

function changeDifficulty(d: 'easy' | 'normal' | 'hard') {
  difficulty.value = d
  initGame()
}

initGame()
</script>

<template>
  <view class="min-h-screen pt-safe relative overflow-hidden">
    <!-- 背景 -->
    <view class="absolute inset-0 bg-gradient-game-memory" />
    <view class="absolute -top-28 -left-28 h-80 w-80 rounded-full bg-purple-300 opacity-40 blur-3xl animate-float" />
    <view class="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-300 opacity-40 blur-3xl animate-float" :style="{ animationDelay: '1.2s' }" />

    <view class="m-auto max-w-[480px] p-4 relative z-10">
      <!-- 彩带 -->
      <view v-if="showConfetti" class="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        <view
          v-for="(p, i) in confettiPieces"
          :key="i"
          class="confetti-piece"
          :style="{
            left: `${p.left}%`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            ['--tx' as any]: p.tx,
            ['--tr' as any]: p.tr,
          }"
        />
      </view>

      <!-- 难度选择 -->
      <view class="flex gap-2 mb-3 animate-fade-in-up">
        <view
          v-for="(label, key) in diffLabels"
          :key="key"
          class="flex-1 whitespace-nowrap rounded-xl py-2 text-center text-xs font-semibold transition-all press-3d shadow-md"
          :class="difficulty === key
            ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white'
            : 'bg-white/80 backdrop-blur text-gray-600'"
          @click="changeDifficulty(key as any)"
        >
          {{ label }}
        </view>
      </view>

      <!-- 状态栏 -->
      <view class="flex items-center justify-between mb-4 rounded-2xl bg-white/75 backdrop-blur-md p-3 shadow-lg glass animate-fade-in-up delay-1">
        <view class="text-center">
          <text class="text-xs text-gray-500 block">🎯 步数</text>
          <text class="text-xl font-bold text-purple-600 animate-number-pop block" :key="'m' + moves">{{ moves }}</text>
        </view>
        <view class="text-center">
          <text class="text-xs text-gray-500 block">❤️ 配对</text>
          <text class="text-xl font-bold text-green-600 animate-number-pop block" :key="'p' + matchedPairs">
            {{ matchedPairs }}/{{ pairCount }}
          </text>
        </view>
        <view class="text-center">
          <text class="text-xs text-gray-500 block">⏱️ 用时</text>
          <text class="text-xl font-bold text-blue-600 animate-number-pop block" :key="'t' + timer">{{ timer }}s</text>
        </view>
        <view
          class="rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-3 py-2.5 text-xs text-white shadow-md press-lift active:scale-90"
          @click="initGame"
        >
          🔄 重开
        </view>
      </view>

      <!-- 游戏结果 -->
      <view v-if="gameOver" class="mb-4 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 p-5 shadow-2xl animate-bounce-in">
        <view class="text-center">
          <text class="text-5xl animate-win-burst inline-block">🎉</text>
          <text class="block text-xl font-bold text-white mt-2 text-glow-green">全部配对成功！</text>
          <view class="mt-2 flex justify-center gap-4 text-white">
            <view>
              <text class="text-xs opacity-80 block">步数</text>
              <text class="text-xl font-bold">{{ moves }}</text>
            </view>
            <view>
              <text class="text-xs opacity-80 block">用时</text>
              <text class="text-xl font-bold">{{ timer }}s</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 卡牌网格 - 3D 翻牌 -->
      <view class="rounded-2xl bg-white/70 backdrop-blur-md p-3 shadow-xl glass animate-slide-in-bottom">
        <view class="grid gap-2" :class="difficulty === 'hard' ? 'grid-cols-6' : 'grid-cols-4'">
          <view
            v-for="(card, i) in cards"
            :key="card.id"
            class="aspect-square card-3d"
            @click="flipCard(i)"
          >
            <view class="card-inner" :class="{ flipped: card.flipped || card.matched }">
              <!-- 背面 -->
              <view
                class="card-face rounded-xl shadow-md overflow-hidden"
                :class="card.matched
                  ? 'bg-gradient-to-br from-green-200 to-emerald-300 opacity-70 scale-95'
                  : 'bg-gradient-to-br from-purple-500 via-indigo-500 to-blue-500 press-3d shiny-effect'"
              >
                <text class="text-2xl md:text-3xl font-black text-white drop-shadow-lg">?</text>
                <!-- 装饰图案 -->
                <view class="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                  <view class="absolute w-full h-full">
                    <view class="absolute -top-4 -left-4 w-16 h-16 rounded-full bg-white" />
                    <view class="absolute -bottom-4 -right-4 w-16 h-16 rounded-full bg-white" />
                  </view>
                </view>
              </view>
              <!-- 正面 -->
              <view
                class="card-face card-back rounded-xl shadow-md"
                :class="card.matched
                  ? 'bg-gradient-to-br from-green-100 to-emerald-200 ring-2 ring-green-400'
                  : 'bg-gradient-to-br from-purple-50 to-indigo-50 ring-1 ring-purple-200'"
              >
                <text
                  class="transition-all duration-500"
                  :class="[
                    difficulty === 'hard' ? 'text-xl' : 'text-3xl md:text-4xl',
                    card.matched ? 'animate-breathe' : 'animate-number-pop'
                  ]"
                >
                  {{ card.emoji }}
                </text>
                <!-- 匹配成功闪光 -->
                <view v-if="card.matched" class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/60 to-transparent shiny-effect rounded-xl pointer-events-none" />
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 排行榜 -->
      <view v-if="filteredLeaderboard.length > 0" class="mt-4 rounded-2xl bg-white/80 backdrop-blur-md p-4 shadow-lg glass animate-fade-in-up delay-2">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-sm font-bold text-gray-700">🏆 {{ diffLabels[difficulty] }} 排行</text>
          <text class="text-[10px] text-gray-400">TOP 5</text>
        </view>
        <view class="space-y-2">
          <view
            v-for="(s: any, i: number) in filteredLeaderboard.slice(0, 5)"
            :key="i"
            class="flex items-center justify-between rounded-xl px-3 py-2 animate-fade-in-up"
            :class="i === 0 ? 'bg-gradient-to-r from-yellow-50 to-amber-100 ring-1 ring-yellow-200' : 'bg-gray-50'"
            :style="{ animationDelay: `${i * 0.06 + 0.2}s` }"
          >
            <text
              class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              :class="i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white shadow-md' : i === 1 ? 'bg-gray-300 text-white' : i === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-400 text-white' : 'bg-gray-200 text-gray-500'"
            >
              {{ i + 1 }}
            </text>
            <text class="text-sm font-semibold text-gray-700">{{ s.moves }} 步</text>
            <text class="text-sm font-medium text-blue-600">{{ s.time }}s</text>
            <text class="text-xs text-gray-400">{{ s.date }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>