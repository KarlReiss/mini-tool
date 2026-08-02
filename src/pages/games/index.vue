<script lang="ts" setup>
defineOptions({ name: 'Games' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '娱乐游戏',
  },
})

const games = [
  {
    name: '贪吃蛇',
    desc: '经典贪吃蛇，吃食物得分，速度递增',
    icon: '🐍',
    color: 'from-emerald-400 via-green-400 to-teal-500',
    shadow: 'shadow-emerald-500/40',
    badge: '经典',
    path: '/pages/games/snake',
  },
  {
    name: '2048',
    desc: '合并相同数字，挑战 2048 高分',
    icon: '🔢',
    color: 'from-orange-400 via-amber-400 to-yellow-500',
    shadow: 'shadow-orange-500/40',
    badge: '益智',
    path: '/pages/games/game2048',
  },
  {
    name: '扫雷',
    desc: '逻辑推理，找出所有安全方块',
    icon: '💣',
    color: 'from-slate-500 via-gray-600 to-zinc-700',
    shadow: 'shadow-slate-500/40',
    badge: '推理',
    path: '/pages/games/minesweeper',
  },
  {
    name: '井字棋',
    desc: '人机对战 / 双人对战，三连获胜',
    icon: '⭕',
    color: 'from-sky-400 via-blue-400 to-cyan-500',
    shadow: 'shadow-sky-500/40',
    badge: '对战',
    path: '/pages/games/tictactoe',
  },
  {
    name: '翻牌记忆',
    desc: '翻牌配对，挑战你的超强记忆力',
    icon: '🃏',
    color: 'from-violet-400 via-purple-400 to-indigo-500',
    shadow: 'shadow-violet-500/40',
    badge: '记忆',
    path: '/pages/games/memory',
  },
  {
    name: '打地鼠',
    desc: '30 秒疯狂挑战，连击得高分',
    icon: '🐹',
    color: 'from-amber-400 via-orange-400 to-red-400',
    shadow: 'shadow-amber-500/40',
    badge: '反应',
    path: '/pages/games/whackmole',
  },
  {
    name: '猜数字',
    desc: '限定次数内猜出目标数字',
    icon: '🎯',
    color: 'from-pink-400 via-rose-400 to-fuchsia-500',
    shadow: 'shadow-pink-500/40',
    badge: '逻辑',
    path: '/pages/games/guessnumber',
  },
]

function navigate(path: string) {
  uni.navigateTo({ url: path })
}
</script>

<template>
  <view class="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 pt-safe relative overflow-hidden">
    <!-- 背景装饰 像素/游戏元素 -->
    <view class="pointer-events-none absolute inset-0 overflow-hidden">
      <view class="absolute top-6 left-6 text-6xl opacity-[0.07] animate-float">🎮</view>
      <view class="absolute top-28 right-8 text-5xl opacity-[0.06] animate-float delay-2">🕹️</view>
      <view class="absolute top-64 -left-4 text-7xl opacity-[0.05] animate-float delay-4">👾</view>
      <view class="absolute bottom-52 right-4 text-6xl opacity-[0.06] animate-float delay-3">🎰</view>
      <view class="absolute bottom-16 left-10 text-5xl opacity-[0.05] animate-float delay-5">🎲</view>
      <view class="absolute top-1/2 right-1/4 text-4xl opacity-[0.04] animate-tilt">⭐</view>
      <view class="absolute top-1/3 left-1/3 text-3xl opacity-[0.05] animate-spin-slow">✨</view>
    </view>

    <view class="relative m-auto max-w-[480px] px-4 py-6">
      <!-- 标题区 -->
      <view class="mb-6 animate-fade-in-up">
        <view class="flex items-center gap-3 mb-3">
          <view class="h-10 w-1.5 rounded-full bg-gradient-to-b from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30" />
          <view>
            <text class="text-2xl font-black text-gray-800">娱乐游戏中心</text>
            <text class="block text-xs text-gray-400 mt-0.5">🕹️ 任天堂风格 · 经典怀旧 · 持续更新</text>
          </view>
        </view>

        <!-- 游戏统计卡片 -->
        <view class="rounded-3xl p-[1.5px] bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 shadow-xl shadow-purple-500/20 mt-5">
          <view class="rounded-3xl bg-white/90 backdrop-blur-sm p-5">
            <view class="flex items-center justify-between">
              <view class="text-center flex-1">
                <view class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-400 to-purple-500 shadow-lg shadow-purple-500/30 mb-2">
                  <text class="text-2xl animate-breathe">🎮</text>
                </view>
                <text class="block text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{{ games.length }}</text>
                <text class="block text-[11px] text-gray-400 mt-0.5">精选游戏</text>
              </view>
              <view class="w-px h-14 bg-gradient-to-b from-transparent via-gray-200 to-transparent mx-2" />
              <view class="text-center flex-1">
                <view class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/30 mb-2">
                  <text class="text-2xl animate-tilt">🏆</text>
                </view>
                <text class="block text-3xl font-black bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">∞</text>
                <text class="block text-[11px] text-gray-400 mt-0.5">本地存档</text>
              </view>
              <view class="w-px h-14 bg-gradient-to-b from-transparent via-gray-200 to-transparent mx-2" />
              <view class="text-center flex-1">
                <view class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/30 mb-2">
                  <text class="text-2xl animate-sparkle">⭐</text>
                </view>
                <text class="block text-3xl font-black bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">FREE</text>
                <text class="block text-[11px] text-gray-400 mt-0.5">永久免费</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 游戏卡片网格 -->
      <view class="grid grid-cols-2 gap-4 mb-8">
        <view
          v-for="(game, i) in games"
          :key="game.name"
          class="group animate-fade-in-up card-hover press-lift cursor-pointer overflow-hidden rounded-3xl shadow-md"
          :class="game.shadow"
          :style="{ animationDelay: i * 0.07 + 's' }"
          @click="navigate(game.path)"
        >
          <!-- 上半部分：彩色渐变 + 图标 -->
          <view :class="`bg-gradient-to-br ${game.color} p-6 relative overflow-hidden`">
            <!-- 装饰圆形 -->
            <view class="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/10" />
            <view class="absolute -bottom-6 -left-6 w-16 h-16 rounded-full bg-white/10" />
            <view class="absolute top-2 right-3 w-3 h-3 rounded-full bg-white/30 animate-sparkle" />

            <!-- 小标签 -->
            <view class="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-black shadow-sm"
              :class="{
                'text-emerald-600': game.badge === '经典',
                'text-orange-600': game.badge === '益智',
                'text-slate-600': game.badge === '推理',
                'text-blue-600': game.badge === '对战',
                'text-violet-600': game.badge === '记忆',
                'text-amber-600': game.badge === '反应',
                'text-pink-600': game.badge === '逻辑',
              }"
            >
              {{ game.badge }}
            </view>

            <!-- 游戏主图标 -->
            <view class="relative pt-4">
              <text
                class="text-6xl block drop-shadow-lg transition-transform duration-300"
                :class="{
                  'animate-tilt': i % 3 === 0,
                  'animate-breathe': i % 3 === 1,
                  'animate-float': i % 3 === 2,
                }"
              >{{ game.icon }}</text>

              <!-- 悬浮进入指示箭头 -->
              <view class="absolute right-0 bottom-0 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 group-hover:bg-white">
                <text class="text-base font-black text-gray-700">→</text>
              </view>
            </view>
          </view>

          <!-- 下半部分：信息 -->
          <view class="bg-white p-4 relative">
            <view class="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent" />
            <text class="text-lg font-black text-gray-800 block tracking-tight">{{ game.name }}</text>
            <text class="mt-1.5 block text-xs text-gray-400 leading-relaxed line-clamp-2 min-h-[32px]">{{ game.desc }}</text>

            <!-- 开始按钮 -->
            <view
              class="mt-3 py-2 rounded-xl text-center text-xs font-black text-white shadow-md transition-all duration-300 group-hover:shadow-lg"
              :class="`bg-gradient-to-r ${game.color}`"
            >
              <view class="flex items-center justify-center gap-1">
                <text>开始游戏</text>
                <text class="transition-transform duration-300 group-hover:translate-x-1">▶</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部信息 -->
      <view class="rounded-3xl p-[1.5px] bg-gradient-to-br from-gray-200 via-white/60 to-gray-200 mb-20 animate-fade-in-up delay-5">
        <view class="rounded-3xl bg-white/70 backdrop-blur-sm p-5 text-center">
          <view class="flex items-center justify-center gap-2 mb-2">
            <text class="text-xl animate-sparkle">✨</text>
            <text class="text-sm font-bold text-gray-700">精选 7 款小游戏，欢乐无极限</text>
            <text class="text-xl animate-sparkle delay-2">✨</text>
          </view>
          <text class="text-xs text-gray-400 block">每款游戏都有本地排行榜 · 记录你的辉煌战绩</text>
          <view class="mt-4 flex items-center justify-center gap-2 text-2xl opacity-60">
            <text class="animate-float">🎮</text>
            <text class="animate-float delay-1">🕹️</text>
            <text class="animate-float delay-2">👾</text>
            <text class="animate-float delay-3">🎰</text>
            <text class="animate-float delay-4">🎲</text>
          </view>
        </view>
      </view>

      <view class="text-center pb-4">
        <text class="text-[11px] text-gray-300">Made with 💖 · 经典怀旧 · 快乐游戏</text>
      </view>
    </view>
  </view>
</template>
