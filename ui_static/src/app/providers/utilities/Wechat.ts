/**
 * 微信工具
 */
export default class Wechat {
  /**
   * 获取微信登录凭证 code
   * @returns Promise 包含微信登录凭证(code)
   */
  static getCode(): Promise<any> {
    const act = new Promise((resolve, reject) => {
      uni.login({
        provider: 'weixin',
        onlyAuthorize: true,
        success: (loginRes: any) => {
          if (loginRes.errMsg === 'login:ok') {
            resolve({ code: 200, wxcode: loginRes.code, message: '' })
          }
          else {
            resolve({ code: 500, message: '系统异常，请联系管理员!' })
          }
        },
        fail: (err: any) => {
          resolve({ code: 500, message: err.errMsg })
        },
      })
    })

    return act
  }
}
