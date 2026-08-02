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

/** Wot UI 亮色主题变量（与页面色板保持一致） */
const LIGHT_THEME_VARS: ConfigProviderThemeVars = {
  colorTheme: '#3b82f6',
  colorPrimary: '#3b82f6',
  colorSuccess: '#22c55e',
  colorWarning: '#eab308',
  colorDanger: '#ef4444',
  colorInfo: '#64748b',
  colorWhite: '#ffffff',
  colorBlack: '#111827',
  // 背景 & 表面
  colorBgPage: '#f5f7fb',
  colorBgContainer: '#ffffff',
  colorBgCard: '#ffffff',
  colorBgMask: 'rgba(0, 0, 0, 0.6)',
  colorBgFloat: '#ffffff',
  // 文字
  colorTextPrimary: '#111827',
  colorTextRegular: '#374151',
  colorTextSecondary: '#6b7280',
  colorTextPlaceholder: '#9ca3af',
  colorTextDisabled: '#c5c8ce',
  // 边框 & 分割线
  colorBorder: '#e5e7eb',
  colorBorderLight: '#f1f5f9',
  colorBorderExtraLight: '#f8fafc',
  // Tabbar
  tabbarBgColor: '#ffffff',
  tabbarItemColor: '#94a3b8',
  tabbarItemActiveColor: '#3b82f6',
  // 输入框
  inputBgColor: '#f8fafc',
  inputBorderColor: '#e2e8f0',
  // 按钮
  btnDefaultColor: '#111827',
  btnDefaultBgColor: '#ffffff',
  btnDefaultBorderColor: '#e5e7eb',
}

/** Wot UI 暗色主题变量（与页面色板保持一致） */
const DARK_THEME_VARS: ConfigProviderThemeVars = {
  colorTheme: '#3b82f6',
  colorPrimary: '#3b82f6',
  colorSuccess: '#22c55e',
  colorWarning: '#eab308',
  colorDanger: '#ef4444',
  colorInfo: '#64748b',
  colorWhite: '#ffffff',
  colorBlack: '#0b0f1a',
  // 背景 & 表面
  colorBgPage: '#0b0f1a',
  colorBgContainer: '#141b2d',
  colorBgCard: '#141b2d',
  colorBgMask: 'rgba(0, 0, 0, 0.7)',
  colorBgFloat: '#1a2332',
  // 文字
  colorTextPrimary: '#f8fafc',
  colorTextRegular: '#e2e8f0',
  colorTextSecondary: '#94a3b8',
  colorTextPlaceholder: '#64748b',
  colorTextDisabled: '#475569',
  // 边框 & 分割线
  colorBorder: '#1f2937',
  colorBorderLight: '#1a2332',
  colorBorderExtraLight: '#0f1623',
  // Tabbar
  tabbarBgColor: '#0f1623',
  tabbarItemColor: '#94a3b8',
  tabbarItemActiveColor: '#60a5fa',
  // 输入框
  inputBgColor: '#0f1623',
  inputBorderColor: '#1f2937',
  // 按钮
  btnDefaultColor: '#e2e8f0',
  btnDefaultBgColor: '#141b2d',
  btnDefaultBorderColor: '#1f2937',
}

export const useThemeStore = defineStore(
  EventsConfigs.pinia.theme,
  () => {
    // 默认亮色，用户可以手动切换
    const mode = ref<ThemeMode>('light')
    const fontSize = ref<FontSize>('normal')
    const systemTheme = ref(getSystemTheme())

    /** 解析后的实际主题：light / dark */
    const theme = computed<'light' | 'dark'>(() => {
      if (mode.value === 'system') return systemTheme.value
      return mode.value
    })

    /** Wot UI ConfigProvider themeVars：根据当前主题自动返回对应色板 */
    const themeVars = computed<ConfigProviderThemeVars>(() => {
      return theme.value === 'dark' ? DARK_THEME_VARS : LIGHT_THEME_VARS
    })

    const fontConfig = computed(() => FONT_CONFIGS[fontSize.value])
    const fontScale = computed(() => fontConfig.value.scale)

    /** 切换模式：light / dark / system */
    function setMode(next: ThemeMode) {
      mode.value = next
    }

    /** 一键在 light / dark 之间切换（方便按钮使用） */
    function toggleLightDark() {
      mode.value = theme.value === 'dark' ? 'light' : 'dark'
    }

    function setFontSize(next: FontSize) {
      fontSize.value = next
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
      setMode,
      toggleLightDark,
      setFontSize,
      listenSystemTheme,
      refreshSystemTheme,
    }
  },
  {
    persist: true,
  },
)
