import store, { useTokenStore } from '@/app/store'
import { getEnvBaseUrl, onShowConfirm, onToast, tansParams } from '@/app/providers'
import httpStatusCode from '@/app/providers/utilities/httpStatusCode'
import { set } from 'lodash-es'
import { IResponse } from '../http/types'

const timeout = 600000
// 请求基准地址
const baseUrl = getEnvBaseUrl()
/**
 * 移除 空值、null值、undefined值以及一些特殊字段值
 * @param some
 * @param method
 * @returns
 */
function noEmpty(some, method) {
  const hasEmpty = (str) => {
    if (typeof str != 'number' && typeof str != 'boolean') {
      return !str || str == null
    }
    return false
  }
  for (const key in some) {
    if (
      ['', undefined, 'undefined', null, 'null', '00000000-0000-0000-0000-000000000000', '0001-01-01T00:00:00'].includes(some[key])
      || ['undefined', 'null'].includes(typeof some[key]) || some[key].length === 0 || ((key === 'skipCount' || key === 'SkipCount') && some[key] === 0)
      || key.slice(0, 1).includes('$')
    ) { delete some[key] }
    if (typeof some[key] == 'string' && some[key].includes(' 00:00:00')) {
      some[key] = some[key].replace(/ 00:00:00/g, '')
    }
    if (typeof some[key] == 'object') {
      some[key] = noEmpty(some[key], method)
    }
  }
  return some
}

function checkData(some) {
  for (const key in some) {
    const hasEmpty = (str) => {
      if (typeof str != 'number' && typeof str != 'boolean') {
        return !str || str == null
      }
      return false
    }
    if (hasEmpty(some[key]) || some[key] === '00000000-0000-0000-0000-000000000000' || some[key] === '0001-01-01T00:00:00') {
      some[key] = ''
    }
    if (['ocrParsedBlocks'].includes(key)) {
      if (hasEmpty(some[key])) {
        some[key] = []
      }
      else {
        some[key] = JSON.parse(some[key])
      }
    }
    if (typeof some[key] == 'object') {
      some[key] = checkData(some[key])
    }
  }
  return some
}

export function upload(config) {
  /* 是否需要设置 token */
  const tokenStore = useTokenStore()
  const token = tokenStore.updateNowTime().validToken
  const isToken = (config.headers || {}).isToken === false
  config.header = config.header || {}
  if ((token) && !isToken) {
    config.header['X-Access-Token'] = token
  }
  config.header['accept-language'] = 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6'
  /* config.header['content-type'] = 'application/x-www-form-urlencoded; charset=UTF-8' */
  if (!config.name)
    config.name = 'file'
  /* get请求映射params参数 */
  if (config.params) {
    let url = `${config.url}?${tansParams(config.params)}`
    url = url.slice(0, -1)
    set(config, 'url', url)
  }
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      timeout: config.timeout || timeout,
      url: `${baseUrl}${config.url || '/sys/common/upload'}`,
      ...(config.name === 'file' ? { files: config.files ? config.files : [{ uri: config.filePath }] } : {}),
      name: config.name,
      filePath: config.filePath,
      formData: config.formData,
      header: config.header,
      success: (res: any) => {
        const responseData = res.data as any
        const { code, success, message } = JSON.parse(responseData)
        const msg = message || httpStatusCode[code] || httpStatusCode.default

        if (code === 200 || success) {
          const objData = JSON.parse(responseData) as any || {}
          if (objData && typeof objData === 'object') {
            // eslint-disable-next-line style/max-statements-per-line
            if (Object.prototype.hasOwnProperty.call(objData, 'message')) { delete objData.message }
            if (Object.prototype.hasOwnProperty.call(objData, 'result')) {
              // eslint-disable-next-line style/max-statements-per-line
              if (!objData.data && objData.result) { set(objData, 'data', objData.result) }
              delete objData.result
            }
          }
          resolve(checkData(objData))
        }
        else if (code === 401) {
          onShowConfirm('登录状态已过期，您可以继续留在该页面，或者重新登录?').then((res: any) => {
            if (res.confirm) {
              // store.dispatch('LogOut').then(res => {
              //   uni.reLaunch({ url: '/pages-sub/project-pages/login/login' })
              // })
            }
          })
          // eslint-disable-next-line prefer-promise-reject-errors
          reject('无效的会话，或者会话已过期，请重新登录。')
        }
        else if (code === 500) {
          onToast(msg)
          // eslint-disable-next-line prefer-promise-reject-errors
          reject('500')
        }
        else {
          onToast(msg)
          reject(code)
        }
      },
      fail: (error) => {
        console.error('error', error)
        const { message, errMsg } = error
        let msg = message || errMsg || httpStatusCode.default
        if (typeof message == 'string') {
          if (message === 'Network Error') {
            msg = '后端接口连接异常'
          }
          else if (message.includes('timeout')) {
            msg = '系统接口请求超时'
          }
          else if (message.includes('Request failed with status code')) {
            msg = `系统接口${message.substr(message.length - 3)}异常`
          }
          onToast(msg)
          reject(msg)
        }
        else if (typeof errMsg == 'string') {
          console.log('errMsg', errMsg)
          onToast(errMsg)
          reject(errMsg)
        }
        else {
          onToast('异常')
          reject(error)
        }
      },
    })
  })
}
