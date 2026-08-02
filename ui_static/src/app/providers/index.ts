import type { PageMetaDatum, SubPackages } from '@uni-helper/vite-plugin-uni-pages'
import { isMpWeixin } from '@uni-helper/uni-env'
import { pages, subPackages } from '@/pages.json'

export type PageInstance = Page.PageInstance<AnyObject, object> & { $page: Page.PageInstance<AnyObject, object> & { fullPath: string } }

export function getLastPage() {
  // getCurrentPages() 至少有1个元素，所以不再额外判断
  // const lastPage = getCurrentPages().at(-1)
  // 上面那个在低版本安卓中打包会报错，所以改用下面这个【虽然我加了 src/interceptions/prototype.ts，但依然报错】
  const pages = getCurrentPages()
  return pages[pages.length - 1] as PageInstance
}

/**
 * 获取当前页面路由的 path 路径和 redirectPath 路径
 * path 如 '/pages-sub/project-pages/login/login'
 * redirectPath 如 '/pages-sub/project-pages/demo/base/route-interceptor'
 */
export function currRoute() {
  const lastPage = getLastPage() as PageInstance
  if (!lastPage?.$page) {
    return {
      path: '',
      query: {},
    }
  }
  const { fullPath } = lastPage.$page
  return parseUrlToObj(fullPath)
}

export function ensureDecodeURIComponent(url: string) {
  if (url.startsWith('%')) {
    return ensureDecodeURIComponent(decodeURIComponent(url))
  }
  return url
}

/**
 * @param {number} time
 * @param {string} pattern
 * @returns {string}
 */
export function parseTime(time, pattern) {
  if (arguments.length === 0 || !time) {
    return null
  }
  const format = pattern || '{y}-{m}-{d} {h}:{i}:{s}'
  let date
  if (typeof time === 'object') {
    date = time
  }
  else {
    if ((typeof time === 'string') && (/^\d+$/.test(time))) {
      time = Number.parseInt(time)
    }
    else if (typeof time === 'string') {
      time = time.replace(/-/g, '/').replace('T', ' ').replace(/\.\d{3}/g, '')
    }
    if ((typeof time === 'number') && (time.toString().length === 10)) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay(),
  }
  const time_str = format.replace(/\{([ymdhisa])+\}/g, (result, key) => {
    let value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value]
    }
    if (result.length > 0 && value < 10) {
      value = `0${value}`
    }
    return value || 0
  })
  return time_str
}

/**
 * @param {number} time
 * @param {string} option
 * @returns {string}
 */
export function formatTime(time, option) {
  if ((`${time}`).length === 10) {
    time = Number.parseInt(time) * 1000
  }
  else { time = +time }
  const da = new Date(time)
  const now = Date.now()

  const diff = (now - da.getTime()) / 1000

  if (diff < 30) {
    return '刚刚'
  }
  else if (diff < 3600) {
    // less 1 hour
    return `${Math.ceil(diff / 60)}分钟前`
  }
  else if (diff < 3600 * 24) {
    return `${Math.ceil(diff / 3600)}小时前`
  }
  else if (diff < 3600 * 24 * 2) {
    return '1天前'
  }
  if (option) {
    return parseTime(time, option)
  }
  else {
    // ${da.getHours()}:${da.getMinutes()}:${da.getSeconds()}
    return (`${da.getFullYear()}-${da.getMonth() + 1}-${da.getDate()}`)
  }
}

/**
 * 解析 url 得到 path 和 query
 * 比如输入url: /pages-sub/project-pages/login/login?redirect=%2Fpages%2Fdemo%2Fbase%2Froute-interceptor
 * 输出: {path: /pages-sub/project-pages/login/login, query: {redirect: /pages-sub/project-pages/demo/base/route-interceptor}}
 */
export function parseUrlToObj(url: string) {
  const [path, queryStr] = url.split('?')
  // console.log(path, queryStr)

  if (!queryStr) {
    return {
      path,
      query: {},
    }
  }
  const query: Record<string, string> = {}
  queryStr.split('&').forEach((item) => {
    const [key, value] = item.split('=')
    // console.log(key, value)
    query[key] = ensureDecodeURIComponent(value) // 这里需要统一 decodeURIComponent 一下，可以兼容h5和微信y
  })
  return { path, query }
}
/**
 * 得到所有的需要登录的 pages，包括主包和分包的
 * 这里设计得通用一点，可以传递 key 作为判断依据，默认是 excludeLoginPath, 与 route-block 配对使用
 * 如果没有传 key，则表示所有的 pages，如果传递了 key, 则表示通过 key 过滤
 */
export function getAllPages(key?: string) {
  // 这里处理主包
  const mainPages = (pages as PageMetaDatum[])
    .filter(page => !key || page[key])
    .map(page => ({
      ...page,
      path: `/${page.path}`,
    }))

  // 这里处理分包
  const subPages: PageMetaDatum[] = []
    ; (subPackages as SubPackages).forEach((subPageObj) => {
    // console.log(subPageObj)
    const { root } = subPageObj

    subPageObj.pages
      .filter(page => !key || page[key])
      .forEach((page) => {
        subPages.push({
          ...page,
          path: `/${root}/${page.path}`,
        })
      })
  })
  const result = [...mainPages, ...subPages]
  // console.log(`getAllPages by ${key} result: `, result)
  return result
}

export function getCurrentPageI18nKey() {
  const routeObj = currRoute()
  const currPage = (pages as PageMetaDatum[]).find(page => `/${page.path}` === routeObj.path)
  if (!currPage) {
    console.warn('路由不正确')
    return ''
  }
  console.log(currPage)
  console.log(currPage.style.navigationBarTitleText)
  return currPage.style?.navigationBarTitleText || ''
}

/**
 * 根据微信小程序当前环境，判断应该获取的 baseUrl
 */
export function getEnvBaseUrl() {
  const env = import.meta.env
  // 请求基准地址
  let baseUrl = env.VITE_SERVER_BASEURL

  // # 有些同学可能需要在微信小程序里面根据 develop、trial、release 分别设置上传地址，参考代码如下。
  // # 有些同学可能需要在微信小程序里面根据 develop、trial、release 分别设置上传地址，参考代码如下。
  const VITE_SERVER_BASEURL__WEIXIN_DEVELOP = env.VITE_SERVER_BASEURL__WEIXIN_DEVELOP
  const VITE_SERVER_BASEURL__WEIXIN_TRIAL = env.VITE_SERVER_BASEURL__WEIXIN_TRIAL
  const VITE_SERVER_BASEURL__WEIXIN_RELEASE = env.VITE_SERVER_BASEURL__WEIXIN_RELEASE

  // 微信小程序端环境区分
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUrl = VITE_SERVER_BASEURL__WEIXIN_DEVELOP || baseUrl
        break
      case 'trial':
        baseUrl = VITE_SERVER_BASEURL__WEIXIN_TRIAL || baseUrl
        break
      case 'release':
        baseUrl = VITE_SERVER_BASEURL__WEIXIN_RELEASE || baseUrl
        break
    }
  }

  return baseUrl
}

/**
 * 根据微信小程序当前环境，判断应该获取的 UPLOAD_BASEURL
 */
export function getEnvBaseUploadUrl() {
  const env = import.meta.env
  // 请求基准地址
  let baseUploadUrl = env.VITE_UPLOAD_BASEURL

  const VITE_UPLOAD_BASEURL__WEIXIN_DEVELOP = env.VITE_UPLOAD_BASEURL__WEIXIN_DEVELOP
  const VITE_UPLOAD_BASEURL__WEIXIN_TRIAL = env.VITE_UPLOAD_BASEURL__WEIXIN_TRIAL
  const VITE_UPLOAD_BASEURL__WEIXIN_RELEASE = env.VITE_UPLOAD_BASEURL__WEIXIN_RELEASE

  // 微信小程序端环境区分
  if (isMpWeixin) {
    const {
      miniProgram: { envVersion },
    } = uni.getAccountInfoSync()

    switch (envVersion) {
      case 'develop':
        baseUploadUrl = VITE_UPLOAD_BASEURL__WEIXIN_DEVELOP || baseUploadUrl
        break
      case 'trial':
        baseUploadUrl = VITE_UPLOAD_BASEURL__WEIXIN_TRIAL || baseUploadUrl
        break
      case 'release':
        baseUploadUrl = VITE_UPLOAD_BASEURL__WEIXIN_RELEASE || baseUploadUrl
        break
    }
  }

  return baseUploadUrl
}

/**
 * 是否是双token模式
 */
export const isDoubleTokenMode = import.meta.env.VITE_AUTH_MODE === 'double'

/**
 * 首页路径，通过 page.json 里面的 type 为 home 的页面获取，如果没有，则默认是第一个页面
 * 通常为 /pages/tabs/tab1/tab1
 */
export const HOME_PAGE = `/${(pages as PageMetaDatum[]).find(page => page.type === 'home')?.path || (pages as PageMetaDatum[])[0].path}`

export type RectResultType<T extends boolean> = T extends true ? UniApp.NodeInfo[] : UniApp.NodeInfo

/**
 * 获取节点信息
 * @param selector 节点选择器 #id,.class
 * @param all 是否返回所有 selector 对应的节点
 * @param scope 作用域（支付宝小程序无效）
 * @param useFields 是否使用 fields 方法获取节点信息
 * @returns 节点信息或节点信息数组
 */
export function getRect<T extends boolean>(selector: string, all: T, scope?: any, useFields?: boolean): Promise<RectResultType<T>> {
  return new Promise<RectResultType<T>>((resolve, reject) => {
    let query: UniNamespace.SelectorQuery | null = null
    if (scope) {
      query = uni.createSelectorQuery().in(scope)
    }
    else {
      query = uni.createSelectorQuery()
    }

    const method = all ? 'selectAll' : 'select'

    const callback = (rect: UniApp.NodeInfo | UniApp.NodeInfo[]) => {
      if (all && isArray(rect) && rect.length > 0) {
        resolve(rect as RectResultType<T>)
      }
      else if (!all && rect) {
        resolve(rect as RectResultType<T>)
      }
      else {
        reject(new Error('No nodes found'))
      }
    }

    if (useFields) {
      query[method](selector).fields({ size: true, node: true }, callback).exec()
    }
    else {
      query[method](selector).boundingClientRect(callback).exec()
    }
  })
}

/**
 * 检查给定值是否为数组。
 * @param {any} value 要检查的值
 * @returns {boolean} 如果是数组则返回 true，否则返回 false
 */
export function isArray(value: any): value is Array<any> {
  // 如果 Array.isArray 函数可用，直接使用该函数检查
  if (typeof Array.isArray === 'function') {
    return Array.isArray(value)
  }
  // 否则，使用对象原型的 toString 方法进行检查
  return Object.prototype.toString.call(value) === '[object Array]'
}

/**
 * 添加数据到缓存，如果指定的键已存在，则覆盖。
 * @param key
 * @param data
 * @param expireTime number 过期时间（分钟）
 * @returns {Promise<T>}
 */
export function addCache(key: string, data: any, expireTime?: number): Promise<any> {
  try {
    uni.removeStorageSync(key)
  }
  catch (e) {
    // error
  }

  const act = new Promise((resolve) => {
    if (expireTime == null || expireTime === undefined)
      expireTime = 0

    let d: any = null
    if (data == null || data === undefined) {
      resolve({ code: 500, message: '空对象，放弃存储' })
      return
    }
    d = { _id: key, cacheDate: '', data: [], isArray: false } // 封装数组到包装对象
    if (Array.isArray(data)) {
      if (data.length === 0) {
        resolve({ code: 500, message: '空数组对象，放弃存储' })
        return
      }
      d.data = data
      d.isArray = true
    }
    else {
      d.data.push(data)
      d.isArray = false
    }

    // 添加查询键
    d.cacheDate = new Date().valueOf() // moment().valueOf();
    d.expireTime = expireTime // 过期时间，将在获取缓存时进行计算。
    uni.setStorage({
      key,
      data: d,
      success: () => {
        resolve({ code: 200, message: '缓存添加成功' })
      },
      fail: (err: any) => {
        resolve({ code: 500, message: err.errMsg })
      },
    })
  })

  return act
}

/**
 * 获取缓存中的数据
 * @param key
 * @returns {Promise<any>}
 */
export function getCache(key: string): Promise<any> {
  const act = new Promise((resolve) => {
    uni.getStorage({
      key,
      success: (res: any) => {
        const exp = res.data.expireTime
        const cacheDate = res.data.cacheDate
        // 需要过期判断
        if (exp > 0) {
          const currffSet = new Date().valueOf()

          const offSet = (currffSet - cacheDate) / 60000
          console.log(`缓存Key:${key},当前offSet:${offSet}`)

          if (offSet > exp) {
            delCacheSync(key) // 缓存已过期
            resolve({ code: 500, message: `缓存${key}已过期` })
            console.log(`缓存Key:${key},已过期`)
            return
          }
        }
        const lst = res.data.data
        if (res.data.isArray === true) {
          resolve({ code: 200, data: lst })
          return
        }

        resolve({ code: 200, data: lst[0] })
      },
      fail: (err: any) => {
        resolve({ code: 500, message: err.errMsg })
      },
    })
  })

  return act
}

/**
 * 先获取缓存，没有继续执行查询
 * @param key
 * @param query
 * @returns {any}
 */
export function getWithCache(key: string, query: Promise<any>): Promise<any> {
  // 获取缓存
  const act = new Promise((resolve, reject) => {
    getCache(key).then((res) => {
      if (res.code === 200) {
        resolve(res)
      }
      else {
        // 如果没有数据则，延迟一下执行。要不然可能会和之前的删除冲突
        setTimeout(() => {
          // 进行查询
          query.then(
            (sts) => {
              resolve(sts)
            },
          ).catch((err) => {
            reject(err)
          })
        }, 150)
      }
    })
  })

  return act
}

/**
 * 删除缓存
 * @param key
 */
export function delCache(key: string): Promise<any> {
  const act = new Promise((resolve) => {
    uni.removeStorage({
      key,
      success: () => {
        resolve({ code: 200, message: '缓存删除成功' })
      },
      fail: () => {
        resolve({ code: 500, message: '缓存删除失败' })
      },
    })
  })

  return act
}

/**
 * 同步删除缓存
 * @param key
 */
export function delCacheSync(key: string): void {
  uni.removeStorageSync(key)
}

/**
 * 删除所有缓存
 */
export function clearCache(): void {
  uni.clearStorage()
}

// export function getAddressByCode(code, splitStr = '-') {
//   if (!code || code.length < 6) {
//     return ''
//   }
//   const pC = `${code.slice(0, 2)}0000`;
//   const cC = `${code.slice(0, 4)}00`;
//   const qC = code.slice(0, 6);
//   return province_list[pC] + (city_list[cC] ? splitStr + city_list[cC] : '') + (county_list[qC] ? splitStr + county_list[qC] : '') + (code.length >= 9 ? splitStr + street_list[code] : '')
// }

export function onToast(content) {
  uni.showToast({ title: content, icon: 'none', duration: 7000 })
}

export function onShowConfirm(content) {
  return new Promise((resolve, reject) => {
    uni.showModal({
      title: '提示',
      content,
      cancelText: '取消',
      confirmText: '确定',
      success: res => resolve(res),
      fail: err => reject(err),
    })
  })
}

export function tansParams(params) {
  let result = ''
  for (const propName of Object.keys(params)) {
    const value = params[propName]
    const part = `${encodeURIComponent(propName)}=`
    if (value !== null && value !== '' && typeof (value) !== 'undefined') {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          if (value[key] !== null && value[key] !== '' && typeof (value[key]) !== 'undefined') {
            const params = `${propName}[${key}]`
            const subPart = `${encodeURIComponent(params)}=`
            result += `${subPart + encodeURIComponent(value[key])}&`
          }
        }
      }
      else { result += `${part + encodeURIComponent(value)}&` }
    }
  };
  return result
}

export function guid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c == 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export function dateFormat(date, fmt = 'YYYY-mm-dd') {
  let ret
  const opt = { 'Y+': date.getFullYear().toString(), 'm+': (date.getMonth() + 1).toString(), 'd+': date.getDate().toString(), 'H+': date.getHours().toString(), 'M+': date.getMinutes().toString(), 'S+': date.getSeconds().toString() }; for (let k in opt) { ret = new RegExp(`(${k})`).exec(fmt); if (ret) { fmt = fmt.replace(ret[1], (ret[1].length == 1) ? (opt[k]) : (opt[k].padStart(ret[1].length, '0'))) } }; return fmt
}

/* 添加日期范围 */
export function addDateRange(params, dateRange, propName) {
  const search = params
  search.params = typeof (search.params) === 'object' && search.params !== null && !Array.isArray(search.params) ? search.params : {}
  dateRange = Array.isArray(dateRange) ? dateRange : []
  if (typeof (propName) === 'undefined') {
    search.params.beginTime = dateRange[0]
    search.params.endTime = dateRange[1]
  }
  else {
    search.params[`begin${propName}`] = dateRange[0]
    search.params[`end${propName}`] = dateRange[1]
  }
  return search
}

/* 回显数据字典 */
export function selectDictLabel(items, value) {
  if (value === undefined) {
    return ''
  }
  const actions = []
  Object.keys(items).some((key) => {
    if (items[key].value == (`${value}`)) {
      actions.push(items[key].label)
      return true
    }
  })
  if (actions.length === 0) {
    actions.push(value)
  };
  return actions.join('')
}

/* 回显数据字典（字符串、数组） */
export function selectDictLabels(items, value, separator) {
  if (value === undefined || value.length === 0) {
    return ''
  };
  if (Array.isArray(value)) {
    value = value.join(',')
  };
  const actions = []
  const currentSeparator = undefined === separator ? ',' : separator
  const temp = value.split(currentSeparator)
  Object.keys(value.split(currentSeparator)).some((val) => {
    let match = false
    Object.keys(items).some((key) => {
      if (items[key].value == (`${temp[val]}`)) {
        actions.push(items[key].label + currentSeparator)
        match = true
      }
    })
    if (!match) {
      actions.push(temp[val] + currentSeparator)
    }
  })
  return actions.join('').substring(0, actions.join('').length - 1)
}

/* 字符串格式化(%s) */
export function sprintf(str) {
  const args = arguments
  let flag = true
  let i = 1
  str = str.replace(/%s/g, () => {
    const arg = args[i++]
    if (typeof arg === 'undefined') {
      flag = false
      return ''
    }
    return arg
  })
  return flag ? str : ''
}
/* 转换字符串，undefined,null等转化为'' */
export function parseStrEmpty(str) {
  if (!str || str == 'undefined' || str == 'null') {
    return ''
  }
  return str
}
/* 数据合并 */
export function mergeRecursive(source, target) {
  for (let p in target) {
    try {
      if (target[p].constructor == Object) {
        source[p] = mergeRecursive(source[p], target[p])
      }
      else { source[p] = target[p] }
    }
    catch (e) { source[p] = target[p] }
  }
  return source
}

/**
 * 构造树型结构数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentId'
 * @param {*} children 孩子节点字段 默认 'children'
 */
export function handleTree(data, id, parentId, children) {
  const config = { id: id || 'id', parentId: parentId || 'parentId', childrenList: children || 'children' }
  const childrenListMap = {}
  const nodeIds = {}
  const tree = []
  for (const d of data) {
    const parentId = d[config.parentId]
    if (childrenListMap[parentId] == null) {
      childrenListMap[parentId] = []
    }
    nodeIds[d[config.id]] = d
    childrenListMap[parentId].push(d)
  }
  for (const d of data) {
    const parentId = d[config.parentId]
    if (nodeIds[parentId] == null) {
      tree.push(d)
    }
  }
  for (const t of tree) {
    adaptToChildrenList(t)
  }
  function adaptToChildrenList(o) {
    // eslint-disable-next-line style/max-statements-per-line
    if (childrenListMap[o[config.id]] !== null) { o[config.childrenList] = childrenListMap[o[config.id]] } if (o[config.childrenList]) { for (let c of o[config.childrenList]) { adaptToChildrenList(c) } }
  }
  return tree
}
// eslint-disable-next-line style/max-statements-per-line
/* 验证是否为blob格式 */ export function blobValidate(data) { return data.type !== 'application/json' }
/**
 * Check if val is a valid array index.
 */
function isValidArrayIndex(val) {
  const n = Number.parseFloat(String(val))
  return n >= 0 && Math.floor(n) === n && Number.isFinite(val)// Math.floor(n) === n验证是否是整数
}

function observe(obj) {
  // eslint-disable-next-line style/max-statements-per-line
  if (typeof obj !== 'object' || obj == null) { return obj }
  Object.keys(obj).forEach(key => defineReactive(obj, key, obj[key]))
}

function defineReactive(obj, key, val) {
  // 递归监测
  observe(val)
  // 定义响应式
  Object.defineProperty(obj, key, {
    get() {
      console.log('get', key)
      return val
    },
    set(newVal) {
      if (newVal !== val) {
        console.log('set', newVal)
        val = newVal
      }
    },
  })
}

/* 伪代码实现 */
export function eUniSet(target, key, val) {
  /* 如果是数组且索引有效 */
  if (Array.isArray(target) && isValidArrayIndex(key)) {
    target.length = Math.max(target.length, key)
    target.splice(key, 1, val)
    return val
  }
  /* 如果对象已存在该属性 */
  if (key in target && !(key in Object.prototype)) {
    target[key] = val
    return val
  }
  /* 获取目标对象的观察者实例 */
  const ob = target.__ob__
  /* 如果是非响应式对象，直接赋值 */
  if (!ob) {
    target[key] = val
    return val
  }
  /* 将新属性转为响应式 */
  defineReactive(ob.value, key, val)
  /* 通知依赖更新 */
  ob.dep.notify()
  return val
}

class objectMapper {
  /**
   *
   * @param source 提供值的对象
   * @param target 需要被赋值的对象
   */
  map(source: any, target: any): any {
    if (source == null || target == null)
      return source
    for (const prop in source) {
      if (Object.prototype.hasOwnProperty.call(target, prop))
        target[prop] = source[prop]
    }
    return target
  }
}

// eslint-disable-next-line new-cap
export const targetMapper = new objectMapper()
