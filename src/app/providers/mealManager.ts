export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export const MEAL_TYPES: { id: MealType, name: string, emoji: string, timeRange: [string, string] }[] = [
  { id: 'breakfast', name: '早餐', emoji: '🌅', timeRange: ['06:00', '09:30'] },
  { id: 'lunch', name: '午餐', emoji: '🌞', timeRange: ['11:30', '13:30'] },
  { id: 'dinner', name: '晚餐', emoji: '🌙', timeRange: ['17:30', '20:30'] },
  { id: 'snack', name: '加餐', emoji: '🍎', timeRange: ['10:00', '16:00'] },
]
export interface MealRecord { date: string, mealType: MealType, checked: boolean, note: string, timestamp: number }

export const MEAL_RECOMMENDATIONS: Record<string, Record<MealType, string[]>> = {
  'work': {
    breakfast: ['全麦面包/杂粮粥/燕麦片', '搭配鸡蛋或牛奶', '一份蔬果'],
    lunch: ['一荤一素搭配', '主食减半（半碗饭）', '少油少盐选择'],
    dinner: ['七分饱即可', '多吃蔬菜少油腻', '避免夜宵'],
    snack: ['坚果一小把', '新鲜水果', '黑咖啡/无糖茶'],
  },
  'travel': {
    breakfast: ['酒店自助餐选清淡', '高铁便利优先包子/三明治', '避免油炸'],
    lunch: ['高铁轻食套餐', '商务宴选蒸/煮类', '多吃蔬菜解酒'],
    dinner: ['本地家常菜尝鲜', '少喝酒多喝水', '七分饱止筷'],
    snack: ['能量棒/蛋白棒', '无盐坚果', '少糖运动饮料'],
  },
  'fitness-home': {
    breakfast: ['增肌：蛋白×3 + 碳水×2', '减脂：蛋白×2 + 蔬果', '一般：燕麦+蛋+奶'],
    lunch: ['增肌：碳水×体重5g + 蛋白×2g', '减脂：碳水减半 + 蛋白不变', '训练前1小时补碳水'],
    dinner: ['增肌：蛋白为主 + 少量碳水', '减脂：蔬菜+蛋白，戒碳', '训练后30分钟补蛋白'],
    snack: ['蛋白棒1根', '希腊酸奶/无糖酸奶', '香蕉/苹果'],
  },
  'fitness-outdoor': {
    breakfast: ['跑前少量：香蕉1根', '黑咖啡1杯', '避免过饱'],
    lunch: ['正常一荤一素', '运动前2小时完成', '保持七分饱'],
    dinner: ['跑后30分钟内：蛋白+碳水', '如：鸡胸肉+米饭', '补充电解质'],
    snack: ['运动中：能量胶1个/5km', '每15分钟补水100ml', '跑后：蛋白奶昔'],
  },
  'fitness-gym': {
    breakfast: ['碳水×体重2g + 蛋白×1.5g', '如：燕麦+蛋+全麦包', '训练日前加量'],
    lunch: ['训练日碳水×体重6g', '蛋白×体重2g', '多色蔬菜搭配'],
    dinner: ['练后30分钟窗口：蛋白粉+香蕉', '增肌期：牛奶+坚果可作夜宵', '非训练日减量碳水'],
    snack: ['训练前：黑咖啡+香蕉', '练间：BCAA/水', '练后：蛋白棒'],
  },
  'study': {
    breakfast: ['益智：鸡蛋+燕麦+坚果', '全麦面包配牛油果', '1杯牛奶/豆浆'],
    lunch: ['低GI主食防犯困', '糙米/红薯代替白米', '避免重油重糖'],
    dinner: ['少量主食', '核桃+蓝莓健脑', '多吃深绿蔬菜'],
    snack: ['黑巧克力(70%+)', '杏仁/核桃少量', '少奶茶，多喝水/黑咖啡'],
  },
  'practice': {
    breakfast: ['吃饱才有干劲', '杂粮粥+包子+蛋', '搭配水果'],
    lunch: ['一荤一素+杂粮饭', '下午不犯困', '避免暴饮暴食'],
    dinner: ['加班日：简单但营养', '非加班日：正常七分饱', '睡前3小时不食'],
    snack: ['低谷时：香蕉+黑咖啡', '坚果少量补充脑力', '避免高糖饮料'],
  },
}

export function getTodayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function parseHMtoMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export function inTimeRange(now: Date, range: [string, string]): boolean {
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const [start, end] = range.map(parseHMtoMinutes)
  if (start <= end)
    return nowMin >= start && nowMin <= end
  return nowMin >= start || nowMin <= end
}

export function getCurrentMealType(now: Date = new Date()): MealType | null {
  for (const m of MEAL_TYPES) {
    if (inTimeRange(now, m.timeRange))
      return m.id
  }
  return null
}

const MEAL_KEY = 'meal_records'

export function loadMealRecords(): Record<string, Record<MealType, MealRecord>> {
  try {
    const saved = uni.getStorageSync(MEAL_KEY)
    if (saved)
      return JSON.parse(saved as string)
  }
  catch {}
  return {}
}

export function saveMealRecords(v: Record<string, Record<MealType, MealRecord>>) {
  uni.setStorageSync(MEAL_KEY, JSON.stringify(v))
}

function initMealRecord(date: string, type: MealType): MealRecord {
  return { date, mealType: type, checked: false, note: '', timestamp: 0 }
}

export function getTodayMeals(): Record<MealType, MealRecord> {
  const date = getTodayStr()
  const all = loadMealRecords()
  const day = all[date] || ({} as Record<MealType, MealRecord>)
  const result = {} as Record<MealType, MealRecord>
  for (const m of MEAL_TYPES) {
    result[m.id] = day[m.id] || initMealRecord(date, m.id)
  }
  return result
}

export function toggleMeal(type: MealType, checked?: boolean) {
  const date = getTodayStr()
  const all = loadMealRecords()
  if (!all[date])
    all[date] = {} as Record<MealType, MealRecord>
  const cur = all[date][type] || initMealRecord(date, type)
  cur.checked = typeof checked === 'boolean' ? checked : !cur.checked
  cur.timestamp = cur.checked ? Date.now() : 0
  all[date][type] = cur
  saveMealRecords(all)
}

export function setMealNote(type: MealType, note: string) {
  const date = getTodayStr()
  const all = loadMealRecords()
  if (!all[date])
    all[date] = {} as Record<MealType, MealRecord>
  const cur = all[date][type] || initMealRecord(date, type)
  cur.note = note
  all[date][type] = cur
  saveMealRecords(all)
}

export function getMealRecommendation(appMode: string, fitnessSub?: string, advancedSub?: string): Record<MealType, string[]> {
  let key = appMode
  if (appMode === 'fitness' && fitnessSub)
    key = `fitness-${fitnessSub}`
  if (appMode === 'advanced' && advancedSub)
    key = advancedSub
  if (MEAL_RECOMMENDATIONS[key])
    return MEAL_RECOMMENDATIONS[key]
  if (MEAL_RECOMMENDATIONS[appMode])
    return MEAL_RECOMMENDATIONS[appMode]
  return MEAL_RECOMMENDATIONS.work
}

export function countCompletedMealsToday(): number {
  const meals = getTodayMeals()
  return MEAL_TYPES.filter(m => meals[m.id].checked).length
}

export function getMealHistory(days: number): { date: string, completed: number, total: number }[] {
  const result: { date: string, completed: number, total: number }[] = []
  const all = loadMealRecords()
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const day = all[dateStr]
    let completed = 0
    if (day) {
      for (const m of MEAL_TYPES) {
        if (day[m.id]?.checked)
          completed++
      }
    }
    result.push({ date: dateStr, completed, total: 4 })
  }
  return result
}

export interface SleepRecord { date: string, bedTime: number | null, wakeTime: number | null, targetHours: number }
export const SLEEP_TARGET_DEFAULT = 8
const SLEEP_KEY = 'sleep_records'

export function loadSleepRecords(): Record<string, SleepRecord> {
  try {
    const saved = uni.getStorageSync(SLEEP_KEY)
    if (saved)
      return JSON.parse(saved as string)
  }
  catch {}
  return {}
}

export function saveSleepRecords(v: Record<string, SleepRecord>) {
  uni.setStorageSync(SLEEP_KEY, JSON.stringify(v))
}

function initSleepRecord(date: string): SleepRecord {
  return { date, bedTime: null, wakeTime: null, targetHours: SLEEP_TARGET_DEFAULT }
}

/**
 * 获取当前睡眠周期的日期key（以就寝日为准）
 * 凌晨0-12点属于昨晚开始的睡眠周期；12-24点属于今晚开始的睡眠周期
 */
function getSleepCycleDate(now: Date = new Date()): string {
  const h = now.getHours()
  if (h < 12) {
    const d = new Date(now)
    d.setDate(d.getDate() - 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function getTodaySleep(): SleepRecord {
  const date = getSleepCycleDate()
  const all = loadSleepRecords()
  return all[date] || initSleepRecord(date)
}

/**
 * 获取符合中国作息的默认就寝时间（当前睡眠周期 23:00）
 */
function getDefaultBedTime(now: Date = new Date()): number {
  const cycleDate = getSleepCycleDate(now)
  const [y, m, d] = cycleDate.split('-').map(Number)
  return new Date(y, m - 1, d, 23, 0, 0).getTime()
}

/**
 * 获取符合中国作息的默认起床时间（睡眠周期次日 07:00）
 */
function getDefaultWakeTime(now: Date = new Date()): number {
  const cycleDate = getSleepCycleDate(now)
  const [y, m, d] = cycleDate.split('-').map(Number)
  // 默认起床时间为睡眠周期次日 07:00
  return new Date(y, m - 1, d + 1, 7, 0, 0).getTime()
}

/**
 * 判断当前时间是否在合理的就寝时段（20:00 - 次日 02:00）
 */
function isReasonableBedTime(now: Date = new Date()): boolean {
  const h = now.getHours()
  return h >= 20 || h <= 2
}

/**
 * 判断当前时间是否在合理的起床时段（04:00 - 10:00）
 */
function isReasonableWakeTime(now: Date = new Date()): boolean {
  const h = now.getHours()
  return h >= 4 && h <= 10
}

export function recordBedTime(ts?: number) {
  const date = getSleepCycleDate()
  const all = loadSleepRecords()
  const cur = all[date] || initSleepRecord(date)
  // 如果传了自定义时间直接用；否则判断当前是否在合理就寝时段，不在则用默认 23:00
  if (typeof ts === 'number') {
    cur.bedTime = ts
  }
  else if (isReasonableBedTime()) {
    cur.bedTime = Date.now()
  }
  else {
    cur.bedTime = getDefaultBedTime()
  }
  all[date] = cur
  saveSleepRecords(all)
}

export function recordWakeTime(ts?: number) {
  const all = loadSleepRecords()
  // 优先匹配最近一个有就寝时间但没有起床时间的睡眠周期，避免跨天错配
  const candidates = Object.keys(all)
    .filter(d => all[d].bedTime != null && all[d].wakeTime == null)
    .sort()
  let date: string
  if (candidates.length > 0) {
    date = candidates[candidates.length - 1]
  }
  else {
    date = getSleepCycleDate()
  }
  const cur = all[date] || initSleepRecord(date)
  // 如果传了自定义时间直接用；否则判断当前是否在合理起床时段，不在则用默认 07:00
  if (typeof ts === 'number') {
    cur.wakeTime = ts
  }
  else if (isReasonableWakeTime()) {
    cur.wakeTime = Date.now()
  }
  else {
    cur.wakeTime = getDefaultWakeTime()
  }
  all[date] = cur
  saveSleepRecords(all)
}

export function resetSleepToday() {
  const date = getSleepCycleDate()
  const all = loadSleepRecords()
  if (all[date]) {
    all[date] = initSleepRecord(date)
    saveSleepRecords(all)
  }
}

export function calcSleepDurationHours(r: SleepRecord): number {
  if (!r.bedTime || !r.wakeTime)
    return 0
  let diff = r.wakeTime - r.bedTime
  // 正常跨天：23:00 就寝 → 次日 07:00 起床，diff 为负，补 24h
  if (diff <= 0)
    diff += 24 * 3600 * 1000
  // 如果按正序算超过 12 小时，说明用户可能先打了起床卡（默认 07:00）再补就寝卡（默认 23:00）
  // 此时实际睡眠时长应为 24h - diff，保证在合理范围 7-9 小时
  const hours = diff / (3600 * 1000)
  if (hours > 12)
    return Math.round((24 - hours) * 10) / 10
  return Math.round(hours * 10) / 10
}

export function getSleepPercent(r: SleepRecord): number {
  const target = r.targetHours || SLEEP_TARGET_DEFAULT
  const hours = calcSleepDurationHours(r)
  return Math.min(100, Math.round(hours / target * 100))
}

export function getSleepHistory(days: number): { date: string, hours: number, percent: number, bedTime: number | null, wakeTime: number | null }[] {
  const result: { date: string, hours: number, percent: number, bedTime: number | null, wakeTime: number | null }[] = []
  const all = loadSleepRecords()
  const cycleDate = getSleepCycleDate()
  const [y, m, d] = cycleDate.split('-').map(Number)
  const base = new Date(y, m - 1, d)
  // 从当前睡眠周期往前推 days 天，保证按睡眠周期对齐
  for (let i = days - 1; i >= 0; i--) {
    const current = new Date(base)
    current.setDate(base.getDate() - i)
    const dateStr = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`
    const r = all[dateStr] || initSleepRecord(dateStr)
    result.push({ date: dateStr, hours: calcSleepDurationHours(r), percent: getSleepPercent(r), bedTime: r.bedTime, wakeTime: r.wakeTime })
  }
  return result
}
