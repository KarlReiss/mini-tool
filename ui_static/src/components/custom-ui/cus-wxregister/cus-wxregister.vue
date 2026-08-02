<script lang="ts" setup>
import { useUserStore } from '@/app/store'
import Wechat from '@/app/providers/utilities/Wechat'

const emit = defineEmits(['tips'])

/**
 * 窗体是否显示
 */
const showChooseRegisterType = ref(false)
const wxRegisterParams = reactive({
  code: '', // 微信登录code
  scene: '', // 推广码
  phone: {
    encryptedData: '', // 手机号加密数据
    iv: '', // 手机号加密向量
  },
  user: {
    encryptedData: '', // 用户信息加密数据
    iv: '', // 用户信息加密向量
  },
})

/**
 * 先拉起获取用户信息授权
 */
function onGetUserInfo() {
  const { userInfo } = useUserStore()
  // #ifndef MP-WEIXIN
  emit('tips', { msg: '注册功能请在微信开发工具或手机上使用', type: 'error' })
  return
  // #endif

  if (userInfo.id !== 0) {
    emit('tips', { msg: '您已经是注册用户，无需再次注册', type: 'error' })
    return
  }

  uni.showLoading({ title: '请稍后...', mask: true })
  Wechat.getCode().then((res: any) => {
    uni.hideLoading()
    if (res.wxcode === '')
      return
    wxRegisterParams.code = res.wxcode
  })

  uni.getUserProfile({
    desc: '系统希望获取您的用户信息',
    lang: 'zh_CN',
    success: (res: any) => {
      console.log('获取个人信息结果：', res)
      wxRegisterParams.user.encryptedData = res.encryptedData
      wxRegisterParams.user.iv = res.iv
    },
    fail: (err: any) => {
      console.log('获取微信UserProfile失败：', err)
      emit('tips', { msg: '您拒绝了获取个人信息权限，注册取消', type: 'warning' })
    },
    complete: (r: any) => {
      uni.hideLoading()
    },
  })
}

/**
 * 确定获取用户电话
 */
function onGetPhoneNumber(res: any) {
  showChooseRegisterType.value = false
  // 根据项目具体情况看是否需要设置用户类型
  // store.commit(StoreConfigs.vuex.currentUserModule.mutations.saveRegisterCustomerTypeParam, 1);
  if (res.errMsg === 'getPhoneNumber:fail user deny' || res.errMsg === 'getPhoneNumber:fail:user deny' || res.errMsg.includes('user deny')) {
    emit('tips', { msg: '您拒绝了获取个人电话，注册取消', type: 'warning' })
    return
  }
  wxRegisterParams.phone.encryptedData = res.encryptedData
  wxRegisterParams.phone.iv = res.iv
  registerUser()
}

/**
 * 注册用户
 */
function registerUser() {
  const { userInfo, setUserInfo } = useUserStore()
  uni.showLoading({ title: '正在注册...', mask: true })
  uni.hideLoading()
  // registerWxUser(wxRegisterParams).subscribe((res: any) => {
  //   if (res.code !== 200) {
  //     setUserInfo(null); emit('tips', { msg: res.data.msg, type: 'error' });
  //   } else {
  //     setUserInfo(res.data); emit('tips', { msg: res.tip, type: res.type });
  //   // 刷新用户数据 todo setUserInfo() emit('tips', { msg: res.tip, type: res.type });
  //   }
  // }).finally(() => {
  //   uni.hideLoading();
  // });
}
</script>

<template>
  <wd-popup v-model="showChooseRegisterType" content="系统将通过微信获取您的电话信息，您允许后才能继续进行用户注册。" custom-style="border-radius:32rpx;width: 690rpx;" :closeable="true">
    <button open-type="getPhoneNumber" class="u-reset-button" @getphonenumber="onGetPhoneNumber">
      确定
    </button>
  </wd-popup>
</template>

<style scoped lang="scss"></style>
