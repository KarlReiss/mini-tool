<script lang="ts" setup>
const props = defineProps<{ value: number | string }>()

const animState = ref<'idle' | 'shake' | 'settle'>('idle')

watch(() => props.value, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    animState.value = 'shake'
    setTimeout(() => {
      animState.value = 'settle'
      setTimeout(() => {
        animState.value = 'idle'
      }, 150)
    }, 300)
  }
})
</script>

<template>
  <text
    class="inline-block font-mono"
    :class="{
      'dice-shake': animState === 'shake',
      'dice-settle': animState === 'settle',
    }"
    style="perspective: 300px;"
  >
    {{ typeof value === 'number' ? String(value).padStart(2, '0') : value }}
  </text>
</template>

<style scoped>
.dice-shake {
  animation: diceShake 300ms ease-in-out;
}
.dice-settle {
  animation: diceSettle 150ms ease-out;
}
@keyframes diceShake {
  0%   { transform: translateY(0) scale(1); filter: blur(0); }
  15%  { transform: translateY(-3px) scale(1.06); filter: blur(0.5px); }
  30%  { transform: translateY(2px) scale(1.08); filter: blur(1px); }
  50%  { transform: translateY(-2px) scale(1.05); filter: blur(0.8px); }
  70%  { transform: translateY(1px) scale(1.07); filter: blur(0.5px); }
  85%  { transform: translateY(-1px) scale(1.04); filter: blur(0.2px); }
  100% { transform: translateY(0) scale(1.05); filter: blur(0); }
}
@keyframes diceSettle {
  0%   { transform: scale(1.05) translateY(-1px); }
  40%  { transform: scale(0.97) translateY(0.5px); }
  70%  { transform: scale(1.01) translateY(-0.5px); }
  100% { transform: scale(1) translateY(0); }
}
</style>
