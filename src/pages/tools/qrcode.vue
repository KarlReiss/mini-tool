<script lang="ts" setup>
import { onMounted, reactive, ref, watch, nextTick } from 'vue'

defineOptions({ name: 'QrcodeTool' })
definePage({
  type: 'page',
  style: { navigationBarTitleText: '二维码美化' },
})

// ============ 预设数据（参考 qrcode_data.md 末尾色板） ============
const PRESET_COLORS = [
  '#000000', '#013300', '#006633', '#07ad3b', '#00c768', '#003367', '#0266cc', '#009aff',
  '#494949', '#990001', '#cc3301', '#fc4421', '#ff8900', '#772b5d', '#cc3399', '#cc66cc',
]
const PRESET_GRADIENTS = [
  ['#5E626B', '#232427'], ['#008A00', '#013300'], ['#00D059', '#007031'], ['#00CE46', '#079030'],
  ['#00D26D', '#00984E'], ['#006AD5', '#003367'], ['#0086FF', '#0266CC'], ['#66ADED', '#0085DE'],
  ['#7B7473', '#372E2C'], ['#EF1D1C', '#990001'], ['#FF4400', '#CC3301'], ['#FF7C62', '#FC4421'],
  ['#F8AA6C', '#F17100'], ['#EC53B8', '#7A3061'], ['#F836B9', '#B92C8A'], ['#EF76F0', '#9A4A9A'],
]

// ============ 造型映射表（自定义ID → qr-code-styling 类型） ============
// bodyType: 1方块 2圆角 3圆点 4半圆 5菱点 6星点 7爱心 8斜纹 9花朵 10小方块 11细点
const BODY_TO_DOT: Record<number, string> = {
  1: 'square', 2: 'rounded', 3: 'dots', 4: 'classy', 5: 'classy-rounded',
  6: 'extra-rounded', 7: 'rounded', 8: 'classy', 9: 'rounded',
  10: 'square', 11: 'dots',
}
const BODY_TYPES = [
  { id: 1, name: '方块', icon: '⬛' },
  { id: 2, name: '圆角', icon: '▢' },
  { id: 3, name: '圆点', icon: '●' },
  { id: 4, name: '半圆', icon: '◐' },
  { id: 5, name: '菱点', icon: '◆' },
  { id: 6, name: '星点', icon: '✦' },
  { id: 7, name: '爱心', icon: '♥' },
  { id: 8, name: '斜纹', icon: '▧' },
  { id: 9, name: '花朵', icon: '✿' },
  { id: 10, name: '小方块', icon: '▪' },
  { id: 11, name: '细点', icon: '·' },
]
// eyeType: 1标准 2圆角 3圆点 4嵌圆 5八角 6斜角 7花苞 8圆实
const EYE_MAP: Record<number, [string, string]> = {
  1: ['square', 'square'],
  2: ['extra-rounded', 'dot'],
  3: ['dot', 'dot'],
  4: ['extra-rounded', 'dot'],
  5: ['extra-rounded', 'square'],
  6: ['square', 'square'],
  7: ['dot', 'dot'],
  8: ['extra-rounded', 'dot'],
}
const EYE_TYPES = [
  { id: 1, name: '标准' }, { id: 2, name: '圆角' }, { id: 3, name: '圆点' },
  { id: 4, name: '嵌圆' }, { id: 5, name: '八角' }, { id: 6, name: '斜角' },
  { id: 7, name: '花苞' }, { id: 8, name: '圆实' },
]
const GRADIENT_WAYS = [
  { id: 0, name: '↘ 对角' }, { id: 1, name: '↙ 对角' },
  { id: 2, name: '→ 横向' }, { id: 3, name: '↓ 纵向' },
]
// 自定义渐变方向 → qr-code-styling 旋转弧度
function gradientRotation(way: number): number {
  if (way === 0) return Math.PI / 4       // ↘
  if (way === 1) return (3 * Math.PI) / 4 // ↙
  if (way === 2) return 0                  // →
  if (way === 3) return Math.PI / 2        // ↓
  return 0
}

// ============ 装饰边框（自定义9种） ============
const FRAME_TYPES = [
  { id: 0, name: '无边框', icon: '⊘' },
  { id: 1, name: '细线', icon: '□' },
  { id: 2, name: '圆角', icon: '▢' },
  { id: 3, name: '双线', icon: '▣' },
  { id: 4, name: '底带', icon: '▬' },
  { id: 5, name: '四角', icon: '⌜' },
  { id: 6, name: '光晕', icon: '◉' },
  { id: 7, name: '粗框', icon: '⬛' },
  { id: 8, name: '虚线', icon: '┄' },
]
// 原始 frameId (qrcode_data.md, 0-27) → 实现的 frameId (0-8)
function mapFrameId(originalId: number): number {
  if (originalId === 0) return 0
  const m: Record<number, number> = {
    7: 7, 8: 1, 9: 7, 10: 1, 11: 1, 13: 2, 14: 7, 15: 2, 16: 1, 17: 5,
    18: 2, 19: 7, 20: 7, 21: 4, 22: 3, 23: 5, 24: 6, 25: 5, 26: 2, 27: 2,
  }
  return m[originalId] ?? 1
}

const LOGO_SHAPES = [
  { id: 0, name: '无' }, { id: 1, name: '圆形' },
  { id: 2, name: '圆角' }, { id: 3, name: '方形' },
]

// ============ 模板（严格参考 docs/qrcode_data.md 三组数据，displayImage 直链展示） ============
// foreType: 0单色 1渐变 2图片(降级为单色 foreColor)
interface QRTemplate {
  name: string
  cat: '经典' | '简约' | '黑白'
  templateId: number
  bodyType: number
  eyeType: number
  foreType: number
  foreColor: string
  foreColorTwo: string
  gradientWay: number
  bgColor: string
  eyeUseFore: boolean
  eyeOutColor: string
  eyeInColor: string
  margin: number
  frameId: number  // 原始 frameId
  logoShape: number
  displayImage: string  // 文档提供的参考预览图（直接展示）
}

const QR_TEMPLATES: QRTemplate[] = [
  // ===== 经典样式 (16) =====
  { name: '经典·纯黑方块', cat: '经典', templateId: 149, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 9, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/yaj1596885441207.png' },
  { name: '经典·深蓝渐变', cat: '经典', templateId: 179, bodyType: 1, eyeType: 1, foreType: 1, foreColor: '#006AD5', foreColorTwo: '#003367', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 7, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/pqr1596887458630.png' },
  { name: '经典·蓝色圆眼', cat: '经典', templateId: 156, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 21, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/rbq1596885912115.png' },
  { name: '经典·蓝标圆眼', cat: '经典', templateId: 152, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 18, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/3ih1596885670588.png' },
  { name: '经典·小方块蓝', cat: '经典', templateId: 158, bodyType: 10, eyeType: 8, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 15, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/gql1596886113245.png' },
  { name: '经典·菱点翠', cat: '经典', templateId: 164, bodyType: 5, eyeType: 6, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 25, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/hgy1596886422546.png' },
  { name: '经典·黑圆眼', cat: '经典', templateId: 235, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 22, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/spy1596892136719.png' },
  { name: '经典·酒红渐变', cat: '经典', templateId: 151, bodyType: 1, eyeType: 1, foreType: 1, foreColor: '#EF1D1C', foreColorTwo: '#990001', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 20, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/qvi1596885470371.png' },
  { name: '经典·玫瑰圆点', cat: '经典', templateId: 163, bodyType: 1, eyeType: 3, foreType: 0, foreColor: '#EC375D', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 13, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/fpt1596886383277.png' },
  { name: '经典·橙标Logo', cat: '经典', templateId: 63, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#E95B3A', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 23, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/npp1596878269225.png' },
  { name: '经典·圆角蓝', cat: '经典', templateId: 169, bodyType: 2, eyeType: 1, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 24, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/axz1596886692906.png' },
  { name: '经典·黑标准', cat: '经典', templateId: 171, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 19, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/x5r1596886792713.png' },
  { name: '经典·黑圆眼2', cat: '经典', templateId: 172, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 26, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/gy71596886867089.png' },
  { name: '经典·蓝玫瑰眼', cat: '经典', templateId: 154, bodyType: 1, eyeType: 3, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 27, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/06c1596885774234.png' },
  { name: '经典·蓝圆眼3', cat: '经典', templateId: 155, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 8, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/tuc1596885852836.png' },
  { name: '经典·蓝白分眼', cat: '经典', templateId: 174, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: false, eyeOutColor: '#000000', eyeInColor: '#2C6CF6', margin: 0, frameId: 17, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/m0r1596886973063.png' },

  // ===== 简约样式 (20) =====
  { name: '简约·圆角黑', cat: '简约', templateId: 206, bodyType: 2, eyeType: 6, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/vi81596888864632.png' },
  { name: '简约·黑圆眼', cat: '简约', templateId: 209, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/u4o1596889100696.png' },
  { name: '简约·暖阳圆角', cat: '简约', templateId: 216, bodyType: 2, eyeType: 3, foreType: 1, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/q2w1596889584513.png' },
  { name: '简约·红圆角', cat: '简约', templateId: 230, bodyType: 2, eyeType: 3, foreType: 1, foreColor: '#EF1D1C', foreColorTwo: '#990001', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/9c21596890847869.png' },
  { name: '简约·黑圆眼2', cat: '简约', templateId: 214, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/udz1596889215752.png' },
  { name: '简约·翠绿渐变', cat: '简约', templateId: 215, bodyType: 1, eyeType: 6, foreType: 1, foreColor: '#00CE46', foreColorTwo: '#079030', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/hxf1596889518376.png' },
  { name: '简约·黑标准', cat: '简约', templateId: 231, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/mgm1596890924898.png' },
  { name: '简约·花朵墨绿', cat: '简约', templateId: 229, bodyType: 9, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: false, eyeOutColor: '#265626', eyeInColor: '#265626', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/rzy1596890787706.png' },
  { name: '简约·橙圆角', cat: '简约', templateId: 221, bodyType: 2, eyeType: 1, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/zbl1596889879551.png' },
  { name: '简约·黑圆眼3', cat: '简约', templateId: 210, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/xok1596889158097.png' },
  { name: '简约·半圆蓝眼', cat: '简约', templateId: 227, bodyType: 4, eyeType: 3, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 3, bgColor: '#FFFFFF', eyeUseFore: false, eyeOutColor: '#000000', eyeInColor: '#1F81F9', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/jmn1596890442312.png' },
  { name: '简约·小点墨', cat: '简约', templateId: 233, bodyType: 10, eyeType: 7, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/me21596891048761.png' },
  { name: '简约·暖阳小点', cat: '简约', templateId: 217, bodyType: 10, eyeType: 3, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/xek1596889652006.png' },
  { name: '简约·暖阳小点2', cat: '简约', templateId: 220, bodyType: 10, eyeType: 6, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/31k1596889839759.png' },
  { name: '简约·菱点黑', cat: '简约', templateId: 207, bodyType: 5, eyeType: 5, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/s8z1596889032905.png' },
  { name: '简约·细点暖阳', cat: '简约', templateId: 225, bodyType: 11, eyeType: 8, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/0qu1596890233542.png' },
  { name: '简约·斜纹暖阳', cat: '简约', templateId: 218, bodyType: 8, eyeType: 8, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/zpl1596889697381.png' },
  { name: '简约·圆角暖阳', cat: '简约', templateId: 219, bodyType: 2, eyeType: 6, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/4x61596889758355.png' },
  { name: '简约·菱点暖阳', cat: '简约', templateId: 222, bodyType: 5, eyeType: 3, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/r411596889919563.png' },
  { name: '简约·斜纹暖阳2', cat: '简约', templateId: 223, bodyType: 8, eyeType: 8, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/iko1596890151498.png' },

  // ===== 黑白样式 (8) =====
  { name: '黑白·方块粗框', cat: '黑白', templateId: 240, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 14, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/fqd1596892773183.png' },
  { name: '黑白·圆眼细框', cat: '黑白', templateId: 237, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 11, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/sbl1596892713059.png' },
  { name: '黑白·圆眼细框2', cat: '黑白', templateId: 238, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 16, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/6rm1596892725714.png' },
  { name: '黑白·圆眼细线', cat: '黑白', templateId: 236, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 10, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/exk1596892707131.png' },
  { name: '黑白·花朵四角', cat: '黑白', templateId: 239, bodyType: 9, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 17, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/mu01596892761450.png' },
  { name: '黑白·圆眼粗框', cat: '黑白', templateId: 4, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 7, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/14/fe81597386169484.png' },
  { name: '黑白·圆眼粗框2', cat: '黑白', templateId: 5, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 20, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/14/pu91597386197933.png' },
  { name: '黑白·圆眼底带', cat: '黑白', templateId: 6, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 21, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/14/ibx1597386203786.png' },
]
const TEMPLATE_CATS = ['全部', '经典', '简约', '黑白'] as const

// ============ 状态 ============
const content = ref('https://github.com  超级助手')
const activeTab = ref<'template' | 'content' | 'style' | 'color' | 'deco'>('template')
const templateCat = ref<typeof TEMPLATE_CATS[number]>('全部')
const IS_H5 = typeof document !== 'undefined'

const config = reactive({
  size: 400,
  margin: 2,
  level: 'H' as 'L' | 'M' | 'Q' | 'H',
  bodyType: 2,
  eyeType: 3,
  foreType: 1, // 0单色 1渐变
  gradientWay: 0,
  foreColor: '#006AD5',
  foreColorTwo: '#003367',
  bgColor: '#FFFFFF',
  eyeUseFore: true,
  eyeOutColor: '#000000',
  eyeInColor: '#000000',
  logoUrl: '',
  logoShape: 0,
  logoShadow: false,
  frameId: 0,
  frameColor: '#000000',
  embedText: '',
  embedTextColor: '#000000',
  embedTextSize: 28,
  embedPosition: 0, // 0底部 1顶部
})

// qr-code-styling 实例缓存：主预览
let QRCodeStylingClass: any = null
let mainInstance: any = null
let mainContainer: HTMLDivElement | null = null
let displayCanvas: HTMLCanvasElement | null = null
// Logo 预处理后的 URL（带形状裁剪与白底）
let processedLogoUrl = ''

async function loadLib() {
  if (QRCodeStylingClass) return QRCodeStylingClass
  if (!IS_H5) return null
  const mod: any = await import('qr-code-styling')
  QRCodeStylingClass = mod.default || mod
  return QRCodeStylingClass
}

// ============ 构建 qr-code-styling 选项 ============
function buildOptions(cfg: typeof config, text: string, withLogo: boolean, logoUrl: string): any {
  const dotType = BODY_TO_DOT[cfg.bodyType] || 'square'
  const eyePair = EYE_MAP[cfg.eyeType] || ['square', 'square']

  const useGrad = cfg.foreType === 1 && cfg.foreColorTwo
  const grad = useGrad
    ? {
        type: 'linear' as const,
        rotation: gradientRotation(cfg.gradientWay),
        colorStops: [
          { offset: 0, color: cfg.foreColor },
          { offset: 1, color: cfg.foreColorTwo },
        ],
      }
    : null

  const dotsOptions: any = { type: dotType }
  const cornersSquareOptions: any = { type: eyePair[0] }
  const cornersDotOptions: any = { type: eyePair[1] }

  if (grad) dotsOptions.gradient = grad
  else dotsOptions.color = cfg.foreColor

  if (cfg.eyeUseFore) {
    if (grad) {
      cornersSquareOptions.gradient = grad
      cornersDotOptions.gradient = grad
    } else {
      cornersSquareOptions.color = cfg.foreColor
      cornersDotOptions.color = cfg.foreColor
    }
  } else {
    cornersSquareOptions.color = cfg.eyeOutColor
    cornersDotOptions.color = cfg.eyeInColor
  }

  const opts: any = {
    type: 'canvas',
    width: cfg.size,
    height: cfg.size,
    margin: cfg.margin,
    data: text || ' ',
    qrOptions: { errorCorrectionLevel: cfg.level },
    dotsOptions,
    cornersSquareOptions,
    cornersDotOptions,
    backgroundOptions: { color: cfg.bgColor },
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: 0.4,
      margin: 6,
      crossOrigin: 'anonymous',
    },
  }

  if (withLogo && logoUrl && cfg.logoShape > 0) {
    opts.image = logoUrl
  }
  return opts
}

// ============ Logo 预处理（裁剪为指定形状 + 白底） ============
function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function preprocessLogo(url: string, shape: number, shadow: boolean): Promise<string> {
  return new Promise((resolve) => {
    if (!shape || shape === 0) { resolve(''); return }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const size = 240
      const canvas = document.createElement('canvas')
      canvas.width = size; canvas.height = size
      const ctx = canvas.getContext('2d')!

      if (shadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.35)'
        ctx.shadowBlur = 12
        ctx.shadowOffsetY = 3
      }
      // 白色背景
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      if (shape === 1) ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2)
      else if (shape === 2) roundRectPath(ctx, 2, 2, size - 4, size - 4, size * 0.2)
      else ctx.rect(2, 2, size - 4, size - 4)
      ctx.closePath()
      ctx.fill()

      ctx.shadowColor = 'transparent'
      ctx.save()
      ctx.beginPath()
      if (shape === 1) ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2)
      else if (shape === 2) roundRectPath(ctx, 4, 4, size - 8, size - 8, size * 0.15)
      else ctx.rect(4, 4, size - 8, size - 8)
      ctx.closePath()
      ctx.clip()

      // 等比缩放居中
      const ratio = img.width / img.height
      let dw = size - 8, dh = size - 8
      if (ratio > 1) dh = dw / ratio
      else dw = dh * ratio
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh)
      ctx.restore()

      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => resolve('')
    img.src = url
  })
}

// ============ 装饰边框绘制 ============
function drawFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, frameId: number, color: string) {
  if (frameId === 0) return
  ctx.strokeStyle = color; ctx.fillStyle = color
  switch (frameId) {
    case 1: ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h); break
    case 2: ctx.lineWidth = 3; roundRectPath(ctx, x, y, w, h, 12); ctx.stroke(); break
    case 3:
      ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h)
      ctx.lineWidth = 1; ctx.strokeRect(x + 5, y + 5, w - 10, h - 10); break
    case 4:
      ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h)
      ctx.fillRect(x, y + h - 6, w, 6); break
    case 5: {
      const cl = 22; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(x, y + cl); ctx.lineTo(x, y); ctx.lineTo(x + cl, y); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(x + w - cl, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + cl); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(x, y + h - cl); ctx.lineTo(x, y + h); ctx.lineTo(x + cl, y + h); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(x + w - cl, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - cl); ctx.stroke()
      break
    }
    case 6: {
      const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, w / 3, x + w / 2, y + h / 2, w / 1.4)
      grad.addColorStop(0, 'transparent'); grad.addColorStop(1, color)
      ctx.fillStyle = grad; ctx.fillRect(x - 12, y - 12, w + 24, h + 24); break
    }
    case 7: ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h); break
    case 8: ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]); break
  }
}

// ============ 嵌入文字绘制 ============
function drawEmbedText(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, maxW: number, color: string, size: number) {
  ctx.fillStyle = color
  ctx.font = `bold ${size}px sans-serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  let t = text
  if (ctx.measureText(t).width > maxW) {
    while (t.length > 1 && ctx.measureText(t + '...').width > maxW) t = t.slice(0, -1)
    t += '...'
  }
  ctx.fillText(t, cx, cy)
}

// ============ 主预览：合成（QR + 边框 + 文字） ============
function ensureDisplayCanvas() {
  if (!IS_H5) return null
  if (displayCanvas) return displayCanvas
  const container = document.getElementById('qr-container')
  if (!container) return null
  const old = container.querySelector('canvas.native-qr')
  if (old) old.remove()
  displayCanvas = document.createElement('canvas')
  displayCanvas.className = 'native-qr block rounded-xl'
  displayCanvas.style.width = '100%'
  displayCanvas.style.height = 'auto'
  displayCanvas.style.display = 'block'
  container.appendChild(displayCanvas)
  return displayCanvas
}

function ensureMainContainer() {
  if (!IS_H5) return null
  if (mainContainer) return mainContainer
  mainContainer = document.createElement('div')
  mainContainer.style.position = 'absolute'
  mainContainer.style.left = '-99999px'
  mainContainer.style.top = '0'
  mainContainer.style.pointerEvents = 'none'
  document.body.appendChild(mainContainer)
  return mainContainer
}

async function ensureMainInstance() {
  if (!IS_H5) return null
  const Cls = await loadLib()
  if (!Cls) return null
  const cont = ensureMainContainer()
  if (!cont) return null
  if (!mainInstance) {
    mainInstance = new Cls(buildOptions(config, content.value, true, processedLogoUrl))
    cont.innerHTML = ''
    mainInstance.append(cont)
  }
  return mainInstance
}

async function compositeMain() {
  if (!IS_H5) return
  const inst = await ensureMainInstance()
  if (!inst) return
  inst.update(buildOptions(config, content.value, true, processedLogoUrl))
  // 等待 qr-code-styling 内部 canvas 渲染完成（含图片加载）
  await new Promise(r => setTimeout(r, 80))
  await new Promise(r => requestAnimationFrame(r))

  const cont = ensureMainContainer()
  if (!cont) return
  const qrCanvas = cont.querySelector('canvas') as HTMLCanvasElement | null
  if (!qrCanvas || !qrCanvas.width) return

  const display = ensureDisplayCanvas()
  if (!display) return

  const hasFrame = config.frameId > 0
  const hasText = !!(config.embedText && config.embedText.trim())
  const framePad = hasFrame ? 14 : 0
  const textH = hasText ? config.embedTextSize + 16 : 0

  const qrW = qrCanvas.width
  const qrH = qrCanvas.height
  const totalW = qrW + framePad * 2
  const totalH = qrH + framePad * 2 + (hasText ? textH : 0)

  display.width = totalW
  display.height = totalH
  const ctx = display.getContext('2d')!
  ctx.fillStyle = config.bgColor
  ctx.fillRect(0, 0, totalW, totalH)

  const qrX = framePad
  const qrY = config.embedPosition === 1 ? framePad + textH : framePad

  if (hasFrame) drawFrame(ctx, qrX - 4, qrY - 4, qrW + 8, qrH + 8, config.frameId, config.frameColor)
  ctx.drawImage(qrCanvas, qrX, qrY)

  if (hasText) {
    const ty = config.embedPosition === 1 ? framePad + textH / 2 : totalH - textH / 2
    drawEmbedText(ctx, config.embedText, totalW / 2, ty, totalW - 16, config.embedTextColor, config.embedTextSize)
  }
}

// ============ 操作函数 ============
function applyTemplate(t: QRTemplate) {
  config.bodyType = t.bodyType
  config.eyeType = t.eyeType
  config.foreType = t.foreType === 1 ? 1 : 0
  config.foreColor = t.foreColor
  config.foreColorTwo = t.foreColorTwo || ''
  config.gradientWay = t.gradientWay
  config.bgColor = t.bgColor
  config.eyeUseFore = t.eyeUseFore
  config.eyeOutColor = t.eyeOutColor
  config.eyeInColor = t.eyeInColor
  config.margin = t.margin
  config.frameId = mapFrameId(t.frameId)
  config.frameColor = t.frameId > 0 ? (t.cat === '黑白' ? '#000000' : t.foreColor) : '#000000'
  config.logoShape = t.logoShape || 0
  // 若模板自带 Logo 形状但用户未上传，保留形状选择，等待用户上传
  uni.showToast({ title: `已应用：${t.name}`, icon: 'none', duration: 1200 })
}

function applyPreset(pair: string[]) {
  config.foreType = 1
  config.foreColor = pair[0]
  config.foreColorTwo = pair[1]
}
function applyPresetColor(c: string) {
  config.foreType = 0
  config.foreColor = c
  config.foreColorTwo = ''
}

function handleLogoUpload(e: Event) {
  if (!IS_H5) return
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    config.logoUrl = reader.result as string
    if (config.logoShape === 0) config.logoShape = 2
  }
  reader.readAsDataURL(file)
}

function removeLogo() {
  config.logoUrl = ''
  config.logoShape = 0
  processedLogoUrl = ''
}

// Logo 预处理 watch
watch(
  () => [config.logoUrl, config.logoShape, config.logoShadow],
  async () => {
    if (!config.logoUrl || config.logoShape === 0) { processedLogoUrl = ''; return }
    processedLogoUrl = await preprocessLogo(config.logoUrl, config.logoShape, config.logoShadow)
  },
  { immediate: true },
)

// 保存图片
function saveImage() {
  if (!IS_H5) { uni.showToast({ title: '仅支持H5', icon: 'none' }); return }
  if (!displayCanvas) { uni.showToast({ title: '生成失败', icon: 'none' }); return }
  const a = document.createElement('a')
  a.href = displayCanvas.toDataURL('image/png')
  a.download = `qrcode_${Date.now()}.png`
  a.click()
  uni.showToast({ title: '已保存', icon: 'success' })
}

function copyContent() { if (content.value) uni.setClipboardData({ data: content.value }) }

// 防抖渲染
let renderTimer: any = null
function scheduleRender() {
  if (renderTimer) clearTimeout(renderTimer)
  renderTimer = setTimeout(() => compositeMain(), 150)
}

watch(
  [content, () => config.size, () => config.margin, () => config.level, () => config.bodyType,
   () => config.eyeType, () => config.foreType, () => config.gradientWay, () => config.foreColor,
   () => config.foreColorTwo, () => config.bgColor, () => config.eyeUseFore, () => config.eyeOutColor,
   () => config.eyeInColor, () => config.logoShape, () => config.logoShadow, () => config.frameId,
   () => config.frameColor, () => config.embedText, () => config.embedTextColor, () => config.embedTextSize,
   () => config.embedPosition, () => processedLogoUrl],
  () => scheduleRender(),
  { deep: true },
)

watch(activeTab, () => { /* 模板预览直接使用 displayImage，无需异步加载 */ })

onMounted(() => {
  compositeMain()
})
</script>

<template>
  <view class="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 pt-safe pb-20">
    <view class="m-auto max-w-[520px] px-4">
      <!-- 标题 -->
      <view class="mt-4 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-5 shadow-xl text-white animate-fade-in-up">
        <view class="flex items-center gap-3">
          <view class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur text-2xl">🔳</view>
          <view class="flex-1">
            <text class="text-lg font-bold">二维码美化工坊</text>
            <text class="mt-0.5 block text-xs text-white/80">qr-code-styling · 模板 · 造型 · 配色 · Logo · 边框</text>
          </view>
        </view>
      </view>

      <!-- 预览区 -->
      <view class="mt-4 rounded-2xl bg-white p-5 shadow-md animate-fade-in-up" style="animation-delay:0.05s">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-sm font-bold text-gray-700">实时预览</text>
          <view class="flex gap-2">
            <view class="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] text-gray-500">{{ config.size }}px</view>
            <view class="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] text-gray-500">EC: {{ config.level }}</view>
            <view v-if="config.frameId > 0" class="rounded-lg bg-indigo-50 px-2.5 py-1 text-[10px] text-indigo-500">边框</view>
            <view v-if="config.logoShape > 0 && config.logoUrl" class="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] text-emerald-500">Logo</view>
          </view>
        </view>
        <view class="relative mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center">
          <view class="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200 opacity-30 blur-2xl animate-spin-slow" />
          <view id="qr-container" class="relative w-full rounded-2xl bg-white p-3 shadow-lg ring-1 ring-black/5" />
        </view>
        <view class="mt-4 flex gap-3">
          <button class="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white shadow-lg active:scale-95 transition-transform" @click="saveImage">
            💾 保存图片
          </button>
          <button class="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-700 shadow-sm active:scale-95 transition-transform" @click="compositeMain">
            🔄 刷新
          </button>
        </view>
      </view>

      <!-- Tab栏 -->
      <view class="mt-4 rounded-2xl bg-white p-1.5 shadow-md animate-fade-in-up" style="animation-delay:0.1s">
        <view class="grid grid-cols-5 gap-1">
          <view v-for="tab in [
            { k: 'template', t: '模板', i: '✨' },
            { k: 'content', t: '内容', i: '📝' },
            { k: 'style', t: '样式', i: '🎨' },
            { k: 'color', t: '配色', i: '🌈' },
            { k: 'deco', t: '装饰', i: '🖼️' },
          ]" :key="tab.k"
            class="flex flex-col items-center rounded-xl py-2 text-[11px] transition-all"
            :class="activeTab === tab.k ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-md scale-[1.03]' : 'text-gray-500 active:scale-95'"
            @click="activeTab = tab.k as any">
            <text class="text-base leading-none">{{ tab.i }}</text>
            <text class="mt-0.5 font-semibold">{{ tab.t }}</text>
          </view>
        </view>
      </view>

      <!-- ========== 模板面板 ========== -->
      <view v-if="activeTab === 'template'" class="mt-4 rounded-2xl bg-white p-4 shadow-md animate-fade-in-up">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-xs text-gray-500">共 {{ QR_TEMPLATES.filter(x => templateCat === '全部' || x.cat === templateCat).length }} 款模板</text>
          <text class="text-[10px] text-gray-400">数据源: docs/qrcode_data.md</text>
        </view>
        <view class="mb-3 flex gap-2 overflow-x-auto pb-1">
          <view v-for="cat in TEMPLATE_CATS" :key="cat"
            class="shrink-0 rounded-full px-3.5 py-1.5 text-xs transition-all whitespace-nowrap"
            :class="templateCat === cat ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md' : 'bg-gray-100 text-gray-500 active:scale-95'"
            @click="templateCat = cat">{{ cat }}</view>
        </view>
        <view class="grid grid-cols-3 gap-3">
          <view v-for="t in QR_TEMPLATES.filter(x => templateCat === '全部' || x.cat === templateCat)" :key="t.templateId"
            class="rounded-xl border border-gray-100 bg-white p-2 transition-all active:scale-[0.96] hover:shadow-md hover:border-indigo-200"
            @click="applyTemplate(t)">
            <view class="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-50 ring-1 ring-black/5">
              <!-- eslint-disable-next-line vue/html-self-closing -->
              <img :src="t.displayImage" class="w-full h-full object-contain block" loading="lazy"
                referrerpolicy="no-referrer" @error="(e: any) => { e.target.style.opacity = '0' }" />
              <view v-if="t.logoShape > 0" class="absolute right-1 top-1 rounded bg-black/60 px-1 text-[8px] text-white">Logo</view>
              <view v-if="t.frameId > 0" class="absolute left-1 top-1 rounded bg-indigo-500/70 px-1 text-[8px] text-white">框</view>
              <view class="absolute bottom-1 right-1 rounded bg-white/80 px-1 text-[8px] text-gray-500">#{{ t.templateId }}</view>
            </view>
            <text class="mt-1.5 block text-center text-[10px] font-medium text-gray-700 truncate">{{ t.name }}</text>
          </view>
        </view>
      </view>

      <!-- ========== 内容面板 ========== -->
      <view v-if="activeTab === 'content'" class="mt-4 rounded-2xl bg-white p-5 shadow-md animate-fade-in-up">
        <text class="text-sm font-bold text-gray-700">二维码内容</text>
        <textarea v-model="content"
          class="mt-3 w-full resize-none rounded-xl bg-gray-50 p-3 text-sm text-gray-800 outline-none ring-1 ring-gray-100 focus:ring-indigo-300 focus:bg-white transition-all"
          :style="{ minHeight: '120px' }"
          placeholder="输入文字、链接、WiFi信息、名片等..." />
        <view class="mt-2 flex items-center justify-between">
          <text class="text-[10px] text-gray-400">{{ content.length }} 字符</text>
          <text class="text-xs text-indigo-400" @click="copyContent">📋 复制</text>
        </view>

        <text class="mt-5 mb-2 block text-sm font-bold text-gray-700">快捷类型</text>
        <view class="grid grid-cols-2 gap-2">
          <view v-for="qt in [
            { t: '网址链接', v: 'https://', i: '🔗' },
            { t: '纯文本', v: '', i: '📄' },
            { t: 'WiFi', v: 'WIFI:T:WPA;S:网络名;P:密码;;', i: '📶' },
            { t: '名片', v: 'BEGIN:VCARD\nFN:姓名\nTEL:电话\nEND:VCARD', i: '👤' },
          ]" :key="qt.t"
            class="flex items-center gap-2 rounded-xl border border-gray-100 p-3 active:scale-95 transition-transform"
            @click="content = qt.v">
            <text class="text-lg">{{ qt.i }}</text>
            <text class="text-xs text-gray-600">{{ qt.t }}</text>
          </view>
        </view>
      </view>

      <!-- ========== 样式面板 ========== -->
      <view v-if="activeTab === 'style'" class="mt-4 rounded-2xl bg-white p-5 shadow-md animate-fade-in-up">
        <text class="text-sm font-bold text-gray-700">数据点造型</text>
        <view class="mt-3 grid grid-cols-4 gap-2">
          <view v-for="b in BODY_TYPES" :key="b.id"
            class="flex flex-col items-center rounded-xl border p-2.5 transition-all"
            :class="config.bodyType === b.id ? 'border-indigo-400 bg-indigo-50 shadow-sm scale-[1.02]' : 'border-gray-100 active:scale-95'"
            @click="config.bodyType = b.id">
            <view class="flex h-8 w-8 items-center justify-center rounded-full text-base"
              :class="config.bodyType === b.id ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-500'">{{ b.icon }}</view>
            <text class="mt-1 text-[10px]" :class="config.bodyType === b.id ? 'text-indigo-600 font-bold' : 'text-gray-500'">{{ b.name }}</text>
          </view>
        </view>

        <text class="mt-5 mb-3 block text-sm font-bold text-gray-700">定位角造型</text>
        <view class="grid grid-cols-4 gap-2">
          <view v-for="e in EYE_TYPES" :key="e.id"
            class="rounded-xl border py-2.5 text-center text-xs transition-all"
            :class="config.eyeType === e.id ? 'border-amber-400 bg-amber-50 text-amber-600 font-bold shadow-sm' : 'border-gray-100 text-gray-500 active:scale-95'"
            @click="config.eyeType = e.id">{{ e.name }}</view>
        </view>

        <text class="mt-5 mb-3 block text-sm font-bold text-gray-700">纠错等级</text>
        <view class="grid grid-cols-4 gap-2">
          <view v-for="lv in ['L','M','Q','H'] as const" :key="lv"
            class="rounded-xl border py-2.5 text-center text-sm transition-all"
            :class="config.level === lv ? 'border-fuchsia-400 bg-fuchsia-50 text-fuchsia-600 font-bold' : 'border-gray-100 text-gray-500 active:scale-95'"
            @click="config.level = lv">{{ lv }}</view>
        </view>
      </view>

      <!-- ========== 配色面板 ========== -->
      <view v-if="activeTab === 'color'" class="mt-4 rounded-2xl bg-white p-5 shadow-md animate-fade-in-up">
        <view class="flex items-center justify-between">
          <text class="text-sm font-bold text-gray-700">前景模式</text>
          <view class="flex gap-1 rounded-xl bg-gray-100 p-1">
            <text class="rounded-lg px-3 py-1 text-xs font-semibold transition-all"
              :class="config.foreType === 0 ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'"
              @click="config.foreType = 0">单色</text>
            <text class="rounded-lg px-3 py-1 text-xs font-semibold transition-all"
              :class="config.foreType === 1 ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'"
              @click="config.foreType = 1">渐变</text>
          </view>
        </view>

        <view class="mt-4 flex gap-3 items-center">
          <view class="flex-1">
            <text class="mb-1.5 block text-xs text-gray-500">颜色A</text>
            <view class="flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100">
              <view class="h-8 w-8 rounded-lg border border-gray-200" :style="{ background: config.foreColor }" />
              <input v-model="config.foreColor" class="flex-1 bg-transparent text-xs text-gray-700 outline-none" maxlength="9" />
            </view>
          </view>
          <view v-if="config.foreType === 1" class="flex-1">
            <text class="mb-1.5 block text-xs text-gray-500">颜色B</text>
            <view class="flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100">
              <view class="h-8 w-8 rounded-lg border border-gray-200" :style="{ background: config.foreColorTwo }" />
              <input v-model="config.foreColorTwo" class="flex-1 bg-transparent text-xs text-gray-700 outline-none" maxlength="9" />
            </view>
          </view>
        </view>

        <view v-if="config.foreType === 1" class="mt-4">
          <text class="mb-2 block text-xs text-gray-500">渐变方向</text>
          <view class="grid grid-cols-4 gap-2">
            <view v-for="w in GRADIENT_WAYS" :key="w.id"
              class="rounded-xl border py-2 text-center text-[11px] transition-all"
              :class="config.gradientWay === w.id ? 'border-sky-400 bg-sky-50 text-sky-600 font-bold' : 'border-gray-100 text-gray-500 active:scale-95'"
              @click="config.gradientWay = w.id">{{ w.name }}</view>
          </view>
        </view>

        <text class="mt-5 mb-2 block text-xs text-gray-500">🎨 预设渐变</text>
        <view class="grid grid-cols-4 gap-2">
          <view v-for="(p, i) in PRESET_GRADIENTS" :key="'g'+i"
            class="h-11 rounded-xl border border-white ring-1 ring-black/5 transition-transform active:scale-95"
            :style="{ background: `linear-gradient(135deg, ${p[0]}, ${p[1]})` }"
            @click="applyPreset(p)" />
        </view>

        <text class="mt-4 mb-2 block text-xs text-gray-500">⚫ 预设单色</text>
        <view class="grid grid-cols-8 gap-2">
          <view v-for="c in PRESET_COLORS" :key="c"
            class="h-8 rounded-lg border border-white ring-1 ring-black/5 transition-transform active:scale-95"
            :style="{ background: c }"
            @click="applyPresetColor(c)" />
        </view>

        <text class="mt-4 mb-2 block text-xs text-gray-500">背景颜色</text>
        <view class="flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100">
          <view class="h-8 w-8 rounded-lg border border-gray-200" :style="{ background: config.bgColor }" />
          <input v-model="config.bgColor" class="flex-1 bg-transparent text-xs text-gray-700 outline-none" maxlength="9" />
          <view class="flex gap-1">
            <view v-for="c in ['#FFFFFF','#FFF7ED','#ECFDF5','#EFF6FF','#FDF2F8','#FFFBEB','#F5F3FF','#1F2937']" :key="c"
              class="h-6 w-6 rounded-md border border-gray-200 active:scale-90 transition-transform"
              :style="{ background: c }" @click="config.bgColor = c" />
          </view>
        </view>

        <view class="mt-5 flex items-center justify-between rounded-xl bg-gray-50 p-3 ring-1 ring-gray-100">
          <view class="flex-1">
            <text class="text-sm font-bold text-gray-700">定位角跟随前景色</text>
            <text class="mt-0.5 block text-[10px] text-gray-400">关闭后可单独设置定位角颜色</text>
          </view>
          <view class="relative h-7 w-12 rounded-full transition-colors"
            :class="config.eyeUseFore ? 'bg-indigo-500' : 'bg-gray-300'"
            @click="config.eyeUseFore = !config.eyeUseFore">
            <view class="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform"
              :style="{ transform: config.eyeUseFore ? 'translateX(22px)' : 'translateX(2px)' }" />
          </view>
        </view>
        <view v-if="!config.eyeUseFore" class="mt-3 grid grid-cols-2 gap-3">
          <view>
            <text class="mb-1.5 block text-xs text-gray-500">外框色</text>
            <view class="flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100">
              <view class="h-7 w-7 rounded-md border border-gray-200" :style="{ background: config.eyeOutColor }" />
              <input v-model="config.eyeOutColor" class="flex-1 bg-transparent text-xs text-gray-700 outline-none" maxlength="9" />
            </view>
          </view>
          <view>
            <text class="mb-1.5 block text-xs text-gray-500">内点色</text>
            <view class="flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100">
              <view class="h-7 w-7 rounded-md border border-gray-200" :style="{ background: config.eyeInColor }" />
              <input v-model="config.eyeInColor" class="flex-1 bg-transparent text-xs text-gray-700 outline-none" maxlength="9" />
            </view>
          </view>
        </view>
      </view>

      <!-- ========== 装饰面板（Logo + 边框 + 文字） ========== -->
      <view v-if="activeTab === 'deco'" class="mt-4 space-y-4">
        <!-- Logo -->
        <view class="rounded-2xl bg-white p-5 shadow-md animate-fade-in-up">
          <text class="text-sm font-bold text-gray-700">🖼️ Logo 头像</text>
          <view class="mt-3 grid grid-cols-4 gap-2">
            <view v-for="ls in LOGO_SHAPES" :key="ls.id"
              class="rounded-xl border py-2.5 text-center text-xs transition-all"
              :class="config.logoShape === ls.id ? 'border-emerald-400 bg-emerald-50 text-emerald-600 font-bold' : 'border-gray-100 text-gray-500 active:scale-95'"
              @click="config.logoShape = ls.id">{{ ls.name }}</view>
          </view>
          <view v-if="config.logoShape > 0" class="mt-4">
            <view class="flex items-center justify-between rounded-xl bg-gray-50 p-3 ring-1 ring-gray-100">
              <text class="text-xs text-gray-600">上传Logo图片</text>
              <label class="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white active:scale-95 transition-transform">
                选择文件
                <input type="file" accept="image/*" class="hidden" @change="handleLogoUpload" />
              </label>
            </view>
            <view v-if="config.logoUrl" class="mt-3 flex items-center gap-3">
              <image :src="config.logoUrl" class="h-12 w-12 rounded-lg object-cover ring-1 ring-gray-200" mode="aspectFill" />
              <view class="flex-1">
                <view class="flex items-center justify-between">
                  <text class="text-xs text-gray-500">Logo阴影</text>
                  <view class="relative h-6 w-11 rounded-full transition-colors"
                    :class="config.logoShadow ? 'bg-emerald-500' : 'bg-gray-300'"
                    @click="config.logoShadow = !config.logoShadow">
                    <view class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                      :style="{ transform: config.logoShadow ? 'translateX(20px)' : 'translateX(2px)' }" />
                  </view>
                </view>
              </view>
              <text class="text-xs text-red-400" @click="removeLogo">移除</text>
            </view>
          </view>
        </view>

        <!-- 装饰边框 -->
        <view class="rounded-2xl bg-white p-5 shadow-md animate-fade-in-up">
          <text class="text-sm font-bold text-gray-700">🔲 装饰边框</text>
          <view class="mt-3 grid grid-cols-3 gap-2">
            <view v-for="f in FRAME_TYPES" :key="f.id"
              class="flex flex-col items-center rounded-xl border p-3 transition-all"
              :class="config.frameId === f.id ? 'border-indigo-400 bg-indigo-50 shadow-sm scale-[1.02]' : 'border-gray-100 active:scale-95'"
              @click="config.frameId = f.id">
              <text class="text-base">{{ f.icon }}</text>
              <text class="mt-1 text-[10px]" :class="config.frameId === f.id ? 'text-indigo-600 font-bold' : 'text-gray-500'">{{ f.name }}</text>
            </view>
          </view>
          <view v-if="config.frameId > 0" class="mt-4">
            <text class="mb-1.5 block text-xs text-gray-500">边框颜色</text>
            <view class="flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100">
              <view class="h-8 w-8 rounded-lg border border-gray-200" :style="{ background: config.frameColor }" />
              <input v-model="config.frameColor" class="flex-1 bg-transparent text-xs text-gray-700 outline-none" maxlength="9" />
              <view class="flex gap-1">
                <view v-for="c in ['#000000','#006AD5','#EF1D1C','#F17100','#00CE46','#EC375D']" :key="c"
                  class="h-6 w-6 rounded-md border border-gray-200 active:scale-90 transition-transform"
                  :style="{ background: c }" @click="config.frameColor = c" />
              </view>
            </view>
          </view>
        </view>

        <!-- 嵌入文字 -->
        <view class="rounded-2xl bg-white p-5 shadow-md animate-fade-in-up">
          <text class="text-sm font-bold text-gray-700">✏️ 嵌入文字</text>
          <input v-model="config.embedText"
            class="mt-3 w-full rounded-xl bg-gray-50 p-3 text-sm text-gray-800 outline-none ring-1 ring-gray-100 focus:ring-indigo-300 focus:bg-white transition-all"
            placeholder="输入要嵌入的文字（如：扫码关注）" />
          <view v-if="config.embedText" class="mt-3 space-y-3">
            <view class="flex items-center justify-between">
              <text class="text-xs text-gray-500">文字位置</text>
              <view class="flex gap-1 rounded-lg bg-gray-100 p-1">
                <text class="rounded-md px-3 py-1 text-xs font-semibold transition-all"
                  :class="config.embedPosition === 0 ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'"
                  @click="config.embedPosition = 0">底部</text>
                <text class="rounded-md px-3 py-1 text-xs font-semibold transition-all"
                  :class="config.embedPosition === 1 ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'"
                  @click="config.embedPosition = 1">顶部</text>
              </view>
            </view>
            <view class="flex items-center gap-3">
              <view class="flex-1">
                <text class="mb-1 block text-xs text-gray-500">颜色</text>
                <view class="flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100">
                  <view class="h-7 w-7 rounded-md border border-gray-200" :style="{ background: config.embedTextColor }" />
                  <input v-model="config.embedTextColor" class="flex-1 bg-transparent text-xs text-gray-700 outline-none" maxlength="9" />
                </view>
              </view>
              <view class="w-24">
                <text class="mb-1 block text-xs text-gray-500">大小 {{ config.embedTextSize }}</text>
                <view class="flex items-center gap-1">
                  <text class="text-xs text-gray-400" @click="config.embedTextSize = Math.max(12, config.embedTextSize - 2)">➖</text>
                  <view class="relative flex-1 h-1.5 rounded-full bg-gray-200">
                    <view class="absolute left-0 top-0 h-full rounded-full bg-indigo-400"
                      :style="{ width: `${((config.embedTextSize - 12) / 38) * 100}%` }" />
                  </view>
                  <text class="text-xs text-gray-400" @click="config.embedTextSize = Math.min(50, config.embedTextSize + 2)">➕</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 输出设置 -->
        <view class="rounded-2xl bg-white p-5 shadow-md animate-fade-in-up">
          <text class="text-sm font-bold text-gray-700">⚙️ 输出设置</text>
          <text class="mt-3 mb-2 block text-xs text-gray-500">尺寸</text>
          <view class="grid grid-cols-4 gap-2">
            <view v-for="s in [200, 300, 400, 600, 800, 1024, 1200, 1600]" :key="s"
              class="rounded-xl border py-2 text-center text-xs transition-all"
              :class="config.size === s ? 'border-emerald-400 bg-emerald-50 text-emerald-600 font-bold' : 'border-gray-100 text-gray-500 active:scale-95'"
              @click="config.size = s">{{ s }}</view>
          </view>
          <text class="mt-4 mb-2 block text-xs text-gray-500">留白边距: {{ config.margin }}</text>
          <view class="flex items-center gap-3">
            <text class="w-4 text-xs text-gray-400">0</text>
            <view class="relative flex-1 h-2 rounded-full bg-gray-100">
              <view class="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                :style="{ width: `${(config.margin / 8) * 100}%` }" />
              <view v-for="m in [0,1,2,3,4,5,6,7,8]" :key="m"
                class="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all"
                :style="{ left: `${(m/8)*100}%`, borderColor: m <= config.margin ? '#10b981' : '#e5e7eb', background: m === config.margin ? '#10b981' : '#fff', boxShadow: m === config.margin ? '0 0 0 4px rgba(16,185,129,.15)' : 'none' }"
                @click="config.margin = m" />
            </view>
            <text class="w-4 text-xs text-gray-400">8</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.animate-spin-slow { animation: spin 18s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
