import { createSSRApp } from 'vue'
import App from './App.vue'
import { requestInterceptor } from '@/app/http/interceptor'
import { routeInterceptor } from '@/app/router/interceptor'

import store from '@/app/store'
import '@/app/static/styles/index.scss'
import 'virtual:uno.css'

export function createApp() {
  const app = createSSRApp(App)
  app.use(store)
  app.use(routeInterceptor)
  app.use(requestInterceptor)

  return {
    app,
  }
}
