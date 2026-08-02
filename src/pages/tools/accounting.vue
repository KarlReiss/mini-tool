<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import {
  ACCOUNT_CATEGORIES,
  AccountType,
  addRecord,
  deleteRecord,
  getCategoriesByType,
  getAllRecords,
  getCategoryById,
  getMonthSummary,
  getTodayStr,
  exportData,
  importData,
  clearAllData,
  type AccountRecord,
} from '@/app/providers/accountManager'

defineOptions({ name: 'Accounting' })
definePage({ type: 'page', style: { navigationBarTitleText: '记账本' } })

const now = new Date()
const currentYear = ref(now.getFullYear())
const currentMonth = ref(now.getMonth() + 1)

const records = ref<AccountRecord[]>([])
const formType = ref<AccountType>('expense')
const formCategory = ref('food')
const formAmount = ref('')
const formDate = ref(getTodayStr())
const formNote = ref('')

const showForm = ref(false)
const showImport = ref(false)
const showExport = ref(false)
const showClear = ref(false)
const importText = ref('')

const categoriesForForm = computed(() => getCategoriesByType(formType.value))

const monthSummary = computed(() => getMonthSummary(currentYear.value, currentMonth.value))

// 按日期分组的记录
const groupedRecords = computed(() => {
  const groups: Record<string, AccountRecord[]> = {}
  records.value.forEach(r => {
    if (!groups[r.date]) {
      groups[r.date] = []
    }
    groups[r.date].push(r)
  })
  
  // 对每组按时间排序
  Object.values(groups).forEach(list => {
    list.sort((a, b) => b.timestamp - a.timestamp)
  })
  
  // 按日期降序排列
  return Object.entries(groups)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, list]) => ({
      date,
      records: list,
      income: list.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0),
      expense: list.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0),
    }))
})

function loadData() {
  records.value = getAllRecords()
}

function openAddForm() {
  formType.value = 'expense'
  formCategory.value = 'food'
  formAmount.value = ''
  formDate.value = getTodayStr()
  formNote.value = ''
  showForm.value = true
}

function selectCategory(catId: string) {
  formCategory.value = catId
}

function switchType(type: AccountType) {
  formType.value = type
  formCategory.value = getCategoriesByType(type)[0].id
}

function submitForm() {
  const amount = parseFloat(formAmount.value)
  if (!amount || amount <= 0) {
    uni.showToast({ title: '请输入有效金额', icon: 'none' })
    return
  }
  if (!formCategory.value) {
    uni.showToast({ title: '请选择分类', icon: 'none' })
    return
  }
  
  addRecord({
    type: formType.value,
    category: formCategory.value,
    amount: Math.round(amount * 100) / 100,
    date: formDate.value,
    note: formNote.value,
  })
  
  showForm.value = false
  loadData()
  uni.showToast({ title: '记账成功 ✓', icon: 'success' })
}

function handleDelete(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条记录吗？',
    success: (res) => {
      if (res.confirm) {
        deleteRecord(id)
        loadData()
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

function handleExport() {
  const jsonStr = exportData()
  // #ifdef H5
  // H5 环境下触发下载
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `my-finance-${getTodayStr()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  uni.showToast({ title: '导出成功 ✓', icon: 'success' })
  // #endif
  // #ifndef H5
  // 小程序环境下保存到本地或显示给用户
  uni.setClipboardData({
    data: jsonStr,
    success: () => {
      uni.showToast({ title: 'JSON已复制到剪贴板', icon: 'none' })
    }
  })
  // #endif
  showExport.value = false
}

function handleImport() {
  if (!importText.value.trim()) {
    uni.showToast({ title: '请粘贴JSON文本', icon: 'none' })
    return
  }
  
  uni.showModal({
    title: '导入方式',
    content: '选择"合并"将与现有数据合并去重，选择"覆盖"将替换所有现有数据',
    confirmText: '合并',
    cancelText: '覆盖',
    success: (res) => {
      const mode = res.confirm ? 'merge' : 'replace'
      const result = importData(importText.value, mode)
      if (result.success) {
        uni.showToast({ title: result.message, icon: 'success' })
        importText.value = ''
        showImport.value = false
        loadData()
      } else {
        uni.showToast({ title: result.message, icon: 'none' })
      }
    }
  })
}

function handleClear() {
  uni.showModal({
    title: '确认清空',
    content: '此操作将删除所有记账数据且不可恢复，是否继续？',
    confirmColor: '#ef4444',
    success: (res) => {
      if (res.confirm) {
        clearAllData()
        loadData()
        showClear.value = false
        uni.showToast({ title: '已清空', icon: 'success' })
      }
    }
  })
}

const expenseCategories = computed(() => ACCOUNT_CATEGORIES.filter(c => c.type === 'expense'))
const incomeCategories = computed(() => ACCOUNT_CATEGORIES.filter(c => c.type === 'income'))

onMounted(() => {
  loadData()
})
</script>

<template>
  <view class="min-h-screen bg-gray-50 pt-safe pb-20">
    <view class="m-auto max-w-[480px] px-4 py-4">
      <!-- 月份切换 -->
      <view class="flex flex-nowrap items-center justify-between mb-4 gap-2">
        <view class="flex flex-nowrap items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm shrink-0">
          <view class="text-base font-bold text-gray-700 whitespace-nowrap" @click="prevMonth">←</view>
          <view class="text-sm font-bold text-gray-800 whitespace-nowrap">
            {{ currentYear }}年{{ currentMonth }}月
          </view>
          <view class="text-base font-bold text-gray-700 whitespace-nowrap" @click="nextMonth">→</view>
        </view>
        <view class="flex flex-nowrap gap-2 shrink-0">
          <view 
            class="rounded-full bg-white px-2.5 py-2 shadow-sm text-xs text-gray-600 active:scale-95 whitespace-nowrap"
            @click="showImport = true"
          >
            📥 导入
          </view>
          <view 
            class="rounded-full bg-white px-2.5 py-2 shadow-sm text-xs text-gray-600 active:scale-95 whitespace-nowrap"
            @click="showExport = true"
          >
            📤 导出
          </view>
        </view>
      </view>

      <!-- 月度统计卡片 -->
      <view class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-5 shadow-lg animate-fade-in-up">
        <view class="absolute h-32 w-32 rounded-full bg-white opacity-10 -right-10 -top-10" />
        <view class="absolute h-28 w-28 rounded-full bg-white opacity-10 -bottom-12 -left-8" />
        
        <view class="relative">
          <view class="flex flex-nowrap items-center justify-between">
            <text class="text-sm text-white font-medium whitespace-nowrap">本月结余</text>
            <text class="text-xs text-white/80 whitespace-nowrap shrink-0">共 {{ monthSummary.recordCount }} 笔</text>
          </view>
          <view class="mt-2 text-4xl text-white font-bold whitespace-nowrap">
            ¥ {{ monthSummary.balance.toFixed(2) }}
          </view>
          <view class="mt-4 flex gap-6 text-white">
            <view class="flex-1 whitespace-nowrap">
              <text class="text-xs opacity-80">收入</text>
              <view class="text-lg font-bold mt-0.5">¥ {{ monthSummary.income.toFixed(2) }}</view>
            </view>
            <view class="flex-1 whitespace-nowrap">
              <text class="text-xs opacity-80">支出</text>
              <view class="text-lg font-bold mt-0.5">¥ {{ monthSummary.expense.toFixed(2) }}</view>
            </view>
          </view>
        </view>
      </view>

      <!-- 支出分类 Top 5 -->
      <view v-if="monthSummary.topCategories.length > 0" class="mt-4 rounded-2xl bg-white p-4 shadow-sm animate-fade-in-up">
        <view class="mb-3 flex items-center gap-2">
          <view class="h-4 w-1 rounded-full from-purple-500 to-pink-500 bg-gradient-to-b" />
          <text class="text-sm text-gray-700 font-bold">本月支出 Top 5</text>
        </view>
        <view class="space-y-3">
          <view 
            v-for="(cat, idx) in monthSummary.topCategories" 
            :key="cat.category"
            class="flex flex-nowrap items-center gap-3"
          >
            <view class="w-6 text-xs font-bold shrink-0" :class="idx === 0 ? 'text-red-500' : idx === 1 ? 'text-orange-500' : 'text-gray-400'">
              {{ idx + 1 }}
            </view>
            <text class="text-lg shrink-0">{{ cat.emoji }}</text>
            <text class="flex-1 text-sm text-gray-700 truncate">{{ cat.name }}</text>
            <text class="text-sm font-medium text-gray-600 whitespace-nowrap shrink-0">¥ {{ cat.amount.toFixed(2) }}</text>
          </view>
        </view>
      </view>

      <!-- 记录列表 -->
      <view class="mt-4 animate-fade-in-up">
        <view class="mb-3 flex items-center justify-between">
          <view class="flex items-center gap-2">
            <view class="h-4 w-1 rounded-full from-green-500 to-blue-500 bg-gradient-to-b" />
            <text class="text-sm text-gray-700 font-bold">账单明细</text>
          </view>
          <view class="text-xs text-gray-400" @click="showClear = true">
            清空数据
          </view>
        </view>

        <view v-if="groupedRecords.length === 0" class="rounded-2xl bg-white p-8 text-center shadow-sm">
          <text class="text-4xl">📒</text>
          <view class="mt-3 text-sm text-gray-400">还没有记账记录</view>
          <view class="mt-1 text-xs text-gray-300">点击右下角按钮开始记账吧</view>
        </view>

        <view v-else class="space-y-4">
          <view 
            v-for="group in groupedRecords" 
            :key="group.date"
            class="rounded-2xl bg-white p-4 shadow-sm"
          >
            <view class="mb-3 flex flex-nowrap items-center justify-between border-b border-gray-100 pb-2">
              <text class="text-sm font-bold text-gray-700 whitespace-nowrap">{{ group.date }}</text>
              <view class="flex flex-nowrap gap-3 text-xs shrink-0">
                <text class="text-green-500 whitespace-nowrap">+¥{{ group.income.toFixed(2) }}</text>
                <text class="text-red-500 whitespace-nowrap">-¥{{ group.expense.toFixed(2) }}</text>
              </view>
            </view>
            <view class="space-y-2">
              <view 
              v-for="record in group.records" 
              :key="record.id"
              class="flex flex-nowrap items-center gap-3 rounded-xl bg-gray-50 p-3 active:scale-98 transition-transform"
              @longpress="handleDelete(record.id)"
            >
              <text class="text-xl shrink-0">{{ getCategoryById(record.category)?.emoji || '📌' }}</text>
              <view class="flex-1 min-w-0">
                <text class="text-sm text-gray-700 font-medium truncate block">
                  {{ getCategoryById(record.category)?.name || '未知' }}
                </text>
                <view v-if="record.note" class="text-xs text-gray-400 mt-0.5 truncate">
                  {{ record.note }}
                </view>
              </view>
              <text 
                class="text-base font-bold whitespace-nowrap shrink-0"
                :class="record.type === 'income' ? 'text-green-500' : 'text-red-500'"
              >
                {{ record.type === 'income' ? '+' : '-' }}¥{{ record.amount.toFixed(2) }}
              </text>
            </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 浮动添加按钮 -->
    <view 
      class="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg active:scale-90 transition-transform"
      @click="openAddForm"
    >
      <text class="text-2xl text-white">+</text>
    </view>

    <!-- 记账表单弹窗 -->
    <wd-popup v-model="showForm" position="bottom" :safe-area-inset-bottom="true" custom-style="max-height: 80vh;">
      <view class="p-5">
        <view class="mb-4 flex items-center justify-between">
          <text class="text-lg text-gray-800 font-bold">记一笔</text>
          <view class="rounded-full bg-gray-100 p-1 active:scale-90" @click="showForm = false">
            <wd-icon name="close" size="16px" color="#6b7280" />
          </view>
        </view>

        <!-- 类型切换 -->
        <view class="flex gap-2 mb-4">
          <view 
            class="flex-1 whitespace-nowrap rounded-xl py-2.5 text-center text-sm font-medium transition-all"
            :class="formType === 'expense' 
              ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-sm' 
              : 'bg-gray-100 text-gray-600'"
            @click="switchType('expense')"
          >
            支出
          </view>
          <view 
            class="flex-1 whitespace-nowrap rounded-xl py-2.5 text-center text-sm font-medium transition-all"
            :class="formType === 'income' 
              ? 'bg-gradient-to-r from-green-500 to-teal-500 text-white shadow-sm' 
              : 'bg-gray-100 text-gray-600'"
            @click="switchType('income')"
          >
            收入
          </view>
        </view>

        <!-- 分类选择 -->
        <view class="mb-4">
          <text class="text-xs text-gray-500 mb-2">选择分类</text>
          <view class="grid grid-cols-4 gap-2">
            <view 
              v-for="cat in categoriesForForm" 
              :key="cat.id"
              class="flex flex-col items-center gap-1 rounded-xl py-2 transition-all active:scale-95"
              :class="formCategory === cat.id ? 'bg-blue-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600'"
              @click="selectCategory(cat.id)"
            >
              <text class="text-xl">{{ cat.emoji }}</text>
              <text class="text-xs whitespace-nowrap">{{ cat.name }}</text>
            </view>
          </view>
        </view>

        <!-- 金额输入 -->
        <view class="mb-4">
          <text class="text-xs text-gray-500 mb-2">金额</text>
          <view class="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-3">
            <text class="text-xl text-gray-500">¥</text>
            <input 
              v-model="formAmount" 
              type="digit" 
              placeholder="0.00" 
              class="flex-1 text-xl font-bold bg-transparent outline-none"
              placeholder-class="text-gray-400"
            />
          </view>
        </view>

        <!-- 日期选择 -->
        <view class="mb-4">
          <text class="text-xs text-gray-500 mb-2">日期</text>
          <picker mode="date" :value="formDate" @change="(e: any) => formDate = e.detail.value">
            <view class="rounded-xl bg-gray-100 px-4 py-3 text-sm text-gray-700">
              {{ formDate }}
            </view>
          </picker>
        </view>

        <!-- 备注 -->
        <view class="mb-4">
          <text class="text-xs text-gray-500 mb-2">备注（可选）</text>
          <wd-textarea 
            v-model="formNote" 
            placeholder="添加备注..." 
            :maxlength="100"
            :auto-height="true"
            custom-style="background:#f3f4f6; border-radius:12px;"
          />
        </view>

        <!-- 提交按钮 -->
        <view class="mt-6">
          <wd-button 
            type="primary" 
            block 
            size="large"
            @click="submitForm"
          >
            保存记录
          </wd-button>
        </view>
      </view>
    </wd-popup>

    <!-- 导出确认弹窗 -->
    <wd-popup v-model="showExport" position="center">
      <view class="p-6 w-[300px]">
        <text class="text-base text-gray-800 font-bold">📤 导出数据</text>
        <view class="mt-3 text-sm text-gray-600">
          将导出 {{ records.length }} 条记账记录为 JSON 文件
        </view>
        <view class="mt-5 flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showExport = false">取消</wd-button>
          </view>
          <view class="flex-1">
            <wd-button type="primary" block @click="handleExport">确认导出</wd-button>
          </view>
        </view>
      </view>
    </wd-popup>

    <!-- 导入弹窗 -->
    <wd-popup v-model="showImport" position="bottom" :safe-area-inset-bottom="true">
      <view class="p-5">
        <view class="mb-4 flex items-center justify-between">
          <text class="text-base text-gray-800 font-bold">📥 导入数据</text>
          <view class="rounded-full bg-gray-100 p-1 active:scale-90" @click="showImport = false">
            <wd-icon name="close" size="16px" color="#6b7280" />
          </view>
        </view>
        <view class="mb-3 text-xs text-gray-500">
          粘贴之前导出的 JSON 文本，或使用文件选择器导入
        </view>
        <wd-textarea 
          v-model="importText" 
          placeholder="在此粘贴 JSON 数据..." 
          :maxlength="50000"
          :auto-height="true"
          custom-style="background:#f3f4f6; border-radius:12px; min-height: 150px;"
        />
        <!-- #ifdef H5 -->
        <view class="mt-3">
          <input 
            type="file" 
            accept=".json"
            class="hidden"
            @change="(e: any) => {
              const file = e.target.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => { importText = ev.target.result; };
                reader.readAsText(file);
              }
            }"
            ref="fileInput"
          />
          <view class="rounded-xl bg-gray-100 py-3 text-center text-sm text-gray-600 active:scale-95" @click="$refs.fileInput.click()">
            📂 选择 JSON 文件
          </view>
        </view>
        <!-- #endif -->
        <view class="mt-4">
          <wd-button type="primary" block @click="handleImport">
            开始导入
          </wd-button>
        </view>
      </view>
    </wd-popup>

    <!-- 清空确认弹窗 -->
    <wd-popup v-model="showClear" position="center">
      <view class="p-6 w-[300px]">
        <text class="text-base text-gray-800 font-bold">⚠️ 清空数据</text>
        <view class="mt-3 text-sm text-gray-600">
          确定要清空所有记账数据吗？此操作不可恢复。
        </view>
        <view class="mt-5 flex gap-3">
          <view class="flex-1">
            <wd-button block @click="showClear = false">取消</wd-button>
          </view>
          <view class="flex-1">
            <wd-button type="danger" block @click="handleClear">确认清空</wd-button>
          </view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>