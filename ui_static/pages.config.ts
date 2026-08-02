import { defineUniPages } from '@uni-helper/vite-plugin-uni-pages'
import { tabBar } from './src/app/tabbar/config'

export default defineUniPages({
  globalStyle: {
    navigationStyle: 'default',
    navigationBarTitleText: '云研智管',
    navigationBarBackgroundColor: '#f5f6f8',
    navigationBarTextStyle: 'black',
    backgroundColor: '#FFFFFF',
  },
  easycom: {
    autoscan: true,
    custom: {      
      '^cus-(.*)': '@/components/custom-ui/cus-$1/cus-$1.vue',
      '^project-(.*)': '@/components/project-ui/project-$1/project-$1.vue',
      '^(?!z-paging-refresh|z-paging-load-more)z-paging(.*)': 'z-paging/components/z-paging$1/z-paging$1.vue',
      '^wd-(.*)': '@wot-ui/ui/components/wd-$1/wd-$1.vue',
      // '^l-echart': '@/uni_modules/lime-echart/components/l-echart/l-echart.vue'
    },
  },
  // tabbar 的配置统一在 “./src/tabbar/config.ts” 文件中
  subPackages: [
    { root: 'pages-sub/project-pages', pages: [] },
    { root: 'pages-sub/tab1', pages: [] },
    { root: 'pages-sub/tab2', pages: [] },
    { root: 'pages-sub/tab3', pages: [] },
    { root: 'pages-sub/tab5', pages: [] },
  ],
  tabBar: tabBar as any,
})
