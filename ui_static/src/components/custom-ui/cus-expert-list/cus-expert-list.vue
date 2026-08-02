<script lang="ts" setup>
defineOptions({
  name: 'CusExpertList',
})

withDefaults(defineProps<Props>(), {
  list: () => [],
  head: false,
})

interface ExpertItem {
  id: number
  headImg?: string
  name: string
  level?: string
  lable?: string
  fdMedicalName?: string
  classification?: string
  chatCount?: number
  answerHour?: number
}

interface Props {
  list?: ExpertItem[]
  head?: boolean
}

const icon = `${import.meta.env.VITE_PUBLIC_PATH || '/'}static/imgs/doctor_home.png`
const defaultAvatar = `${import.meta.env.VITE_PUBLIC_PATH || '/'}static/imgs/default_doctor.png`

function routeChat(item: ExpertItem) {
  uni.navigateTo({
    url: `/pagesC/chat/chat`,
    success(res: any) {
      res.eventChannel.emit('info', { ...item })
    },
  })
}
</script>

<template>
  <view class="ut-view">
    <!-- 标题 -->
    <view v-if="head" class="mb-5 flex items-center justify-between">
      <view class="text-4xl font-bold">
        医生推荐
      </view>
      <view
        class="flex items-center text-3 text-[#666]"
        @click="() => uni.navigateTo({ url: '/pagesC/expert/expert' })"
      >
        <text class="mr-1">更多</text>
        <wd-icon name="arrow-right" color="#999" size="24rpx" />
      </view>
    </view>

    <!-- 列表 -->
    <view class="list">
      <view
        v-for="(item, index) in list"
        :key="index"
        class="list-item"
        @click="() => uni.navigateTo({ url: `/pagesC/expert/expertDetails?id=${item.id}` })"
      >
        <!-- 头像 -->
        <view class="w-[125rpx] flex-shrink-0">
          <wd-avatar :src="item.headImg || defaultAvatar" size="100rpx" round />
        </view>

        <!-- 文本内容 -->
        <view class="ml-5 flex-1">
          <!-- 姓名、级别、标签 -->
          <view class="flex items-center">
            <view class="text-3.5 text-[#222] font-bold">
              {{ item.name }}
            </view>
            <view v-if="item.level" class="ml-3.5 text-3 text-[#222]">
              {{ item.level }}
            </view>
            <view v-if="item.lable" class="ml-3.5 text-3 text-[#222]">
              {{ item.lable }}
            </view>
          </view>

          <!-- 医院标签 -->
          <view class="mt-2.5 flex items-center">
            <wd-tag text="三甲" size="small" plain />
            <view class="ml-3.5 text-3.5 text-[#666]">
              {{ item.fdMedicalName || '无' }}
            </view>
          </view>

          <!-- 擅长 -->
          <view class="line-clamp-2 mt-2.5 text-3 text-[#999]">
            擅长：{{ item.classification || '无' }}
          </view>

          <!-- 统计数据和按钮 -->
          <view class="mt-5 flex items-center justify-between">
            <view class="relative pr-7.5 text-[22rpx] text-[#999]">
              月咨询
              <text class="ml-3.5 text-[#3B7EFF]">{{ item.chatCount }}</text>
            </view>
            <view class="text-[22rpx] text-[#999]">
              平均响应
              <text class="ml-3.5 text-[#3B7EFF]">{{ item.answerHour || '0' }}小时</text>
            </view>
            <view
              class="border border-[#3B7EFF] rounded-full bg-[#3B7EFF1A] px-4 py-2.5 text-[22rpx] text-[#3B7EFF]"
              @click.stop="routeChat(item)"
            >
              在线咨询
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.ut-view {
  padding: 0 32rpx;
}

.list-item {
  width: 100%;
  display: flex;
  padding-bottom: 30rpx;
  margin-bottom: 30rpx;
  border-bottom: 2rpx solid rgba(0, 0, 0, 0.1);
}

.list-item:last-child {
  margin-bottom: 0;
  border: none;
}
</style>
