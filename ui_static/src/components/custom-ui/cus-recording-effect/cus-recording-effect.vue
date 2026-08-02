<script lang="ts" setup>
import { ref } from 'vue'

defineOptions({
  name: 'CusRecordingEffect',
})

withDefaults(defineProps<Props>(), {
  visible: false,
  isRecording: false,
  statusText: '正在录音...',
  countdown: 60,
  showCountdown: true,
  duration: 0,
  volume: 50,
  isCancelActive: false,
  cancelText: '上滑取消发送',
})

const emit = defineEmits<{
  cancelStart: []
  cancelEnd: []
}>()

interface Props {
  visible?: boolean
  isRecording?: boolean
  statusText?: string
  countdown?: number
  showCountdown?: boolean
  duration?: number
  volume?: number
  isCancelActive?: boolean
  cancelText?: string
}

const cancelStart = () => emit('cancelStart')
const cancelEnd = () => emit('cancelEnd')

// 生成波形数据
const waveformBars = ref([...Array.from({ length: 20 })].map(() => Math.random() * 100))
</script>

<template>
  <view v-if="visible" class="recording-overlay">
    <!-- 录音效果背景 -->
    <view class="effect-bg" :class="{ active: isRecording }">
      <!-- 圆形波形区域 -->
      <view class="waveform-container">
        <!-- 波形条 -->
        <view
          v-for="(bar, index) in waveformBars"
          :key="index"
          class="waveform-bar"
          :style="{
            height: `${bar}%`,
            animationDelay: `${index * 0.05}s`,
          }"
        />
      </view>

      <!-- 中心录音图标 -->
      <view class="center-icon">
        <view class="mic-icon" :class="{ recording: isRecording }">
          <wd-icon name="microphone" size="80rpx" color="#fff" />
        </view>
      </view>

      <!-- 取消区域 -->
      <view
        class="cancel-area"
        :class="{ active: isCancelActive }"
        @click="cancelEnd"
        @touchstart="cancelStart"
      >
        <view class="cancel-icon">
          <wd-icon name="close-outline" size="60rpx" color="#fff" />
        </view>
        <view class="cancel-text">
          {{ isCancelActive ? '松开取消' : cancelText }}
        </view>
      </view>
    </view>

    <!-- 状态信息 -->
    <view class="status-info">
      <view class="status-text">
        {{ statusText }}
      </view>
      <view v-if="showCountdown && countdown > 0" class="countdown">
        {{ countdown }}秒
      </view>
      <view class="duration">
        {{ Math.floor(duration / 60) }}:{{ String(duration % 60).padStart(2, '0') }}
      </view>
    </view>
  </view>
</template>

<style scoped>
.recording-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.85);
}

.effect-bg {
  width: 500rpx;
  height: 500rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  position: relative;
}

.effect-bg.active {
  transform: scale(1.05);
  box-shadow: 0 0 60rpx rgba(102, 126, 234, 0.6);
}

.waveform-container {
  position: absolute;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 0 60rpx;
}

.waveform-bar {
  width: 8rpx;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 4rpx;
  animation: wave 1s ease-in-out infinite;
}

@keyframes wave {
  0%,
  100% {
    transform: scaleY(0.5);
  }
  50% {
    transform: scaleY(1);
  }
}

.center-icon {
  z-index: 1;
}

.mic-icon {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.mic-icon.recording {
  background: rgba(255, 68, 68, 0.8);
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 68, 68, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 0 20rpx rgba(255, 68, 68, 0);
  }
}

.cancel-area {
  position: absolute;
  bottom: -150rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  opacity: 0.6;
  transition: all 0.3s ease;
}

.cancel-area.active {
  opacity: 1;
  transform: translateX(-50%) scale(1.1);
}

.cancel-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: rgba(255, 68, 68, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.cancel-text {
  color: #fff;
  font-size: 24rpx;
  white-space: nowrap;
}

.status-info {
  position: absolute;
  bottom: 200rpx;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
}

.status-text {
  color: #fff;
  font-size: 36rpx;
  font-weight: 500;
}

.countdown {
  color: rgba(255, 255, 255, 0.8);
  font-size: 28rpx;
}

.duration {
  color: rgba(255, 255, 255, 0.6);
  font-size: 24rpx;
  font-family: monospace;
}
</style>
