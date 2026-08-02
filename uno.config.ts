import type { Preset } from 'unocss'
import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders'

// https://www.npmjs.com/package/@uni-helper/unocss-preset-uni
import { presetUni } from '@uni-helper/unocss-preset-uni'
// @see https://unocss.dev/presets/legacy-compat
import { presetLegacyCompat } from '@unocss/preset-legacy-compat'
import {
  defineConfig,
  presetIcons,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss'

export default defineConfig({
  presets: [
    presetUni({
      attributify: false,
    }),
    presetIcons({
      scale: 1.2,
      warn: true,
      extraProperties: {
        'display': 'inline-block',
        'vertical-align': 'middle',
      },
      collections: {
        // 注册本地 SVG 图标集合, 从本地文件系统加载图标
        // 在 './src/app/static/my-icons' 目录下的所有 svg 文件将被注册为图标，
        // my-icons 是图标集合名称，使用 `i-my-icons-图标名` 调用
        'my-icons': FileSystemIconLoader(
          './src/app/static/my-icons',
          // 可选的，你可以提供一个 transform 回调来更改每个图标
          (svg) => {
            let svgStr = svg

            // 如果 SVG 文件未定义 `fill` 属性，则默认填充 `currentColor`, 这样图标颜色会继承文本颜色，方便在不同场景下适配
            svgStr = svgStr.includes('fill="')
              ? svgStr
              : svgStr.replace(/^<svg /, '<svg fill="currentColor" ')

            // 如果 svg 有 width, 和 height 属性，将这些属性改为 1em，否则无法显示图标
            svgStr = svgStr
              .replace(/(<svg.*?width=)"(.*?)"/, '$1"1em"')
              .replace(/(<svg.*?height=)"(.*?)"/, '$1"1em"')

            return svgStr
          },
        ),
      },
    }),
    // TODO: check 是否会有别的影响
    // 处理低端安卓机的样式问题
    // 将颜色函数 (rgb()和hsl()) 从空格分隔转换为逗号分隔，更好的兼容性app端，example：
    // `rgb(255 0 0)` -> `rgb(255, 0, 0)`
    // `rgba(255 0 0 / 0.5)` -> `rgba(255, 0, 0, 0.5)`
    presetLegacyCompat({
      commaStyleColorFunction: true,
      legacyColorSpace: true, // by QQ4群-量子蔷薇
      // @菲鸽 unocss 配置中，建议在 presetLegacyCompat 中添加 legacyColorSpace: true，以去除生成的颜色样式中的 in oklch 关键字，现在发现有些渐变色生成不符合预期
    }) as Preset,
  ],
  transformers: [
    // 启用指令功能：主要用于支持 @apply、@screen 和 theme() 等 CSS 指令
    transformerDirectives(),
    // 启用 () 分组功能
    // 支持css class组合，eg: `<div class="hover:(bg-gray-400 font-medium) font-(light mono)">测试 unocss</div>`
    transformerVariantGroup(),
  ],
  shortcuts: [
    {
      center: 'flex justify-center items-center',
    },
    // ========== 语义化主题色（亮/暗自动切换） ==========
    // 页面背景
    { 'bg-page': 'bg-[#f5f7fb] dark:bg-[#0b0f1a]' },
    // 卡片/容器背景（页面里的凸起块）
    { 'bg-card': 'bg-white dark:bg-[#141b2d]' },
    // 卡片的次级背景（和 bg-card 形成层次感的深色块，例如下拉菜单 / badge 等）
    { 'bg-card-sub': 'bg-[#f1f5f9] dark:bg-[#0f1623]' },
    // 强调背景（顶部 hero 区域）
    { 'bg-hero': 'bg-gradient-to-br from-[#eef2ff] to-[#f8fafc] dark:from-[#1a2332] dark:to-[#0f1623]' },
    // 主文字
    { 'text-main': 'text-[#111827] dark:text-white' },
    // 常规文字
    { 'text-sub': 'text-[#374151] dark:text-gray-200' },
    // 次要文字
    { 'text-muted': 'text-[#6b7280] dark:text-gray-400' },
    // 占位/极弱文字
    { 'text-faint': 'text-[#9ca3af] dark:text-gray-500' },
    // 边框颜色（卡片用）
    { 'border-card': 'border-[#e2e8f0] dark:border-white/5' },
    // 分割线颜色
    { 'border-divider': 'border-[#e5e7eb] dark:border-white/10' },
    // Tabbar 背景
    { 'bg-tabbar': 'bg-white dark:bg-[#0f1623]' },
    // Tabbar 边框
    { 'border-tabbar': 'border-t border-[#eee] dark:border-white/5' },
  ],
  // 动态图标需要在这里配置，或者写在vue页面中注释掉
  safelist: [
    'i-carbon-code',
    'i-carbon-home',
    'i-carbon-user',
    'i-carbon-ibm-watson-language-translator',
    'i-carbon-menu',
    'i-carbon-settings',
  ],
  rules: [
    [
      'p-safe',
      {
        padding:
          'env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)',
      },
    ],
    ['pt-safe', { 'padding-top': 'env(safe-area-inset-top)' }],
    ['pb-safe', { 'padding-bottom': 'env(safe-area-inset-bottom)' }],
    // 卡片淡入上移
    [
      'animate-fade-in-up',
      {
        animation: 'fade-in-up 0.5s ease-out both',
      },
    ],
    // 呼吸灯光晕
    [
      'animate-breathe',
      {
        animation: 'breathe 2s ease-in-out infinite',
      },
    ],
    // 休息提醒震动
    [
      'animate-shake',
      {
        animation: 'shake 0.6s ease-in-out infinite',
      },
    ],
    // 数字翻入
    [
      'animate-flip-in',
      {
        animation: 'flip-in 0.4s ease-out',
      },
    ],
    // 发光脉冲
    [
      'animate-glow',
      {
        animation: 'glow 1.5s ease-in-out infinite',
      },
    ],
    // 进度条流动
    [
      'animate-progress',
      {
        animation: 'progress-flow 2s linear infinite',
      },
    ],
  ],
  theme: {
    colors: {
      /** 主题色，用法如: text-primary */
      primary: 'var(--wot-color-theme,#0957DE)',
    },
    fontSize: {
      /** 提供更小号的字体，用法如：text-2xs */
      '2xs': ['20rpx', '28rpx'],
      '3xs': ['18rpx', '26rpx'],
    },
  },
  // windows 系统会报错：[plugin:unocss:transformers:pre] Cannot overwrite a zero-length range - use append Left or prependRight instead.
  // 去掉下面的就正常了
  // content: {
  //   /**
  //    * 解决小程序报错 `./app.wxss(78:2814): unexpected unexpected at pos 5198`
  //    * 为什么同时使用include和exclude？虽然看起来多余，但同时配置两者是一种常见的 `防御性编程` 做法。
  //      1. 结构变化保障 : 如果未来项目结构发生变化，某些排除目录可能被移动到包含路径下，exclude配置可以确保它们仍被排除
  //      2. 明确性 : 明确列出要排除的目录使配置意图更加清晰
  //      3. 性能优化 : 避免处理不必要的文件，提高构建性能
  //      4. 防止冲突 : 排除第三方库和构建输出目录，避免潜在的CSS冲突
  //    */
  //   pipeline: {
  //     exclude: [
  //       'node_modules/**/*',
  //       'public/**/*',
  //       'dist/**/*',
  //     ],
  //     include: [
  //       './src/**/*',
  //     ],
  //   },
  // },
})
