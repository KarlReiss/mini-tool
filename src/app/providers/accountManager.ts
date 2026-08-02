export type AccountType = 'income' | 'expense'

export interface AccountCategory {
  id: string
  name: string
  emoji: string
  type: AccountType
}

export const ACCOUNT_CATEGORIES: AccountCategory[] = [
  // 支出分类
  { id: 'food', name: '餐饮', emoji: '🍚', type: 'expense' },
  { id: 'transport', name: '交通', emoji: '🚗', type: 'expense' },
  { id: 'shopping', name: '购物', emoji: '🛍️', type: 'expense' },
  { id: 'entertainment', name: '娱乐', emoji: '🎮', type: 'expense' },
  { id: 'housing', name: '居住', emoji: '🏠', type: 'expense' },
  { id: 'medical', name: '医疗', emoji: '💊', type: 'expense' },
  { id: 'education', name: '学习', emoji: '📚', type: 'expense' },
  { id: 'other_expense', name: '其他', emoji: '💸', type: 'expense' },
  // 收入分类
  { id: 'salary', name: '工资', emoji: '💰', type: 'income' },
  { id: 'bonus', name: '奖金', emoji: '🎁', type: 'income' },
  { id: 'investment', name: '理财', emoji: '📈', type: 'income' },
  { id: 'part_time', name: '兼职', emoji: '💼', type: 'income' },
  { id: 'other_income', name: '其他', emoji: '💵', type: 'income' },
]

export interface AccountRecord {
  id: string
  type: AccountType
  category: string
  amount: number
  date: string // YYYY-MM-DD
  note: string
  timestamp: number
}

const ACCOUNT_KEY = 'account_records'

export function loadAccountRecords(): AccountRecord[] {
  try {
    const saved = uni.getStorageSync(ACCOUNT_KEY)
    if (saved)
      return JSON.parse(saved as string)
  }
  catch {}
  return []
}

export function saveAccountRecords(records: AccountRecord[]) {
  uni.setStorageSync(ACCOUNT_KEY, JSON.stringify(records))
}

export function getAllRecords(): AccountRecord[] {
  const records = loadAccountRecords()
  return records.sort((a, b) => b.timestamp - a.timestamp)
}

export function addRecord(record: Omit<AccountRecord, 'id' | 'timestamp'>): AccountRecord {
  const records = loadAccountRecords()
  const newRecord: AccountRecord = {
    ...record,
    id: `acc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
  }
  records.push(newRecord)
  saveAccountRecords(records)
  return newRecord
}

export function deleteRecord(id: string): boolean {
  const records = loadAccountRecords()
  const index = records.findIndex(r => r.id === id)
  if (index !== -1) {
    records.splice(index, 1)
    saveAccountRecords(records)
    return true
  }
  return false
}

export function getRecordsByDate(date: string): AccountRecord[] {
  const records = loadAccountRecords()
  return records
    .filter(r => r.date === date)
    .sort((a, b) => b.timestamp - a.timestamp)
}

export function getRecordsByDateRange(startDate: string, endDate: string): AccountRecord[] {
  const records = loadAccountRecords()
  return records
    .filter(r => r.date >= startDate && r.date <= endDate)
    .sort((a, b) => b.timestamp - a.timestamp)
}

export function getDateSummary(date: string) {
  const records = getRecordsByDate(date)
  let income = 0
  let expense = 0
  records.forEach(r => {
    if (r.type === 'income')
      income += r.amount
    else
      expense += r.amount
  })
  return { income, expense, balance: income - expense, count: records.length }
}

export function getMonthSummary(year: number, month: number) {
  const monthStr = `${year}-${String(month).padStart(2, '0')}`
  const records = loadAccountRecords()
  let income = 0
  let expense = 0
  const categoryStats: Record<string, number> = {}

  records.forEach(r => {
    if (r.date.startsWith(monthStr)) {
      if (r.type === 'income')
        income += r.amount
      else {
        expense += r.amount
        categoryStats[r.category] = (categoryStats[r.category] || 0) + r.amount
      }
    }
  })

  const topCategories = Object.entries(categoryStats)
    .map(([category, amount]) => ({
      category,
      amount,
      name: ACCOUNT_CATEGORIES.find(c => c.id === category)?.name || category,
      emoji: ACCOUNT_CATEGORIES.find(c => c.id === category)?.emoji || '📌',
    }))
    .sort((a, b) => b.amount - a.amount)

  return {
    income,
    expense,
    balance: income - expense,
    topCategories: topCategories.slice(0, 5),
    recordCount: records.filter(r => r.date.startsWith(monthStr)).length,
  }
}

export function getTodayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function exportData(): string {
  const records = loadAccountRecords()
  const exportObj = {
    version: 1,
    exportDate: new Date().toISOString(),
    records,
  }
  return JSON.stringify(exportObj, null, 2)
}

export function importData(jsonStr: string, mode: 'merge' | 'replace' = 'merge'): { success: boolean, message: string, imported: number } {
  try {
    const data = JSON.parse(jsonStr)
    if (!data.records || !Array.isArray(data.records)) {
      return { success: false, message: '无效的导入格式', imported: 0 }
    }

    let currentRecords: AccountRecord[] = []
    if (mode === 'merge') {
      currentRecords = loadAccountRecords()
    }

    // 验证并导入记录
    const validRecords: AccountRecord[] = []
    data.records.forEach((r: AccountRecord) => {
      if (r && r.type && r.category && typeof r.amount === 'number' && r.date) {
        validRecords.push({
          id: r.id || `imp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: r.type,
          category: r.category,
          amount: r.amount,
          date: r.date,
          note: r.note || '',
          timestamp: r.timestamp || Date.now(),
        })
      }
    })

    if (mode === 'merge') {
      // 合并去重（基于 id）
      const existingIds = new Set(currentRecords.map(r => r.id))
      const newRecords = validRecords.filter(r => !existingIds.has(r.id))
      currentRecords = [...currentRecords, ...newRecords]
    }
    else {
      currentRecords = validRecords
    }

    saveAccountRecords(currentRecords)
    return { success: true, message: `成功导入 ${validRecords.length} 条记录`, imported: validRecords.length }
  }
  catch (e) {
    return { success: false, message: 'JSON 解析失败，请检查文件格式', imported: 0 }
  }
}

export function clearAllData() {
  uni.removeStorageSync(ACCOUNT_KEY)
}

export function getCategoryById(id: string): AccountCategory | undefined {
  return ACCOUNT_CATEGORIES.find(c => c.id === id)
}

export function getCategoriesByType(type: AccountType): AccountCategory[] {
  return ACCOUNT_CATEGORIES.filter(c => c.type === type)
}