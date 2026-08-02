import { getInfoByToken, wxMiniLogin, wxMiniRegister } from '@/app/api/login'
import type { IUserInfoRes } from '@/app/api/types/login'
import { useEventBus } from '@/hooks/useEventBus'
import { EventsConfigs } from '@/hooks/event'
import { addCache } from '@/app/providers'
import store from '@/app/store/index'
import { defineStore } from 'pinia'
import { ref } from 'vue'

// 初始化状态
const userInfoState: IUserInfoRes = {
  userId: -1,
  username: '',
  nickname: '',
  avatar: `${import.meta.env.VITE_APP_STATICPATH}imgs/default_head.png`,
}

export const useUserStore = defineStore(
  EventsConfigs.pinia.user,
  () => {
    const { emit } = useEventBus()
    // 定义用户信息
    const userInfo = ref<IUserInfoRes>({ ...userInfoState })
    // 设置用户信息
    const setUserInfo = (val: IUserInfoRes) => {
      // 若头像为空 则使用默认头像
      if (!val.avatar) {
        val.avatar = userInfoState.avatar
      }
      else {
        if (typeof val.avatar == 'string' && !val.avatar.includes('http')) {
          val.avatar = import.meta.env.VITE_APP_ONLINEFILEPATH + val.avatar
        }
      }
      userInfo.value = { ...val, realname: val.name }
      if (userInfo.value?.realname && val.name) {
        delete userInfo.value.name
      }
      // admin: false
      // openId: "oZvxX3QvGSTrJJIgcvWAPUE9Ioq4"
      // password: ""
      // status: 0
      // telephone: "15094210280"
      // unionId: ""
    }
    const setUserAvatar = (avatar: string) => {
      if (typeof avatar == 'string' && !avatar.includes('http')) {
        avatar = import.meta.env.VITE_APP_ONLINEFILEPATH + avatar
      }
      userInfo.value.avatar = avatar
      console.log('设置用户头像', avatar)
    }
    // 删除用户信息
    const clearUserInfo = () => {
      userInfo.value = { ...userInfoState }
      uni.removeStorageSync('user')
    }

    /**
     * 获取用户信息
     */
    const fetchUserInfo = async () => {
      const res = await getInfoByToken() as any
      let user = res?.data.user || {}
      if (Object.prototype.hasOwnProperty.call(res?.data, 'user')) {
        user = Object.assign({
          ...user,
          roles: res?.data.roles,
          orgId: res?.data.orgId,
          orgName: res?.data.orgName,
        })
      }
      setUserInfo(user)
      return res
    }

    /* 刷新当前用户信息 */
    function refreshSelfInfo(needEmitEvent = false, isRegister = false) {
      const act = new Promise((resolve) => {
        getInfoByToken().then((res: any) => {
          console.log('获取当前用户信息结果：', res)
          // eslint-disable-next-line style/max-statements-per-line
          uni.hideLoading(); uni.stopPullDownRefresh()
          if (res.code !== 200) {
            setUserInfo(null)
            resolve({ tip: res.message, type: 'error' })
            return
          }
          const newUs = res.user

          const currentUser = this.userInfo
          newUs.access_token = currentUser.access_token
          newUs.expired_in = currentUser.expired_in
          newUs.expiredTime = currentUser.expiredTime
          newUs.isLogined = true
          newUs.user_id = currentUser.user_id
          newUs.orgId = res.orgId
          newUs.avatar = newUs.avatar || `${import.meta.env.VITE_APP_STATICPATH}imgs/default_head.png`

          setUserInfo(newUs)
          addCache(EventsConfigs.cacheKeys.userInfo, newUs).then((res) => {
            if (res.code === 200) {
              setUserInfo(newUs)
              if (needEmitEvent) {
                setTimeout(() => emit(EventsConfigs.eventBus.refreshLoginedPage), 300)
              }
            }
            resolve({ tip: isRegister ? '用户注册成功' : '用户登录成功', type: 'success' })
          })
        })
      })
      return act
    }

    function refreshSelfInfo2(needEmitEvent = false, isRegister = false) {
      const act = new Promise((resolve) => {
        // getInfo().then((res) => {
        //   console.log('获取当前用户信息结果：', res); uni.hideLoading(); uni.stopPullDownRefresh()
        //   if (res.code !== 200) { setUserInfo(null); resolve({ tip: res.message, type: 'error' }); return }
        //   const newUs = res.user; const currentUser = this.userInfo; newUs.access_token = currentUser.access_token
        //   newUs.expired_in = currentUser.expired_in; newUs.expiredTime = currentUser.expiredTime
        //   newUs.isLogined = true; newUs.user_id = currentUser.user_id
        //   newUs.avatar = newUs.avatar || `${import.meta.env.VITE_APP_STATICPATH}imgs/default_head.png`

        //   setUserInfo(newUs)
        //   addCache(EventsConfigs.cacheKeys.userInfo, newUs).then((res) => {
        //     if (res.code === 200) { setUserInfo(newUs); if (needEmitEvent) { setTimeout(() => emit(EventsConfigs.eventBus.refreshLoginedPage), 300) } }
        //     resolve({ tip: isRegister ? '用户注册成功' : '用户登录成功', type: 'success' })
        //   })
        // })
      })
      return act
    }

    /* 微信登录用户 */
    function wxCodeLogin(code, needShowLoading = true, needEmitEvent = true) {
      console.log('wxCodeLogin code', code)
      if (needShowLoading)
        uni.showLoading({ title: '正在认证...', mask: true })
      const act = new Promise((resolve) => {
        wxMiniLogin(code).then((res: any) => {
          console.log(`wxCodeLogin 通过code登录用户结果 res.data：`, res.data)
          if (res.code !== 200) {
            if (needShowLoading) { uni.hideLoading() }
            setUserInfo(null); delToken()
            resolve({ tip: `通过code登录用户成功，但用户不存在，需要走注册流程：`, type: 'warning' })
            console.log(`wxMiniCodeLogin 通过code登录用户成功，但用户不存在，需要走注册流程：`, res.data)
            return
          }
          const loginedUs = {
            userId: res.data.user_id,
            isLogined: true,
            access_token: res.data.access_token,
            expired_in: res.data.expired_in,
            expiredTime: new Date().getTime() + (7 * 24 * 60 * 60 * 1000),
          }
          setUserInfo(loginedUs)
          refreshSelfInfo(needEmitEvent).then((resp) => { resolve(resp) })
        }).catch((_err) => {}).finally(() => { if (needShowLoading) { uni.hideLoading() } })
      })
      return act
    }

    /* 微信登录用户 */
    function wxRegisterLogin(params, needShowLoading = true, needEmitEvent = true) {
      console.log('wxMiniLogin params', params)
      if (needShowLoading) { uni.showLoading({ title: '正在登录...', mask: true }) }
      const act = new Promise((resolve) => {
        wxMiniRegister(params.code, params.phoneCode).then((res) => {
          console.log(`wxRegisterLogin 通过code登录用户结果 res.data：`, res, res.code !== 200)
          if (res.code !== 200) {
            if (needShowLoading) { uni.hideLoading() }
            setUserInfo(null); delToken()
            resolve({ tip: `通过code登录用户成功，但用户不存在，需要走注册流程：`, type: 'warning' })
            console.log(`wxRegisterLogin 通过code登录用户成功，但用户不存在，需要走注册流程：`, res.data)
            return
          }
          const loginedUs = {
            userId: res.data.user_id,
            isLogined: true,
            access_token: res.data.access_token,
            expired_in: res.data.expired_in,
            expiredTime: new Date().getTime() + (7 * 24 * 60 * 60 * 1000),
          }
          console.log('wxRegisterLogin loginedUs.access_token', loginedUs.access_token)
          store.commit(EventsConfigs.vuex.userModule.mutations.SET_TOKEN, loginedUs.access_token)
          setUserInfo(loginedUs)
          refreshSelfInfo(needEmitEvent).then((resp) => {
            if (needEmitEvent) {
              setTimeout(() => emit(EventsConfigs.eventBus.refreshLoginedPage), 300)
            }
            resolve(resp)
          })
        }).catch((_err) => {}).finally(() => {
          if (needShowLoading) {
            uni.hideLoading()
          }
        })
      })
      return act
    }

    return {
      userInfo,
      clearUserInfo,
      fetchUserInfo,
      setUserInfo,
      setUserAvatar,
    }
  },
  {
    persist: true,
  },
)
