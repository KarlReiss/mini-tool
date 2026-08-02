<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'

defineOptions({ name: 'Game2048' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '2048',
  },
})

const SIZE = 4
type Board = number[][]

const board = ref<Board>([])
const score = ref(0)
const scoreGain = ref(0)
const best = ref(parseInt(uni.getStorageSync('2048_best') as string) || '0')
const isGameOver = ref(false)
const isWon = ref(false)
const confettiShow = ref(false)
const tileKeys: number[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(0))

function createEmpty(): Board {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0))
}

function addRandom(b: Board) {
  const empties: [number, number][] = []
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      if (b[r][c] === 0) empties.push([r, c])
  if (empties.length === 0) return
  const [r, c] = empties[Math.floor(Math.random() * empties.length)]
  b[r][c] = Math.random() < 0.9 ? 2 : 4
  tileKeys[r][c]++
}

function slide(row: number[]): { row: number[], gained: number } {
  const filtered = row.filter(n => n !== 0)
  let gained = 0
  for (let i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2
      gained += filtered[i]
      filtered.splice(i + 1, 1)
    }
  }
  while (filtered.length < SIZE) filtered.push(0)
  return { row: filtered, gained }
}

function move(dir: 'left' | 'right' | 'up' | 'down'): boolean {
  const b = board.value.map(r => [...r])
  let moved = false
  let totalGained = 0

  const processRow = (row: number[]) => {
    const { row: newRow, gained } = slide(row)
    totalGained += gained
    return newRow
  }

  if (dir === 'left') {
    for (let r = 0; r < SIZE; r++) {
      const newRow = processRow(b[r])
      if (newRow.join() !== b[r].join()) moved = true
      b[r] = newRow
    }
  }
  else if (dir === 'right') {
    for (let r = 0; r < SIZE; r++) {
      const reversed = [...b[r]].reverse()
      const { row: slid, gained } = slide(reversed)
      totalGained += gained
      const newRow = slid.reverse()
      if (newRow.join() !== b[r].join()) moved = true
      b[r] = newRow
    }
  }
  else if (dir === 'up') {
    for (let c = 0; c < SIZE; c++) {
      const col = b.map(r => r[c])
      const { row: slid, gained } = slide(col)
      totalGained += gained
      for (let r = 0; r < SIZE; r++) {
        if (b[r][c] !== slid[r]) moved = true
        b[r][c] = slid[r]
      }
    }
  }
  else if (dir === 'down') {
    for (let c = 0; c < SIZE; c++) {
      const col = b.map(r => r[c]).reverse()
      const { row: slid, gained } = slide(col)
      totalGained += gained
      const newCol = slid.reverse()
      for (let r = 0; r < SIZE; r++) {
        if (b[r][c] !== newCol[r]) moved = true
        b[r][c] = newCol[r]
      }
    }
  }

  if (moved) {
    board.value = b
    score.value += totalGained
    if (totalGained > 0) {
      scoreGain.value = totalGained
      setTimeout(() => { scoreGain.value = 0 }, 800)
    }
    if (score.value > best.value) {
      best.value = score.value
      uni.setStorageSync('2048_best', String(best.value))
    }
    addRandom(board.value)
    checkGameState()
  }
  return moved
}

function canMove(): boolean {
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) {
      if (board.value[r][c] === 0) return true
      if (c < SIZE - 1 && board.value[r][c] === board.value[r][c + 1]) return true
      if (r < SIZE - 1 && board.value[r][c] === board.value[r + 1][c]) return true
    }
  return false
}

function hasWon(): boolean {
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      if (board.value[r][c] >= 2048) return true
  return false
}

function checkGameState() {
  if (!isWon.value && hasWon()) {
    isWon.value = true
    confettiShow.value = true
    setTimeout(() => { confettiShow.value = false }, 3500)
  }
  if (!canMove()) {
    isGameOver.value = true
  }
}

function newGame() {
  board.value = createEmpty()
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) tileKeys[r][c] = 0
  addRandom(board.value)
  addRandom(board.value)
  score.value = 0
  scoreGain.value = 0
  isGameOver.value = false
  isWon.value = false
  confettiShow.value = false
}

const tileStyles: Record<number, { bg: string; text: string; glow?: string }> = {
  0:    { bg: 'bg-[rgba(238,228,218,0.35)]', text: '' },
  2:    { bg: 'bg-[#eee4da]', text: 'text-[#776e65]' },
  4:    { bg: 'bg-[#ede0c8]', text: 'text-[#776e65]' },
  8:    { bg: 'bg-[#f2b179]', text: 'text-white' },
  16:   { bg: 'bg-[#f59563]', text: 'text-white' },
  32:   { bg: 'bg-[#f67c5f]', text: 'text-white', glow: 'shadow-[0_0_20px_rgba(246,124,95,0.5)]' },
  64:   { bg: 'bg-[#f65e3b]', text: 'text-white', glow: 'shadow-[0_0_25px_rgba(246,94,59,0.55)]' },
  128:  { bg: 'bg-[#edcf72]', text: 'text-white', glow: 'shadow-[0_0_25px_rgba(237,207,114,0.6)]' },
  256:  { bg: 'bg-[#edcc61]', text: 'text-white', glow: 'shadow-[0_0_28px_rgba(237,204,97,0.65)]' },
  512:  { bg: 'bg-[#edc850]', text: 'text-white', glow: 'shadow-[0_0_30px_rgba(237,200,80,0.7)]' },
  1024: { bg: 'bg-[#edc53f]', text: 'text-white', glow: 'shadow-[0_0_32px_rgba(237,197,63,0.75)]' },
  2048: { bg: 'bg-[#edc22e]', text: 'text-white', glow: 'shadow-[0_0_40px_rgba(237,194,46,0.85)]' },
}

function getTileStyle(val: number) {
  if (val > 2048) {
    return {
      bg: 'bg-gradient-to-br from-fuchsia-500 via-purple-500 to-indigo-600',
      text: 'text-white',
      glow: 'shadow-[0_0_40px_rgba(168,85,247,0.9)]',
    }
  }
  return tileStyles[val] || tileStyles[0]
}

function getTileSize(val: number) {
  if (val >= 1024) return 'text-base md:text-lg font-black'
  if (val >= 128) return 'text-lg md:text-xl font-black'
  return 'text-xl md:text-2xl font-black'
}

// 键盘支持
function onKey(e: KeyboardEvent) {
  const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    a: 'left', d: 'right', w: 'up', s: 'down',
    A: 'left', D: 'right', W: 'up', S: 'down',
  }
  if (map[e.key]) { e.preventDefault(); move(map[e.key]) }
}

// 滑动支持
let touchStart = { x: 0, y: 0 }
function onTouchStart(e: TouchEvent) {
  const t = e.touches[0]
  touchStart = { x: t.clientX, y: t.clientY }
}
function onTouchEnd(e: TouchEvent) {
  const t = e.changedTouches[0]
  const dx = t.clientX - touchStart.x
  const dy = t.clientY - touchStart.y
  const ax = Math.abs(dx)
  const ay = Math.abs(dy)
  if (Math.max(ax, ay) < 30) return
  if (ax > ay) move(dx > 0 ? 'right' : 'left')
  else move(dy > 0 ? 'down' : 'up')
}

onMounted(() => {
  newGame()
  if (typeof window !== 'undefined') window.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <view
    class="min-h-screen pt-safe relative overflow-hidden"
    :style="{ background: 'linear-gradient(135deg, #fff9ed 0%, #fef3c7 40%, #ffedd5 100%)' }"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <!-- 背景装饰 -->
    <view class="pointer-events-none absolute inset-0 overflow-hidden">
      <view class="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-amber-300/20 blur-3xl" />
      <view class="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-orange-300/20 blur-3xl" />
      <view class="absolute top-1/3 left-1/4 w-40 h-40 rounded-full bg-yellow-200/40 blur-2xl" />
      <view class="absolute top-10 left-6 text-4xl opacity-[0.08] animate-float">🔢</view>
      <view class="absolute top-40 right-10 text-3xl opacity-[0.08] animate-float delay-2">➕</view>
      <view class="absolute bottom-32 left-8 text-4xl opacity-[0.08] animate-float delay-4">✨</view>
    </view>

    <!-- 胜利彩带 -->
    <view v-if="confettiShow" class="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <view
        v-for="i in 40"
        :key="i"
        class="absolute w-3 h-4 rounded-sm"
        :class="[
          ['bg-amber-400', 'bg-orange-500', 'bg-rose-400', 'bg-emerald-400', 'bg-sky-400', 'bg-violet-400'][i % 6],
        ]"
        :style="{
          left: (i * 2.5) + '%',
          top: '-20px',
          animation: `confetti-piece 2.6s ease-in ${i * 0.04}s forwards`,
          '--tx': ((i % 12 - 6) * 50) + 'px',
          '--tr': ((i % 5) * 200) + 'deg',
        }"
      />
    </view>

    <view class="relative m-auto max-w-[480px] px-4 py-4">
      <!-- 标题和分数 -->
      <view class="mb-5 animate-fade-in-up">
        <view class="flex items-start justify-between">
          <view>
            <view class="flex items-end gap-2">
              <text
                class="text-5xl md:text-6xl font-black bg-clip-text text-transparent"
                :style="{ backgroundImage: 'linear-gradient(135deg, #ea580c 0%, #d97706 50%, #ca8a04 100%)' }"
              >2048</text>
              <text class="text-2xl mb-1 animate-sparkle">✨</text>
            </view>
            <text class="block text-xs text-amber-700/60 mt-1 font-semibold">🧠 合并相同数字，挑战高分！</text>
          </view>

          <view class="flex gap-2">
            <!-- 分数 -->
            <view class="relative rounded-2xl overflow-hidden shadow-md shadow-amber-500/20">
              <view class="px-4 py-2 text-center relative" :style="{ background: 'linear-gradient(135deg, #bbada0 0%, #a89a8e 100%)' }">
                <text class="block text-[10px] font-bold text-amber-50/80 tracking-wide">SCORE</text>
                <view class="relative">
                  <text class="text-xl md:text-2xl font-black text-white drop-shadow" :key="score">{{ score }}</text>
                  <text
                    v-if="scoreGain > 0"
                    class="absolute -top-1 left-1/2 -translate-x-1/2 text-sm font-black text-yellow-200 animate-float-score whitespace-nowrap"
                    :key="scoreGain"
                  >+{{ scoreGain }}</text>
                </view>
              </view>
            </view>
            <!-- 最佳 -->
            <view class="rounded-2xl overflow-hidden shadow-md shadow-yellow-500/20">
              <view class="px-4 py-2 text-center" :style="{ background: 'linear-gradient(135deg, #b45309 0%, #d97706 100%)' }">
                <text class="block text-[10px] font-bold text-yellow-50/80 tracking-wide flex items-center gap-0.5 justify-center">👑 BEST</text>
                <text class="text-xl md:text-2xl font-black text-white drop-shadow">{{ best }}</text>
              </view>
            </view>
          </view>
        </view>

        <view class="mt-4 flex items-center justify-between gap-3">
          <view class="flex-1 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/50 px-4 py-2.5 shadow-sm">
            <view class="flex items-center gap-2">
              <text class="text-lg animate-breathe">🎯</text>
              <view class="flex-1 min-w-0">
                <text class="text-xs font-bold text-amber-800 block truncate">目标：合成 <text class="text-amber-600">2048</text> 数字方块！</text>
                <text class="text-[10px] text-amber-700/60 block truncate">PC: 方向键/WASD · 手机: 滑动屏幕</text>
              </view>
            </view>
          </view>
          <view
            class="press-3d shrink-0 rounded-2xl px-4 py-2.5 shadow-lg text-sm font-black text-white flex items-center gap-1.5"
            :style="{ background: 'linear-gradient(135deg, #8f7a66 0%, #78716c 100%)' }"
            @click="newGame"
          >
            <text>🔄</text>
            <text>新游戏</text>
          </view>
        </view>

        <!-- 获胜通知 -->
        <view
          v-if="isWon"
          class="mt-3 rounded-2xl p-[1.5px] animate-bounce-in"
          :style="{ backgroundImage: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #ea580c 100%)' }"
        >
          <view class="rounded-2xl bg-gradient-to-r from-yellow-50 to-amber-50 px-4 py-3 flex items-center justify-between">
            <view class="flex items-center gap-3">
              <text class="text-3xl animate-win-burst">🏆</text>
              <view>
                <text class="text-sm font-black text-amber-800 block">恭喜达成 2048！</text>
                <text class="text-[11px] text-amber-700/70">你可以继续挑战更高分数</text>
              </view>
            </view>
            <text class="text-xs font-bold text-amber-700 px-3 py-1 rounded-full bg-amber-200/60">NEW!</text>
          </view>
        </view>
      </view>

      <!-- 游戏区域 -->
      <view
        class="relative rounded-3xl p-3 md:p-4 shadow-2xl animate-slide-in-bottom delay-1"
        :style="{ background: 'linear-gradient(135deg, #bbada0 0%, #a89a8e 100%)' }"
      >
        <!-- 背景空块 -->
        <view class="grid grid-cols-4 gap-2 md:gap-3 mb-[-100%] opacity-40">
          <view
            v-for="r in SIZE"
            :key="`bg-r-${r}`"
            class="contents"
          >
            <view
              v-for="c in SIZE"
              :key="`bg-${r}-${c}`"
              class="aspect-square rounded-xl md:rounded-2xl bg-[rgba(238,228,218,0.35)]"
            />
          </view>
        </view>

        <!-- 实际方块层 -->
        <view class="grid grid-cols-4 gap-2 md:gap-3 relative">
          <template v-for="(row, r) in board" :key="`row-${r}`">
            <view
              v-for="(val, c) in row"
              :key="`tile-${r}-${c}`"
              class="aspect-square relative"
            >
              <view
                v-if="val > 0"
                :key="tileKeys[r][c]"
                class="absolute inset-0 flex items-center justify-center rounded-xl md:rounded-2xl animate-tile-pop transition-all duration-150"
                :class="[
                  getTileStyle(val).bg,
                  getTileStyle(val).text,
                  getTileStyle(val).glow,
                  getTileSize(val),
                ]"
              >
                <!-- 高光 -->
                <view class="absolute top-[12%] left-[15%] w-[30%] h-[18%] rounded-[50%] bg-white/40 blur-[1px] pointer-events-none" />
                <text class="relative drop-shadow-sm z-10">{{ val }}</text>
                <!-- 2048+ 闪烁 -->
                <view
                  v-if="val >= 2048"
                  class="absolute inset-0 rounded-xl md:rounded-2xl bg-white/0 animate-tile-shine pointer-events-none overflow-hidden"
                />
              </view>
            </view>
          </template>
        </view>

        <!-- 游戏结束遮罩 -->
        <view
          v-if="isGameOver"
          class="absolute inset-0 flex flex-col items-center justify-center rounded-3xl z-30 backdrop-blur-md"
          :style="{ background: 'rgba(238,228,218,0.9)' }"
        >
          <view class="relative animate-bounce-in">
            <text class="text-7xl">😵</text>
            <view class="absolute -top-1 -right-3 text-2xl animate-sparkle">💫</view>
          </view>
          <text
            class="mt-4 text-3xl font-black bg-clip-text text-transparent"
            :style="{ backgroundImage: 'linear-gradient(135deg, #78716c, #44403c)' }"
          >游戏结束！</text>
          <view class="flex items-center gap-6 mt-3">
            <view class="text-center">
              <text class="text-xs text-stone-500 block font-semibold">本局得分</text>
              <text class="text-2xl font-black text-orange-600">{{ score }}</text>
            </view>
            <view class="w-px h-10 bg-stone-300" />
            <view class="text-center">
              <text class="text-xs text-amber-600 block font-semibold flex items-center gap-0.5 justify-center">👑 最高</text>
              <text class="text-2xl font-black text-amber-700">{{ best }}</text>
            </view>
          </view>
          <view v-if="score >= best && score > 0" class="mt-3 px-4 py-1.5 rounded-full border animate-pulse"
            :style="{ background: 'rgba(251,191,36,0.2)', borderColor: 'rgba(251,191,36,0.5)' }"
          >
            <text class="text-xs font-bold text-amber-700">🏆 新纪录！</text>
          </view>
          <view
            class="press-3d mt-6 rounded-2xl px-10 py-3.5 shadow-xl text-white font-black text-lg flex items-center gap-2"
            :style="{ backgroundImage: 'linear-gradient(135deg, #8f7a66 0%, #57534e 100%)' }"
            @click="newGame"
          >
            <text>🔄</text> 再来一局
          </view>
        </view>
      </view>

      <!-- 方向按钮（主要用于PC端辅助） -->
      <view class="mt-6 flex flex-col items-center gap-2 animate-slide-in-bottom delay-2">
        <view
          class="press-3d flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg text-white"
          :style="{ backgroundImage: 'linear-gradient(135deg, #bbada0 0%, #a89a8e 100%)' }"
          @click="move('up')"
        >
          <text class="text-xl font-black drop-shadow">▲</text>
        </view>
        <view class="flex gap-2">
          <view
            class="press-3d flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg text-white"
            :style="{ backgroundImage: 'linear-gradient(135deg, #bbada0 0%, #a89a8e 100%)' }"
            @click="move('left')"
          >
            <text class="text-xl font-black drop-shadow">◀</text>
          </view>
          <view
            class="press-3d flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg text-white"
            :style="{ backgroundImage: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }"
            @click="newGame"
          >
            <text class="text-lg font-black drop-shadow">↻</text>
          </view>
          <view
            class="press-3d flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg text-white"
            :style="{ backgroundImage: 'linear-gradient(135deg, #bbada0 0%, #a89a8e 100%)' }"
            @click="move('right')"
          >
            <text class="text-xl font-black drop-shadow">▶</text>
          </view>
        </view>
        <view
          class="press-3d flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg text-white"
          :style="{ backgroundImage: 'linear-gradient(135deg, #bbada0 0%, #a89a8e 100%)' }"
          @click="move('down')"
        >
          <text class="text-xl font-black drop-shadow">▼</text>
        </view>
      </view>

      <view class="mt-4 mb-8 text-center">
        <text class="text-[11px] text-stone-400">💡 合并相同数字 · 数字越大得分越高 · 挑战你的最高纪录！</text>
      </view>
    </view>

    <style>
      @keyframes tile-pop {
        0% { transform: scale(0) rotate(-10deg); opacity: 0; }
        60% { transform: scale(1.15) rotate(5deg); opacity: 1; }
        100% { transform: scale(1) rotate(0); }
      }
      .animate-tile-pop { animation: tile-pop 0.22s cubic-bezier(0.34, 1.56, 0.64, 1) both; }

      @keyframes tile-shine {
        0% { background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.6) 50%, transparent 60%); background-position: -200% 0; }
        100% { background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.5) 50%, transparent 60%); background-position: 200% 0; }
      }
      .animate-tile-shine {
        background-size: 200% 100%;
        animation: tile-shine 2.2s ease-in-out infinite;
      }

      @keyframes float-score {
        0% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -40px) scale(1.4); }
      }
      .animate-float-score { animation: float-score 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    </style>
  </view>
</template>
