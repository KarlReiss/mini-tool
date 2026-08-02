/**
 * Simple localStorage-based database for H5/web
 * Provides a table-like interface using localStorage
 * When deploying to mini-program/App, can be replaced with SQLite implementation
 */

// ---- Storage keys ----
const LS_PREFIX = 'sa_db_'
const LS_TABLES_KEY = `${LS_PREFIX}__tables__`

// ---- In-memory cache ----
const tables: Map<string, any[]> = new Map()
let dbReady = false

/**
 * Initialize the database
 * Returns false (always using localStorage in H5)
 */
export async function initDB(): Promise<boolean> {
  if (dbReady) return false

  // Load all tables from localStorage into memory
  try {
    const tableNames = getTableNames()
    for (const name of tableNames) {
      const data = uni.getStorageSync(`${LS_PREFIX}${name}`)
      if (data && Array.isArray(data)) {
        tables.set(name, data)
      }
    }
    console.info('[db] Initialized localStorage database, tables:', tableNames)
  }
  catch (e) {
    console.warn('[db] Failed to load from localStorage:', e)
  }

  dbReady = true
  return false // SQLite not available
}

/** Get current storage engine */
export function getEngine(): 'sqlite' | 'localStorage' {
  return 'localStorage'
}

/** SQLite is never available in localStorage mode */
export function isSQLiteAvailable(): boolean {
  return false
}

// ---- Table operations ----

/** Get all table names */
export function getTableNames(): string[] {
  try {
    const saved = uni.getStorageSync(LS_TABLES_KEY)
    return Array.isArray(saved) ? saved : []
  }
  catch {
    return []
  }
}

/** Register a new table */
function registerTable(name: string): void {
  const names = getTableNames()
  if (!names.includes(name)) {
    names.push(name)
    uni.setStorageSync(LS_TABLES_KEY, names)
  }
  if (!tables.has(name)) {
    tables.set(name, [])
  }
}

/** Persist a table to localStorage */
function persistTable(name: string): void {
  const data = tables.get(name)
  if (data) {
    uni.setStorageSync(`${LS_PREFIX}${name}`, data)
  }
}

// ---- Query helpers (localStorage-based) ----

/**
 * Run an "insert" operation
 * For localStorage, we ignore SQL and just append the row
 */
export function run(sql: string, params?: any[]): void {
  // In localStorage mode, SQL is ignored
  // Use the dedicated insert functions instead
  console.warn('[db] run() is a no-op in localStorage mode. Use insert* functions instead.')
}

/**
 * Query rows from a table
 * Simplified: just returns all rows, filtering can be done in JS
 */
export function query<T = any>(sql: string, params?: any[]): T[] {
  // Parse table name from simple SELECT * FROM table queries
  const match = sql.match(/SELECT\s+\*\s+FROM\s+(\w+)/i)
  if (match) {
    const tableName = match[1]
    return (tables.get(tableName) || []) as T[]
  }
  return []
}

/** Get a single row */
export function queryOne<T = any>(sql: string, params?: any[]): T | null {
  const rows = query<T>(sql, params)
  return rows.length > 0 ? rows[0] : null
}

/** Clear a specific table */
export function clearTable(tableName: string): void {
  tables.set(tableName, [])
  persistTable(tableName)
}

/** Get row count for a table */
export function getRowCount(tableName: string): number {
  return (tables.get(tableName) || []).length
}

/** Get approximate size of a table in bytes */
export function getTableSize(tableName: string): number {
  const data = tables.get(tableName) || []
  return JSON.stringify(data).length
}

/** Dump entire database as JSON for backup */
export function dumpAll(): Record<string, any[]> {
  const result: Record<string, any[]> = {}
  for (const [name, data] of tables.entries()) {
    result[name] = data
  }
  return result
}

/** Restore database from JSON backup */
export async function restoreAll(data: Record<string, any[]>): Promise<void> {
  for (const [name, rows] of Object.entries(data)) {
    if (Array.isArray(rows)) {
      registerTable(name)
      tables.set(name, rows)
      persistTable(name)
    }
  }
}

/** Clear all data (all tables) */
export function clearAll(): void {
  const names = getTableNames()
  for (const name of names) {
    tables.set(name, [])
    uni.removeStorageSync(`${LS_PREFIX}${name}`)
  }
  uni.removeStorageSync(LS_TABLES_KEY)
  tables.clear()
}

/** Get total DB size in bytes */
export function getTotalSize(): number {
  let total = 0
  for (const data of tables.values()) {
    total += JSON.stringify(data).length
  }
  return total
}

/** Get total record count across all tables */
export function getTotalRecords(): number {
  let total = 0
  for (const data of tables.values()) {
    total += data.length
  }
  return total
}

/** Force save (no-op for localStorage, auto-persists on each insert) */
export function saveDB(): void {
  // Already persisted in insert functions
}

// ---- Game scores helpers ----

export interface GameScore {
  id?: number
  game: string
  name: string
  score: number
  duration_ms: number
  ts: number
}

const GAME_SCORES_TABLE = 'game_scores'

export function insertGameScore(score: GameScore): void {
  registerTable(GAME_SCORES_TABLE)
  const data = tables.get(GAME_SCORES_TABLE) || []
  const id = data.length > 0 ? Math.max(...data.map((r: GameScore) => r.id || 0)) + 1 : 1
  data.push({ ...score, id })
  tables.set(GAME_SCORES_TABLE, data)
  persistTable(GAME_SCORES_TABLE)
}

export function getGameLeaderboard(game: string, limit = 10): GameScore[] {
  const data = (tables.get(GAME_SCORES_TABLE) || []) as GameScore[]
  return data
    .filter(s => s.game === game)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

export function clearGameScores(game?: string): void {
  if (!game) {
    clearTable(GAME_SCORES_TABLE)
  } else {
    const data = (tables.get(GAME_SCORES_TABLE) || []) as GameScore[]
    tables.set(GAME_SCORES_TABLE, data.filter(s => s.game !== game))
    persistTable(GAME_SCORES_TABLE)
  }
}

// ---- Activity log helpers ----

export interface ActivityRecord {
  id?: number
  ts: number
  mode: string
  sub: string
  type: string
  summary: string
  meta: string
}

const ACTIVITY_TABLE = 'activity_log'

export function insertActivity(record: ActivityRecord): void {
  registerTable(ACTIVITY_TABLE)
  const data = tables.get(ACTIVITY_TABLE) || []
  const id = data.length > 0 ? Math.max(...data.map((r: ActivityRecord) => r.id || 0)) + 1 : 1
  data.push({ ...record, id })
  tables.set(ACTIVITY_TABLE, data)
  persistTable(ACTIVITY_TABLE)
}

export function getActivities(limit = 200): ActivityRecord[] {
  const data = (tables.get(ACTIVITY_TABLE) || []) as ActivityRecord[]
  return data.sort((a, b) => b.ts - a.ts).slice(0, limit)
}

export function clearActivities(): void {
  clearTable(ACTIVITY_TABLE)
}