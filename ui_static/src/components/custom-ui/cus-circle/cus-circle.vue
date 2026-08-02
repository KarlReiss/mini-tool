<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { collect, concern, like } from '@/app/api/community'
import { useUserStore } from '@/app/store'

defineOptions({
  name: 'CusCircle',
})

const props = withDefaults(defineProps<Props>(), {
  data: () => ({
    userId: 0,
    id: 0,
  }),
  isSearch: false,
})

const emit = defineEmits<{
  onConcern: [userId: number]
  deleteCircle: []
}>()

interface CircleData {
  userId: number
  userAvatar?: string
  userName?: string
  linkName?: string
  createTime?: string
  newsLocation?: string
  isConcern?: boolean
  newsTitle?: string
  newsContent?: string
  imageList?: string[]
  readNum?: number
  isLike?: boolean
  likeNum?: number
  shareNum?: number
  isCollect?: boolean
  collectNum?: number
  id: number
}

interface Props {
  data?: CircleData
  isSearch?: boolean
}

const userStore = useUserStore()

// 点赞状态
const showLike = ref(props.data?.isLike || false)
const likeNum = ref(props.data?.likeNum || 0)
const shareNum = ref(props.data?.shareNum || 0)
const showCollect = ref(props.data?.isCollect || false)
const collectNum = ref(props.data?.collectNum || 0)

// 监听 props.data 变化
watch(
  () => props.data,
  (newData) => {
    if (newData) {
      showLike.value = newData.isLike || false
      likeNum.value = newData.likeNum || 0
      shareNum.value = newData.shareNum || 0
      showCollect.value = newData.isCollect || false
      collectNum.value = newData.collectNum || 0
    }
  },
  { immediate: true, deep: true },
)

// 计算属性
const isMySelf = computed(() => props.data?.userId === userStore.userInfo?.id)

const imgClass = computed(() => {
  const imageList = props.data?.imageList || []
  if (imageList.length === 3)
    return 'three'
  if (imageList.length === 2)
    return 'two'
  return 'one'
})

const createTime = computed(() => {
  const time = props.data?.createTime
  if (!time)
    return ''
  const date = new Date(time)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
})

// 方法
function onJump() {
  const { id } = props.data || {}
  if (id) {
    uni.navigateTo({
      url: `/pagesB/community/details?id=${id}`,
    })
  }
}

function onLike(type: number) {
  const { id } = props.data || {}
  if (!id)
    return

  const params = { typeId: id, type }
  like(params).then((res: any) => {
    if (res.code === 200) {
      showLike.value = !showLike.value
      likeNum.value = res.data?.likeNum || likeNum.value
    }
  })
}

function onCollect() {
  const { id } = props.data || {}
  if (!id)
    return

  const params = { newsId: id }
  collect(params).then((res: any) => {
    if (res.code === 200) {
      showCollect.value = !showCollect.value
      collectNum.value = res.data?.collectNum || collectNum.value
    }
  })
}

function onConcern(type: number) {
  const { userId } = props.data || {}
  if (!userId)
    return

  const params = { concernId: userId }

  if (type === 1) {
    uni.showModal({
      title: '取消关注',
      content: '您是否不再关注该用户？',
      cancelText: '取消',
      confirmText: '确认',
      confirmColor: '#3B7EFFFF',
      success: (res) => {
        if (res.confirm) {
          concern(params).then((res: any) => {
            if (res.code === 200) {
              emit('onConcern', userId)
            }
          })
        }
      },
    })
  }
  else {
    concern(params).then((res: any) => {
      if (res.code === 200) {
        emit('onConcern', userId)
      }
    })
  }
}

function formattedData(txt?: string) {
  if (!txt)
    return ''
  return txt.replace(/<(\/)?p>/g, '\n')
}
</script>

<template>
  <view class="ut-view">
    <!-- 主内容 -->
    <view @click="onJump">
      <!-- 用户信息 -->
      <view class="up">
        <view class="up-left">
          <image
            class="h-[50rpx] w-[50rpx] flex-shrink-0 rounded-full"
            :src="data?.userAvatar || ''"
            mode="aspectFill"
          />
          <view class="ml-5 flex flex-col">
            <view class="text-3.5 text-[#666] font-medium">
              {{ data?.userName || '' }}
            </view>
            <view class="mt-1 flex text-[20rpx] text-[#999]">
              <text>{{ data?.linkName || '' }}</text>
              <text class="mx-1">|</text>
              <text>{{ createTime }}</text>
              <text class="mx-1">|</text>
              <text>{{ data?.newsLocation || '' }}</text>
            </view>
          </view>
        </view>

        <!-- 关注按钮 -->
        <view v-if="!isMySelf && !isSearch" class="absolute right-0 top-0 z-10">
          <view
            v-if="!data?.isConcern"
            class="flex items-center border border-[#3B7EFFFF] rounded-full px-3.5 py-1 text-[24rpx] text-[#3B7EFFFF]"
            @click.stop="onConcern(0)"
          >
            <wd-icon name="plus" color="#3B7EFFFF" size="28rpx" />
            <text class="ml-1">关注</text>
          </view>
          <view
            v-else
            class="flex items-center border border-[#DADADA] rounded-full px-3.5 py-1 text-[24rpx] text-[#DADADA]"
            @click.stop="onConcern(1)"
          >
            <wd-icon name="check" color="#DADADA" size="28rpx" />
            <text class="ml-1">已关注</text>
          </view>
        </view>
      </view>

      <!-- 标题 -->
      <view class="line-clamp-2 mt-2.5 text-3.5 text-black font-bold">
        {{
          data?.newsTitle
        }}
      </view>

      <!-- 内容 -->
      <view class="line-clamp-2 mt-2.5 text-3 text-[#999]">
        {{
          formattedData(data?.newsContent)
        }}
      </view>

      <!-- 图片 -->
      <view class="img-box mt-3.5">
        <image
          v-for="(item, index) in data?.imageList"
          :key="index"
          :class="imgClass"
          :src="item"
          mode="aspectFill"
        />
      </view>
    </view>

    <!-- 底部统计 -->
    <view v-if="!isSearch" class="bottom mt-3.5">
      <view class="text-3 text-[#999]">
        阅读 {{ data?.readNum }}
      </view>
      <view class="w-1/2 flex justify-end">
        <!-- 点赞 -->
        <view class="box" @click="onLike(0)">
          <wd-icon v-if="!showLike" name="heart" color="#999" size="20" />
          <wd-icon v-else name="heart-fill" color="#FC0000FF" size="20" />
          <text class="ml-1.5">{{ likeNum || 0 }}</text>
        </view>
        <!-- 收藏 -->
        <view class="box ml-5" @click="onCollect">
          <wd-icon v-if="!showCollect" name="star" color="#999" size="20" />
          <wd-icon v-else name="star-fill" color="#FFA800FF" size="20" />
          <text class="ml-1.5">{{ collectNum || 0 }}</text>
        </view>
        <!-- 分享 -->
        <view class="box ml-5">
          <wd-icon name="share" color="#999" size="20" />
          <text class="ml-1.5">{{ shareNum || 0 }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.ut-view {
  margin-top: 20rpx;
  padding: 0 32rpx;
}

.up {
  display: flex;
  justify-content: space-between;
  position: relative;
}

.img-box {
  width: 100%;
  height: 200rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.img-box .one {
  width: 100%;
  height: 100%;
  border-radius: 10rpx;
}

.img-box .two {
  width: calc(50% - 8rpx);
  height: 100%;
  border-radius: 10rpx;
}

.img-box .three {
  width: calc(33% - 8rpx);
  height: 100%;
  border-radius: 10rpx;
}

.bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #999;
  font-size: 24rpx;
}

.box {
  display: flex;
  align-items: center;
}
</style>
