<script setup lang="ts">
defineOptions({ name: 'Games' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '小游戏',
  },
})

const games = [
  { name: '贪吃蛇', icon: '🐍', gradient: 'from-emerald-500 to-teal-500', tag: '经典', path: '/pages/games/snake' },
  { name: '2048', icon: '🔢', gradient: 'from-orange-500 to-amber-500', tag: '益智', path: '/pages/games/game2048' },
  { name: '扫雷', icon: '💣', gradient: 'from-slate-500 to-gray-600', tag: '推理', path: '/pages/games/minesweeper' },
  { name: '井字棋', icon: '⭕', gradient: 'from-sky-500 to-cyan-500', tag: '对战', path: '/pages/games/tictactoe' },
  { name: '翻牌记忆', icon: '🃏', gradient: 'from-violet-500 to-indigo-500', tag: '记忆', path: '/pages/games/memory' },
  { name: '打地鼠', icon: '🐹', gradient: 'from-amber-500 to-red-500', tag: '反应', path: '/pages/games/whackmole' },
  { name: '猜数字', icon: '🎯', gradient: 'from-pink-500 to-rose-500', tag: '逻辑', path: '/pages/games/guessnumber' },
]

function go(path: string) {
  uni.navigateTo({ url: path })
}
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4">
      <!-- 头部 -->
      <view class="mt-4 flex items-center gap-3">
        <view class="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <text class="text-xl">🎮</text>
        </view>
        <view class="flex-1">
          <text class="text-base font-bold text-main">小游戏</text>
          <text class="block text-[11px] text-muted">{{ games.length }} 款</text>
        </view>
      </view>

      <!-- 游戏列表 -->
      <view class="mt-4 grid grid-cols-2 gap-3">
        <view
          v-for="game in games"
          :key="game.name"
          class="rounded-2xl bg-card border border-card overflow-hidden active:scale-[0.97] transition-transform"
          @click="go(game.path)"
        >
          <view :class="`p-4 bg-gradient-to-br ${game.gradient}`">
            <view class="flex items-start justify-between">
              <text class="text-3xl">{{ game.icon }}</text>
              <view class="px-2 py-0.5 rounded-full bg-white/25">
                <text class="text-[10px] font-bold text-white">{{ game.tag }}</text>
              </view>
            </view>
          </view>
          <view class="p-3">
            <text class="block text-sm font-semibold text-main">{{ game.name }}</text>
            <view class="mt-2 py-1.5 rounded-lg text-center text-[11px] font-medium text-white"
              :class="`bg-gradient-to-r ${game.gradient}`"
            >
              开始 →
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
