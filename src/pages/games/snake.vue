<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

defineOptions({ name: 'Snake' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '贪吃蛇',
  },
})

const COLS = 17
const ROWS = 17
const INITIAL_SPEED = 200

type Point = { x: number, y: number }

const snake = ref<Point[]>([{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }])
const food = ref<Point>({ x: 12, y: 8 })
const foodKey = ref(0)
const direction = ref<'up' | 'down' | 'left' | 'right'>('right')
const nextDir = ref<'up' | 'down' | 'left' | 'right'>('right')
const isRunning = ref(false)
const isGameOver = ref(false)
const score = ref(0)
const highScore = ref(parseInt(uni.getStorageSync('snake_high') as string) || '0')
const speed = ref(INITIAL_SPEED)
const justAte = ref(false)

const cells = computed(() => {
  const grid: ('empty' | 'head' | 'body' | 'food')[][] = []
  for (let y = 0; y < ROWS; y++) {
    grid[y] = []
    for (let x = 0; x < COLS; x++) {
      grid[y][x] = 'empty'
    }
  }
  snake.value.forEach((seg, i) => {
    if (seg.y >= 0 && seg.y < ROWS && seg.x >= 0 && seg.x < COLS) {
      grid[seg.y][seg.x] = i === 0 ? 'head' : 'body'
    }
  })
  if (food.value.y >= 0 && food.value.y < ROWS) {
    grid[food.value.y][food.value.x] = 'food'
  }
  return grid
})

const snakeLen = computed(() => snake.value.length)

function spawnFood() {
  let pos: Point
  do {
    pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }
  } while (snake.value.some(s => s.x === pos.x && s.y === pos.y))
  food.value = pos
  foodKey.value++
}

function step() {
  direction.value = nextDir.value
  const head = { ...snake.value[0] }
  if (direction.value === 'up') head.y--
  if (direction.value === 'down') head.y++
  if (direction.value === 'left') head.x--
  if (direction.value === 'right') head.x++

  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    gameOver()
    return
  }
  if (snake.value.some(s => s.x === head.x && s.y === head.y)) {
    gameOver()
    return
  }

  const newSnake = [head, ...snake.value]
  if (head.x === food.value.x && head.y === food.value.y) {
    score.value += 10
    justAte.value = true
    setTimeout(() => { justAte.value = false }, 400)
    if (score.value > highScore.value) {
      highScore.value = score.value
      uni.setStorageSync('snake_high', String(highScore.value))
    }
    if (speed.value > 80) speed.value -= 4
    spawnFood()
  }
  else {
    newSnake.pop()
  }
  snake.value = newSnake
}

let timer: number | null = null

function start() {
  if (isRunning.value) return
  if (isGameOver.value) reset()
  isRunning.value = true
  const tick = () => {
    step()
    if (isRunning.value && !isGameOver.value) {
      timer = setTimeout(tick, speed.value) as unknown as number
    }
  }
  tick()
}

function pause() {
  isRunning.value = false
  if (timer) { clearTimeout(timer); timer = null }
}

function reset() {
  pause()
  snake.value = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]
  direction.value = 'right'
  nextDir.value = 'right'
  score.value = 0
  speed.value = INITIAL_SPEED
  isGameOver.value = false
  spawnFood()
}

function gameOver() {
  pause()
  isGameOver.value = true
}

function changeDir(dir: 'up' | 'down' | 'left' | 'right') {
  const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' }
  if (opposite[dir] === direction.value) return
  nextDir.value = dir
}

// 键盘支持（PC端）
function onKey(e: KeyboardEvent) {
  const map: Record<string, 'up' | 'down' | 'left' | 'right'> = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right',
    W: 'up', S: 'down', A: 'left', D: 'right',
  }
  if (map[e.key]) { e.preventDefault(); changeDir(map[e.key]) }
  if (e.key === ' ') { e.preventDefault(); isRunning.value ? pause() : start() }
}

onMounted(() => {
  spawnFood()
  if (typeof window !== 'undefined') window.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  if (timer) clearTimeout(timer)
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <view class="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900 pt-safe relative overflow-hidden">
    <!-- 背景装饰 -->
    <view class="pointer-events-none absolute inset-0 overflow-hidden">
      <view class="absolute -top-10 -left-10 w-60 h-60 rounded-full bg-emerald-500/10 blur-3xl" />
      <view class="absolute -bottom-10 -right-10 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl" />
      <view class="absolute top-1/3 right-1/4 w-40 h-40 rounded-full bg-green-500/5 blur-2xl" />
      <view class="absolute top-10 left-6 text-3xl opacity-10 animate-float">🌿</view>
      <view class="absolute top-40 right-10 text-2xl opacity-10 animate-float delay-2">🍃</view>
      <view class="absolute bottom-32 left-8 text-3xl opacity-10 animate-float delay-4">🌴</view>
    </view>

    <view class="relative m-auto max-w-[480px] px-4 py-4">
      <!-- 分数面板 -->
      <view class="mb-4 animate-fade-in-up">
        <view class="rounded-3xl p-[1.5px] bg-gradient-to-br from-emerald-400/60 via-green-500/40 to-teal-500/60 shadow-2xl shadow-black/30">
          <view class="rounded-3xl bg-black/30 backdrop-blur-md px-5 py-4">
            <view class="flex items-center justify-between">
              <!-- 当前分数 -->
              <view class="flex items-center gap-3">
                <view class="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-lg shadow-emerald-500/40">
                  <text class="text-2xl animate-breathe">🐍</text>
                </view>
                <view>
                  <text class="text-[10px] text-emerald-200/70 block font-semibold">当前得分</text>
                  <text
                    class="text-3xl font-black text-white drop-shadow-lg"
                    :class="{ 'animate-number-pop text-yellow-300': justAte }"
                    :key="score"
                  >{{ score }}</text>
                </view>
              </view>

              <view class="flex items-center gap-3">
                <!-- 长度 -->
                <view class="text-center px-3">
                  <text class="text-[10px] text-emerald-200/60 block font-semibold">身长</text>
                  <text class="text-lg font-bold text-emerald-200">{{ snakeLen }}</text>
                </view>
                <view class="w-px h-8 bg-white/10" />
                <!-- 最高分 -->
                <view class="text-center px-2">
                  <text class="text-[10px] text-yellow-300/80 block font-semibold flex items-center gap-1 justify-center">👑 最高</text>
                  <text class="text-xl font-black text-yellow-300 drop-shadow">{{ highScore }}</text>
                </view>
              </view>
            </view>

            <!-- 速度进度条 -->
            <view class="mt-4">
              <view class="flex items-center justify-between mb-1">
                <text class="text-[10px] text-emerald-200/60 font-semibold">⚡ 速度等级</text>
                <text class="text-[10px] text-emerald-300 font-bold">{{ Math.round((INITIAL_SPEED - speed.value) / 4) + 1 }} 级</text>
              </view>
              <view class="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <view
                  class="h-full rounded-full bg-gradient-to-r from-emerald-400 via-lime-300 to-yellow-300 transition-all duration-300 relative"
                  :style="{ width: ((INITIAL_SPEED - speed.value) / (INITIAL_SPEED - 80) * 100) + '%' }"
                >
                  <view class="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-progress-flow bg-[length:40px_100%]" />
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 游戏区域 -->
      <view class="relative overflow-hidden rounded-3xl p-3 bg-gradient-to-br from-green-950/80 to-emerald-950/80 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/50 animate-slide-in-bottom delay-1">
        <!-- 棋盘格背景 -->
        <view class="absolute inset-3 rounded-2xl opacity-40"
          :style="{
            backgroundImage: `
              linear-gradient(rgba(16,185,129,0.08) 1px, transparent 1px),
              linear-gradient(90deg, rgba(16,185,129,0.08) 1px, transparent 1px)
            `,
            backgroundSize: `${100 / COLS}% ${100 / ROWS}%`,
          }"
        />

        <view
          v-for="(row, y) in cells"
          :key="y"
          class="flex"
        >
          <view
            v-for="(cell, x) in row"
            :key="x"
            class="aspect-square flex-1 relative"
          >
            <!-- 空格子（暗格底） -->
            <view
              v-if="cell === 'empty'"
              class="absolute inset-[1px] rounded-sm bg-white/[0.02]"
            />

            <!-- 蛇头 -->
            <view
              v-if="cell === 'head'"
              class="absolute inset-[1px] rounded-[6px] bg-gradient-to-br from-emerald-300 via-green-400 to-emerald-600 shadow-lg shadow-emerald-500/50 flex items-center justify-center animate-pop-in z-10"
              :key="`h-${snake[0].x}-${snake[0].y}`"
            >
              <!-- 眼睛 -->
              <view class="absolute inset-0 flex items-center justify-center gap-[15%]"
                :class="{
                  'flex-row': direction === 'left' || direction === 'right',
                  'flex-col': direction === 'up' || direction === 'down',
                }"
              >
                <view class="w-[12%] h-[12%] bg-white rounded-full relative">
                  <view class="absolute w-[50%] h-[50%] bg-stone-900 rounded-full"
                    :class="{
                      'top-0 left-0': direction === 'up' || direction === 'left',
                      'bottom-0 right-0': direction === 'down' || direction === 'right',
                    }"
                  />
                </view>
                <view class="w-[12%] h-[12%] bg-white rounded-full relative">
                  <view class="absolute w-[50%] h-[50%] bg-stone-900 rounded-full"
                    :class="{
                      'top-0 left-0': direction === 'up' || direction === 'left',
                      'bottom-0 right-0': direction === 'down' || direction === 'right',
                    }"
                  />
                </view>
              </view>
              <!-- 高光 -->
              <view class="absolute top-[12%] left-[15%] w-[25%] h-[18%] rounded-full bg-white/50" />
            </view>

            <!-- 蛇身 -->
            <view
              v-if="cell === 'body'"
              class="absolute inset-[1.5px] rounded-[4px] bg-gradient-to-br from-lime-400 via-green-500 to-emerald-600 shadow-md shadow-emerald-500/30 animate-pop-in"
            >
              <view class="absolute inset-[15%] rounded-[2px] bg-white/10" />
            </view>

            <!-- 食物 -->
            <view
              v-if="cell === 'food'"
              class="absolute inset-0 flex items-center justify-center z-20"
            >
              <view :key="foodKey" class="relative animate-bounce-in">
                <!-- 光晕 -->
                <view class="absolute -inset-[25%] rounded-full bg-red-500/30 animate-pulse-ring" />
                <view class="absolute -inset-[50%] rounded-full bg-red-500/10 animate-pulse-ring delay-1" />
                <!-- 苹果 -->
                <view class="relative w-[70%] h-[70%] mx-auto rounded-full bg-gradient-to-br from-red-400 via-rose-500 to-red-700 shadow-lg shadow-red-500/60">
                  <view class="absolute -top-[15%] left-1/2 -translate-x-1/2 w-[12%] h-[22%] rounded-t-full bg-amber-700 rotate-12" />
                  <view class="absolute -top-[8%] left-[58%] w-[30%] h-[25%] rounded-[50%] bg-emerald-500 -rotate-45 origin-bottom-left" />
                  <view class="absolute top-[20%] left-[22%] w-[25%] h-[18%] rounded-full bg-white/60 blur-[1px]" />
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 游戏结束遮罩 -->
        <view
          v-if="isGameOver"
          class="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-black/75 backdrop-blur-sm z-30"
        >
          <view class="relative animate-bounce-in">
            <text class="text-6xl">💀</text>
            <view class="absolute -top-1 -right-2 text-2xl animate-sparkle">💔</view>
          </view>
          <text class="text-3xl font-black text-white mt-4 drop-shadow-lg">游戏结束</text>
          <view class="flex items-center gap-5 mt-2">
            <view class="text-center">
              <text class="text-xs text-emerald-200/60 block">得分</text>
              <text class="text-2xl font-black text-emerald-300">{{ score }}</text>
            </view>
            <view class="w-px h-8 bg-white/20" />
            <view class="text-center">
              <text class="text-xs text-yellow-300/70 block">最高</text>
              <text class="text-2xl font-black text-yellow-300">{{ highScore }}</text>
            </view>
          </view>
          <view v-if="score >= highScore && score > 0" class="mt-3 px-4 py-1.5 rounded-full bg-yellow-400/20 border border-yellow-400/40 animate-pulse">
            <text class="text-xs font-bold text-yellow-300">🏆 新纪录！</text>
          </view>
          <view
            class="mt-6 press-3d rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 px-10 py-3 shadow-lg shadow-emerald-500/40"
            @click="reset(); start()"
          >
            <text class="font-black text-white text-lg flex items-center gap-2">
              <text>🔄</text> 再来一局
            </text>
          </view>
        </view>

        <!-- 开始遮罩 -->
        <view
          v-else-if="!isRunning && !isGameOver"
          class="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-black/60 backdrop-blur-sm z-30"
        >
          <view class="relative">
            <text class="text-7xl animate-breathe">🐍</text>
            <view class="absolute -top-2 -right-3 text-3xl animate-sparkle">✨</view>
            <view class="absolute -bottom-1 -left-3 text-2xl animate-sparkle delay-2">🍎</view>
          </view>
          <text class="text-3xl font-black text-white mt-4 tracking-wider drop-shadow-lg">贪 吃 蛇</text>
          <text class="mt-2 text-sm text-emerald-200/80">吃苹果得分，不要撞墙和咬自己！</text>
          <view class="mt-2 flex items-center gap-2 text-[11px] text-white/40">
            <text class="px-2 py-0.5 rounded bg-white/10">方向键/WASD</text>
            <text class="px-2 py-0.5 rounded bg-white/10">空格暂停</text>
          </view>
          <view
            class="mt-6 press-3d rounded-2xl bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 px-12 py-3.5 shadow-xl shadow-emerald-500/50"
            @click="start"
          >
            <text class="font-black text-white text-lg flex items-center gap-2">
              <text class="animate-breathe">▶</text> 开始游戏
            </text>
          </view>
        </view>

        <!-- 暂停遮罩 -->
        <view
          v-else-if="!isRunning"
          class="absolute inset-0 flex items-center justify-center rounded-3xl bg-black/60 backdrop-blur-sm z-30"
        >
          <view class="text-center animate-pop-in">
            <text class="text-6xl">⏸</text>
            <text class="text-2xl font-black text-white mt-3">已暂停</text>
            <text class="text-xs text-white/50 mt-1 block">按 空格 / 开始键 继续</text>
          </view>
        </view>
      </view>

      <!-- 控制按钮 -->
      <view class="mt-6 flex flex-col items-center gap-2 animate-slide-in-bottom delay-2">
        <view
          class="press-3d flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/80 to-green-700/80 border border-emerald-400/40 shadow-lg shadow-emerald-900/50 backdrop-blur-sm"
          @click="changeDir('up')"
        >
          <text class="text-2xl text-white drop-shadow">▲</text>
        </view>
        <view class="flex gap-2">
          <view
            class="press-3d flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/80 to-green-700/80 border border-emerald-400/40 shadow-lg shadow-emerald-900/50 backdrop-blur-sm"
            @click="changeDir('left')"
          >
            <text class="text-2xl text-white drop-shadow">◀</text>
          </view>
          <view
            class="press-3d flex h-14 w-14 items-center justify-center rounded-2xl border shadow-lg backdrop-blur-sm"
            :class="isRunning
              ? 'bg-gradient-to-br from-amber-400/80 to-orange-600/80 border-amber-300/40 shadow-amber-900/50'
              : 'bg-gradient-to-br from-green-400/80 to-emerald-600/80 border-emerald-300/40 shadow-emerald-900/50'"
            @click="isRunning ? pause() : start()"
          >
            <text class="text-2xl">{{ isRunning ? '⏸' : '▶' }}</text>
          </view>
          <view
            class="press-3d flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/80 to-green-700/80 border border-emerald-400/40 shadow-lg shadow-emerald-900/50 backdrop-blur-sm"
            @click="changeDir('right')"
          >
            <text class="text-2xl text-white drop-shadow">▶</text>
          </view>
        </view>
        <view
          class="press-3d flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/80 to-green-700/80 border border-emerald-400/40 shadow-lg shadow-emerald-900/50 backdrop-blur-sm"
          @click="changeDir('down')"
        >
          <text class="text-2xl text-white drop-shadow">▼</text>
        </view>
      </view>

      <view class="mt-4 flex justify-between items-center">
        <text class="text-xs text-emerald-200/40">💡 PC: 方向键/WASD控制 · 空格暂停</text>
        <text
          class="text-xs text-white/40 press-fade px-3 py-1 rounded-lg bg-white/5 border border-white/10"
          @click="reset"
        >🔄 重置</text>
      </view>
    </view>
  </view>
</template>
