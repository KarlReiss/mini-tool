<script lang="ts" setup>
import { ref, computed } from 'vue'
import {
  createBasicState,
  createScientificState,
  inputDigit,
  inputDecimal,
  clearAll,
  backspace,
  inputOperator,
  calculate,
  toggleSign,
  percent,
  scientificFunc,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  rgbToCmyk,
  mixColors,
  adjustBrightness,
  PRESET_PALETTES,
  calcMolarMass,
  calcMoles,
  calcMassFromMoles,
  calcBMI,
  getBMILevel,
  calcBMR,
  calcTDEE,
  ACTIVITY_LEVELS,
  calcTargetHeartRate,
  type CalcState,
  type ScientificState,
  type ColorRGB,
} from '@/app/providers/calculatorEngine'

defineOptions({ name: 'Calculator' })
definePage({ type: 'page', style: { navigationBarTitleText: '计算器' } })

type CalcTab = 'basic' | 'scientific' | 'color' | 'chemistry' | 'biology'

const activeTab = ref<CalcTab>('basic')

// ============ 普通计算器 ============
const basicState = ref<CalcState>(createBasicState())

function onDigit(d: string) { basicState.value = inputDigit(basicState.value, d) }
function onDecimal() { basicState.value = inputDecimal(basicState.value) }
function onClear() { basicState.value = clearAll(basicState.value) }
function onBackspace() { basicState.value = backspace(basicState.value) }
function onOperator(op: string) { basicState.value = inputOperator(basicState.value, op) }
function onEquals() { basicState.value = calculate(basicState.value) }
function onSign() { basicState.value = toggleSign(basicState.value) }
function onPercent() { basicState.value = percent(basicState.value) }

// ============ 科学计算器 ============
const sciState = ref<ScientificState>(createScientificState())
const sciDisplay = computed(() => sciState.value.display)
const sciExpression = computed(() => sciState.value.expression)

function sciDigit(d: string) { sciState.value = inputDigit(sciState.value, d) }
function sciDecimal() { sciState.value = inputDecimal(sciState.value) }
function sciClear() { sciState.value = clearAll(sciState.value) }
function sciBackspace() { sciState.value = backspace(sciState.value) }
function sciOperator(op: string) { sciState.value = inputOperator(sciState.value, op) }
function sciEquals() { sciState.value = calculate(sciState.value) }
function sciSign() { sciState.value = toggleSign(sciState.value) }

function toggleAngleMode() {
  sciState.value.isRadian = !sciState.value.isRadian
}

function doSciFunc(func: any) {
  sciState.value = scientificFunc(sciState.value, func)
}

function memoryClear() { sciState.value.memory = 0 }
function memoryRecall() { sciState.value.display = String(sciState.value.memory) }
function memoryAdd() { sciState.value.memory += parseFloat(sciState.value.display) || 0 }
function memorySub() { sciState.value.memory -= parseFloat(sciState.value.display) || 0 }
function memoryStore() { sciState.value.memory = parseFloat(sciState.value.display) || 0 }

// ============ 颜色计算器 ============
const hexColor = ref('#FF6B6B')
const rgbColor = ref<ColorRGB>({ r: 255, g: 107, b: 107 })

function updateFromHex() {
  const rgb = hexToRgb(hexColor.value)
  rgbColor.value = rgb
}

function updateFromRgb() {
  hexColor.value = rgbToHex(rgbColor.value.r, rgbColor.value.g, rgbColor.value.b)
}

const hslColor = computed(() => rgbToHsl(rgbColor.value.r, rgbColor.value.g, rgbColor.value.b))
const cmykColor = computed(() => rgbToCmyk(rgbColor.value.r, rgbColor.value.g, rgbColor.value.b))

// 颜色混合
const mixColor1 = ref('#FF6B6B')
const mixColor2 = ref('#4ECDC4')
const mixRatio = ref(0.5)

const mixedColor = computed(() => {
  const c1 = hexToRgb(mixColor1.value)
  const c2 = hexToRgb(mixColor2.value)
  return rgbToHex(
    mixColors(c1, c2, parseFloat(mixRatio.value.toFixed(2))).r,
    mixColors(c1, c2, parseFloat(mixRatio.value.toFixed(2))).g,
    mixColors(c1, c2, parseFloat(mixRatio.value.toFixed(2))).b
  )
})

// 亮度调整
const brightnessColor = ref('#FF6B6B')
const brightnessPercent = ref(0)

const adjustedColor = computed(() => {
  const rgb = hexToRgb(brightnessColor.value)
  const adj = adjustBrightness(rgb, brightnessPercent.value)
  return rgbToHex(adj.r, adj.g, adj.b)
})

// 颜色选择器
function selectColor(hex: string) {
  hexColor.value = hex
  updateFromHex()
}

// ============ 化学计算器 ============
const chemFormula = ref('H2O')
const chemMass = computed(() => {
  const result = calcMolarMass(chemFormula.value)
  return result
})

const chemMassInput = ref('18')
const chemMolesResult = computed(() => {
  if (!chemMass.value) return 0
  return calcMoles(parseFloat(chemMassInput.value) || 0, chemMass.value.mass)
})

const chemMolesInput = ref('1')
const chemMassResult = computed(() => {
  if (!chemMass.value) return 0
  return calcMassFromMoles(parseFloat(chemMolesInput.value) || 0, chemMass.value.mass)
})

// 常用化学式快捷
const commonFormulas = [
  { formula: 'H2O', name: '水' },
  { formula: 'CO2', name: '二氧化碳' },
  { formula: 'NaCl', name: '氯化钠' },
  { formula: 'H2SO4', name: '硫酸' },
  { formula: 'NaOH', name: '氢氧化钠' },
  { formula: 'CaCO3', name: '碳酸钙' },
  { formula: 'Fe2O3', name: '氧化铁' },
  { formula: 'C6H12O6', name: '葡萄糖' },
]

// ============ 生物计算器 ============
const bioGender = ref<'male' | 'female'>('male')
const bioWeight = ref('65')
const bioHeight = ref('170')
const bioAge = ref('25')

const bmiValue = computed(() => {
  const w = parseFloat(bioWeight.value) || 0
  const h = parseFloat(bioHeight.value) || 0
  if (w > 0 && h > 0) return calcBMI(w, h)
  return 0
})

const bmiLevel = computed(() => getBMILevel(bmiValue.value))

const bmrValue = computed(() => {
  const w = parseFloat(bioWeight.value) || 0
  const h = parseFloat(bioHeight.value) || 0
  const a = parseInt(bioAge.value) || 0
  if (w > 0 && h > 0 && a > 0) return calcBMR(bioGender.value, w, h, a)
  return 0
})

const selectedActivity = ref(ACTIVITY_LEVELS[1].level)

const tdeeValue = computed(() => {
  if (bmrValue.value > 0) return calcTDEE(bmrValue.value, selectedActivity.value)
  return 0
})

const targetHeartRate = computed(() => {
  const a = parseInt(bioAge.value) || 0
  if (a > 0) return calcTargetHeartRate(a)
  return { min: 0, max: 0 }
})

// Tab配置
const tabs: { id: CalcTab, name: string, icon: string }[] = [
  { id: 'basic', name: '普通', icon: '🔢' },
  { id: 'scientific', name: '科学', icon: '📐' },
  { id: 'color', name: '颜色', icon: '🎨' },
  { id: 'chemistry', name: '化学', icon: '⚗️' },
  { id: 'biology', name: '生物', icon: '💪' },
]

function switchTab(tab: CalcTab) {
  activeTab.value = tab
}

function copyToClipboard(text: string) {
  uni.setClipboardData({
    data: text,
    success: () => uni.showToast({ title: '已复制', icon: 'success' })
  })
}
</script>

<template>
  <view class="min-h-screen bg-gray-50 pt-safe pb-8">
    <view class="m-auto max-w-[480px]">
      <!-- Tab 导航 -->
      <scroll-view scroll-x class="whitespace-nowrap bg-white shadow-sm sticky top-0 z-10">
        <view class="flex gap-2 p-3">
          <view
            v-for="tab in tabs"
            :key="tab.id"
            class="flex-shrink-0 flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all"
            :class="activeTab === tab.id
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600'"
            @click="switchTab(tab.id)"
          >
            <text>{{ tab.icon }}</text>
            <text>{{ tab.name }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="p-4">
        <!-- ============ 普通计算器 ============ -->
        <view v-if="activeTab === 'basic'" class="animate-fade-in-up">
          <!-- 显示区域 -->
          <view class="rounded-2xl bg-gray-900 p-4 mb-3">
            <view class="text-right text-gray-400 text-xs h-5 overflow-hidden">
              {{ basicState.expression || '0' }}
            </view>
            <view class="text-right text-white text-4xl font-bold mt-1 truncate">
              {{ basicState.display }}
            </view>
          </view>
          <!-- 历史记录 -->
          <view v-if="basicState.history.length > 0" class="mb-3">
            <view class="flex items-center justify-between mb-2">
              <text class="text-xs text-gray-500">历史记录</text>
              <text class="text-xs text-blue-500" @click="basicState.history = []">清空</text>
            </view>
            <scroll-view scroll-x class="whitespace-nowrap">
              <view class="flex gap-2">
                <view
                  v-for="(h, i) in basicState.history.slice(0, 5)"
                  :key="i"
                  class="flex-shrink-0 rounded-lg bg-white p-2 shadow-sm"
                  @click="basicState.display = h.result"
                >
                  <text class="text-xs text-gray-500">{{ h.expression }}</text>
                  <text class="text-sm text-gray-800 font-bold block">= {{ h.result }}</text>
                </view>
              </view>
            </scroll-view>
          </view>
          <!-- 按键区域 -->
          <view class="grid grid-cols-4 gap-2">
            <view class="rounded-xl bg-red-500 py-3 text-center text-white font-medium active:scale-95" @click="onClear">C</view>
            <view class="rounded-xl bg-gray-200 py-3 text-center text-gray-800 font-medium active:scale-95" @click="onBackspace">⌫</view>
            <view class="rounded-xl bg-gray-200 py-3 text-center text-gray-800 font-medium active:scale-95" @click="onPercent">%</view>
            <view class="rounded-xl bg-blue-500 py-3 text-center text-white font-medium active:scale-95" @click="onOperator('÷')">÷</view>
            
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('7')">7</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('8')">8</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('9')">9</view>
            <view class="rounded-xl bg-blue-500 py-3 text-center text-white font-medium active:scale-95" @click="onOperator('×')">×</view>
            
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('4')">4</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('5')">5</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('6')">6</view>
            <view class="rounded-xl bg-blue-500 py-3 text-center text-white font-medium active:scale-95" @click="onOperator('-')">−</view>
            
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('1')">1</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('2')">2</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('3')">3</view>
            <view class="rounded-xl bg-blue-500 py-3 text-center text-white font-medium active:scale-95" @click="onOperator('+')">+</view>
            
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium active:scale-95" @click="onSign">±</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDigit('0')">0</view>
            <view class="rounded-xl bg-gray-100 py-3 text-center text-gray-800 font-medium text-lg active:scale-95" @click="onDecimal">.</view>
            <view class="rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 py-3 text-center text-white font-bold active:scale-95" @click="onEquals">=</view>
          </view>
        </view>

        <!-- ============ 科学计算器 ============ -->
        <view v-else-if="activeTab === 'scientific'" class="animate-fade-in-up">
          <!-- 显示区域 -->
          <view class="rounded-2xl bg-gray-900 p-4 mb-3">
            <view class="flex items-center justify-between text-xs">
              <text class="text-gray-500">{{ sciState.isRadian ? 'RAD' : 'DEG' }}</text>
              <text class="text-gray-500">M: {{ sciState.memory }}</text>
            </view>
            <view class="text-right text-gray-400 text-xs h-5 overflow-hidden">
              {{ sciExpression || '0' }}
            </view>
            <view class="text-right text-white text-3xl font-bold mt-1 truncate">
              {{ sciDisplay }}
            </view>
          </view>
          <!-- 科学功能键 -->
          <view class="grid grid-cols-5 gap-1.5 mb-2">
            <view class="rounded-lg bg-indigo-100 py-2 text-center text-indigo-700 text-xs font-medium active:scale-95" @click="toggleAngleMode">RAD/DEG</view>
            <view class="rounded-lg bg-indigo-100 py-2 text-center text-indigo-700 text-xs font-medium active:scale-95" @click="memoryClear">MC</view>
            <view class="rounded-lg bg-indigo-100 py-2 text-center text-indigo-700 text-xs font-medium active:scale-95" @click="memoryRecall">MR</view>
            <view class="rounded-lg bg-indigo-100 py-2 text-center text-indigo-700 text-xs font-medium active:scale-95" @click="memoryAdd">M+</view>
            <view class="rounded-lg bg-indigo-100 py-2 text-center text-indigo-700 text-xs font-medium active:scale-95" @click="memoryStore">MS</view>
            
            <view class="rounded-lg bg-purple-100 py-2 text-center text-purple-700 text-xs font-medium active:scale-95" @click="doSciFunc('sin')">sin</view>
            <view class="rounded-lg bg-purple-100 py-2 text-center text-purple-700 text-xs font-medium active:scale-95" @click="doSciFunc('cos')">cos</view>
            <view class="rounded-lg bg-purple-100 py-2 text-center text-purple-700 text-xs font-medium active:scale-95" @click="doSciFunc('tan')">tan</view>
            <view class="rounded-lg bg-purple-100 py-2 text-center text-purple-700 text-xs font-medium active:scale-95" @click="doSciFunc('asin')">sin⁻¹</view>
            <view class="rounded-lg bg-purple-100 py-2 text-center text-purple-700 text-xs font-medium active:scale-95" @click="doSciFunc('acos')">cos⁻¹</view>
            
            <view class="rounded-lg bg-teal-100 py-2 text-center text-teal-700 text-xs font-medium active:scale-95" @click="doSciFunc('log')">log</view>
            <view class="rounded-lg bg-teal-100 py-2 text-center text-teal-700 text-xs font-medium active:scale-95" @click="doSciFunc('ln')">ln</view>
            <view class="rounded-lg bg-teal-100 py-2 text-center text-teal-700 text-xs font-medium active:scale-95" @click="doSciFunc('sqrt')">√</view>
            <view class="rounded-lg bg-teal-100 py-2 text-center text-teal-700 text-xs font-medium active:scale-95" @click="doSciFunc('square')">x²</view>
            <view class="rounded-lg bg-teal-100 py-2 text-center text-teal-700 text-xs font-medium active:scale-95" @click="doSciFunc('cube')">x³</view>
          </view>
          <!-- 数字按键 -->
          <view class="grid grid-cols-4 gap-1.5">
            <view class="rounded-lg bg-red-500 py-2.5 text-center text-white text-sm font-medium active:scale-95" @click="sciClear">C</view>
            <view class="rounded-lg bg-gray-200 py-2.5 text-center text-gray-800 text-sm font-medium active:scale-95" @click="sciBackspace">⌫</view>
            <view class="rounded-lg bg-blue-500 py-2.5 text-center text-white text-sm font-medium active:scale-95" @click="sciOperator('÷')">÷</view>
            <view class="rounded-lg bg-blue-500 py-2.5 text-center text-white text-sm font-medium active:scale-95" @click="sciOperator('×')">×</view>
            
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDigit('7')">7</view>
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDigit('8')">8</view>
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDigit('9')">9</view>
            <view class="rounded-lg bg-blue-500 py-2.5 text-center text-white text-sm font-medium active:scale-95" @click="sciOperator('-')">−</view>
            
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDigit('4')">4</view>
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDigit('5')">5</view>
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDigit('6')">6</view>
            <view class="rounded-lg bg-blue-500 py-2.5 text-center text-white text-sm font-medium active:scale-95" @click="sciOperator('+')">+</view>
            
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-sm font-medium active:scale-95" @click="sciSign">±</view>
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDigit('0')">0</view>
            <view class="rounded-lg bg-gray-100 py-2.5 text-center text-gray-800 text-base font-medium active:scale-95" @click="sciDecimal">.</view>
            <view class="rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 py-2.5 text-center text-white text-base font-bold active:scale-95" @click="sciEquals">=</view>
          </view>
        </view>

        <!-- ============ 颜色计算器 ============ -->
        <view v-else-if="activeTab === 'color'" class="animate-fade-in-up space-y-4">
          <!-- 颜色选择器 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">🎨 颜色选择器</view>
            <view class="flex gap-3">
              <view class="flex-1">
                <view class="text-xs text-gray-500 mb-1">HEX</view>
                <input 
                  v-model="hexColor" 
                  @blur="updateFromHex"
                  class="w-full rounded-lg bg-gray-100 px-3 py-2 text-sm outline-none"
                  placeholder="#FF6B6B"
                />
              </view>
              <view 
                class="w-16 h-16 rounded-xl shadow-inner border-2 border-gray-200"
                :style="{ backgroundColor: hexColor }"
                @click="copyToClipboard(hexColor)"
              />
            </view>
            <!-- RGB 滑块 -->
            <view class="mt-3 space-y-2">
              <view class="flex items-center gap-2">
                <text class="w-6 text-xs text-red-500 font-bold">R</text>
                <slider 
                  :value="rgbColor.r" 
                  :min="0" 
                  :max="255" 
                  activeColor="#EF4444"
                  block-size="16"
                  @change="(e: any) => { rgbColor.r = e.detail.value; updateFromRgb() }"
                />
                <text class="w-8 text-right text-xs text-gray-600">{{ rgbColor.r }}</text>
              </view>
              <view class="flex items-center gap-2">
                <text class="w-6 text-xs text-green-500 font-bold">G</text>
                <slider 
                  :value="rgbColor.g" 
                  :min="0" 
                  :max="255" 
                  activeColor="#10B981"
                  block-size="16"
                  @change="(e: any) => { rgbColor.g = e.detail.value; updateFromRgb() }"
                />
                <text class="w-8 text-right text-xs text-gray-600">{{ rgbColor.g }}</text>
              </view>
              <view class="flex items-center gap-2">
                <text class="w-6 text-xs text-blue-500 font-bold">B</text>
                <slider 
                  :value="rgbColor.b" 
                  :min="0" 
                  :max="255" 
                  activeColor="#3B82F6"
                  block-size="16"
                  @change="(e: any) => { rgbColor.b = e.detail.value; updateFromRgb() }"
                />
                <text class="w-8 text-right text-xs text-gray-600">{{ rgbColor.b }}</text>
              </view>
            </view>
            <!-- 颜色值转换 -->
            <view class="mt-3 grid grid-cols-3 gap-2 text-xs">
              <view class="rounded-lg bg-gray-50 p-2">
                <text class="text-gray-500">HSL</text>
                <text class="block text-gray-800 font-medium">{{ hslColor.h }}° {{ hslColor.s }}% {{ hslColor.l }}%</text>
              </view>
              <view class="rounded-lg bg-gray-50 p-2">
                <text class="text-gray-500">CMYK</text>
                <text class="block text-gray-800 font-medium">{{ cmykColor.c }}% {{ cmykColor.m }}% {{ cmykColor.y }}% {{ cmykColor.k }}%</text>
              </view>
              <view class="rounded-lg bg-gray-50 p-2">
                <text class="text-gray-500">RGB</text>
                <text class="block text-gray-800 font-medium">{{ rgbColor.r }},{{ rgbColor.g }},{{ rgbColor.b }}</text>
              </view>
            </view>
          </view>

          <!-- 颜色混合 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">🎨 颜色混合器</view>
            <view class="flex items-center gap-2 mb-3">
              <view 
                class="w-12 h-12 rounded-lg shadow border-2 border-gray-200"
                :style="{ backgroundColor: mixColor1 }"
              />
              <text class="text-lg">{{ mixRatio < 0.5 ? '→' : '<' }}</text>
              <view 
                class="w-12 h-12 rounded-lg shadow border-2 border-gray-200"
                :style="{ backgroundColor: mixColor2 }"
              />
              <text class="mx-1 text-xs text-gray-500">比例</text>
              <slider 
                class="flex-1"
                :value="mixRatio * 100"
                :min="0"
                :max="100"
                @change="(e: any) => mixRatio = e.detail.value / 100"
              />
            </view>
            <view class="flex items-center gap-3">
              <text class="text-xs text-gray-500">混合结果</text>
              <view 
                class="w-16 h-16 rounded-xl shadow border-2 border-gray-200"
                :style="{ backgroundColor: mixedColor }"
                @click="copyToClipboard(mixedColor)"
              />
              <text class="text-sm text-gray-700 font-medium">{{ mixedColor }}</text>
            </view>
          </view>

          <!-- 亮度调整 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">💡 亮度调整</view>
            <view class="flex items-center gap-3 mb-2">
              <input 
                v-model="brightnessColor" 
                class="flex-1 rounded-lg bg-gray-100 px-3 py-2 text-sm outline-none"
              />
              <view 
                class="w-12 h-12 rounded-lg shadow border-2 border-gray-200"
                :style="{ backgroundColor: brightnessColor }"
              />
            </view>
            <view class="flex items-center gap-2">
              <text class="text-xs text-gray-500">-100%</text>
              <slider 
                class="flex-1"
                :value="brightnessPercent + 100"
                :min="0"
                :max="200"
                @change="(e: any) => brightnessPercent = e.detail.value - 100"
              />
              <text class="text-xs text-gray-500">+100%</text>
            </view>
            <view class="mt-2 flex items-center gap-2">
              <text class="text-xs text-gray-500">结果</text>
              <view 
                class="w-12 h-12 rounded-lg shadow border-2 border-gray-200"
                :style="{ backgroundColor: adjustedColor }"
                @click="copyToClipboard(adjustedColor)"
              />
              <text class="text-sm text-gray-700 font-medium">{{ adjustedColor }}</text>
            </view>
          </view>

          <!-- 预设色板 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">🎨 预设色板</view>
            <view class="space-y-3">
              <view v-for="palette in PRESET_PALETTES" :key="palette.name">
                <text class="text-xs text-gray-500 block mb-1.5">{{ palette.name }}</text>
                <view class="flex gap-1.5">
                  <view 
                    v-for="color in palette.colors" 
                    :key="color"
                    class="flex-1 h-8 rounded-md shadow-sm border border-gray-200 active:scale-90 transition-transform"
                    :style="{ backgroundColor: color }"
                    @click="selectColor(color)"
                  />
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- ============ 化学计算器 ============ -->
        <view v-else-if="activeTab === 'chemistry'" class="animate-fade-in-up space-y-4">
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">⚗️ 化学式摩尔质量计算</view>
            <view class="flex gap-2 mb-3">
              <input 
                v-model="chemFormula" 
                class="flex-1 rounded-lg bg-gray-100 px-3 py-2 text-sm outline-none"
                placeholder="输入化学式 (如 H2O)"
              />
            </view>
            <!-- 常用化学式 -->
            <view class="flex flex-wrap gap-1.5 mb-3">
              <view 
                v-for="f in commonFormulas" 
                :key="f.formula"
                class="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 active:scale-95"
                @click="chemFormula = f.formula"
              >
                {{ f.name }} ({{ f.formula }})
              </view>
            </view>
            <!-- 计算结果 -->
            <view v-if="chemMass" class="rounded-xl bg-blue-50 p-3">
              <view class="flex items-center justify-between mb-2">
                <text class="text-xs text-gray-500">摩尔质量</text>
                <text class="text-lg font-bold text-blue-600">{{ chemMass.mass }} g/mol</text>
              </view>
              <view class="text-xs text-gray-500 mb-1">元素组成:</view>
              <view class="flex flex-wrap gap-1.5">
                <view 
                  v-for="b in chemMass.breakdown" 
                  :key="b.element.symbol"
                  class="rounded-lg bg-white px-2 py-1 text-xs text-gray-700"
                >
                  {{ b.element.symbol }} × {{ b.count }} ({{ b.element.atomicMass }}g × {{ b.count }} = {{ b.total.toFixed(3) }}g)
                </view>
              </view>
            </view>
            <view v-else class="rounded-xl bg-red-50 p-3 text-center text-sm text-red-500">
              无法识别该化学式
            </view>
          </view>

          <!-- 摩尔转换 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">🔄 质量 ↔ 摩尔 转换</view>
            <view class="space-y-3" v-if="chemMass">
              <!-- 质量转摩尔 -->
              <view class="rounded-xl bg-green-50 p-3">
                <view class="text-xs text-gray-500 mb-1">质量 → 摩尔</view>
                <view class="flex items-center gap-2">
                  <input 
                    v-model="chemMassInput" 
                    type="digit"
                    class="flex-1 rounded-lg bg-white px-3 py-2 text-sm outline-none"
                  />
                  <text class="text-xs text-gray-500">g</text>
                  <text class="text-sm font-bold text-green-600">= {{ chemMolesResult }} mol</text>
                </view>
              </view>
              <!-- 摩尔转质量 -->
              <view class="rounded-xl bg-orange-50 p-3">
                <view class="text-xs text-gray-500 mb-1">摩尔 → 质量</view>
                <view class="flex items-center gap-2">
                  <input 
                    v-model="chemMolesInput" 
                    type="digit"
                    class="flex-1 rounded-lg bg-white px-3 py-2 text-sm outline-none"
                  />
                  <text class="text-xs text-gray-500">mol</text>
                  <text class="text-sm font-bold text-orange-600">= {{ chemMassResult }} g</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- ============ 生物计算器 ============ -->
        <view v-else-if="activeTab === 'biology'" class="animate-fade-in-up space-y-4">
          <!-- BMI 计算 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">💪 BMI 身体质量指数</view>
            <view class="flex gap-2 mb-3">
              <view 
                class="flex-1 rounded-lg py-2 text-center text-sm font-medium transition-all"
                :class="bioGender === 'male' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'"
                @click="bioGender = 'male'"
              >
                👨 男
              </view>
              <view 
                class="flex-1 rounded-lg py-2 text-center text-sm font-medium transition-all"
                :class="bioGender === 'female' ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'"
                @click="bioGender = 'female'"
              >
                👩 女
              </view>
            </view>
            <view class="grid grid-cols-3 gap-2 mb-3">
              <view>
                <text class="text-xs text-gray-500">体重 (kg)</text>
                <input 
                  v-model="bioWeight" 
                  type="digit"
                  class="w-full rounded-lg bg-gray-100 px-3 py-2 text-sm outline-none mt-1"
                />
              </view>
              <view>
                <text class="text-xs text-gray-500">身高 (cm)</text>
                <input 
                  v-model="bioHeight" 
                  type="digit"
                  class="w-full rounded-lg bg-gray-100 px-3 py-2 text-sm outline-none mt-1"
                />
              </view>
              <view>
                <text class="text-xs text-gray-500">年龄</text>
                <input 
                  v-model="bioAge" 
                  type="digit"
                  class="w-full rounded-lg bg-gray-100 px-3 py-2 text-sm outline-none mt-1"
                />
              </view>
            </view>
            <!-- BMI 结果 -->
            <view v-if="bmiValue > 0" class="rounded-xl bg-gray-50 p-4">
              <view class="text-center">
                <text class="text-xs text-gray-500">您的 BMI</text>
                <view class="mt-1 text-5xl font-bold" :style="{ color: bmiLevel.color }">
                  {{ bmiValue }}
                </view>
                <text class="mt-1 text-sm font-medium" :style="{ color: bmiLevel.color }">
                  {{ bmiLevel.level }}
                </text>
              </view>
              <view class="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                <view 
                  class="h-full rounded-full transition-all"
                  :style="{ 
                    width: `${Math.min(100, (bmiValue / 40) * 100)}%`,
                    backgroundColor: bmiLevel.color
                  }"
                />
              </view>
              <view class="mt-2 text-xs text-gray-500 text-center">
                💡 {{ bmiLevel.advice }}
              </view>
            </view>
          </view>

          <!-- 代谢率 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">🔥 代谢率计算</view>
            <view class="space-y-3">
              <view class="rounded-xl bg-purple-50 p-3">
                <text class="text-xs text-gray-500">基础代谢率 (BMR)</text>
                <text class="block text-2xl font-bold text-purple-600 mt-1">{{ bmrValue }} kcal/天</text>
              </view>
              <view>
                <text class="text-xs text-gray-500 mb-1">活动强度</text>
                <view class="flex gap-1.5 flex-wrap">
                  <view 
                    v-for="a in ACTIVITY_LEVELS" 
                    :key="a.level"
                    class="rounded-lg px-2 py-1 text-xs transition-all"
                    :class="selectedActivity === a.level 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-100 text-gray-600'"
                    @click="selectedActivity = a.level"
                  >
                    {{ a.name }}
                  </view>
                </view>
              </view>
              <view class="rounded-xl bg-green-50 p-3">
                <text class="text-xs text-gray-500">每日总消耗 (TDEE)</text>
                <text class="block text-2xl font-bold text-green-600 mt-1">{{ tdeeValue }} kcal/天</text>
              </view>
            </view>
          </view>

          <!-- 运动心率 -->
          <view class="rounded-2xl bg-white p-4 shadow-sm">
            <view class="mb-3 text-sm font-bold text-gray-700">❤️ 目标心率区间</view>
            <view v-if="targetHeartRate.min > 0" class="rounded-xl bg-red-50 p-4">
              <view class="text-center">
                <text class="text-xs text-gray-500">运动时建议心率</text>
                <view class="mt-2 flex items-center justify-center gap-4">
                  <view class="text-center">
                    <text class="text-3xl font-bold text-red-500">{{ targetHeartRate.min }}</text>
                    <text class="text-xs text-gray-400 block">bpm</text>
                  </view>
                  <text class="text-gray-400">-</text>
                  <view class="text-center">
                    <text class="text-3xl font-bold text-red-500">{{ targetHeartRate.max }}</text>
                    <text class="text-xs text-gray-400 block">bpm</text>
                  </view>
                </view>
              </view>
              <view class="mt-2 text-xs text-gray-500 text-center">
                （最大心率约 {{ 220 - (parseInt(bioAge) || 0) }} bpm，建议 60%-80% 强度）
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>