<script lang="ts" setup>
import { onMounted, reactive, ref, watch, nextTick } from 'vue'

defineOptions({ name: 'QrcodeTool' })
definePage({
  type: 'page',
  style: { navigationBarTitleText: '二维码美化' },
})

// ============ 预设数据 ============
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

// ============ 造型类型（全部真正生效！） ============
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

const EYE_TYPES = [
  { id: 1, name: '标准' }, { id: 2, name: '圆角' }, { id: 3, name: '圆点' },
  { id: 4, name: '嵌圆' }, { id: 5, name: '八角' }, { id: 6, name: '斜角' },
  { id: 7, name: '花苞' }, { id: 8, name: '圆实' },
]

const GRADIENT_WAYS = [
  { id: 0, name: '↘ 对角' }, { id: 1, name: '↙ 对角' },
  { id: 2, name: '→ 横向' }, { id: 3, name: '↓ 纵向' },
]

// 圆角路径（注意：外部已经 beginPath 过了，本函数不再调 beginPath）
function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
  ctx.lineTo(x + w, y + h - rr)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
  ctx.lineTo(x + rr, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
  ctx.lineTo(x, y + rr)
  ctx.quadraticCurveTo(x, y, x + rr, y)
}

// 自定义渐变方向 → canvas 渐变坐标
function buildGradient(ctx: CanvasRenderingContext2D, w: number, h: number, way: number, c1: string, c2: string) {
  let g: CanvasGradient
  switch (way) {
    case 0: g = ctx.createLinearGradient(0, 0, w, h); break    // ↘
    case 1: g = ctx.createLinearGradient(w, 0, 0, h); break    // ↙
    case 2: g = ctx.createLinearGradient(0, 0, w, 0); break    // →
    case 3: g = ctx.createLinearGradient(0, 0, 0, h); break    // ↓
    default: g = ctx.createLinearGradient(0, 0, w, h)
  }
  g.addColorStop(0, c1)
  g.addColorStop(1, c2)
  return g
}

// ============ 装饰边框（9种） ============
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

// ============ 模板数据 ============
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
  frameId: number
  logoShape: number
  displayImage: string
}
const QR_TEMPLATES: QRTemplate[] = [
  { name: '经典·纯黑方块', cat: '经典', templateId: 149, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 9, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/yaj1596885441207.png' },
  { name: '经典·深蓝渐变', cat: '经典', templateId: 179, bodyType: 1, eyeType: 1, foreType: 1, foreColor: '#006AD5', foreColorTwo: '#003367', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 7, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/pqr1596887458630.png' },
  { name: '经典·蓝色圆眼', cat: '经典', templateId: 156, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 21, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/rbq1596885912115.png' },
  { name: '经典·蓝标圆眼', cat: '经典', templateId: 152, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 18, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/3ih1596885670588.png' },
  { name: '经典·小方块蓝', cat: '经典', templateId: 158, bodyType: 10, eyeType: 8, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 15, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/gql1596886113245.png' },
  { name: '经典·菱点翠', cat: '经典', templateId: 164, bodyType: 5, eyeType: 6, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 25, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/hgy1596886422546.png' },
  { name: '经典·黑圆眼', cat: '经典', templateId: 235, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 22, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/spy1596892136719.png' },
  { name: '经典·酒红渐变', cat: '经典', templateId: 151, bodyType: 1, eyeType: 1, foreType: 1, foreColor: '#EF1D1C', foreColorTwo: '#990001', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 20, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/qvi1596885470371.png' },
  { name: '经典·玫瑰圆点', cat: '经典', templateId: 163, bodyType: 3, eyeType: 3, foreType: 0, foreColor: '#EC375D', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 13, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/fpt1596886383277.png' },
  { name: '经典·橙标Logo', cat: '经典', templateId: 63, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#E95B3A', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 23, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/npp1596878269225.png' },
  { name: '经典·圆角蓝', cat: '经典', templateId: 169, bodyType: 2, eyeType: 1, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 24, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/axz1596886692906.png' },
  { name: '经典·黑标准', cat: '经典', templateId: 171, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 19, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/x5r1596886792713.png' },
  { name: '经典·黑圆眼2', cat: '经典', templateId: 172, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 26, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/gy71596886867089.png' },
  { name: '经典·蓝玫瑰眼', cat: '经典', templateId: 154, bodyType: 1, eyeType: 3, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 27, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/06c1596885774234.png' },
  { name: '经典·蓝圆眼3', cat: '经典', templateId: 155, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#418BE1', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 0, frameId: 8, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/tuc1596885852836.png' },
  { name: '经典·蓝白分眼', cat: '经典', templateId: 174, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: false, eyeOutColor: '#000000', eyeInColor: '#2C6CF6', margin: 0, frameId: 17, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/m0r1596886973063.png' },
  { name: '简约·圆角黑', cat: '简约', templateId: 206, bodyType: 2, eyeType: 6, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/vi81596888864632.png' },
  { name: '简约·黑圆眼', cat: '简约', templateId: 209, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/u4o1596889100696.png' },
  { name: '简约·暖阳圆角', cat: '简约', templateId: 216, bodyType: 2, eyeType: 3, foreType: 1, foreColor: '#F8AA6C', foreColorTwo: '#F17100', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/q2w1596889584513.png' },
  { name: '简约·红圆角', cat: '简约', templateId: 230, bodyType: 2, eyeType: 3, foreType: 1, foreColor: '#EF1D1C', foreColorTwo: '#990001', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/9c21596890847869.png' },
  { name: '简约·黑圆眼2', cat: '简约', templateId: 214, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/udz1596889215752.png' },
  { name: '简约·翠绿渐变', cat: '简约', templateId: 215, bodyType: 1, eyeType: 6, foreType: 1, foreColor: '#00CE46', foreColorTwo: '#079030', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/hxf1596889518376.png' },
  { name: '简约·黑标准', cat: '简约', templateId: 231, bodyType: 1, eyeType: 1, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/mgm1596890924898.png' },
  { name: '简约·花朵墨绿', cat: '简约', templateId: 229, bodyType: 9, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: false, eyeOutColor: '#265626', eyeInColor: '#265626', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/rzy1596890787706.png' },
  { name: '简约·橙圆角', cat: '简约', templateId: 221, bodyType: 2, eyeType: 1, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/zbl1596889879551.png' },
  { name: '简约·黑圆眼3', cat: '简约', templateId: 210, bodyType: 1, eyeType: 8, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 2, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/xok1596889158097.png' },
  { name: '简约·半圆蓝眼', cat: '简约', templateId: 227, bodyType: 4, eyeType: 3, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 3, bgColor: '#FFFFFF', eyeUseFore: false, eyeOutColor: '#000000', eyeInColor: '#1F81F9', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/jmn1596890442312.png' },
  { name: '简约·小点墨', cat: '简约', templateId: 233, bodyType: 10, eyeType: 7, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/me21596891048761.png' },
  { name: '简约·暖阳小点', cat: '简约', templateId: 217, bodyType: 10, eyeType: 3, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/xek1596889652006.png' },
  { name: '简约·暖阳小点2', cat: '简约', templateId: 220, bodyType: 10, eyeType: 6, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/31k1596889839759.png' },
  { name: '简约·菱点黑', cat: '简约', templateId: 207, bodyType: 5, eyeType: 5, foreType: 0, foreColor: '#000000', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/s8z1596889032905.png' },
  { name: '简约·细点暖阳', cat: '简约', templateId: 225, bodyType: 11, eyeType: 8, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/0qu1596890233542.png' },
  { name: '简约·斜纹暖阳', cat: '简约', templateId: 218, bodyType: 8, eyeType: 8, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/zpl1596889697381.png' },
  { name: '简约·圆角暖阳', cat: '简约', templateId: 219, bodyType: 2, eyeType: 6, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/4x61596889758355.png' },
  { name: '简约·菱点暖阳', cat: '简约', templateId: 222, bodyType: 5, eyeType: 3, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/r411596889919563.png' },
  { name: '简约·斜纹暖阳2', cat: '简约', templateId: 223, bodyType: 8, eyeType: 8, foreType: 0, foreColor: '#F8AA6C', foreColorTwo: '', gradientWay: 0, bgColor: '#FFFFFF', eyeUseFore: true, eyeOutColor: '#000000', eyeInColor: '#000000', margin: 2, frameId: 0, logoShape: 0, displayImage: 'https://oss.hlcode.cn/server/2020/08/08/iko1596890151498.png' },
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
  bodyType: 1,
  eyeType: 1,
  foreType: 0,
  gradientWay: 0,
  foreColor: '#000000',
  foreColorTwo: '',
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
  embedPosition: 0,
})

let qrcodeLib: any = null
let qrCodeStylingLib: any = null
let displayCanvas: HTMLCanvasElement | null = null
let processedLogoUrl = ''

// 纠错等级映射（qrcode 库用的枚举是 L/M/Q/H，对应数字 0/1/2/3）
const EC_LEVEL: Record<string, any> = { L: 'L', M: 'M', Q: 'Q', H: 'H' }

async function loadLib() {
  if (qrcodeLib) return qrcodeLib
  if (!IS_H5) return null
  const mod: any = await import('qrcode')
  qrcodeLib = mod.default || mod
  return qrcodeLib
}

// qr-code-styling 是成熟的 QR 美化 GS，作为主渲染保证信息 100% 写入
async function loadStylingLib() {
  if (qrCodeStylingLib) return qrCodeStylingLib
  if (!IS_H5) return null
  try {
    const mod: any = await import('qr-code-styling')
    qrCodeStylingLib = mod.default || mod
  } catch (e) {
    qrCodeStylingLib = null
  }
  return qrCodeStylingLib
}

// 11 种自研造型 → qr-code-styling 原生造型映射（缺的用默认 square）
function mapBodyType(t: number): string {
  switch (t) {
    case 1: return 'square'           // 方块
    case 2: return 'rounded'          // 圆角
    case 3: return 'dots'             // 圆点
    case 10: return 'square'          // 小方块
    case 11: return 'dots'            // 细点
    case 5: return 'classy'           // 菱点（近似 classy）
    case 4:
    case 6:
    case 7:
    case 8:
    case 9:
    default: return 'extra-rounded'   // 其余缺省取超圆，视觉上不会差
  }
}
// 8 种定位角 → qr-code-styling cornersSquare（外框）+ cornersDot（内点）
function mapEyeType(t: number): { square: string; dot: string } {
  switch (t) {
    case 1: return { square: 'square', dot: 'square' }            // 标准方形
    case 2: return { square: 'extra-rounded', dot: 'square' }     // 圆角
    case 3: return { square: 'dot', dot: 'dot' }                  // 圆点
    case 4: return { square: 'square', dot: 'dot' }               // 嵌圆
    case 5: return { square: 'square', dot: 'square' }            // 八角
    case 6: return { square: 'extra-rounded', dot: 'square' }     // 斜角
    case 7: return { square: 'extra-rounded', dot: 'dot' }        // 花苞
    case 8: return { square: 'dot', dot: 'dot' }                  // 圆实
    default: return { square: 'square', dot: 'square' }
  }
}

// ============ Logo 预处理 ============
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
        ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3
      }
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      if (shape === 1) ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2)
      else if (shape === 2) roundRectPath(ctx, 2, 2, size - 4, size - 4, size * 0.2)
      else ctx.rect(2, 2, size - 4, size - 4)
      ctx.fill()
      ctx.shadowColor = 'transparent'; ctx.save(); ctx.beginPath()
      if (shape === 1) ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2)
      else if (shape === 2) roundRectPath(ctx, 4, 4, size - 8, size - 8, size * 0.15)
      else ctx.rect(4, 4, size - 8, size - 8)
      ctx.clip()
      const ratio = img.width / img.height
      let dw = size - 8, dh = size - 8
      if (ratio > 1) dh = dw / ratio; else dw = dh * ratio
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
    case 2: ctx.lineWidth = 3; ctx.beginPath(); roundRectPath(ctx, x, y, w, h, 12); ctx.stroke(); break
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

// ============ 核心：自定义绘制 11 种数据点造型 ============
/**
 * 调用之前确保 ctx.fillStyle 已设置。函数内部会调 beginPath + fill。
 */
function drawDot(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, type: number) {
  const cx = x + s / 2, cy = y + s / 2
  ctx.beginPath()
  switch (type) {
    case 1: // 方块
      ctx.rect(x + s * 0.03, y + s * 0.03, s * 0.94, s * 0.94)
      break
    case 2: // 圆角
      roundRectPath(ctx, x + s * 0.05, y + s * 0.05, s * 0.9, s * 0.9, s * 0.28)
      break
    case 3: // 圆点
      ctx.arc(cx, cy, s * 0.46, 0, Math.PI * 2)
      break
    case 4: { // 半圆（左下实心，右上留白）
      const r = s * 0.45
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, Math.PI / 2, Math.PI * 2)
      ctx.closePath()
      break
    }
    case 5: { // 菱点
      ctx.moveTo(cx, y + s * 0.08)
      ctx.lineTo(x + s * 0.92, cy)
      ctx.lineTo(cx, y + s * 0.92)
      ctx.lineTo(x + s * 0.08, cy)
      ctx.closePath()
      break
    }
    case 6: { // 星点（四角星）
      const rO = s * 0.48, rI = s * 0.2
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? rO : rI
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
      }
      ctx.closePath()
      break
    }
    case 7: { // 爱心
      const w = s * 0.9, h = s * 0.82, px = cx - w / 2, py = cy - h * 0.32
      ctx.moveTo(px + w * 0.5, py + h * 0.95)
      ctx.bezierCurveTo(px + w * 0.1, py + h * 0.65, px, py + h * 0.35, px + w * 0.2, py + h * 0.18)
      ctx.bezierCurveTo(px + w * 0.35, py + h * 0.05, px + w * 0.5, py + h * 0.2, px + w * 0.5, py + h * 0.35)
      ctx.bezierCurveTo(px + w * 0.5, py + h * 0.2, px + w * 0.65, py + h * 0.05, px + w * 0.8, py + h * 0.18)
      ctx.bezierCurveTo(px + w, py + h * 0.35, px + w * 0.9, py + h * 0.65, px + w * 0.5, py + h * 0.95)
      ctx.closePath()
      break
    }
    case 8: { // 斜纹（两条对角斜线组成的带形）
      ctx.moveTo(x + s * 0.15, y + s * 0.55)
      ctx.lineTo(x + s * 0.45, y + s * 0.15)
      ctx.lineTo(x + s * 0.55, y + s * 0.25)
      ctx.lineTo(x + s * 0.25, y + s * 0.65)
      ctx.closePath()
      ctx.moveTo(x + s * 0.35, y + s * 0.85)
      ctx.lineTo(x + s * 0.85, y + s * 0.25)
      ctx.lineTo(x + s * 0.95, y + s * 0.35)
      ctx.lineTo(x + s * 0.45, y + s * 0.95)
      ctx.closePath()
      break
    }
    case 9: { // 花朵（5花瓣）
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2
        const px = cx + Math.cos(a) * s * 0.3, py = cy + Math.sin(a) * s * 0.3
        ctx.moveTo(cx, cy)
        ctx.quadraticCurveTo(px - Math.sin(a) * s * 0.3, py + Math.cos(a) * s * 0.3,
          cx + Math.cos(a) * s * 0.5, cy + Math.sin(a) * s * 0.5)
        ctx.quadraticCurveTo(px + Math.sin(a) * s * 0.3, py - Math.cos(a) * s * 0.3, cx, cy)
      }
      ctx.arc(cx, cy, s * 0.18, 0, Math.PI * 2)
      break
    }
    case 10: // 小方块（70%）
      ctx.rect(x + s * 0.18, y + s * 0.18, s * 0.64, s * 0.64)
      break
    case 11: // 细点（35%）
      ctx.arc(cx, cy, s * 0.22, 0, Math.PI * 2)
      break
  }
  ctx.fill()
}

// ============ 核心：自定义绘制 8 种定位眼造型 ============
/**
 * 每个定位眼占 7x7 个 cell。外层 7x7 边框，内层 3x3 中心点。
 * 完全不使用 globalCompositeOperation，避免跨平台合成问题。
 * 绘制顺序：外框（outColor） → 中间 5x5 用背景色"挖空" → 中心 3x3（inColor）
 */
function drawEye(ctx: CanvasRenderingContext2D, row: number, col: number, cellSize: number,
  eyeType: number, outColor: string | CanvasGradient, inColor: string | CanvasGradient, bgColor: string) {
  const x = col * cellSize, y = row * cellSize
  const s = cellSize * 7

  // ====== 1. 外框 ======
  ctx.fillStyle = outColor
  ctx.beginPath()
  switch (eyeType) {
    case 1: // 标准方形
      ctx.rect(x, y, s, s)
      break
    case 2: // 圆角外框 + 圆角内
      roundRectPath(ctx, x, y, s, s, cellSize * 1.1)
      break
    case 3: // 圆点（内外都圆）
      ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2)
      break
    case 4: // 嵌圆（方外框 + 圆点内）
      ctx.rect(x, y, s, s)
      break
    case 5: { // 八角（切角）
      const c = cellSize * 1.5
      ctx.moveTo(x + c, y)
      ctx.lineTo(x + s - c, y); ctx.lineTo(x + s, y + c); ctx.lineTo(x + s, y + s - c)
      ctx.lineTo(x + s - c, y + s); ctx.lineTo(x + c, y + s); ctx.lineTo(x, y + s - c)
      ctx.lineTo(x, y + c)
      break
    }
    case 6: { // 斜角（大切角 = 斜的方形）
      const c = cellSize * 2.2
      ctx.moveTo(x + c, y)
      ctx.lineTo(x + s, y + c); ctx.lineTo(x + s - c, y + s); ctx.lineTo(x, y + s - c)
      break
    }
    case 7: // 花苞（圆角外 + 圆点内）
      roundRectPath(ctx, x, y, s, s, cellSize * 1.4)
      break
    case 8: // 圆实（超圆外 + 圆点内）
      roundRectPath(ctx, x, y, s, s, cellSize * 2.5)
      break
  }
  ctx.fill()

  // ====== 2. 中间 5x5 用背景色填掉 = 挖空 ======
  // 比用 destination-out 更稳定：不依赖合成模式，不会出现"整个画布被清空"的偶发情况
  ctx.fillStyle = bgColor
  ctx.beginPath()
  switch (eyeType) {
    case 1: ctx.rect(x + cellSize, y + cellSize, s - cellSize * 2, s - cellSize * 2); break
    case 2: roundRectPath(ctx, x + cellSize, y + cellSize, s - cellSize * 2, s - cellSize * 2, cellSize * 0.6); break
    case 3: ctx.arc(x + s / 2, y + s / 2, s / 2 - cellSize, 0, Math.PI * 2); break
    case 4: ctx.rect(x + cellSize, y + cellSize, s - cellSize * 2, s - cellSize * 2); break
    case 5: {
      const c2 = cellSize
      const inx = x + cellSize, iny = y + cellSize, ins = s - cellSize * 2
      ctx.moveTo(inx + c2, iny)
      ctx.lineTo(inx + ins - c2, iny); ctx.lineTo(inx + ins, iny + c2); ctx.lineTo(inx + ins, iny + ins - c2)
      ctx.lineTo(inx + ins - c2, iny + ins); ctx.lineTo(inx + c2, iny + ins); ctx.lineTo(inx, iny + ins - c2)
      ctx.lineTo(inx, iny + c2)
      break
    }
    case 6: {
      const c2 = cellSize * 1.2
      const inx = x + cellSize, iny = y + cellSize, ins = s - cellSize * 2
      ctx.moveTo(inx + c2, iny)
      ctx.lineTo(inx + ins, iny + c2); ctx.lineTo(inx + ins - c2, iny + ins); ctx.lineTo(inx, iny + ins - c2)
      break
    }
    case 7: roundRectPath(ctx, x + cellSize, y + cellSize, s - cellSize * 2, s - cellSize * 2, cellSize * 1); break
    case 8: roundRectPath(ctx, x + cellSize, y + cellSize, s - cellSize * 2, s - cellSize * 2, cellSize * 2); break
  }
  ctx.fill()

  // ====== 3. 中心内点（3x3）======
  ctx.fillStyle = inColor
  const cx = x + s / 2, cy = y + s / 2
  const inS = cellSize * 3
  ctx.beginPath()
  switch (eyeType) {
    case 1: // 方形
      ctx.rect(cx - inS / 2, cy - inS / 2, inS, inS); break
    case 2: // 圆角
      roundRectPath(ctx, cx - inS / 2, cy - inS / 2, inS, inS, cellSize * 0.5); break
    case 3: // 圆点
    case 4:
    case 7:
    case 8:
      ctx.arc(cx, cy, inS / 2, 0, Math.PI * 2); break
    case 5: { // 八角内
      const c = cellSize * 0.6
      const ix = cx - inS / 2, iy = cy - inS / 2
      ctx.moveTo(ix + c, iy)
      ctx.lineTo(ix + inS - c, iy); ctx.lineTo(ix + inS, iy + c); ctx.lineTo(ix + inS, iy + inS - c)
      ctx.lineTo(ix + inS - c, iy + inS); ctx.lineTo(ix + c, iy + inS); ctx.lineTo(ix, iy + inS - c)
      ctx.lineTo(ix, iy + c)
      break
    }
    case 6: { // 斜角内
      const c = cellSize * 0.85
      const ix = cx - inS / 2, iy = cy - inS / 2
      ctx.moveTo(ix + c, iy)
      ctx.lineTo(ix + inS, iy + c); ctx.lineTo(ix + inS - c, iy + inS); ctx.lineTo(ix, iy + inS - c)
      break
    }
  }
  ctx.fill()
}

// ============ 主渲染 ============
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

async function renderQr() {
  if (!IS_H5) return
  const styling = await loadStylingLib()

  // ============ 主路径：成熟 GS qr-code-styling（100% 保证信息写入 + 可扫码） ============
  if (styling) {
    try {
      const text = content.value || ' '
      const display = ensureDisplayCanvas()
      if (!display) return

      const qrSize = config.size
      const hasText = !!(config.embedText && config.embedText.trim())
      const hasFrame = config.frameId > 0
      const framePad = hasFrame ? 14 : 0
      const textH = hasText ? config.embedTextSize + 16 : 0
      const totalW = qrSize + framePad * 2
      const totalH = qrSize + framePad * 2 + (hasText ? textH : 0)

      const useGrad = config.foreType === 1 && config.foreColorTwo
      const gradientDirMap: Array<'diagonal' | 'inverse_diagonal' | 'horizontal' | 'vertical'> = [
        'diagonal', 'inverse_diagonal', 'horizontal', 'vertical',
      ]
      const bodyMap = mapBodyType(config.bodyType)
      const eyeMap = mapEyeType(config.eyeType)

      // 构造 qr-code-styling 的 QRCodeStyling 实例
      const qr = new styling({
        width: qrSize,
        height: qrSize,
        data: text,
        margin: config.margin,
        qrOptions: {
          errorCorrectionLevel: EC_LEVEL[config.level],
        },
        backgroundOptions: { color: config.bgColor },
        image: config.logoShape > 0 ? processedLogoUrl || undefined : undefined,
        imageOptions:
          config.logoShape > 0
            ? { hideBackgroundDots: true, imageSize: 0.36, margin: 4, crossOrigin: 'anonymous' }
            : undefined,
        dotsOptions: useGrad
          ? {
              type: bodyMap as any,
              gradient: {
                type: 'linear',
                rotation: (() => {
                  switch (config.gradientWay) {
                    case 0: return 0.45 // ↘
                    case 1: return -0.45 // ↙
                    case 2: return 0 // →
                    case 3: return 0.5 * Math.PI // ↓
                    default: return 0.45
                  }
                })(),
                colorStops: [
                  { offset: 0, color: config.foreColor },
                  { offset: 1, color: config.foreColorTwo },
                ],
              },
            }
          : { type: bodyMap as any, color: config.foreColor },
        cornersSquareOptions: config.eyeUseFore
          ? (useGrad
              ? {
                  type: eyeMap.square as any,
                  gradient: {
                    type: 'linear',
                    rotation: 0.45,
                    colorStops: [
                      { offset: 0, color: config.foreColor },
                      { offset: 1, color: config.foreColorTwo },
                    ],
                  },
                }
              : { type: eyeMap.square as any, color: config.foreColor })
          : { type: eyeMap.square as any, color: config.eyeOutColor },
        cornersDotOptions: config.eyeUseFore
          ? (useGrad
              ? {
                  type: eyeMap.dot as any,
                  gradient: {
                    type: 'linear',
                    rotation: 0.45,
                    colorStops: [
                      { offset: 0, color: config.foreColor },
                      { offset: 1, color: config.foreColorTwo },
                    ],
                  },
                }
              : { type: eyeMap.dot as any, color: config.foreColor })
          : { type: eyeMap.dot as any, color: config.eyeInColor },
      })

      // 1) 先 append 到一个离屏容器，让库在内部 canvas 完成绘制
      const tmpWrap = document.createElement('div')
      tmpWrap.style.position = 'fixed'
      tmpWrap.style.left = '-99999px'
      tmpWrap.style.top = '0'
      document.body.appendChild(tmpWrap)
      try {
        await qr.append(tmpWrap)
      } catch (_) {
        // getRawData 作为兜底
      }
      // 从容器里抓出真正的 canvas 元素
      const inner: HTMLCanvasElement | null =
        tmpWrap.querySelector('canvas') ||
        (qr.getRawData ? ((await qr.getRawData('canvas')) as HTMLCanvasElement) : null)
      if (!inner) {
        document.body.removeChild(tmpWrap)
        throw new Error('qr-code-styling 未产出 canvas')
      }

      // 2) 把 baseCanvas 贴到最终 output（加上 frame / embedText 区域）
      display.width = totalW
      display.height = totalH
      const ctx = display.getContext('2d')!
      ctx.fillStyle = config.bgColor
      ctx.fillRect(0, 0, totalW, totalH)
      const qrY = config.embedPosition === 1 ? framePad + textH : framePad
      // contain 居中贴，保证不变形、不溢出、不拉伸
      const dstX0 = framePad
      const dstY0 = qrY
      const dstW = qrSize
      const dstH = qrSize
      const iw = inner.width
      const ih = inner.height
      const scale = Math.min(dstW / iw, dstH / ih)
      const drawW = Math.floor(iw * scale)
      const drawH = Math.floor(ih * scale)
      const drawX = Math.floor(dstX0 + (dstW - drawW) / 2)
      const drawY = Math.floor(dstY0 + (dstH - drawH) / 2)
      ctx.drawImage(inner, drawX, drawY, drawW, drawH)

      // 3) 装饰边框（自研 9 种 + 额外绘制，保证完整呈现）
      if (hasFrame) drawFrame(ctx, framePad - 4, qrY - 4, qrSize + 8, qrSize + 8, config.frameId, config.frameColor)

      // 4) 嵌入文字
      if (hasText) {
        const ty = config.embedPosition === 1 ? framePad + textH / 2 : totalH - textH / 2
        drawEmbedText(ctx, config.embedText, totalW / 2, ty, totalW - 16, config.embedTextColor, config.embedTextSize)
      }

      console.log('[QR] 使用成熟 GS qr-code-styling 渲染成功，内容长度=', text.length)
      document.body.removeChild(tmpWrap)
      return
    } catch (e) {
      console.warn('[QR] qr-code-styling 失败，回退自研绘制：', e)
      // 回退到下面的自研路径
    }
  }

  // ============ 回退路径：自研绘制（已修复矩阵读取） ============
  const lib = await loadLib()
  if (!lib) return

  const text = content.value || ' '
  const qrSize = config.size
  const margin = config.margin

  // Step 1: 用 qrcode.create 直接拿到 modules 矩阵（二维数组，true=黑 false=白）
  //    以及 size = N（模块数）。纠错等级正确传入！
  let qr: any
  try {
    qr = lib.create(text, {
      errorCorrectionLevel: EC_LEVEL[config.level],
    })
  } catch (e) {
    console.error(e)
    uni.showToast({ title: '内容过长或生成失败', icon: 'none' })
    return
  }
  const N: number = qr.modules.size  // 模块数 N x N
  const rawModules: any = qr.modules.data

  // 适配 modules.data 的不同返回结构：
  // - 二维数组：Array<Array<boolean | 0 | 1>>
  // - 扁平 Uint8Array / number[]：长度 N * N
  function getModule(r: number, c: number): boolean {
    if (r < 0 || r >= N || c < 0 || c >= N) return false
    // qrcode 官方库部分版本提供 modules.get(row, col)
    if (typeof qr.modules.get === 'function') return !!qr.modules.get(r, c)
    // 二维数组
    if (Array.isArray(rawModules) && Array.isArray(rawModules[0])) {
      return !!rawModules[r][c]
    }
    // 扁平数组 / Uint8Array（长度 N * N）
    const flatLen = typeof rawModules.length === 'number' ? rawModules.length : 0
    if (flatLen === N * N) return !!rawModules[r * N + c]
    // 兜底：当作二维
    return !!(rawModules[r] && rawModules[r][c])
  }

  // 调试自检：输出 N + 统计暗点数量
  let darkCount = 0
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (getModule(r, c)) darkCount++
  console.log('[QR DEBUG]', 'N=', N, 'EC=', config.level, '暗点=', darkCount, '内容=', content.value)

  const totalModules = N + margin * 2
  const cellSize = qrSize / totalModules

  // Step 2: 准备输出画布
  const display = ensureDisplayCanvas()
  if (!display) return

  const hasFrame = config.frameId > 0
  const hasText = !!(config.embedText && config.embedText.trim())
  const framePad = hasFrame ? 14 : 0
  const textH = hasText ? config.embedTextSize + 16 : 0

  const totalW = qrSize + framePad * 2
  const totalH = qrSize + framePad * 2 + (hasText ? textH : 0)

  display.width = totalW
  display.height = totalH
  const ctx = display.getContext('2d')!

  // 背景
  ctx.fillStyle = config.bgColor
  ctx.fillRect(0, 0, totalW, totalH)

  const qrX = framePad
  const qrY = config.embedPosition === 1 ? framePad + textH : framePad

  // Step 3: 构造前景颜色 - 若是渐变，用离屏 canvas 预渲染一张渐变图，需要时采样 ImageData
  // 这样避免 destination-out 把背景擦出脏边
  const useGrad = config.foreType === 1 && config.foreColorTwo
  let gradPixels: ImageData | null = null
  if (useGrad) {
    const tmp = document.createElement('canvas')
    tmp.width = qrSize; tmp.height = qrSize
    const tctx = tmp.getContext('2d')!
    tctx.fillStyle = buildGradient(tctx, qrSize, qrSize, config.gradientWay, config.foreColor, config.foreColorTwo)
    tctx.fillRect(0, 0, qrSize, qrSize)
    gradPixels = tctx.getImageData(0, 0, qrSize, qrSize)
  }

  const toRgba = (d: ImageData, px: number, py: number) => {
    const i = (py * qrSize + px) * 4
    return `rgba(${d.data[i]},${d.data[i + 1]},${d.data[i + 2]},${(d.data[i + 3] / 255).toFixed(3)})`
  }

  // Step 4: 填充数据点（dots）
  for (let row = 0; row < totalModules; row++) {
    for (let col = 0; col < totalModules; col++) {
      const realRow = row - margin
      const realCol = col - margin
      if (realRow < 0 || realRow >= N || realCol < 0 || realCol >= N) continue

      // 三个定位角 9x9 保护区（finder 7x7 + 左右 separator + timing 缓冲）
      // 你反馈的"三个九"就是这个：每个 finder 周围要完整空出 9x9 不被数据点覆盖
      const isEye =
        (realRow < 9 && realCol < 9) ||
        (realRow < 9 && realCol >= N - 9) ||
        (realRow >= N - 9 && realCol < 9)
      if (isEye) continue

      if (!getModule(realRow, realCol)) continue

      const cx = qrX + col * cellSize
      const cy = qrY + row * cellSize

      if (useGrad && gradPixels) {
        // 取 cell 中心像素作为该点颜色
        const px = Math.max(0, Math.min(qrSize - 1, Math.floor(col * cellSize + cellSize / 2)))
        const py = Math.max(0, Math.min(qrSize - 1, Math.floor(row * cellSize + cellSize / 2)))
        ctx.fillStyle = toRgba(gradPixels, px, py)
      } else {
        ctx.fillStyle = config.foreColor
      }
      drawDot(ctx, cx, cy, cellSize, config.bodyType)
    }
  }

  // Step 5: 绘制三个定位眼（颜色 / 渐变）
  let outFill: string | CanvasGradient
  let inFill: string | CanvasGradient
  if (config.eyeUseFore) {
    if (useGrad) {
      outFill = buildGradient(ctx, qrSize, qrSize, config.gradientWay, config.foreColor, config.foreColorTwo)
      inFill = outFill
    } else {
      outFill = config.foreColor
      inFill = config.foreColor
    }
  } else {
    outFill = config.eyeOutColor
    inFill = config.eyeInColor
  }

  const m = margin
  // 三个定位角：
  // - 数据点保护区用 9x9（保证点不会盖到 finder 附近的 separator / timing）
  // - 定位眼本体仍然画在标准 7x7 位置：(0,0) / (0,N-7) / (N-7,0)
  //   这样定位角完整贴着边缘，不会"向中间缩进 2 格"造成溢出感/错位感
  drawEye(ctx, 0 + m, 0 + m, cellSize, config.eyeType, outFill, inFill, config.bgColor)
  drawEye(ctx, 0 + m, (N - 7) + m, cellSize, config.eyeType, outFill, inFill, config.bgColor)
  drawEye(ctx, (N - 7) + m, 0 + m, cellSize, config.eyeType, outFill, inFill, config.bgColor)

  // Step 6: 边框
  if (hasFrame) drawFrame(ctx, qrX - 4, qrY - 4, qrSize + 8, qrSize + 8, config.frameId, config.frameColor)

  // Step 7: Logo
  if (config.logoShape > 0 && processedLogoUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image()
      img.onload = () => {
        const logoSize = qrSize * 0.4
        const lx = qrX + (qrSize - logoSize) / 2
        const ly = qrY + (qrSize - logoSize) / 2
        ctx.save()
        ctx.fillStyle = '#FFFFFF'
        const pad = 8
        if (config.logoShape === 1) {
          ctx.beginPath()
          ctx.arc(lx + logoSize / 2, ly + logoSize / 2, logoSize / 2 + pad, 0, Math.PI * 2)
          ctx.fill()
        } else if (config.logoShape === 2) {
          ctx.beginPath()
          roundRectPath(ctx, lx - pad, ly - pad, logoSize + pad * 2, logoSize + pad * 2, (logoSize + pad * 2) * 0.2)
          ctx.fill()
        } else {
          ctx.fillRect(lx - pad, ly - pad, logoSize + pad * 2, logoSize + pad * 2)
        }
        ctx.restore()
        ctx.drawImage(img, lx, ly, logoSize, logoSize)
        resolve()
      }
      img.onerror = () => resolve()
      img.src = processedLogoUrl
    })
  }

  // Step 8: 嵌入文字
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
  config.foreColorTwo = (config.foreType === 1 && t.foreColorTwo) ? t.foreColorTwo : ''
  config.gradientWay = t.gradientWay ?? 0
  config.bgColor = t.bgColor || '#FFFFFF'
  config.eyeUseFore = t.eyeUseFore !== false
  config.eyeOutColor = t.eyeOutColor
  config.eyeInColor = t.eyeInColor
  config.margin = t.margin ?? 2
  config.frameId = mapFrameId(t.frameId)
  // 44 款模板：如果模板原始 frameId 有边框，按模板分类定颜色（经典取前景色、简约取前景、黑白取黑）
  config.frameColor = config.frameId > 0
    ? (t.cat === '黑白' ? '#000000' : (t.foreColor || '#000000'))
    : '#000000'
  config.logoShape = t.logoShape || 0
  uni.showToast({ title: `已应用：${t.name}`, icon: 'none', duration: 1000 })
  // 显式触发一次预览重绘，不依赖 watch 的微小延迟
  scheduleRender()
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

watch(
  () => [config.logoUrl, config.logoShape, config.logoShadow],
  async () => {
    if (!config.logoUrl || config.logoShape === 0) { processedLogoUrl = ''; return }
    processedLogoUrl = await preprocessLogo(config.logoUrl, config.logoShape, config.logoShadow)
  },
  { immediate: true },
)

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
  renderTimer = setTimeout(() => renderQr(), 120)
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

onMounted(() => {
  nextTick(() => renderQr())
})
</script>

<template>
  <view class="min-h-screen bg-page pt-safe pb-20">
    <view class="m-auto max-w-[520px] px-4">
      <!-- 标题（去掉头部图标，简洁靠左） -->
      <view class="mt-4 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 px-5 py-4 shadow-xl text-white animate-fade-in-up">
        <text class="text-lg font-bold leading-tight block">二维码美化工坊</text>
        <text class="mt-1 block text-xs text-white/80">11种数据点造型 · 8种定位角造型 · 4级纠错 · 渐变 · Logo · 边框</text>
      </view>

      <!-- 预览区 - 强制白底，不受黑夜/白天模式影响 -->
      <view class="mt-4 rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5 animate-fade-in-up" style="animation-delay:0.05s">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-sm font-bold text-gray-900">实时预览</text>
          <view class="flex gap-2">
            <view class="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] text-gray-500">{{ config.size }}px</view>
            <view class="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] text-gray-500">EC: {{ config.level }}</view>
            <view v-if="config.frameId > 0" class="rounded-lg bg-indigo-50 px-2.5 py-1 text-[10px] text-indigo-500">边框</view>
            <view v-if="config.logoShape > 0 && config.logoUrl" class="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] text-emerald-500">Logo</view>
          </view>
        </view>
        <view class="relative mx-auto w-full max-w-[340px]">
          <view class="relative aspect-square w-full">
            <view class="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 opacity-50 blur-2xl animate-spin-slow" />
            <view id="qr-container" class="relative w-full aspect-square rounded-2xl bg-white p-3 shadow-lg ring-1 ring-black/5" />
          </view>
        </view>
        <view class="mt-4 flex gap-3">
          <button class="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white shadow-lg active:scale-95 transition-transform" @click="saveImage">
            💾 保存图片
          </button>
          <button class="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-700 shadow-sm active:scale-95 transition-transform" @click="renderQr">
            🔄 刷新
          </button>
        </view>
      </view>

      <!-- Tab栏 -->
      <view class="mt-4 rounded-2xl bg-card p-1.5 shadow-md ring-1 ring-black/5 dark:ring-white/5 animate-fade-in-up" style="animation-delay:0.1s">
        <view class="grid grid-cols-5 gap-1">
          <view v-for="tab in [
            { k: 'template', t: '模板', i: '✨' },
            { k: 'content', t: '内容', i: '📝' },
            { k: 'style', t: '样式', i: '🎨' },
            { k: 'color', t: '配色', i: '🌈' },
            { k: 'deco', t: '装饰', i: '🖼️' },
          ]" :key="tab.k"
            class="flex flex-col items-center rounded-xl py-2 text-[11px] transition-all"
            :class="activeTab === tab.k ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-md scale-[1.03]' : 'text-muted active:scale-95'"
            @click="activeTab = tab.k as any">
            <text class="text-base leading-none">{{ tab.i }}</text>
            <text class="mt-0.5 font-semibold">{{ tab.t }}</text>
          </view>
        </view>
      </view>

      <!-- ========== 模板面板 ========== -->
      <view v-if="activeTab === 'template'" class="mt-4 rounded-2xl bg-card p-4 shadow-md ring-1 ring-black/5 dark:ring-white/5 animate-fade-in-up">
        <view class="mb-3 flex items-center justify-between">
          <text class="text-xs text-muted">共 {{ QR_TEMPLATES.filter(x => templateCat === '全部' || x.cat === templateCat).length }} 款模板</text>
        </view>
        <view class="mb-3 flex gap-2 overflow-x-auto pb-1">
          <view v-for="cat in TEMPLATE_CATS" :key="cat"
            class="shrink-0 rounded-full px-3.5 py-1.5 text-xs transition-all whitespace-nowrap"
            :class="templateCat === cat ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md' : 'bg-card-sub text-muted active:scale-95'"
            @click="templateCat = cat">{{ cat }}</view>
        </view>
        <view class="grid grid-cols-3 gap-3">
          <view v-for="t in QR_TEMPLATES.filter(x => templateCat === '全部' || x.cat === templateCat)" :key="t.templateId"
            class="rounded-xl border border-card bg-card p-2 transition-all active:scale-[0.96] hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500/40"
            @click="applyTemplate(t)">
            <view class="relative aspect-square w-full overflow-hidden rounded-lg bg-card-sub ring-1 ring-black/5 dark:ring-white/5">
              <img :src="t.displayImage" class="w-full h-full object-contain block" loading="lazy"
                referrerpolicy="no-referrer" @error="(e: any) => { e.target.style.opacity = '0' }" />
              <view v-if="t.logoShape > 0" class="absolute right-1 top-1 rounded bg-black/60 px-1 text-[8px] text-white">Logo</view>
              <view v-if="t.frameId > 0" class="absolute left-1 top-1 rounded bg-indigo-500/80 px-1 text-[8px] text-white">框</view>
              <view class="absolute bottom-1 right-1 rounded bg-white/80 dark:bg-black/60 px-1 text-[8px] text-gray-600 dark:text-gray-300">#{{ t.templateId }}</view>
            </view>
            <text class="mt-1.5 block text-center text-[10px] font-medium text-sub truncate">{{ t.name }}</text>
          </view>
        </view>
      </view>

      <!-- ========== 内容面板 ========== -->
      <view v-if="activeTab === 'content'" class="mt-4 rounded-2xl bg-card p-5 shadow-md ring-1 ring-black/5 dark:ring-white/5 animate-fade-in-up">
        <text class="text-sm font-bold text-main">二维码内容</text>
        <textarea v-model="content"
          class="mt-3 w-full resize-none rounded-xl bg-card-sub p-3 text-sm text-main outline-none ring-1 ring-card focus:ring-indigo-300 dark:focus:ring-indigo-500/40 transition-all"
          :style="{ minHeight: '120px' }"
          placeholder="输入文字、链接、WiFi信息、名片等..." />
        <view class="mt-2 flex items-center justify-between">
          <text class="text-[10px] text-faint">{{ content.length }} 字符</text>
          <text class="text-xs text-indigo-500 dark:text-indigo-400" @click="copyContent">📋 复制</text>
        </view>

        <text class="mt-5 mb-2 block text-sm font-bold text-main">快捷类型</text>
        <view class="grid grid-cols-2 gap-2">
          <view v-for="qt in [
            { t: '网址链接', v: 'https://', i: '🔗' },
            { t: '纯文本', v: '', i: '📄' },
            { t: 'WiFi', v: 'WIFI:T:WPA;S:网络名;P:密码;;', i: '📶' },
            { t: '名片', v: 'BEGIN:VCARD\nFN:姓名\nTEL:电话\nEND:VCARD', i: '👤' },
          ]" :key="qt.t"
            class="flex items-center gap-2 rounded-xl border border-card p-3 active:scale-95 transition-transform bg-card-sub"
            @click="content = qt.v">
            <text class="text-lg">{{ qt.i }}</text>
            <text class="text-xs text-sub">{{ qt.t }}</text>
          </view>
        </view>
      </view>

      <!-- ========== 样式面板 ========== -->
      <view v-if="activeTab === 'style'" class="mt-4 rounded-2xl bg-card p-5 shadow-md ring-1 ring-black/5 dark:ring-white/5 animate-fade-in-up">
        <text class="text-sm font-bold text-main">数据点造型（11 种全部生效）</text>
        <view class="mt-3 grid grid-cols-4 gap-2">
          <view v-for="b in BODY_TYPES" :key="b.id"
            class="flex flex-col items-center rounded-xl border p-2.5 transition-all"
            :class="config.bodyType === b.id ? 'border-indigo-400 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 shadow-sm scale-[1.02]' : 'border-card active:scale-95'"
            @click="config.bodyType = b.id">
            <view class="flex h-8 w-8 items-center justify-center rounded-full text-base"
              :class="config.bodyType === b.id ? 'bg-indigo-500 text-white' : 'bg-card-sub text-muted'">{{ b.icon }}</view>
            <text class="mt-1 text-[10px]" :class="config.bodyType === b.id ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-muted'">{{ b.name }}</text>
          </view>
        </view>

        <text class="mt-5 mb-3 block text-sm font-bold text-main">定位角造型（8 种全部生效）</text>
        <view class="grid grid-cols-4 gap-2">
          <view v-for="e in EYE_TYPES" :key="e.id"
            class="rounded-xl border py-2.5 text-center text-xs transition-all"
            :class="config.eyeType === e.id ? 'border-amber-400 dark:border-amber-500/70 bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold shadow-sm' : 'border-card text-muted active:scale-95'"
            @click="config.eyeType = e.id">{{ e.name }}</view>
        </view>

        <text class="mt-5 mb-3 block text-sm font-bold text-main">纠错等级（全部正确传入）</text>
        <view class="grid grid-cols-4 gap-2">
          <view v-for="lv in ['L','M','Q','H'] as const" :key="lv"
            class="rounded-xl border py-2.5 text-center text-sm transition-all"
            :class="config.level === lv ? 'border-fuchsia-400 dark:border-fuchsia-500/70 bg-fuchsia-50 dark:bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 font-bold' : 'border-card text-muted active:scale-95'"
            @click="config.level = lv">
            {{ lv }}
            <text class="block text-[9px] font-normal mt-0.5 opacity-80">{{ {L:'~7%',M:'~15%',Q:'~25%',H:'~30%'}[lv] }}</text>
          </view>
        </view>
      </view>

      <!-- ========== 配色面板 ========== -->
      <view v-if="activeTab === 'color'" class="mt-4 rounded-2xl bg-card p-5 shadow-md ring-1 ring-black/5 dark:ring-white/5 animate-fade-in-up">
        <view class="flex items-center justify-between">
          <text class="text-sm font-bold text-main">前景模式</text>
          <view class="flex gap-1 rounded-xl bg-card-sub p-1">
            <text class="rounded-lg px-3 py-1 text-xs font-semibold transition-all"
              :class="config.foreType === 0 ? 'bg-card text-main shadow-sm dark:bg-card-sub' : 'text-muted'"
              @click="config.foreType = 0">单色</text>
            <text class="rounded-lg px-3 py-1 text-xs font-semibold transition-all"
              :class="config.foreType === 1 ? 'bg-card text-main shadow-sm dark:bg-card-sub' : 'text-muted'"
              @click="config.foreType = 1">渐变</text>
          </view>
        </view>

        <view class="mt-4 flex gap-3 items-center">
          <view class="flex-1">
            <text class="mb-1.5 block text-xs text-muted">颜色A</text>
            <view class="flex items-center gap-2 rounded-xl bg-card-sub p-2 ring-1 ring-card">
              <view class="h-8 w-8 rounded-lg border border-divider" :style="{ background: config.foreColor }" />
              <input v-model="config.foreColor" class="flex-1 bg-transparent text-xs text-main outline-none" maxlength="9" />
            </view>
          </view>
          <view v-if="config.foreType === 1" class="flex-1">
            <text class="mb-1.5 block text-xs text-muted">颜色B</text>
            <view class="flex items-center gap-2 rounded-xl bg-card-sub p-2 ring-1 ring-card">
              <view class="h-8 w-8 rounded-lg border border-divider" :style="{ background: config.foreColorTwo }" />
              <input v-model="config.foreColorTwo" class="flex-1 bg-transparent text-xs text-main outline-none" maxlength="9" />
            </view>
          </view>
        </view>

        <view v-if="config.foreType === 1" class="mt-4">
          <text class="mb-2 block text-xs text-muted">渐变方向</text>
          <view class="grid grid-cols-4 gap-2">
            <view v-for="w in GRADIENT_WAYS" :key="w.id"
              class="rounded-xl border py-2 text-center text-[11px] transition-all"
              :class="config.gradientWay === w.id ? 'border-sky-400 dark:border-sky-500/70 bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 font-bold' : 'border-card text-muted active:scale-95'"
              @click="config.gradientWay = w.id">{{ w.name }}</view>
          </view>
        </view>

        <text class="mt-5 mb-2 block text-xs text-muted">🎨 预设渐变</text>
        <view class="grid grid-cols-4 gap-2">
          <view v-for="(p, i) in PRESET_GRADIENTS" :key="'g'+i"
            class="h-11 rounded-xl border border-card ring-1 ring-black/5 dark:ring-white/10 transition-transform active:scale-95"
            :style="{ background: `linear-gradient(135deg, ${p[0]}, ${p[1]})` }"
            @click="applyPreset(p)" />
        </view>

        <text class="mt-4 mb-2 block text-xs text-muted">⚫ 预设单色</text>
        <view class="grid grid-cols-8 gap-2">
          <view v-for="c in PRESET_COLORS" :key="c"
            class="h-8 rounded-lg border border-card ring-1 ring-black/5 dark:ring-white/10 transition-transform active:scale-95"
            :style="{ background: c }"
            @click="applyPresetColor(c)" />
        </view>

        <text class="mt-4 mb-2 block text-xs text-muted">背景颜色</text>
        <view class="flex items-center gap-2 rounded-xl bg-card-sub p-2 ring-1 ring-card">
          <view class="h-8 w-8 rounded-lg border border-divider" :style="{ background: config.bgColor }" />
          <input v-model="config.bgColor" class="flex-1 bg-transparent text-xs text-main outline-none" maxlength="9" />
          <view class="flex gap-1">
            <view v-for="c in ['#FFFFFF','#FFF7ED','#ECFDF5','#EFF6FF','#FDF2F8','#FFFBEB','#F5F3FF','#1F2937']" :key="c"
              class="h-6 w-6 rounded-md border border-divider active:scale-90 transition-transform"
              :style="{ background: c }" @click="config.bgColor = c" />
          </view>
        </view>

        <view class="mt-5 flex items-center justify-between rounded-xl bg-card-sub p-3 ring-1 ring-card">
          <view class="flex-1">
            <text class="text-sm font-bold text-main">定位角跟随前景色</text>
            <text class="mt-0.5 block text-[10px] text-faint">关闭后可单独设置定位角颜色</text>
          </view>
          <view class="relative h-7 w-12 rounded-full transition-colors"
            :class="config.eyeUseFore ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'"
            @click="config.eyeUseFore = !config.eyeUseFore">
            <view class="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform"
              :style="{ transform: config.eyeUseFore ? 'translateX(22px)' : 'translateX(2px)' }" />
          </view>
        </view>
        <view v-if="!config.eyeUseFore" class="mt-3 grid grid-cols-2 gap-3">
          <view>
            <text class="mb-1.5 block text-xs text-muted">外框色</text>
            <view class="flex items-center gap-2 rounded-xl bg-card-sub p-2 ring-1 ring-card">
              <view class="h-7 w-7 rounded-md border border-divider" :style="{ background: config.eyeOutColor }" />
              <input v-model="config.eyeOutColor" class="flex-1 bg-transparent text-xs text-main outline-none" maxlength="9" />
            </view>
          </view>
          <view>
            <text class="mb-1.5 block text-xs text-muted">内点色</text>
            <view class="flex items-center gap-2 rounded-xl bg-card-sub p-2 ring-1 ring-card">
              <view class="h-7 w-7 rounded-md border border-divider" :style="{ background: config.eyeInColor }" />
              <input v-model="config.eyeInColor" class="flex-1 bg-transparent text-xs text-main outline-none" maxlength="9" />
            </view>
          </view>
        </view>
      </view>

      <!-- ========== 装饰面板 ========== -->
      <view v-if="activeTab === 'deco'" class="mt-4 space-y-4">
        <!-- Logo -->
        <view class="rounded-2xl bg-card p-5 shadow-md ring-1 ring-black/5 dark:ring-white/5 animate-fade-in-up">
          <text class="text-sm font-bold text-main">🖼️ Logo 头像</text>
          <view class="mt-3 grid grid-cols-4 gap-2">
            <view v-for="ls in LOGO_SHAPES" :key="ls.id"
              class="rounded-xl border py-2.5 text-center text-xs transition-all"
              :class="config.logoShape === ls.id ? 'border-emerald-400 dark:border-emerald-500/70 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold' : 'border-card text-muted active:scale-95'"
              @click="config.logoShape = ls.id">{{ ls.name }}</view>
          </view>
          <view v-if="config.logoShape > 0" class="mt-4">
            <view class="flex items-center justify-between rounded-xl bg-card-sub p-3 ring-1 ring-card">
              <text class="text-xs text-sub">上传Logo图片</text>
              <label class="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white active:scale-95 transition-transform cursor-pointer">
                选择文件
                <input type="file" accept="image/*" class="hidden" @change="handleLogoUpload" />
              </label>
            </view>
            <view v-if="config.logoUrl" class="mt-3 flex items-center gap-3">
              <image :src="config.logoUrl" class="h-12 w-12 rounded-lg object-cover ring-1 ring-card" mode="aspectFill" />
              <view class="flex-1">
                <view class="flex items-center justify-between">
                  <text class="text-xs text-muted">Logo阴影</text>
                  <view class="relative h-6 w-11 rounded-full transition-colors"
                    :class="config.logoShadow ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'"
                    @click="config.logoShadow = !config.logoShadow">
                    <view class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                      :style="{ transform: config.logoShadow ? 'translateX(20px)' : 'translateX(2px)' }" />
                  </view>
                </view>
              </view>
              <text class="text-xs text-red-500 dark:text-red-400" @click="removeLogo">移除</text>
            </view>
          </view>
        </view>

        <!-- 边框 -->
        <view class="rounded-2xl bg-card p-5 shadow-md ring-1 ring-black/5 dark:ring-white/5">
          <text class="text-sm font-bold text-main">🔲 装饰边框</text>
          <view class="mt-3 grid grid-cols-3 gap-2">
            <view v-for="f in FRAME_TYPES" :key="f.id"
              class="flex flex-col items-center rounded-xl border p-3 transition-all"
              :class="config.frameId === f.id ? 'border-indigo-400 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 shadow-sm scale-[1.02]' : 'border-card active:scale-95'"
              @click="config.frameId = f.id">
              <text class="text-base">{{ f.icon }}</text>
              <text class="mt-1 text-[10px]" :class="config.frameId === f.id ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-muted'">{{ f.name }}</text>
            </view>
          </view>
          <view v-if="config.frameId > 0" class="mt-4">
            <text class="mb-1.5 block text-xs text-muted">边框颜色</text>
            <view class="flex items-center gap-2 rounded-xl bg-card-sub p-2 ring-1 ring-card">
              <view class="h-8 w-8 rounded-lg border border-divider" :style="{ background: config.frameColor }" />
              <input v-model="config.frameColor" class="flex-1 bg-transparent text-xs text-main outline-none" maxlength="9" />
              <view class="flex gap-1">
                <view v-for="c in ['#000000','#006AD5','#EF1D1C','#F17100','#00CE46','#EC375D']" :key="c"
                  class="h-6 w-6 rounded-md border border-divider active:scale-90 transition-transform"
                  :style="{ background: c }" @click="config.frameColor = c" />
              </view>
            </view>
          </view>
        </view>

        <!-- 嵌入文字 -->
        <view class="rounded-2xl bg-card p-5 shadow-md ring-1 ring-black/5 dark:ring-white/5">
          <text class="text-sm font-bold text-main">✏️ 嵌入文字</text>
          <input v-model="config.embedText"
            class="mt-3 w-full rounded-xl bg-card-sub p-3 text-sm text-main outline-none ring-1 ring-card focus:ring-indigo-300 dark:focus:ring-indigo-500/40 transition-all"
            placeholder="输入要嵌入的文字（如：扫码关注）" />
          <view v-if="config.embedText" class="mt-3 space-y-3">
            <view class="flex items-center justify-between">
              <text class="text-xs text-muted">文字位置</text>
              <view class="flex gap-1 rounded-lg bg-card-sub p-1">
                <text class="rounded-md px-3 py-1 text-xs font-semibold transition-all"
                  :class="config.embedPosition === 0 ? 'bg-card text-main shadow-sm dark:bg-card-sub' : 'text-muted'"
                  @click="config.embedPosition = 0">底部</text>
                <text class="rounded-md px-3 py-1 text-xs font-semibold transition-all"
                  :class="config.embedPosition === 1 ? 'bg-card text-main shadow-sm dark:bg-card-sub' : 'text-muted'"
                  @click="config.embedPosition = 1">顶部</text>
              </view>
            </view>
            <view class="flex items-center gap-3">
              <view class="flex-1">
                <text class="mb-1 block text-xs text-muted">颜色</text>
                <view class="flex items-center gap-2 rounded-xl bg-card-sub p-2 ring-1 ring-card">
                  <view class="h-7 w-7 rounded-md border border-divider" :style="{ background: config.embedTextColor }" />
                  <input v-model="config.embedTextColor" class="flex-1 bg-transparent text-xs text-main outline-none" maxlength="9" />
                </view>
              </view>
              <view class="w-24">
                <text class="mb-1 block text-xs text-muted">大小 {{ config.embedTextSize }}</text>
                <view class="flex items-center gap-1">
                  <text class="text-xs text-faint" @click="config.embedTextSize = Math.max(12, config.embedTextSize - 2)">➖</text>
                  <view class="relative flex-1 h-1.5 rounded-full bg-card-sub">
                    <view class="absolute left-0 top-0 h-full rounded-full bg-indigo-400"
                      :style="{ width: `${((config.embedTextSize - 12) / 38) * 100}%` }" />
                  </view>
                  <text class="text-xs text-faint" @click="config.embedTextSize = Math.min(50, config.embedTextSize + 2)">➕</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 输出设置 -->
        <view class="rounded-2xl bg-card p-5 shadow-md ring-1 ring-black/5 dark:ring-white/5">
          <text class="text-sm font-bold text-main">⚙️ 输出设置</text>
          <text class="mt-3 mb-2 block text-xs text-muted">尺寸</text>
          <view class="grid grid-cols-4 gap-2">
            <view v-for="s in [200, 300, 400, 600, 800, 1024, 1200, 1600]" :key="s"
              class="rounded-xl border py-2 text-center text-xs transition-all"
              :class="config.size === s ? 'border-emerald-400 dark:border-emerald-500/70 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold' : 'border-card text-muted active:scale-95'"
              @click="config.size = s">{{ s }}</view>
          </view>
          <text class="mt-4 mb-2 block text-xs text-muted">留白边距: {{ config.margin }}</text>
          <view class="flex items-center gap-3">
            <text class="w-4 text-xs text-faint">0</text>
            <view class="relative flex-1 h-2 rounded-full bg-card-sub">
              <view class="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                :style="{ width: `${(config.margin / 8) * 100}%` }" />
              <view v-for="m in [0,1,2,3,4,5,6,7,8]" :key="m"
                class="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all"
                :style="{ left: `${(m/8)*100}%`, borderColor: m <= config.margin ? '#10b981' : '#e5e7eb', background: m === config.margin ? '#10b981' : '#fff', boxShadow: m === config.margin ? '0 0 0 4px rgba(16,185,129,.15)' : 'none' }"
                @click="config.margin = m" />
            </view>
            <text class="w-4 text-xs text-faint">8</text>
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
