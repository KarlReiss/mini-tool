// 喝水提醒共享工具
const STORAGE_KEY = 'water_data'
const HOURS_KEY = 'water_hours'

export interface WaterData {
  count: number
  lastDrinkTime: number
  history: { time: number }[]
}

export function getWaterData(): WaterData {
  const saved = uni.getStorageSync(STORAGE_KEY)
  if (saved) {
    try {
      return JSON.parse(saved as string)
    }
    catch {
      return { count: 0, lastDrinkTime: 0, history: [] }
    }
  }
  return { count: 0, lastDrinkTime: 0, history: [] }
}

export function getWaterHours(): number {
  const val = uni.getStorageSync(HOURS_KEY)
  return Number.parseFloat(val as string) || 1
}

// 获取距下次喝水倒计时（秒），null 表示无需提醒
export function getWaterCountdown(now: Date = new Date()): {
  totalSeconds: number
  minutes: number
  seconds: number
  isUrgent: boolean // <= 5 分钟
} | null {
  const data = getWaterData()
  if (data.lastDrinkTime === 0)
    return null
  const hours = getWaterHours()
  const nextTime = data.lastDrinkTime + hours * 3600 * 1000
  const diff = nextTime - now.getTime()
  if (diff <= 0) {
    return { totalSeconds: 0, minutes: 0, seconds: 0, isUrgent: true }
  }
  const totalSeconds = Math.floor(diff / 1000)
  return {
    totalSeconds,
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
    isUrgent: totalSeconds <= 300,
  }
}

// 是否已到喝水时间
export function isWaterTime(now: Date = new Date()): boolean {
  const data = getWaterData()
  if (data.lastDrinkTime === 0)
    return false
  const hours = getWaterHours()
  const nextTime = data.lastDrinkTime + hours * 3600 * 1000
  return now.getTime() >= nextTime
}

export function recordDrink(): void {
  const data = getWaterData()
  const now = Date.now()
  data.count++
  data.lastDrinkTime = now
  data.history.push({ time: now })
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(data))
}

export function getTodayCups(): number {
  const data = getWaterData()
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  return data.history.filter(h => h.time >= start).length
}

export const WATER_DAILY_GOAL = 8
