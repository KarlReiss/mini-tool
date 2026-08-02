import { createSSRApp } from 'vue'
import Share from '@/app/providers/share' // 引入share
import App from './App.vue'
import { requestInterceptor } from '@/app/http/interceptor'
import { routeInterceptor } from '@/app/router/interceptor'

import store from '@/app/store/index'
import '@/app/static/styles/index.scss'
import '@/app/static/styles/public.scss'
import 'virtual:uno.css'

console.warn = () => {}

uni.$zp = {
  config: {
    // 'empty-view-title-style': 'color:#18605a',
    'default-page-no': 1,
    // 配置分页默认pageSize为15
    'default-page-size': 16,
    // 配置空数据图默认描述文字为：空空如也~~
    'empty-view-text': '空空如也~~',
    // 空数据view的z-index
    'empty-view-z-index': 0,
    //
    'loading-more-title-custom-style': 'font-size: 25rpx;',
    // ...
  },
}

export function createApp() {
  const app = createSSRApp(App)
  app.use(store).mixin(Share) // 使用mixin全局混入
  app.use(routeInterceptor)
  app.use(requestInterceptor)

  return { app }
}
