import type { ConfigProviderThemeVars } from '@wot-ui/ui'

import { defineStore } from 'pinia'
import { EventsConfigs } from '@/hooks/event'

export type ThemeMode = 'system' | 'light' | 'dark'
export type FontSize = 'small' | 'normal' | 'large'

function getSystemTheme(): 'light' | 'dark' {
  // #ifdef H5
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  // #endif
  // #ifdef MP-WEIXIN
  try {
    const sysInfo = uni.getSystemInfoSync()
    if ((sysInfo as any).theme === 'dark') return 'dark'
  }
  catch {}
  // #endif
  return 'light'
}

export type FontSizeConfig = { scale: number, label: string, sizes: Record<string, number> }

const FONT_CONFIGS: Record<FontSize, FontSizeConfig> = {
  small:  { scale: 0.875, label: '小', sizes: { xs: 17.5, sm: 21, base: 24.5, md: 26.25, lg: 29.75, xl: 35 } },
  normal: { scale: 1,     label: '标准', sizes: { xs: 20, sm: 24, base: 28, md: 30, lg: 34, xl: 40 } },
  large:  { scale: 1.125, label: '大', sizes: { xs: 22.5, sm: 27, base: 31.5, md: 33.75, lg: 38.25, xl: 45 } },
}

export const useThemeStore = defineStore(
  EventsConfigs.pinia.theme,
  () => {
    const mode = ref<ThemeMode>('system')
    const fontSize = ref<FontSize>('normal')
    const systemTheme = ref(getSystemTheme())
    const themeVars = ref<ConfigProviderThemeVars>({})

    const theme = computed<'light' | 'dark'>(() => {
      if (mode.value === 'system') return systemTheme.value
      return mode.value
    })

    const fontConfig = computed(() => FONT_CONFIGS[fontSize.value])
    const fontScale = computed(() => fontConfig.value.scale)

    const setThemeVars = (partialVars: Partial<ConfigProviderThemeVars>) => {
      themeVars.value = { ...themeVars.value, ...partialVars }
    }

    function listenSystemTheme() {
      // #ifdef H5
      if (typeof window !== 'undefined' && window.matchMedia) {
        const mq = window.matchMedia('(prefers-color-scheme: dark)')
        mq.addEventListener('change', () => {
          systemTheme.value = getSystemTheme()
        })
      }
      // #endif
    }

    function refreshSystemTheme() {
      systemTheme.value = getSystemTheme()
    }

    return {
      mode,
      theme,
      fontSize,
      fontScale,
      fontConfig,
      themeVars,
      setThemeVars,
      listenSystemTheme,
      refreshSystemTheme,
    }
  },
  {
    persist: true,
  },
)
