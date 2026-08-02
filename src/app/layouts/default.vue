<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useThemeStore } from '@/app/store'

const themeStore = useThemeStore()
const { themeVars } = storeToRefs(themeStore)
</script>

<template>
  <wd-config-provider :theme-vars="themeVars">
    <slot />
  </wd-config-provider>
</template>
