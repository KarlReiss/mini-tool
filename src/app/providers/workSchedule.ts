export interface WorkSchedule {
  morningStart: string // '09:00'
  morningEnd: string // '12:00'
  afternoonStart: string // '14:00'
  afternoonEnd: string // '19:00'
  workDays: number[] // [1,2,3,4,5] 周一到周五，0=周日
  breakInterval: number // 40 分钟休息间隔
}

export const DEFAULT_SCHEDULE: WorkSchedule = {
  morningStart: '09:00',
  morningEnd: '12:00',
  afternoonStart: '14:00',
  afternoonEnd: '19:00',
  workDays: [1, 2, 3, 4, 5],
  breakInterval: 40,
}

const STORAGE_KEY = 'work_schedule'

export function getSchedule(): WorkSchedule {
  try {
    const data = uni.getStorageSync(STORAGE_KEY)
    if (data) {
      return { ...DEFAULT_SCHEDULE, ...JSON.parse(data as string) }
    }
  }
  catch {}
  return { ...DEFAULT_SCHEDULE }
}

export function saveSchedule(schedule: WorkSchedule): void {
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(schedule))
}

export function isWorkDay(schedule?: WorkSchedule): boolean {
  const s = schedule || getSchedule()
  const day = new Date().getDay()
  return s.workDays.includes(day)
}

export type TimePeriod = 'before_work' | 'morning' | 'lunch' | 'afternoon' | 'after_work'

export function getTimePeriod(schedule?: WorkSchedule, now?: Date): TimePeriod {
  const s = schedule || getSchedule()
  const current = now || new Date()
  const currentMinutes = current.getHours() * 60 + current.getMinutes()
  const ms = parseTimeToMinutes(s.morningStart)
  const me = parseTimeToMinutes(s.morningEnd)
  const as = parseTimeToMinutes(s.afternoonStart)
  const ae = parseTimeToMinutes(s.afternoonEnd)

  if (currentMinutes < ms) return 'before_work'
  if (currentMinutes < me) return 'morning'
  if (currentMinutes < as) return 'lunch'
  if (currentMinutes < ae) return 'afternoon'
  return 'after_work'
}

export function getCountdown(targetTime: string, now?: Date): {
  hours: number
  minutes: number
  seconds: number
  totalSeconds: number
} {
  const current = now || new Date()
  const [th, tm] = targetTime.split(':').map(Number)
  const target = new Date(current)
  target.setHours(th, tm, 0, 0)

  let diff = target.getTime() - current.getTime()
  if (diff < 0) diff = 0

  const totalSeconds = Math.floor(diff / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { hours, minutes, seconds, totalSeconds }
}

export interface BreakInfo {
  currentCycleStart: string
  currentCycleEnd: string
  workedMinutes: number
  remainingMinutes: number
  isBreakTime: boolean
  nextBreakTime: string
}

export interface PeriodProgress {
  percent: number // 0~100
  elapsedMinutes: number
  totalMinutes: number
}

// 获取当前时段进度
export function getPeriodProgress(schedule?: WorkSchedule, now?: Date): PeriodProgress {
  const s = schedule || getSchedule()
  const current = now || new Date()
  const currentMinutes = current.getHours() * 60 + current.getMinutes() + current.getSeconds() / 60
  const period = getTimePeriod(s, current)

  const ms = parseTimeToMinutes(s.morningStart)
  const me = parseTimeToMinutes(s.morningEnd)
  const as = parseTimeToMinutes(s.afternoonStart)
  const ae = parseTimeToMinutes(s.afternoonEnd)

  let periodStart: number
  let periodEnd: number

  if (period === 'morning') {
    periodStart = ms
    periodEnd = me
  }
  else if (period === 'afternoon') {
    periodStart = as
    periodEnd = ae
  }
  else if (period === 'before_work') {
    return { percent: 0, elapsedMinutes: 0, totalMinutes: ms - currentMinutes }
  }
  else if (period === 'lunch') {
    periodStart = me
    periodEnd = as
  }
  else {
    return { percent: 100, elapsedMinutes: 0, totalMinutes: 0 }
  }

  const total = periodEnd - periodStart
  const elapsed = Math.max(0, currentMinutes - periodStart)
  const percent = Math.min(100, Math.round((elapsed / total) * 100))

  return {
    percent,
    elapsedMinutes: Math.floor(elapsed),
    totalMinutes: total,
  }
}

export function getBreakInfo(schedule?: WorkSchedule, now?: Date): BreakInfo {
  const s = schedule || getSchedule()
  const current = now || new Date()
  const currentMinutes = current.getHours() * 60 + current.getMinutes()
  const currentSeconds = current.getSeconds()
  const period = getTimePeriod(s, current)

  const ms = parseTimeToMinutes(s.morningStart)
  const me = parseTimeToMinutes(s.morningEnd)
  const as = parseTimeToMinutes(s.afternoonStart)
  const ae = parseTimeToMinutes(s.afternoonEnd)

  let periodStart: number
  let periodEnd: number

  if (period === 'morning') {
    periodStart = ms
    periodEnd = me
  }
  else if (period === 'afternoon') {
    periodStart = as
    periodEnd = ae
  }
  else {
    return {
      currentCycleStart: '',
      currentCycleEnd: '',
      workedMinutes: 0,
      remainingMinutes: 0,
      isBreakTime: false,
      nextBreakTime: '',
    }
  }

  const interval = s.breakInterval
  const periodDuration = periodEnd - periodStart
  const elapsed = currentMinutes - periodStart
  // 当前所在的周期索引（从0开始）
  const cycleIndex = Math.floor(elapsed / interval)
  // 当前周期的起始分钟数
  const cycleStartMin = periodStart + cycleIndex * interval
  const cycleEndMin = Math.min(cycleStartMin + interval, periodEnd)
  // 在当前周期内已工作的分钟数
  const workedInCycle = elapsed - cycleIndex * interval
  // 在当前周期内剩余的分钟数（考虑秒数）
  const remainingInCycle = interval - workedInCycle - (currentSeconds > 0 ? 0 : 0)
  // 是否刚好到达休息点（周期结束的前1分钟内算提醒）
  const isBreakTime = workedInCycle >= interval - 1 && workedInCycle < interval

  return {
    currentCycleStart: formatMinutesToTime(cycleStartMin),
    currentCycleEnd: formatMinutesToTime(cycleEndMin),
    workedMinutes: workedInCycle,
    remainingMinutes: Math.max(0, remainingInCycle),
    isBreakTime,
    nextBreakTime: formatMinutesToTime(cycleEndMin),
  }
}

function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
