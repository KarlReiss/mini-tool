<script lang="ts" setup>
import { getCurrentInstance, ref, watch } from 'vue'
import { pause } from '@wot-ui/ui/common/util'

const props = withDefaults(defineProps<{
  visible: boolean
  title?: string
}>(), {
  title: '电子签名',
})

const emit = defineEmits<{
  confirm: [data: { base64: string }]
  close: []
}>()

const instance = ref(getCurrentInstance())

const inited = ref(false)
const height = ref(0)
const width = ref(0)

function init() {
  inited.value = false
  const { windowWidth, windowHeight } = uni.getSystemInfoSync()
  width.value = windowWidth - 48
  height.value = windowHeight - 48
  pause(100).then(() => {
    inited.value = true
  })
}

/**
 * 旋转 Base64 图片（默认向左旋转 90°）
 * @param {string} base64 - 完整 Base64（含 data:image/png;base64, 前缀）
 * @param {number} angle - 旋转角度（度），正数为顺时针，负数为逆时针。默认 -90
 * @returns {Promise<string>} 旋转后的 Base64
 */
function rotateBase64(base64, angle = -90) {
  return new Promise((resolve, reject) => {
    // ========== H5 / App 平台 ==========
    // #ifdef H5
    if (typeof Image !== 'undefined') {
      const img = new Image()
      const rad = (angle * Math.PI) / 180
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const isSwap = Math.abs(angle % 180) === 90
        canvas.width = isSwap ? img.height : img.width
        canvas.height = isSwap ? img.width : img.height
        const ctx = canvas.getContext('2d')
        ctx.translate(canvas.width / 2, canvas.height / 2)
        ctx.rotate(rad)
        ctx.drawImage(img, -img.width / 2, -img.height / 2)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = reject
      img.src = base64
      return
    }
    // #endif

    // ========== 小程序平台（微信）Canvas 2D API ==========
    // #ifdef MP-WEIXIN
    (async () => {
      try {
        let src = base64
        if (src.startsWith('data:')) {
          const fs = wx.getFileSystemManager()
          const ext = (src.match(/data:image\/(\w+)/) || [])[1] || 'png'
          const tmpPath = `${wx.env.USER_DATA_PATH}/tmp_sign_rotate.${ext}`
          const raw = src.replace(/^data:image\/\w+;base64,/, '')
          fs.writeFileSync(tmpPath, raw, 'base64')
          src = tmpPath
        }

        const rad = (angle * Math.PI) / 180
        const isSwap = Math.abs(angle % 180) === 90

        const info = await new Promise<any>((resolve, reject) => {
          wx.getImageInfo({ src, success: resolve, fail: reject })
        })

        const cw = isSwap ? info.height : info.width
        const ch = isSwap ? info.width : info.height

        const canvas = await (async () => {
          try {
            return await new Promise<any>((resolve, reject) => {
              const query = uni.createSelectorQuery()
              if (instance.value?.proxy) {
                query.in(instance.value.proxy)
              }
              query.select('#rotateCanvas').node((res: any) => {
                if (res?.node)
                  resolve(res.node)
                else reject(new Error('dom canvas node not found'))
              }).exec()
            })
          }
          catch {
            return wx.createOffscreenCanvas({ type: '2d', width: cw, height: ch })
          }
        })()
        canvas.width = cw
        canvas.height = ch
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('canvas context not found'))
          return
        }

        const img = canvas.createImage()
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve()
          img.onerror = reject
          img.src = src
        })

        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.save()
        ctx.translate(canvas.width / 2, canvas.height / 2)
        ctx.rotate(rad)
        ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height)
        ctx.restore()

        const temp = await new Promise<any>((resolve, reject) => {
          wx.canvasToTempFilePath({ canvas, success: resolve, fail: reject })
        })

        const fs = wx.getFileSystemManager()
        const data = fs.readFileSync(temp.tempFilePath, 'base64')
        resolve(`data:image/png;base64,${data}`)
      }
      catch (err) {
        reject(err)
      }
    })()
    // #endif
  })
}

function filePathToBase64(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (filePath.startsWith('data:')) {
      resolve(filePath)
      return
    }
    // #ifdef MP-WEIXIN
    const wxFs = wx.getFileSystemManager()
    wxFs.readFile({
      filePath,
      encoding: 'base64',
      success: (res) => {
        resolve(`data:image/png;base64,${res.data}`)
      },
      fail: reject,
    })
    // #endif
    // #ifdef APP-PLUS
    if (typeof plus !== 'undefined' && plus.io) {
      plus.io.resolveLocalFileSystemURL(filePath, (entry: any) => {
        entry.file((file: any) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.onerror = reject
          reader.readAsDataURL(file)
        }, reject)
      }, reject)
      return
    }
    // #endif
    // #ifdef H5
    if (typeof Image !== 'undefined') {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = reject
      img.src = filePath
      return
    }
    // #endif
    // #ifndef H5 APP-PLUS MP-WEIXIN
    const fs = uni.getFileSystemManager()
    fs.readFile({
      filePath,
      encoding: 'base64',
      success: (res) => {
        resolve(`data:image/png;base64,${res.data}`)
      },
      fail: reject,
    })
    // #endif
  })
}
const signatureRef = ref()
async function handleConfirm(event: any) {
  console.log('handleConfirm:::', event)
  try {
    const { base64: raw, tempFilePath, height, width } = event
    let base64 = raw
    console.log('handleConfirm:base64:tempFilePath:', signatureRef.value, base64 || tempFilePath)
    // eslint-disable-next-line style/max-statements-per-line
    if (!base64 && tempFilePath) { base64 = await filePathToBase64(tempFilePath) }
    // eslint-disable-next-line style/max-statements-per-line
    if (base64) { base64 = await rotateBase64(base64) }
    console.log('handleConfirm::base64:', base64)
    emit('confirm', { base64 })
  }
  catch (err) {
    console.error('handleConfirm: error:', err)
  }
}

const handleClose = () => emit('close')
watch(() => props.visible, val => setTimeout(() => (val ? init() : ''), 200), { deep: true, immediate: true })
</script>

<template>
  <view v-if="visible" class="landscape-signature">
    <wd-navbar safe-area-inset-top :title="title" left-arrow @click-left="handleClose">
      <template #left>
        <wd-icon name="close" size="24px" class="wd-navbar__arrow" />
      </template>
    </wd-navbar>
    <view class="relative box-border flex-1 bg-[#f5f5f5] pl-92rpx">
      <wd-signature
        v-if="inited" ref="signatureRef"
        :height="height" :width="width"
        :quality="0.8" :export-scale="0.8"
        enable-history pressure
        background-color="white"
        @confirm="handleConfirm"
      >
        <template #footer="{ clear, confirm, restore, revoke, canUndo, canRedo }">
          <view class="custom-actions">
            <view class="button-group">
              <wd-button size="small" plain :disabled="!canUndo" @click="revoke">
                撤回
              </wd-button>
              <wd-button size="small" plain :disabled="!canRedo" @click="restore">
                恢复
              </wd-button>
              <wd-button size="small" plain @click="clear">
                清除
              </wd-button>
              <wd-button size="small" type="primary" @click="confirm">
                确认
              </wd-button>
            </view>
          </view>
        </template>
      </wd-signature>
    </view>
    <!-- #ifdef MP-WEIXIN -->
    <canvas id="rotateCanvas" type="2d" style="position:fixed;left:-9999px;top:-9999px;width:300px;height:300px; display: none;" />
    <!-- #endif -->
  </view>
</template>

<style lang="scss" scoped>
.landscape-signature {
  display: flex;
  flex-direction: column;
  position: fixed;
  inset: 0;
  z-index: 3;
  background: #f5f5f5;

  :deep(.wd-signature) {
    height: 100%;

    .wd-signature__content {
      height: 100%;
    }
  }

  .custom-actions {
    position: fixed;
    left: 0;
    top: 50%;
    width: 48px;
    transform: translateY(-50%) rotate(90deg);
    transform-origin: center;
    z-index: 2;

    .button-group {
      display: flex;
      flex-direction: row;
      gap: 12px;
      white-space: nowrap;
      width: max-content;
      transform: translateX(-50%);
    }
  }
}
</style>
