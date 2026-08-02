<script setup lang="ts">
import { ref } from 'vue'

defineOptions({
  name: 'CusModalInput',
})

interface Props {
  visible: boolean
  title: string
  placeholder?: string
  confirmText?: string
  cancelText?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '',
  confirmText: '确认',
  cancelText: '取消',
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm', value: string): void
  (e: 'cancel'): void
}>()

const inputValue = ref('')

function handleConfirm() {
  const value = inputValue.value.trim()
  if (!value) {
    uni.showToast({ title: '请输入内容', icon: 'none' })
    return
  }
  emit('confirm', value)
  emit('update:visible', false)
  inputValue.value = ''
}

function handleCancel() {
  emit('cancel')
  emit('update:visible', false)
  inputValue.value = ''
}

function handleClose() {
  inputValue.value = ''
}
</script>

<template>
  <view v-if="visible" class="modal-mask" @click="handleCancel">
    <view class="modal-content" @click.stop>
      <view class="modal-header">
        <text class="modal-title">{{ title }}</text>
      </view>
      <view class="modal-body">
        <textarea
          v-model="inputValue"
          :placeholder="placeholder"
          class="modal-textarea"
          :maxlength="200"
          auto-height
        />
      </view>
      <view class="modal-footer">
        <view class="modal-btn cancel-btn" @click="handleCancel">
          <text>{{ cancelText }}</text>
        </view>
        <view class="modal-btn confirm-btn" @click="handleConfirm">
          <text>{{ confirmText }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  width: 80%;
  max-width: 600rpx;
  background-color: #fff;
  border-radius: 24rpx;
  overflow: hidden;
}

.modal-header {
  padding: 40rpx;
  text-align: center;
  border-bottom: 1rpx solid #eee;
}

.modal-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
}

.modal-body {
  padding: 30rpx;
}

.modal-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 28rpx;
  color: #333;
  background-color: #f8f9fa;
  border-radius: 12rpx;
  padding: 20rpx;
  box-sizing: border-box;
}

.modal-footer {
  display: flex;
  border-top: 1rpx solid #eee;
}

.modal-btn {
  flex: 1;
  padding: 30rpx;
  text-align: center;
  font-size: 30rpx;
}

.cancel-btn {
  color: #999;
  border-right: 1rpx solid #eee;
}

.confirm-btn {
  color: #1677ff;
  font-weight: 500;
}
</style>
