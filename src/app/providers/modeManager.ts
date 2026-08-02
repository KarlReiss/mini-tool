// 超级助手模式管理器

export type AppMode = 'work' | 'travel' | 'fitness' | 'advanced'
export type FitnessSubMode = 'home' | 'outdoor' | 'gym'
export type AdvancedSubMode = 'study' | 'practice'

export interface ModeConfig {
  id: AppMode
  name: string
  icon: string
  color: string
  gradient: string
}

export const MODE_LIST: ModeConfig[] = [
  { id: 'work', name: '上班模式', icon: '💼', color: '#3b82f6', gradient: 'from-blue-500 to-cyan-500' },
  { id: 'travel', name: '出差模式', icon: '✈️', color: '#f59e0b', gradient: 'from-amber-500 to-orange-500' },
  { id: 'fitness', name: '下班健身', icon: '💪', color: '#10b981', gradient: 'from-green-500 to-emerald-500' },
  { id: 'advanced', name: '高级模式', icon: '🎓', color: '#a855f7', gradient: 'from-purple-500 to-pink-500' },
]

const MODE_KEY = 'app_current_mode'
const FITNESS_SUB_KEY = 'app_fitness_sub'
const ADVANCED_SUB_KEY = 'app_advanced_sub'
const DEFAULT_MODE_KEY = 'app_default_mode'

export function getCurrentMode(): AppMode {
  const saved = uni.getStorageSync(MODE_KEY) as string
  if (saved && MODE_LIST.some(m => m.id === saved)) {
    return saved as AppMode
  }
  // 检查默认模式设置
  const defaultMode = uni.getStorageSync(DEFAULT_MODE_KEY) as string
  if (defaultMode && MODE_LIST.some(m => m.id === defaultMode)) {
    return defaultMode as AppMode
  }
  return 'work'
}

export function setCurrentMode(mode: AppMode): void {
  uni.setStorageSync(MODE_KEY, mode)
}

export function getDefaultMode(): AppMode {
  const saved = uni.getStorageSync(DEFAULT_MODE_KEY) as string
  if (saved && MODE_LIST.some(m => m.id === saved)) {
    return saved as AppMode
  }
  return 'work'
}

export function setDefaultMode(mode: AppMode): void {
  uni.setStorageSync(DEFAULT_MODE_KEY, mode)
}

export function getFitnessSubMode(): FitnessSubMode {
  const saved = uni.getStorageSync(FITNESS_SUB_KEY) as string
  if (saved && ['home', 'outdoor', 'gym'].includes(saved)) {
    return saved as FitnessSubMode
  }
  return 'home'
}

export function setFitnessSubMode(sub: FitnessSubMode): void {
  uni.setStorageSync(FITNESS_SUB_KEY, sub)
}

export function getAdvancedSubMode(): AdvancedSubMode {
  const saved = uni.getStorageSync(ADVANCED_SUB_KEY) as string
  if (saved && ['study', 'practice'].includes(saved)) {
    return saved as AdvancedSubMode
  }
  return 'study'
}

export function setAdvancedSubMode(sub: AdvancedSubMode): void {
  uni.setStorageSync(ADVANCED_SUB_KEY, sub)
}

export function getModeConfig(mode: AppMode): ModeConfig {
  return MODE_LIST.find(m => m.id === mode) || MODE_LIST[0]
}
