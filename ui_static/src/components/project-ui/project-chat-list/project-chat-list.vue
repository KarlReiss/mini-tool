<template>
  <view class="chatList overflow-hidden">
    <scroll-view
      ref="scrollChatRef"
      scroll-y="true"
      class="bg-[#f9fafb]"
      style="height: 70vh"
      :scroll-into-view="scrollToItemId"
      :scroll-with-animation="true"
      @scroll="scrollChat"
      @scrolltolower="scrollToLower"
    >
      <template v-if="chatLogs.length > 0">
        <block v-for="(item, index) in chatLogs" :key="index">
          <view v-if="item.role === 'user'" class="item topic animate__animated animate__fadeInRight float-right mb-[30rpx] rounded-[30rpx_30rpx_0_30rpx] bg-[#377ff7] px-[25rpx] py-[25rpx]">
            <view class="conBox">
              <!-- eslint-disable-next-line vue/no-v-text-v-html-on-component -->
              <view class="txtCon text-[32rpx] text-[#fffde6] leading-[45rpx]" v-html="renderUserContent(item)" />
              <view v-if="item.sendAttachment != null && item.sendAttachment !== ''" class="imgCon mt-[15rpx] w-full flex items-center justify-start">
                <wd-image
                  :src="item.sendAttachment"
                  width="60%"
                  mode="widthFix"
                  border-radius="20"
                  @click="showPreviewImage(item.sendAttachment)"
                />
              </view>
            </view>
          </view>
          <view v-if="item.role === 'assistant'" class="item answer float-left mb-[30rpx] px-0" :style="cssVars">
            <view class="aBox rounded-[30rpx_30rpx_30rpx_0] bg-[#f7f7f7] px-[25rpx] py-[25rpx] pb-0">
              <view class="renderBox mb-[8px] h-[36px] w-full flex inline-flex items-center rounded-[8px] bg-[rgba(226,226,240,0.3)] px-[12px] pl-[6px] leading-0">
                <template v-if="item.content == null || item.content === ''">
                  <wd-image width="50" :src="`${staticPath}imgs/ai-chat-loading.apng`" mode="widthFix" />
                  <text class="txt textBlink ml-[5px] text-[14px] text-[#878aab]">正在思考中...</text>
                </template>
                <template v-else>
                  <wd-image width="50" :src="`${staticPath}imgs/ai-chat-loaded.apng`" mode="widthFix" />
                  <text class="txt ml-[5px] text-[14px] text-[#878aab]">根据您的问题生成的内容总结如下</text>
                </template>
              </view>
              <view class="conBox">
                <!-- eslint-disable vue/no-v-text-v-html-on-component -->
                <view
                  v-if="!item.isContentComplete"
                  :ref="`assistantContentRef-${item.id}`"
                  class="txtCon text-[#000]"
                  v-html="renderAssistantContent(item)"
                />
                <view v-else class="txtCon text-[#000]" v-html="item.content" />
                <!-- eslint-enable vue/no-v-text-v-html-on-component -->
                <view v-if="item.replyAttachment != null && item.replyAttachment !== ''" class="imgCon mt-[15rpx] w-full flex items-center justify-start">
                  <wd-image
                    :src="item.replyAttachment"
                    width="60%"
                    mode="widthFix"
                    border-radius="20"
                    @click="showPreviewImage(item.replyAttachment)"
                  />
                </view>
              </view>
              <view class="botHandle pubTopLine relative mt-[20rpx] h-[96rpx] pr-[35%]">
                <view class="lBtn h-[96rpx] flex items-center justify-start">
                  <wd-button class="btn" @click="$emit('again', item)">
                    <wd-icon name="reload" size="36" />
                  </wd-button>
                  <wd-button class="btn" @click="onCopy(item.content)">
                    <wd-icon name="file-text" size="36" />
                  </wd-button>
                  <wd-button class="btn" @click="$emit('del', item)">
                    <wd-icon name="trash" size="36" />
                  </wd-button>
                </view>
              </view>
            </view>
          </view>
        </block>
      </template>
      <view v-else class="pubEmptyData">
        <wd-empty icon-size="300" text="暂无会话记录，在下方输入问题向我提问吧" />
      </view>
    </scroll-view>

    <!-- 聊天消息向上滚动时显示，此时点击回到最新信息处 -->
    <view v-if="showBotNew" class="newMsg fixed bottom-[380rpx] left-1/2 z-[99] -translate-x-1/2">
      <wd-button :throttle-time="0" @click="scrollBtn()">
        <wd-icon name="arrow-down" size="28" />
      </wd-button>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { mdRenderHtml } from '@/app/providers/utilities/chat'

import '@/static/temp/styles/a11y-dark.css'
import '@/static/temp/styles/markdown.scss'
import 'github-markdown.css'

defineOptions({
  name: 'ProjectChatList',
})

const props = withDefaults(defineProps<Props>(), {
  currentSelectedHis: () => ({}),
  useMarkdown: () => ({}),
  chatLogs: () => [],
})

const emit = defineEmits<{
  again: [item: ChatLog]
  del: [item: ChatLog]
}>()

interface ChatLog {
  id: string
  role: 'user' | 'assistant'
  content: string
  sendAttachment: string
  replyAttachment: string
  isContentComplete: boolean
}

interface CurrentSelectedHis {
  [key: string]: any
}

interface UseMarkdown {
  [key: string]: any
}

interface Props {
  currentSelectedHis?: CurrentSelectedHis
  useMarkdown?: UseMarkdown
  chatLogs?: ChatLog[]
}

const staticPath = import.meta.env.VITE_APP_STATICPATH || ''

const scrollChatRef = ref()
const scrollTop = ref(0)
const showBotNew = ref(false)
const bottomToTop = ref(0)
const scrollToItemId = ref('')
const scwidth = ref(0)

const cssVars = computed(() => {
  return {
    '--scwidth': `${scwidth.value}px`,
  }
})

const assistantContent = computed(() => {
  if (props.chatLogs.length === 0)
    return ''
  return mdRenderHtml(props.chatLogs[props.chatLogs.length - 1].content, props.useMarkdown)
})

function getRect() {
  const info = uni.getSystemInfoSync()
  return { width: info.screenWidth, height: info.screenHeight }
}

function scrollChat(e: any) {
  scrollTop.value = e.detail.scrollTop
  if (scrollTop.value >= 0 && !showBotNew.value)
    showBotNew.value = true
  if (scrollTop.value === bottomToTop.value)
    showBotNew.value = false
  scrollToItemId.value = ''
}

function scrollToLower(e: any) {
  console.log('滚动到了底部', e)
  setTimeout(() => {
    showBotNew.value = false
  }, 200)
}

function scrollBtn() {
  if (props.chatLogs.length > 0)
    scrollToItemId.value = `chat-${props.chatLogs[props.chatLogs.length - 1].id}`
  setTimeout(() => {
    scrollToItemId.value = ''
    bottomToTop.value = scrollTop.value
    showBotNew.value = false
  }, 500)
}

function hideShowBotNew() {
  showBotNew.value = false
  scrollToItemId.value = ''
}

function renderUserContent(item: ChatLog) {
  return item.content.replace(/\n/g, '<br>')
}

function renderAssistantContent(item: ChatLog) {
  return mdRenderHtml(item.content, props.useMarkdown)
}

function getContentRef(id: string) {
  const refs = scrollChatRef.value?.$refs[`assistantContentRef-${id}`]
  if (refs != null && refs.length > 0)
    return refs[0]
  return null
}

function onCopy(txt: string) {
  uni.setClipboardData({
    data: txt,
    success: () => {
      uni.showToast({
        title: '复制成功',
        icon: 'success',
        duration: 2000,
      })
    },
  })
}

function showPreviewImage(url: string) {
  uni.previewImage({
    urls: [url],
    current: url,
  })
}

onMounted(() => {
  console.log(uni.getSystemInfoSync(), '设备信息')
  scwidth.value = getRect().width - 20
})
</script>

<style scoped lang="scss">
.chatList {
  .item {
    .botHandle {
      .btn {
        background: transparent !important;

        &::after {
          border: 0 !important;
        }

        &:active {
          opacity: 0.8;
        }
      }

      .lBtn {
        .btn {
          padding: 0 20rpx !important;
        }
      }

      .rBtn {
        right: -30rpx;
        top: 50%;
        transform: translateY(-50%);
      }
    }

    &.answer {
      .aBox {
        width: var(--scwidth);

        .list {
          margin-top: 30rpx;

          .item {
            margin-bottom: 15rpx;
            width: auto;
          }
        }
      }
    }
  }
}

.newMsg {
  .wd-button {
    width: 80rpx !important;
    height: 80rpx !important;
    padding: 0 !important;
    border-radius: 40rpx !important;
    box-shadow: 0 5rpx 10rpx rgba(0, 0, 0, 0.2);

    &::after {
      border: 0 !important;
    }
  }
}

.textBlink {
  animation: blink 1s infinite;
}

@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
