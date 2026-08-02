<script lang="ts" setup>
defineOptions({ name: 'Notes' })
definePage({
  type: 'page',
  style: {
    navigationBarTitleText: '快捷便签',
  },
})

const STORAGE_KEY = 'quick_notes'

interface Note {
  id: string
  content: string
  createdAt: number
  updatedAt: number
}

const notes = ref<Note[]>([])
const newContent = ref('')
const editingId = ref<string | null>(null)

function loadNotes() {
  const saved = uni.getStorageSync(STORAGE_KEY)
  if (saved) {
    try {
      notes.value = JSON.parse(saved as string)
    }
    catch {
      notes.value = []
    }
  }
}

function saveNotes() {
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(notes.value))
}

function addNote() {
  const content = newContent.value.trim()
  if (!content) {
    uni.showToast({ title: '请输入内容', icon: 'none' })
    return
  }
  const note: Note = {
    id: Date.now().toString(),
    content,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
  notes.value.unshift(note)
  newContent.value = ''
  saveNotes()
  uni.showToast({ title: '已保存', icon: 'success' })
}

function startEdit(note: Note) {
  editingId.value = note.id
  newContent.value = note.content
}

function saveEdit() {
  if (!editingId.value) return
  const content = newContent.value.trim()
  if (!content) return
  const idx = notes.value.findIndex(n => n.id === editingId.value)
  if (idx !== -1) {
    notes.value[idx].content = content
    notes.value[idx].updatedAt = Date.now()
  }
  editingId.value = null
  newContent.value = ''
  saveNotes()
  uni.showToast({ title: '已更新', icon: 'success' })
}

function cancelEdit() {
  editingId.value = null
  newContent.value = ''
}

function deleteNote(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条便签吗？',
    success: (res) => {
      if (res.confirm) {
        notes.value = notes.value.filter(n => n.id !== id)
        saveNotes()
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    },
  })
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  const diff = now.getTime() - ts
  const oneDay = 24 * 3600 * 1000
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < oneDay) return `${Math.floor(diff / 3600000)}小时前`
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

loadNotes()
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-8">
    <view class="m-auto max-w-[480px] px-4 py-6">
      <!-- 输入框 -->
      <view class="rounded-2xl bg-card border border-card p-4">
        <view v-if="editingId" class="mb-2 flex items-center justify-between">
          <text class="text-xs font-medium text-emerald-500 dark:text-emerald-400">编辑模式</text>
          <text class="text-xs text-faint" @click="cancelEdit">取消</text>
        </view>
        <textarea
          v-model="newContent"
          class="min-h-[80px] w-full resize-none rounded-xl bg-card-sub p-3 text-sm text-main placeholder:text-faint border border-card"
          placeholder="快速记录一条..."
          :maxlength="200"
        />
        <view class="mt-2 flex items-center justify-between">
          <text class="text-xs text-faint">{{ newContent.length }}/200</text>
          <view
            v-if="editingId"
            class="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-6 py-2 transition-transform active:scale-95 shadow-lg shadow-blue-500/20"
            @click="saveEdit"
          >
            <text class="text-sm font-medium text-white">保存</text>
          </view>
          <view
            v-else
            class="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2 transition-transform active:scale-95 shadow-lg shadow-amber-500/20"
            @click="addNote"
          >
            <text class="text-sm font-medium text-white">添加</text>
          </view>
        </view>
      </view>

      <!-- 便签列表 -->
      <view class="mt-4">
        <view v-if="notes.length === 0" class="flex flex-col items-center py-16">
          <view class="w-16 h-16 rounded-2xl bg-card border border-card flex items-center justify-center">
            <text class="text-3xl">📝</text>
          </view>
          <text class="mt-4 text-sm text-faint">还没有便签，快来记录吧</text>
        </view>

        <view v-else>
          <view class="mb-2.5 flex items-center gap-2 px-1">
            <view class="w-1 h-4 rounded-full bg-gradient-to-b from-amber-500 to-orange-500" />
            <text class="text-sm font-semibold text-sub">我的便签</text>
            <text class="text-[11px] text-faint">{{ notes.length }} 条</text>
          </view>

          <view class="space-y-3">
            <view
              v-for="note in notes"
              :key="note.id"
              class="rounded-2xl bg-card border border-card p-4 active:scale-[0.99] transition-transform"
            >
              <text class="block whitespace-pre-wrap break-words text-sm text-sub leading-relaxed">
                {{ note.content }}
              </text>
              <view class="mt-3 flex items-center justify-between pt-3 border-t border-divider">
                <text class="text-[11px] text-faint">{{ formatTime(note.updatedAt) }}</text>
                <view class="flex gap-4">
                  <text class="text-[11px] text-blue-500 dark:text-blue-400 active:opacity-70" @click="startEdit(note)">编辑</text>
                  <text class="text-[11px] text-red-500 dark:text-red-400 active:opacity-70" @click="deleteNote(note.id)">删除</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
