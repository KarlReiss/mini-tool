import { computed, onMounted, onUnmounted, ref } from 'vue'

export interface IntervalResult {
  totalSeconds: number
  days: number
  hours: number
  minutes: number
  seconds: number
  isExpired: boolean
  formatted: string
}

export function calculateInterval(targetTime: Date | string): IntervalResult {
  const target = typeof targetTime === 'string' ? new Date(targetTime) : targetTime
  if (Number.isNaN(target.getTime()))
    throw new Error('无效的目标时间')
  const now = new Date()
  const diffMs = target.getTime() - now.getTime()
  const totalSeconds = Math.floor(diffMs / 1000)
  const isExpired = totalSeconds < 0
  const absSeconds = Math.abs(totalSeconds)
  const days = Math.floor(absSeconds / 86400)
  const hours = Math.floor((absSeconds % 86400) / 3600)
  const minutes = Math.floor((absSeconds % 3600) / 60)
  const seconds = absSeconds % 60
  const parts: string[] = []
  if (days > 0) parts.push(`${days}天`)
  if (hours > 0) parts.push(`${hours}时`)
  if (minutes > 0) parts.push(`${minutes}分`)
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}秒`)
  return { totalSeconds, days, hours, minutes, seconds, isExpired, formatted: parts.join(' ') }
}

/**
 * 倒计时 composable
 * @param getTargetMs 返回目标时间毫秒数的函数，返回 <=0 表示无有效目标
 * @param thresholdMs 阈值（毫秒），仅在剩余时间 <= 该值时显示，默认 5 分钟
 */
export function useCountdown(getTargetMs: () => number, thresholdMs = 5 * 60 * 1000) {
  const now = ref(Date.now())
  const isFinish = ref(false)

  let timer: ReturnType<typeof setInterval> | null = null
  onMounted(() => {
    timer = setInterval(() => { now.value = Date.now() }, 1000)
  })
  onUnmounted(() => { if (timer) clearInterval(timer) })

  const targetMs = computed(() => {
    void now.value
    const ms = getTargetMs()
    return ms > 0 && ms <= thresholdMs ? ms : 0
  })

  function onFinish() {
    isFinish.value = true
  }

  return { targetMs, isFinish, onFinish }
}
