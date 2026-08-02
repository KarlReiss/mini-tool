export interface CalcState {
  display: string
  expression: string
  history: { expression: string, result: string }[]
}

export interface ScientificState extends CalcState {
  isRadian: boolean
  memory: number
  angle: number
  historySci: { expression: string, result: string }[]
}

export function createBasicState(): CalcState {
  return {
    display: '0',
    expression: '',
    history: [],
  }
}

export function createScientificState(): ScientificState {
  return {
    display: '0',
    expression: '',
    history: [],
    isRadian: true,
    memory: 0,
    angle: 0,
    historySci: [],
  }
}

const MAX_DIGITS = 12

export function inputDigit(state: CalcState, digit: string): CalcState {
  if (state.display === '0' || state.display === 'Error') {
    state.display = digit
  } else {
    if (state.display.replace('.', '').length < MAX_DIGITS) {
      state.display += digit
    }
  }
  return state
}

export function inputDecimal(state: CalcState): CalcState {
  if (!state.display.includes('.')) {
    state.display += '.'
  }
  return state
}

export function clearAll(state: CalcState): CalcState {
  state.display = '0'
  state.expression = ''
  return state
}

export function backspace(state: CalcState): CalcState {
  if (state.display.length > 1) {
    state.display = state.display.slice(0, -1)
  } else {
    state.display = '0'
  }
  return state
}

export function inputOperator(state: CalcState, operator: string): CalcState {
  const currentValue = parseFloat(state.display)
  if (state.expression && state.expression.slice(-1).match(/[+\-×÷*/]/)) {
    state.expression = state.expression.slice(0, -1) + operator
  } else {
    state.expression += state.display + operator
  }
  state.display = '0'
  return state
}

export function calculate(state: CalcState): CalcState {
  try {
    let expr = state.expression + state.display
    expr = expr.replace(/×/g, '*').replace(/÷/g, '/')
    expr = expr.replace(/√\(/g, 'Math.sqrt(')
    expr = expr.replace(/sin\(/g, 'Math.sin(')
    expr = expr.replace(/cos\(/g, 'Math.cos(')
    expr = expr.replace(/tan\(/g, 'Math.tan(')
    expr = expr.replace(/log\(/g, 'Math.log10(')
    expr = expr.replace(/ln\(/g, 'Math.log(')
    
    const result = eval(expr)
    
    if (isFinite(result) && !isNaN(result)) {
      const resultStr = String(parseFloat(result.toFixed(10)))
      state.history.unshift({
        expression: state.expression + state.display,
        result: resultStr,
      })
      if (state.history.length > 20) state.history.pop()
      state.display = resultStr
      state.expression = ''
    } else {
      state.display = 'Error'
    }
  } catch {
    state.display = 'Error'
  }
  return state
}

export function toggleSign(state: CalcState): CalcState {
  if (state.display !== '0' && state.display !== 'Error') {
    if (state.display.startsWith('-')) {
      state.display = state.display.slice(1)
    } else {
      state.display = '-' + state.display
    }
  }
  return state
}

export function percent(state: CalcState): CalcState {
  const value = parseFloat(state.display)
  if (!isNaN(value)) {
    state.display = String(value / 100)
  }
  return state
}

// 科学计算器函数
export function scientificFunc(
  state: ScientificState,
  func: 'sin' | 'cos' | 'tan' | 'asin' | 'acos' | 'atan' | 'log' | 'ln' | 'sqrt' | 'square' | 'cube' | 'reciprocal'
): ScientificState {
  const value = parseFloat(state.display)
  if (isNaN(value)) return state

  let result: number
  const angle = state.isRadian ? value : (value * Math.PI) / 180

  switch (func) {
    case 'sin':
      result = Math.sin(angle)
      break
    case 'cos':
      result = Math.cos(angle)
      break
    case 'tan':
      result = Math.tan(angle)
      break
    case 'asin':
      result = state.isRadian ? Math.asin(value) : (Math.asin(value) * 180) / Math.PI
      break
    case 'acos':
      result = state.isRadian ? Math.acos(value) : (Math.acos(value) * 180) / Math.PI
      break
    case 'atan':
      result = state.isRadian ? Math.atan(value) : (Math.atan(value) * 180) / Math.PI
      break
    case 'log':
      result = Math.log10(value)
      break
    case 'ln':
      result = Math.log(value)
      break
    case 'sqrt':
      result = Math.sqrt(value)
      break
    case 'square':
      result = value * value
      break
    case 'cube':
      result = value * value * value
      break
    case 'reciprocal':
      result = 1 / value
      break
    default:
      result = value
  }

  state.historySci.unshift({
    expression: `${func}(${state.display})`,
    result: String(parseFloat(result.toFixed(10))),
  })
  state.display = String(parseFloat(result.toFixed(10)))
  return state
}

// 颜色计算工具
export interface ColorRGB { r: number, g: number, b: number }
export interface ColorHSL { h: number, s: number, l: number }
export interface ColorCMYK { c: number, m: number, y: number, k: number }

export function hexToRgb(hex: string): ColorRGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : { r: 0, g: 0, b: 0 }
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('').toUpperCase()
}

export function rgbToHsl(r: number, g: number, b: number): ColorHSL {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function rgbToCmyk(r: number, g: number, b: number): ColorCMYK {
  const r1 = r / 255, g1 = g / 255, b1 = b / 255
  const k = 1 - Math.max(r1, g1, b1)
  const c = k === 1 ? 0 : (1 - r1 - k) / (1 - k)
  const m = k === 1 ? 0 : (1 - g1 - k) / (1 - k)
  const y = k === 1 ? 0 : (1 - b1 - k) / (1 - k)
  return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) }
}

export function mixColors(color1: ColorRGB, color2: ColorRGB, ratio: number = 0.5): ColorRGB {
  return {
    r: Math.round(color1.r * (1 - ratio) + color2.r * ratio),
    g: Math.round(color1.g * (1 - ratio) + color2.g * ratio),
    b: Math.round(color1.b * (1 - ratio) + color2.b * ratio),
  }
}

export function adjustBrightness(color: ColorRGB, percent: number): ColorRGB {
  const factor = 1 + percent / 100
  return {
    r: Math.round(Math.min(255, Math.max(0, color.r * factor))),
    g: Math.round(Math.min(255, Math.max(0, color.g * factor))),
    b: Math.round(Math.min(255, Math.max(0, color.b * factor))),
  }
}

export const PRESET_PALETTES: { name: string, colors: string[] }[] = [
  { name: '彩虹', colors: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'] },
  { name: '日落', colors: ['#FF6B6B', '#FF8E53', '#FFC371', '#FFE66D', '#FF7F50', '#DC143C'] },
  { name: '海洋', colors: ['#0077B6', '#00B4D8', '#90E0EF', '#CAF0F8', '#48CAE4', '#023E8A'] },
  { name: '森林', colors: ['#2D6A4F', '#40916C', '#52B788', '#74C69D', '#95D5B2', '#B7E4C7'] },
  { name: '春天', colors: ['#F8BBD0', '#F48FB1', '#CE93D8', '#B39DDB', '#9FA8DA', '#81D4FA'] },
  { name: '科技', colors: ['#0F0C29', '#302B63', '#24243E', '#1A1A2E', '#16213E', '#0F3460'] },
]

// 化学计算器
export interface Element { symbol: string, name: string, atomicNumber: number, atomicMass: number }

export const ELEMENTS: Element[] = [
  { symbol: 'H', name: '氢', atomicNumber: 1, atomicMass: 1.008 },
  { symbol: 'He', name: '氦', atomicNumber: 2, atomicMass: 4.0026 },
  { symbol: 'Li', name: '锂', atomicNumber: 3, atomicMass: 6.94 },
  { symbol: 'Be', name: '铍', atomicNumber: 4, atomicMass: 9.0122 },
  { symbol: 'B', name: '硼', atomicNumber: 5, atomicMass: 10.81 },
  { symbol: 'C', name: '碳', atomicNumber: 6, atomicMass: 12.011 },
  { symbol: 'N', name: '氮', atomicNumber: 7, atomicMass: 14.007 },
  { symbol: 'O', name: '氧', atomicNumber: 8, atomicMass: 15.999 },
  { symbol: 'F', name: '氟', atomicNumber: 9, atomicMass: 18.998 },
  { symbol: 'Ne', name: '氖', atomicNumber: 10, atomicMass: 20.180 },
  { symbol: 'Na', name: '钠', atomicNumber: 11, atomicMass: 22.990 },
  { symbol: 'Mg', name: '镁', atomicNumber: 12, atomicMass: 24.305 },
  { symbol: 'Al', name: '铝', atomicNumber: 13, atomicMass: 26.982 },
  { symbol: 'Si', name: '硅', atomicNumber: 14, atomicMass: 28.085 },
  { symbol: 'P', name: '磷', atomicNumber: 15, atomicMass: 30.974 },
  { symbol: 'S', name: '硫', atomicNumber: 16, atomicMass: 32.06 },
  { symbol: 'Cl', name: '氯', atomicNumber: 17, atomicMass: 35.45 },
  { symbol: 'Ar', name: '氩', atomicNumber: 18, atomicMass: 39.948 },
  { symbol: 'K', name: '钾', atomicNumber: 19, atomicMass: 39.098 },
  { symbol: 'Ca', name: '钙', atomicNumber: 20, atomicMass: 40.078 },
  { symbol: 'Fe', name: '铁', atomicNumber: 26, atomicMass: 55.845 },
  { symbol: 'Cu', name: '铜', atomicNumber: 29, atomicMass: 63.546 },
  { symbol: 'Zn', name: '锌', atomicNumber: 30, atomicMass: 65.38 },
  { symbol: 'Br', name: '溴', atomicNumber: 35, atomicMass: 79.904 },
  { symbol: 'Ag', name: '银', atomicNumber: 47, atomicMass: 107.868 },
  { symbol: 'I', name: '碘', atomicNumber: 53, atomicMass: 126.904 },
  { symbol: 'Au', name: '金', atomicNumber: 79, atomicMass: 196.967 },
]

export function calcMolarMass(formula: string): { mass: number, breakdown: { element: Element, count: number, total: number }[] } | null {
  const pattern = /([A-Z][a-z]?)(\d*)/g
  const elements: { element: Element, count: number, total: number }[] = []
  let match
  let hasValid = false

  while ((match = pattern.exec(formula)) !== null) {
    const symbol = match[1]
    const count = parseInt(match[2]) || 1
    const element = ELEMENTS.find(e => e.symbol === symbol)
    if (element) {
      elements.push({ element, count, total: element.atomicMass * count })
      hasValid = true
    }
  }

  if (!hasValid) return null
  const mass = elements.reduce((sum, e) => sum + e.total, 0)
  return { mass: parseFloat(mass.toFixed(4)), breakdown: elements }
}

export function calcMoles(mass: number, molarMass: number): number {
  if (molarMass === 0) return 0
  return parseFloat((mass / molarMass).toFixed(4))
}

export function calcMassFromMoles(moles: number, molarMass: number): number {
  return parseFloat((moles * molarMass).toFixed(4))
}

// 生物计算器
export function calcBMI(weight: number, height: number): number {
  const heightM = height / 100
  return parseFloat((weight / (heightM * heightM)).toFixed(2))
}

export function getBMILevel(bmi: number): { level: string, color: string, advice: string } {
  if (bmi < 18.5) return { level: '偏瘦', color: '#3B82F6', advice: '建议增加营养摄入，适当力量训练' }
  if (bmi < 24) return { level: '正常', color: '#10B981', advice: '继续保持健康的生活方式' }
  if (bmi < 28) return { level: '超重', color: '#F59E0B', advice: '建议控制饮食，增加有氧运动' }
  return { level: '肥胖', color: '#EF4444', advice: '建议咨询医生，制定减重计划' }
}

export function calcBMR(gender: 'male' | 'female', weight: number, height: number, age: number): number {
  // 哈里斯-本尼迪克特公式
  if (gender === 'male') {
    return Math.round(88.362 + 13.397 * weight + 4.799 * height - 5.677 * age)
  }
  return Math.round(447.593 + 9.247 * weight + 3.098 * height - 4.330 * age)
}

export function calcTDEE(bmr: number, activityLevel: number): number {
  // 1.2 久坐 1.375 轻度 1.55 中度 1.725 高度 1.9 极高
  return Math.round(bmr * activityLevel)
}

export const ACTIVITY_LEVELS = [
  { level: 1.2, name: '久坐（办公室）' },
  { level: 1.375, name: '轻度（每周1-3次）' },
  { level: 1.55, name: '中度（每周3-5次）' },
  { level: 1.725, name: '高度（每周6-7次）' },
  { level: 1.9, name: '极高（体力劳动）' },
]

export function calcTargetHeartRate(age: number, intensity: number = 0.6): { min: number, max: number } {
  const maxHR = 220 - age
  return {
    min: Math.round(maxHR * intensity),
    max: Math.round(maxHR * (intensity + 0.2)),
  }
}