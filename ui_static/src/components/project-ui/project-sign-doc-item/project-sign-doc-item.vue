<template>
  <view class="liItem">
    <view class="liItemInfo">
      <view class="pecific">
        <view class="signFileName">{{ item.signFileName || '' }}</view>
        <view class="summary">发起人: {{ item.createBy }}</view>
        <view class="summary">发起时间: {{ item.createTime }}</view>
      </view>
    </view>
    <view class="botHandle pubBotHandle" :class="{ pubBotLine: !hideLine }">
      <view class="btn" @click.stop="onSign(item.id)">
        <wd-button type="primary" size="small" text="去签署" />
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
defineOptions({
  name: 'ProjectSignDocItem',
})

const props = withDefaults(defineProps<Props>(), {
  hideLine: false,
  item: () => ({}),
})

const { onlineFileUrl, staticFileUrl, navTo } = useBase()
interface SignDocItem {
  id: string
  signFileName: string
  createBy: string
  createTime: string
}

interface Props {
  hideLine?: boolean
  item?: SignDocItem
}

function onSign(id: string) {
  navTo(`/pages-sub/tab5/sign-doc/doc-sign?id=${id}&showSign=true`)
}
</script>

<style lang="scss" scoped>
.liItem {
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  margin-bottom: 32rpx;

  &:last-child {
    margin-bottom: 0;
  }

  &:hover {
    transform: translateY(-2rpx);
    box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.12);
  }

  .liItemInfo {
    position: relative;
    padding: 24rpx;
    box-sizing: border-box;

    .pecific {
      position: relative;

      .signFileName {
        color: #222;
        font-size: 32rpx;
        line-height: 42rpx;
        font-weight: 500;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .summary {
        color: #9699a1;
        font-size: 24rpx;
        line-height: 42rpx;
        font-weight: 400;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }
  }

  .pubBotHandle {
    margin-top: 0;
  }
}
</style>
