<script lang="ts" setup>
import { ref, computed, nextTick } from 'vue'

defineOptions({ name: 'Minesweeper' })
definePage({ type: 'page', style: { navigationBarTitleText: '扫雷' } })

const ROWS = 9
const COLS = 9
const MINES = 10

interface Cell {
  isMine: boolean
  revealed: boolean
  flagged: boolean
  count: number
  animate: number // 0 no, 1 reveal, 2 flag, 3 boom
}

const grid = ref<Cell[][]>([])
const gameOver = ref(false)
const gameWon = ref(false)
const mineCount = ref(MINES)
const flagCount = ref(0)
const timer = ref(0)
let timerInterval: ReturnType<typeof setInterval> | null = null
const started = ref(false)
const showConfetti = ref(false)
const confettiPieces = ref<{ left: number; color: string; delay: number; tx: string; tr: string }[]>([])

function triggerConfetti() {
  const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']
  const pieces: typeof confettiPieces.value = []
  for (let i = 0; i < 50; i++) {
    pieces.push({
      left: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5,
      tx: `${(Math.random() - 0.5) * 120}px`,
      tr: `${Math.random() * 720}deg`,
    })
  }
  confettiPieces.value = pieces
  showConfetti.value = true
  setTimeout(() => (showConfetti.value = false), 2500)
}

function initGrid() {
  grid.value = []
  for (let r = 0; r < ROWS; r++) {
    const row: Cell[] = []
    for (let c = 0; c < COLS; c++) {
      row.push({ isMine: false, revealed: false, flagged: false, count: 0, animate: 0 })
    }
    grid.value.push(row)
  }
  gameOver.value = false
  gameWon.value = false
  mineCount.value = MINES
  flagCount.value = 0
  timer.value = 0
  started.value = false
  showConfetti.value = false
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
}

function placeMines(excludeR: number, excludeC: number) {
  let placed = 0
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS)
    const c = Math.floor(Math.random() * COLS)
    if ((r === excludeR && c === excludeC) || grid.value[r][c].isMine) continue
    grid.value[r][c].isMine = true
    placed++
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid.value[r][c].isMine) continue
      let count = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid.value[nr][nc].isMine) count++
        }
      }
      grid.value[r][c].count = count
    }
  }
}

function startTimer() {
  if (timerInterval) return
  started.value = true
  timerInterval = setInterval(() => { timer.value++ }, 1000)
}

function reveal(r: number, c: number, chain: boolean = false) {
  if (gameOver.value || gameWon.value) return
  const cell = grid.value[r][c]
  if (cell.revealed || cell.flagged) return

  if (!started.value) {
    placeMines(r, c)
    startTimer()
  }

  cell.revealed = true
  cell.animate = 1

  if (cell.isMine) {
    gameOver.value = true
    cell.animate = 3
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
    grid.value.forEach((row, ri) => row.forEach((cl, ci) => {
      if (cl.isMine && !(ri === r && ci === c)) {
        cl.revealed = true
        setTimeout(() => { cl.animate = 1 }, Math.random() * 300)
      }
    }))
    return
  }

  if (cell.count === 0) {
    setTimeout(() => {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !grid.value[nr][nc].revealed) {
            reveal(nr, nc, true)
          }
        }
      }
    }, chain ? 30 : 0)
  }

  checkWin()
}

function toggleFlag(r: number, c: number) {
  if (gameOver.value || gameWon.value) return
  const cell = grid.value[r][c]
  if (cell.revealed) return
  cell.flagged = !cell.flagged
  cell.animate = 2
  setTimeout(() => (cell.animate = 0), 400)
  flagCount.value += cell.flagged ? 1 : -1
  checkWin()
}

function checkWin() {
  let unrevealed = 0
  grid.value.forEach(row => row.forEach(cl => { if (!cl.revealed && !cl.isMine) unrevealed++ }))
  if (unrevealed === 0) {
    gameWon.value = true
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
    saveScore()
    nextTick(() => triggerConfetti())
  }
}

const LEADERBOARD_KEY = 'minesweeper_leaderboard'

function saveScore() {
  const scores = getLeaderboard()
  scores.push({ time: timer.value, date: new Date().toLocaleDateString('zh-CN'), win: true })
  scores.sort((a, b) => a.time - b.time)
  uni.setStorageSync(LEADERBOARD_KEY, JSON.stringify(scores.slice(0, 10)))
}

function getLeaderboard(): { time: number, date: string, win: boolean }[] {
  try {
    return JSON.parse(uni.getStorageSync(LEADERBOARD_KEY) as string || '[]')
  } catch { return [] }
}

const leaderboard = ref(getLeaderboard())

const numColors: Record<number, string> = {
  1: '#3B82F6', 2: '#10B981', 3: '#EF4444', 4: '#8B5CF6', 5: '#F59E0B', 6: '#06B6D4', 7: '#EC4899', 8: '#6B7280'
}
const numShadows: Record<number, string> = {
  1: '0 0 8px rgba(59,130,246,0.35)', 2: '0 0 8px rgba(16,185,129,0.35)', 3: '0 0 8px rgba(239,68,68,0.35)',
  4: '0 0 8px rgba(139,92,246,0.35)', 5: '0 0 8px rgba(245,158,11,0.35)', 6: '0 0 8px rgba(6,182,212,0.35)',
  7: '0 0 8px rgba(236,72,153,0.35)', 8: '0 0 8px rgba(107,114,128,0.35)',
}

initGrid()

function restart() {
  initGrid()
  leaderboard.value = getLeaderboard()
}
</script>

<template>
  <view class="min-h-screen pt-safe relative overflow-hidden">
    <!-- 游戏渐变背景 -->
    <view class="absolute inset-0 bg-gradient-game-mine" />
    <view class="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-blue-200 opacity-30 blur-3xl" />
    <view class="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-purple-200 opacity-30 blur-3xl" />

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

      <!-- 状态栏 -->
      <view class="flex items-center justify-between mb-4 rounded-2xl bg-white/80 p-3 shadow-lg backdrop-blur-md glass">
        <view class="text-center">
          <text class="text-xs text-gray-500 block">💣 雷</text>
          <text class="text-xl font-bold text-red-500 animate-number-pop" :key="mineCount - flagCount">
            {{ mineCount - flagCount }}
          </text>
        </view>
        <view class="text-center">
          <text class="text-xs text-gray-500 block">⏱️ 用时</text>
          <text class="text-xl font-bold text-blue-600 animate-number-pop" :key="timer">
            {{ timer }}s
          </text>
        </view>
        <view
          class="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2.5 text-sm text-white shadow-md press-lift active:scale-90 transition-all"
          @click="restart"
        >
          🔄 重开
        </view>
      </view>

      <!-- 游戏结果 -->
      <view v-if="gameOver" class="mb-4 rounded-2xl bg-gradient-to-r from-red-500 to-pink-500 p-5 shadow-lg animate-bounce-in">
        <view class="text-center">
          <text class="text-4xl animate-tilt inline-block">💥</text>
          <text class="block text-lg font-bold text-white mt-2">踩到地雷了！</text>
          <text class="text-xs text-white/80 block mt-1">再接再厉，挑战成功～</text>
        </view>
      </view>
      <view v-if="gameWon" class="mb-4 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-500 p-5 shadow-lg animate-bounce-in">
        <view class="text-center">
          <text class="text-4xl animate-win-burst inline-block">🏆</text>
          <text class="block text-lg font-bold text-white mt-2 text-glow-green">扫雷成功！</text>
          <text class="text-xs text-white/90 block mt-1">用时 {{ timer }} 秒</text>
        </view>
      </view>

      <!-- 雷区 -->
      <view class="rounded-2xl bg-white/70 p-2 shadow-xl backdrop-blur-md glass">
        <view v-for="(row, r) in grid" :key="r" class="flex justify-center">
          <view
            v-for="(cell, c) in row"
            :key="`${r}-${c}`"
            class="w-8 h-8 m-0.5 flex items-center justify-center rounded-lg text-sm font-bold transition-all active:scale-90 select-none"
            :class="[
              cell.revealed
                ? (cell.isMine
                    ? (cell.animate === 3
                        ? 'bg-gradient-to-br from-red-500 to-rose-600 animate-shake'
                        : 'bg-gradient-to-br from-red-200 to-red-300 animate-number-pop')
                    : (cell.count === 0
                        ? 'bg-gray-100/70 animate-number-pop'
                        : 'bg-white animate-number-pop shadow-inner'))
                : (cell.flagged
                    ? 'bg-gradient-to-br from-orange-400 to-amber-500 shadow-md animate-bounce-in'
                    : 'bg-gradient-to-br from-gray-300 to-gray-400 shadow-md hover:from-gray-200 hover:to-gray-300 press-3d')
            ]"
            :style="cell.revealed && !cell.isMine && cell.count > 0
              ? { color: numColors[cell.count], textShadow: numShadows[cell.count] }
              : {}"
            @click="reveal(r, c)"
            @longpress="toggleFlag(r, c)"
          >
            <text v-if="cell.revealed && cell.isMine" class="animate-win-burst inline-block">💣</text>
            <text v-else-if="cell.revealed && cell.count > 0">{{ cell.count }}</text>
            <text v-else-if="cell.flagged" class="animate-success-check inline-block">🚩</text>
          </view>
        </view>
      </view>

      <view class="mt-3 text-center text-xs text-gray-500">
        👆 点击翻开格子 · 长按标记旗帜
      </view>

      <!-- 排行榜 -->
      <view v-if="leaderboard.length > 0" class="mt-4 rounded-2xl bg-white/80 p-4 shadow-lg backdrop-blur-md glass animate-fade-in-up">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-sm font-bold text-gray-700">🏆 最快通关排行</text>
          <text class="text-[10px] text-gray-400">TOP 5</text>
        </view>
        <view class="space-y-2">
          <view
            v-for="(s, i) in leaderboard.slice(0, 5)"
            :key="i"
            class="flex items-center justify-between rounded-xl px-3 py-2 transition-all animate-fade-in-up"
            :class="[
              'delay-' + (i + 1),
              i === 0 ? 'bg-gradient-to-r from-yellow-50 to-amber-100 ring-1 ring-yellow-200' : 'bg-gray-50'
            ]"
            :style="{ animationDelay: `${i * 0.05}s` }"
          >
            <text
              class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              :class="i === 0 ? 'bg-yellow-400 text-white shadow-md' : i === 1 ? 'bg-gray-300 text-white' : i === 2 ? 'bg-orange-300 text-white' : 'bg-gray-200 text-gray-500'"
            >
              {{ i + 1 }}
            </text>
            <text class="text-base font-bold" :class="i === 0 ? 'text-yellow-600 text-glow-gold' : 'text-gray-700'">
              {{ s.time }}s
            </text>
            <text class="text-xs text-gray-400">{{ s.date }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>