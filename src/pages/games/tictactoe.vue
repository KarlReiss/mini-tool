<script lang="ts" setup>
import { ref, computed, nextTick } from 'vue'

defineOptions({ name: 'TicTacToe' })
definePage({ type: 'page', style: { navigationBarTitleText: '井字棋' } })

type Player = 'X' | 'O'
type Cell = { value: Player | ''; animate: boolean }

const board = ref<Cell[]>(Array.from({ length: 9 }, () => ({ value: '', animate: false })))
const currentPlayer = ref<Player>('X')
const winner = ref<Player | null>(null)
const winLine = ref<number[]>([])
const scores = ref({ X: 0, O: 0, draw: 0 })
const mode = ref<'pvp' | 'pvc'>('pvc')
const gameOver = ref(false)
const showConfetti = ref(false)
const confettiPieces = ref<{ left: number; color: string; delay: number; tx: string; tr: string }[]>([])

function triggerConfetti() {
  const colors = ['#3B82F6', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899']
  const pieces: typeof confettiPieces.value = []
  for (let i = 0; i < 60; i++) {
    pieces.push({
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5,
      tx: `${(Math.random() - 0.5) * 140}px`,
      tr: `${Math.random() * 720}deg`,
    })
  }
  confettiPieces.value = pieces
  showConfetti.value = true
  setTimeout(() => (showConfetti.value = false), 2500)
}

const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

function checkWinner(): { winner: Player, line: number[] } | null {
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern
    if (board.value[a].value && board.value[a].value === board.value[b].value && board.value[a].value === board.value[c].value) {
      return { winner: board.value[a].value as Player, line: pattern }
    }
  }
  return null
}

function isBoardFull() {
  return board.value.every(c => c.value !== '')
}

function minimax(b: Cell[], player: Player): { score: number, index: number } {
  const availSpots = b.map((c, i) => c.value === '' ? i : -1).filter(i => i !== -1)
  for (const pattern of winPatterns) {
    const [a, p, q] = pattern
    if (b[a].value && b[a].value === b[p].value && b[a].value === b[q].value) {
      return { score: b[a].value === 'O' ? 10 : -10, index: -1 }
    }
  }
  if (availSpots.length === 0) return { score: 0, index: -1 }

  const moves: { score: number, index: number }[] = []
  for (const spot of availSpots) {
    const newBoard = b.map(x => ({ ...x }))
    newBoard[spot].value = player
    const result = minimax(newBoard, player === 'O' ? 'X' : 'O')
    moves.push({ score: result.score, index: spot })
  }

  if (player === 'O') {
    let best = -Infinity, bestMove = moves[0]
    for (const m of moves) { if (m.score > best) { best = m.score; bestMove = m } }
    return bestMove
  } else {
    let best = Infinity, bestMove = moves[0]
    for (const m of moves) { if (m.score < best) { best = m.score; bestMove = m } }
    return bestMove
  }
}

function aiMove() {
  if (gameOver.value) return
  const result = minimax(board.value, 'O')
  if (result.index !== -1) {
    board.value[result.index].value = 'O'
    board.value[result.index].animate = true
    afterMove()
  }
}

function makeMove(index: number) {
  if (board.value[index].value || gameOver.value) return
  board.value[index].value = currentPlayer.value
  board.value[index].animate = true
  afterMove()
  if (!gameOver.value && mode.value === 'pvc' && currentPlayer.value === 'O') {
    setTimeout(aiMove, 500)
  }
}

function afterMove() {
  const result = checkWinner()
  if (result) {
    winner.value = result.winner
    winLine.value = result.line
    gameOver.value = true
    scores.value[result.winner]++
    saveScore()
    nextTick(() => triggerConfetti())
  } else if (isBoardFull()) {
    gameOver.value = true
    winner.value = null
    scores.value.draw++
  } else {
    currentPlayer.value = currentPlayer.value === 'X' ? 'O' : 'X'
  }
}

function reset() {
  board.value = Array.from({ length: 9 }, () => ({ value: '', animate: false }))
  currentPlayer.value = 'X'
  winner.value = null
  winLine.value = []
  gameOver.value = false
}

function switchMode(m: 'pvp' | 'pvc') {
  mode.value = m
  scores.value = { X: 0, O: 0, draw: 0 }
  reset()
}

const LEADERBOARD_KEY = 'tictactoe_leaderboard'

function saveScore() {
  if (mode.value !== 'pvc' || winner.value !== 'X') return
  const scores = getLeaderboard()
  scores.push({ wins: 1, date: new Date().toLocaleDateString('zh-CN') })
  uni.setStorageSync(LEADERBOARD_KEY, JSON.stringify(scores.slice(0, 10)))
}

function getLeaderboard(): { wins: number, date: string }[] {
  try { return JSON.parse(uni.getStorageSync(LEADERBOARD_KEY) as string || '[]') } catch { return [] }
}

const leaderboard = ref(getLeaderboard())
const totalWins = computed(() => leaderboard.value.length)

function resetLeaderboard() {
  uni.removeStorageSync(LEADERBOARD_KEY)
  leaderboard.value = []
}

reset()
</script>

<template>
  <view class="min-h-screen pt-safe relative overflow-hidden">
    <!-- 背景 -->
    <view class="absolute inset-0 bg-gradient-game-ttt" />
    <view class="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-300 opacity-40 blur-3xl animate-float" />
    <view class="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-cyan-200 opacity-40 blur-3xl animate-float" :style="{ animationDelay: '1s' }" />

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

      <!-- 模式切换 -->
      <view class="flex gap-2 mb-4 animate-fade-in-up">
        <view
          class="flex-1 whitespace-nowrap rounded-2xl py-3 text-center text-sm font-semibold transition-all press-3d shadow-md"
          :class="mode === 'pvc'
            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
            : 'bg-white/80 backdrop-blur text-gray-600'"
          @click="switchMode('pvc')"
        >
          🤖 人机对战
        </view>
        <view
          class="flex-1 whitespace-nowrap rounded-2xl py-3 text-center text-sm font-semibold transition-all press-3d shadow-md"
          :class="mode === 'pvp'
            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
            : 'bg-white/80 backdrop-blur text-gray-600'"
          @click="switchMode('pvp')"
        >
          👥 双人对战
        </view>
      </view>

      <!-- 比分 -->
      <view class="flex items-center justify-between mb-4 rounded-2xl bg-white/75 backdrop-blur-md p-3 shadow-lg glass animate-fade-in-up delay-1">
        <view class="text-center flex-1">
          <view class="text-2xl animate-breathe inline-block" :class="!gameOver && currentPlayer === 'X' ? 'animate-pulse-ring' : ''">
            🔵
          </view>
          <text class="text-xs text-gray-500 block">玩家 X</text>
          <text class="text-2xl font-bold text-blue-600 animate-number-pop block" :key="scores.X + 'x'">{{ scores.X }}</text>
        </view>
        <view class="w-px h-12 bg-gray-200" />
        <view class="text-center flex-1">
          <view class="text-2xl inline-block">🤝</view>
          <text class="text-xs text-gray-500 block">平局</text>
          <text class="text-2xl font-bold text-gray-500 animate-number-pop block" :key="scores.draw + 'd'">{{ scores.draw }}</text>
        </view>
        <view class="w-px h-12 bg-gray-200" />
        <view class="text-center flex-1">
          <view class="text-2xl animate-breathe inline-block" :class="!gameOver && currentPlayer === 'O' ? 'animate-pulse-ring' : ''" :style="{ animationDelay: '0.5s' }">
            🔴
          </view>
          <text class="text-xs text-gray-500 block">{{ mode === 'pvc' ? 'AI O' : '玩家 O' }}</text>
          <text class="text-2xl font-bold text-red-500 animate-number-pop block" :key="scores.O + 'o'">{{ scores.O }}</text>
        </view>
      </view>

      <!-- 游戏结果 -->
      <view v-if="gameOver" class="mb-4 rounded-2xl p-5 shadow-xl animate-bounce-in" :class="winner ? 'bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400' : 'bg-gradient-to-r from-gray-400 to-gray-500'">
        <view class="text-center">
          <text class="text-5xl animate-win-burst inline-block">
            {{ winner ? '🎉' : '🤝' }}
          </text>
          <text class="block text-xl font-bold text-white mt-2" :class="winner ? 'text-glow-green' : ''">
            {{ winner ? `${winner} 获胜！` : '平局！' }}
          </text>
          <view
            class="mt-4 rounded-xl bg-white/30 backdrop-blur px-6 py-2.5 text-white font-semibold inline-block press-3d active:scale-90"
            @click="reset"
          >
            🎮 再来一局
          </view>
        </view>
      </view>

      <!-- 当前回合 -->
      <view v-if="!gameOver" class="mb-4 text-center animate-fade-in-up delay-2">
        <view class="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur px-5 py-2 shadow-md">
          <text class="text-sm text-gray-500">
            {{ mode === 'pvc' && currentPlayer === 'O' ? '🤔 AI 思考中...' : `轮到 ${currentPlayer} 落子` }}
          </text>
        </view>
      </view>

      <!-- 棋盘 -->
      <view class="mx-auto max-w-[340px] rounded-3xl bg-white/75 backdrop-blur-md p-4 shadow-2xl glass animate-slide-in-bottom">
        <view class="grid grid-cols-3 gap-3">
          <view
            v-for="(cell, i) in board"
            :key="i"
            class="aspect-square flex items-center justify-center rounded-2xl transition-all press-3d relative overflow-hidden"
            :class="[
              winLine.includes(i)
                ? 'bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg animate-glow'
                : 'bg-gradient-to-br from-gray-100 to-gray-200 hover:from-blue-50 hover:to-cyan-50 shadow-inner'
            ]"
            @click="makeMove(i)"
          >
            <!-- 胜利闪光 -->
            <view v-if="winLine.includes(i)" class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent animate-progress-flow shiny-effect pointer-events-none" />
            <text
              v-if="cell.value"
              class="text-5xl font-black drop-shadow-lg"
              :class="[
                cell.animate ? 'animate-drop' : '',
                cell.value === 'X' ? 'text-blue-500 text-glow-blue' : 'text-red-500 text-glow-red'
              ]"
            >
              {{ cell.value }}
            </text>
            <!-- 悬停占位 -->
            <view v-else-if="!gameOver" class="text-4xl font-black text-gray-300 opacity-0 hover:opacity-40 transition-opacity duration-200 select-none pointer-events-none">
              {{ currentPlayer }}
            </view>
          </view>
        </view>
      </view>

      <!-- 人机对战排行 -->
      <view v-if="mode === 'pvc' && totalWins > 0" class="mt-4 rounded-2xl bg-white/80 backdrop-blur-md p-4 shadow-lg glass animate-fade-in-up delay-3">
        <view class="flex items-center justify-between mb-3">
          <text class="text-sm font-bold text-gray-700">🏆 战胜 AI 记录</text>
          <text class="text-xs text-red-400 press-fade active:text-red-600" @click="resetLeaderboard">清空</text>
        </view>
        <view class="space-y-2">
          <view
            v-for="(s, i) in leaderboard.slice(0, 5)"
            :key="i"
            class="flex items-center justify-between rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 px-3 py-2 animate-fade-in-up"
            :style="{ animationDelay: `${i * 0.06 + 0.3}s` }"
          >
            <text
              class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              :class="i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white shadow-md' : i === 1 ? 'bg-gray-300 text-white' : i === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-400 text-white' : 'bg-gray-200 text-gray-500'"
            >
              {{ i + 1 }}
            </text>
            <text class="text-sm font-semibold text-gray-700">胜利 ✓</text>
            <text class="text-xs text-gray-400">{{ s.date }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>