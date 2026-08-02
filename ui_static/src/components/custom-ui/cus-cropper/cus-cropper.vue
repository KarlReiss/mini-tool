<!-- #ifdef APP-VUE -->
<script module="cropper" lang="renderjs">
import cropper from './cus-cropper.render.js'
// vue3 app renderjs中条件编译无效
cropper.setPlatform('APP')
export default { mixins: [cropper] }
</script>

<!-- #endif -->
<!-- #ifdef H5 -->
<script module="cropper" lang="renderjs">
import cropper from './cus-cropper.render.js';
export default { mixins: [ cropper ] }
</script>
<!-- #endif -->

<!-- #ifdef MP-WEIXIN || MP-QQ -->
<script module="cropper" lang="wxs" src="./cus-cropper.wxs"></script>
<!-- #endif -->

<script lang="ts" setup>
import { ref, reactive, computed, watch } from 'vue'

// ============ 常量 ============
/** 裁剪区域最大宽高所占屏幕宽度百分比 */
const AREA_SIZE = 110
/** 图片默认宽高 */
const IMG_SIZE = 300

// ============ 类型声明 ============
declare const uni: any

// ============ 组件配置 ============
// #ifdef MP-WEIXIN
defineOptions({
	styleIsolation: 'isolated'
})
// #endif

// ============ Props ============
const props = defineProps({
	/** 图片资源地址 */
	src: { type: String, default: '' },
	/** 裁剪宽度 */
	width: { type: Number, default: IMG_SIZE },
	/** 裁剪高度 */
	height: { type: Number, default: IMG_SIZE },
	/** 是否绘制裁剪区域边框 */
	showBorder: { type: Boolean, default: true },
	/** 是否绘制裁剪区域网格参考线 */
	showGrid: { type: Boolean, default: true },
	/** 是否展示四个支持伸缩的角 */
	showAngle: { type: Boolean, default: true },
	/** 裁剪区域最小缩放倍数 */
	areaScale: { type: Number, default: 0.3 },
	/** 图片最小缩放倍数 */
	minScale: { type: Number, default: 1 },
	/** 图片最大缩放倍数 */
	maxScale: { type: Number, default: 5 },
	/** 检查图片位置是否超出裁剪边界 */
	checkRange: { type: Boolean, default: true },
	/** 生成图片背景色 */
	backgroundColor: { type: String },
	/** 是否有回弹效果 */
	bounce: { type: Boolean, default: true },
	/** 是否支持翻转 */
	rotatable: { type: Boolean, default: true },
	/** 是否支持逆向翻转 */
	reverseRotatable: { type: Boolean, default: false },
	/** 是否支持从本地选择素材 */
	choosable: { type: Boolean, default: true },
	/** 是否开启硬件加速 */
	gpu: { type: Boolean, default: false },
	/** 四个角尺寸，单位px */
	angleSize: { type: Number, default: 20 },
	/** 四个角边框宽度，单位px */
	angleBorderWidth: { type: Number, default: 2 },
	zIndex: { type: [Number, String] },
	/** 裁剪图片圆角半径，单位px */
	radius: { type: Number, default: 0 },
	/** 生成文件的类型 */
	fileType: { type: String, default: 'png' },
	/** 图片从绘制到生成所需时间，单位ms */
	delay: { type: Number, default: 1000 },
	// #ifdef H5
	/** 页面是否是原生标题栏 */
	navigation: { type: Boolean, default: true }
	// #endif
})

// ============ Emits ============
const emit = defineEmits(['crop', 'close'])

// ============ 模板 ref ============
const paging = ref<any>(null)

// ============ 响应式数据 ============
const dataList = ref<any[]>([])

const maskList = [
	{ id: 'crop-mask-block-1' },
	{ id: 'crop-mask-block-2' },
	{ id: 'crop-mask-block-3' },
	{ id: 'crop-mask-block-4' }
]
const gridList = [
	{ id: 'crop-grid-1' },
	{ id: 'crop-grid-2' },
	{ id: 'crop-grid-3' },
	{ id: 'crop-grid-4' }
]
const angleList = [
	{ id: 'crop-angle-1' },
	{ id: 'crop-angle-2' },
	{ id: 'crop-angle-3' },
	{ id: 'crop-angle-4' }
]

/** 本地缓存的图片路径 */
const imgSrc = ref('')
/** 图片的裁剪宽度 */
const imgWidth = ref(IMG_SIZE)
/** 图片的裁剪高度 */
const imgHeight = ref(IMG_SIZE)
/** 裁剪区域最大宽度所占屏幕宽度百分比 */
const widthPercent = ref(AREA_SIZE)
/** 裁剪区域最大高度所占屏幕宽度百分比 */
const heightPercent = ref(AREA_SIZE)
/** 裁剪区域布局信息 */
const area = reactive({
	width: 0,
	height: 0,
	left: 0,
	right: 0,
	top: 0,
	bottom: 0
})
/** 未被缩放过的图片宽 */
const oldWidth = ref(0)
/** 未被缩放过的图片高 */
const oldHeight = ref(0)
/** 系统信息 */
const sys = reactive({ ...uni.getSystemInfoSync() })
const scaleWidth = ref(0)
const scaleHeight = ref(0)
const rotate = ref(0)
const offsetX = ref(0)
const offsetY = ref(0)
const use2d = ref(false)
const canvansWidth = ref(0)
const canvansHeight = ref(0)

// ============ 计算属性 ============
const initData = computed(() => {
	return {
		timestamp: new Date().getTime(),
		area: {
			...area,
			bounce: props.bounce,
			showBorder: props.showBorder,
			showGrid: props.showGrid,
			showAngle: props.showAngle,
			angleSize: props.angleSize,
			angleBorderWidth: props.angleBorderWidth,
			minScale: props.areaScale,
			widthPercent: widthPercent.value,
			heightPercent: heightPercent.value,
			radius: props.radius,
			checkRange: props.checkRange,
			zIndex: +props.zIndex || 0
		},
		sys,
		img: {
			minScale: props.minScale,
			maxScale: props.maxScale,
			src: imgSrc.value,
			width: oldWidth.value,
			height: oldHeight.value,
			oldWidth: oldWidth.value,
			oldHeight: oldHeight.value,
			gpu: props.gpu
		}
	}
})

const imgProps = computed(() => ({
	width: props.width,
	height: props.height,
	src: props.src
}))

// ============ 侦听器 ============
watch(
	imgProps,
	(val, oldVal) => {
		imgWidth.value = Number(val.width) || IMG_SIZE
		imgHeight.value = Number(val.height) || IMG_SIZE

		let use2dFlag = true
		// #ifndef MP-WEIXIN
		use2dFlag = false
		// #endif
		if (use2dFlag && (imgWidth.value > 1365 || imgHeight.value > 1365)) {
			use2dFlag = false
		}

		let cw = imgWidth.value
		let ch = imgHeight.value
		const size = Math.max(cw, ch)
		let scalc = 1
		if (size > 1365) {
			scalc = 1365 / size
		}
		canvansWidth.value = cw * scalc
		canvansHeight.value = ch * scalc
		use2d.value = use2dFlag

		initArea()
		const src = val.src || imgSrc.value
		if (src) {
			initImage(src, oldVal === undefined)
		}
	},
	{ immediate: true }
)

// ============ 方法 ============
function queryList(pageNo: number, pageSize: number) {
	paging.value?.endRefresh()
	uni.hideLoading()
}

/** 提供给wxs调用，用来接收图片变更数据 */
function dataChange(e: any) {
	scaleWidth.value = e.width
	scaleHeight.value = e.height
	rotate.value = e.rotate
	offsetX.value = e.x
	offsetY.value = e.y
}

/** 初始化裁剪区域布局信息 */
function initArea() {
	// 底部操作栏高度 = 底部底部操作栏内容高度 + 设备底部安全区域高度
	; (sys as any).offsetBottom = uni.upx2px(100) + (sys as any).safeAreaInsets.bottom
		// #ifndef H5
		; (sys as any).windowTop = 0
		; (sys as any).navigation = true
		// #endif
		// #ifdef H5
		// h5平台的窗口高度是包含标题栏的
		; (sys as any).windowTop = (sys as any).windowTop || 44
		; (sys as any).navigation = props.navigation
	// #endif

	let wp = widthPercent.value
	let hp = heightPercent.value
	if (imgWidth.value > imgHeight.value) {
		hp = (hp * imgHeight.value) / imgWidth.value
	} else if (imgWidth.value < imgHeight.value) {
		wp = (wp * imgWidth.value) / imgHeight.value
	}

	const windowWidth = (sys as any).windowWidth
	const windowHeight = (sys as any).windowHeight
	const size =
		windowWidth > windowHeight ? windowHeight : windowWidth
	const w = (size * wp) / 100
	const h = (size * hp) / 100

	area.width = w
	area.height = h
	area.left = (windowWidth - w) / 2
	area.right = area.left + w
	area.top =
		(windowHeight + (sys as any).windowTop - (sys as any).offsetBottom - h) / 2
	area.bottom =
		windowHeight + (sys as any).windowTop - (sys as any).offsetBottom - area.top

	scaleWidth.value = w
	scaleHeight.value = h
}

/** 从本地选取图片 */
function chooseImage(options?: any) {
	// #ifdef MP-WEIXIN || MP-JD
	if (uni.chooseMedia) {
		uni.chooseMedia({
			...options,
			count: 1,
			mediaType: ['image'],
			success: (res: any) => {
				resetData()
				initImage(res.tempFiles[0].tempFilePath)
			}
		})
		return
	}
	// #endif
	uni.chooseImage({
		...options,
		count: 1,
		success: (res: any) => {
			resetData()
			initImage(res.tempFiles[0].path)
		}
	})
}

/** 重置数据 */
function resetData() {
	imgSrc.value = ''
	rotate.value = 0
	offsetX.value = 0
	offsetY.value = 0
	initArea()
}

/**
 * 初始化图片信息
 * @param url 图片链接
 */
function initImage(url: string, isFirst?: boolean) {
	uni.getImageInfo({
		src: url,
		success: async (res: any) => {
			if (isFirst && props.src === url)
				await new Promise((resolve) => setTimeout(resolve, 50))

			imgSrc.value = res.path
			let scale = res.width / res.height
			let areaScale = area.width / area.height

			if (scale > 1) {
				// 横向图片
				if (scale >= areaScale) {
					scaleWidth.value =
						(scaleHeight.value / res.height) *
						scaleWidth.value *
						(res.width / scaleWidth.value)
				} else {
					scaleHeight.value = (res.height * scaleWidth.value) / res.width
				}
			} else {
				// 纵向图片
				if (scale <= areaScale) {
					scaleHeight.value =
						(scaleWidth.value / res.width) *
						scaleHeight.value /
						(scaleHeight.value / res.height)
				} else {
					scaleWidth.value = (res.width * scaleHeight.value) / res.height
				}
			}

			oldWidth.value = scaleWidth.value
			oldHeight.value = scaleHeight.value
		},
		fail: (err: any) => {
			console.error(err.errMsg || err)
		}
	})
}

/**
 * 剪切图片圆角
 */
function drawClipImage(
	ctx: any,
	radius: number,
	scale: number,
	drawImage: (clipped: boolean) => void
) {
	if (radius > 0) {
		ctx.save()
		ctx.beginPath()
		const w = canvansWidth.value
		const h = canvansHeight.value
		if (w === h && radius >= w / 2) {
			// 圆形
			ctx.arc(w / 2, h / 2, w / 2, 0, 2 * Math.PI)
		} else {
			// 圆角矩形
			if (w !== h) {
				radius = Math.min(w / 2, h / 2, radius)
			}
			ctx.moveTo(radius, 0)
			ctx.arcTo(w, 0, w, h, radius)
			ctx.arcTo(w, h, 0, h, radius)
			ctx.arcTo(0, h, 0, 0, radius)
			ctx.arcTo(0, 0, w, 0, radius)
			ctx.closePath()
		}
		ctx.clip()
		drawImage && drawImage(true)
		ctx.restore()
	} else {
		drawImage && drawImage(false)
	}
}

/**
 * 旋转图片
 */
function drawRotateImage(ctx: any, rotate: number, scale: number) {
	if (rotate !== 0) {
		const x = (scaleWidth.value * scale) / 2
		const y = (scaleHeight.value * scale) / 2
		ctx.translate(x, y)
		ctx.rotate((rotate * Math.PI) / 180)
		ctx.translate(-x, -y)
	}
}

function drawImage(ctx: any, image: any, callback?: () => void) {
	const scale = canvansWidth.value / area.width
	if (props.backgroundColor) {
		if (ctx.setFillStyle) ctx.setFillStyle(props.backgroundColor)
		else ctx.fillStyle = props.backgroundColor
		ctx.fillRect(0, 0, canvansWidth.value, canvansHeight.value)
	}
	drawClipImage(ctx, props.radius, scale, () => {
		drawRotateImage(ctx, rotate.value, scale)
		const r = rotate.value / 90
		ctx.drawImage(
			image,
			[
				offsetX.value - area.left,
				offsetY.value - area.top,
				-(offsetX.value - area.left),
				-(offsetY.value - area.top)
			][r] * scale,
			[
				offsetY.value - area.top,
				-(offsetX.value - area.left),
				-(offsetY.value - area.top),
				offsetX.value - area.left
			][r] * scale,
			scaleWidth.value * scale,
			scaleHeight.value * scale
		)
	})
	if (callback) {
		callback()
	}
}

/**
 * 绘图（2D 上下文）
 */
function draw2DImage(
	canvas: any,
	ctx: any,
	src: string,
	callback?: () => void
) {
	if (canvas) {
		const image = canvas.createImage()
		image.onload = () => {
			drawImage(ctx, image)
			callback && setTimeout(callback, props.delay)
		}
		image.onerror = (err: any) => {
			console.error(err)
			uni.hideLoading()
		}
		image.src = src
	} else {
		drawImage(ctx, src)
		setTimeout(() => {
			ctx.draw(false, callback)
		}, 200)
	}
}

/**
 * 画布转图片到本地缓存
 */
function canvasToTempFilePath(canvas: any, canvasId?: string) {
	uni.canvasToTempFilePath(
		{
			canvas,
			canvasId,
			x: 0,
			y: 0,
			width: canvansWidth.value,
			height: canvansHeight.value,
			destWidth: imgWidth.value,
			destHeight: imgHeight.value,
			fileType: props.fileType,
			success: (res: any) => {
				handleImage(res.tempFilePath)
			},
			fail: (err: any) => {
				uni.hideLoading()
				uni.showToast({ title: '裁剪失败，生成图片异常！', icon: 'none' })
			}
		},
		// @ts-ignore 兼容旧版 uni-app
		undefined
	)
}

function onCloseCrop() {
	resetData()
	emit('close')
}

/** 确认裁剪 */
function cropClick() {
	uni.showLoading({ title: '裁剪中...', mask: true })
	if (!use2d.value) {
		const ctx = uni.createCanvasContext('imgCanvas')
		ctx.clearRect(0, 0, canvansWidth.value, canvansHeight.value)
		draw2DImage(null, ctx, imgSrc.value, () => {
			canvasToTempFilePath(null, 'imgCanvas')
		})
		uni.hideLoading()
		return
	}
	// #ifdef MP-WEIXIN
	const query = uni.createSelectorQuery().in(getCurrentInstance())
	query
		.select('#imgCanvas')
		.fields({ node: true, size: true })
		.exec((res: any) => {
			const canvas = res[0].node
			const dpr = uni.getSystemInfoSync().pixelRatio
			canvas.width = res[0].width * dpr
			canvas.height = res[0].height * dpr
			const ctx = canvas.getContext('2d')
			ctx.scale(dpr, dpr)
			ctx.clearRect(0, 0, canvansWidth.value, canvansHeight.value)
			draw2DImage(canvas, ctx, imgSrc.value, () => {
				canvasToTempFilePath(canvas)
			})
		})
	// #endif
	uni.hideLoading()
}

function handleImage(tempFilePath: string) {
	uni.hideLoading()
	emit('crop', { tempFilePath })
}

// 获取当前组件实例（小程序用）
function getCurrentInstance() {
	// #ifdef MP-WEIXIN
	return (uni as any).$scope?.$vm || null
	// #endif
	// #ifndef MP-WEIXIN
	return null
	// #endif
}

// ============ 暴露给父组件的方法 ============
defineExpose({
	chooseImage,
	cropClick,
	resetData,
	queryList,
	dataChange
})
</script>

<template>
  <z-paging
    ref="zPagingRef" class="page" paging-class="bg-[#F7F8FA]" :fixed="true" :auto="false"
	:refresher-enabled="false" :auto-show-back-to-top="true" :auto-scroll-to-top-when-reload="false"
    :loading-more-enabled="false" :show-refresher-when-reload="false" hide-empty-view
  >
    <template #top>
		<wd-navbar safe-area-inset-top title="图文识别" left-arrow @click-left="onCloseCrop" />
    </template>
    <view class="image-cropper" :style="{ zIndex }" @wheel="cropper.mousewheel">
      <canvas
        v-if="use2d" id="imgCanvas" type="2d" class="img-canvas"
        :style="{ width: `${canvansWidth}px`, height: `${canvansHeight}px` }"
      />
      <canvas
        v-else id="imgCanvas" canvas-id="imgCanvas" class="img-canvas"
        :style="{ width: `${canvansWidth}px`, height: `${canvansHeight}px` }"
      />
      <view
        id="pic-preview" class="pic-preview" :change:init="cropper.initObserver" :init="initData"
        @touchstart="cropper.touchstart" @touchmove="cropper.touchmove" @touchend="cropper.touchend"
      >
        <image
          v-if="imgSrc" id="crop-image" class="crop-image" :style="cropper.imageStyles" :src="imgSrc"
          webp
        />
        <view
          v-for="(item, index) in maskList" :id="item.id" :key="item.id" class="crop-mask-block"
          :style="cropper.maskStylesList[index]"
        />
        <view v-if="showBorder" id="crop-border" class="crop-border" :style="cropper.borderStyles" />
        <view v-if="radius > 0" id="crop-circle-box" class="crop-circle-box" :style="cropper.circleBoxStyles">
          <view id="crop-circle" class="crop-circle" :style="cropper.circleStyles" />
        </view>
        <block v-if="showGrid">
          <view
            v-for="(item, index) in gridList" :id="item.id" :key="item.id" class="crop-grid"
            :style="cropper.gridStylesList[index]"
          />
        </block>
        <block v-if="showAngle">
          <view
            v-for="(item, index) in angleList" :id="item.id" :key="item.id" class="crop-angle"
            :style="cropper.angleStylesList[index]"
          >
            <view :style="[{ width: `${angleSize}px`, height: `${angleSize}px` }]" />
          </view>
        </block>
      </view>
      <slot />
    </view>
    <!-- <view slot="bottom" style="z-index: 999;"class="fixed-bottom safe-area-inset-bottom pubTopLine" :style="{ zIndex: initData.area.zIndex + 9999 }"> -->
    <template #bottom>
      <view style="z-index: 999;" class="fixed-bottom safe-area-inset-bottom">
        <view v-if="(rotatable || reverseRotatable) && !!imgSrc" class="action-bar pubTopLine">
          <view v-if="reverseRotatable" class="rotate-icon" @click="cropper.rotateImage270" />
          <view v-if="rotatable" class="rotate-icon is-reverse" @click="cropper.rotateImage90" />
        </view>
        <!-- <view v-if="!choosable" class="choose-btn" @click="cropClick">确定</view> -->
        <view class="cus-action">
          <wd-icon name="close" color="#fff" size="45rpx" @click="onCloseCrop" />
          <wd-icon name="check" color="#fff" size="45rpx" @click="cropClick" />
        </view>
        <!-- <block v-else-if="!!imgSrc">
			<view class="rechoose" @click="chooseImage">重选</view>
			<button class="button" size="mini" @click="cropClick">确定</button>
		</block>
		<view v-else class="choose-btn" @click="chooseImage">选择图片</view> -->
      </view>
    </template>
  </z-paging>
</template>

<style lang="scss" scoped>
.image-cropper {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #cfe2fd;

  .img-canvas {
    position: absolute !important;
    transform: translateX(-100%);
  }

  .pic-preview {
    width: 100%;
    flex: 1;
    position: relative;

    .crop-mask-block {
      background-color: rgba(0, 0, 0, 0.9);
      z-index: 2;
      position: fixed;
      box-sizing: border-box;
      pointer-events: none;
    }

    .crop-circle-box {
      position: fixed;
      box-sizing: border-box;
      z-index: 2;
      pointer-events: none;
      overflow: hidden;

      .crop-circle {
        width: 100%;
        height: 100%;
      }
    }

    .crop-image {
      padding: 0 !important;
      margin: 0 !important;
      border-radius: 0 !important;
      display: block !important;
      backface-visibility: hidden;
    }

    .crop-border {
      position: fixed;
      border: 1px solid #0d70f3;
      box-sizing: border-box;
      z-index: 3;
      pointer-events: none;
    }

    .crop-grid {
      position: fixed;
      z-index: 3;
      border-style: dashed;
      border-color: #0d70f3;
      pointer-events: none;
      opacity: 0.5;
    }

    .crop-angle {
      position: fixed;
      z-index: 3;
      border-style: solid;
      border-color: #0d70f3;
      pointer-events: none;
    }
  }
}

.fixed-bottom {
  // position: fixed;
  // left: 0;
  // right: 0;
  // bottom: 0;
  // z-index: 99;
  display: flex;
  flex-direction: row;
  background-color: $uni-bg-color-mask;

  .action-bar {
    position: absolute;
    top: -90rpx;
    left: 10rpx;
    display: flex;

    .rotate-icon {
      background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAAAXNSR0IArs4c6QAABCFJREFUaEPtml3IpVMUx3//ko/ChTIyiGFSMyhllI8bc4F85yuNC2FCqLmQC1+FZORiEkUMNW7UjKjJULgxV+NzSkxDhEkZgwsyigv119J63p7zvOc8z37OmXdOb51dz82711r7/99r7bXXXucVi3xokeNnRqCvB20fDmwAlgK/5bcD+FTSr33tHXQP2H4MeHQE0A+B5yRtLiUyDQJrgVc6AAaBpyV93kXkoBMIQLbfBS5NcK8BRwDXNcD+AdwnaVMbiWkRCPBBohpxHuK7M7865sclRdgNHVMhkF6IMIpwirFEUhzo8M7lwIvASTXEqyVtH8ZgagQSbOzsDknv18HZXpHn5IL8+94IOUm7miSmSqAttjPdbgGuTrnNktYsGgLpoYuAD2qg1zRTbG8P2D4SOC6/Q7vSHPALsE/S7wWy80RsPw/ckxMfSTq/LtRJwPbxwF3ASiCUTxwHCPAnEBfVF8AWSTtL7Ng+LfWOTfmlkn6udFsJ5K15R6a4kvX6yGyUFBvTOWzHXXFzCt4g6c1OArYj9iIGh43YgR+BvztXh1PSa4cMkd0jaVmXDduPAE+k3HpJD7cSGFKvfAc8FQUX8IOk/V2L1udtB/hTgdOBW4Aba/M7Ja1qs2f7euCNlHlZUlx4/495IWQ7Jl+qGbxX0gt9AHfJ2o6zFBVoNVrDKe+F3Sm8VdK1bQQ+A85JgXckXdkFaJx527cC9TpnVdvBtl3h2iapuhsGPdBw1b9xnUvaNw7AEh3bnwDnpuwGSfeP0rN9NvAMELXRXFkxEEK2nwQeSiOtRVQJwC4Z29cAW1Nuu6TVXTrN+SaBt4ErUug2Sa/2NdhH3vZy4NvU2S/p6D768w5xI3WOrAD7LtISFpGdIhVXKfaYvjd20wP13L9M0p4DBbaFRKToSLExVkr6qs+aIwlI6iwz+izUQqC+ab29PiMwqRcmPXczD8w8MFj1zg7xXEqbpdHCw7FgWSjafZL+KcQxtpjteCeflwYulFR/J3TabSslVkj6utPChAK2f6q9uZdLitKieLQRuExSvX9ZbLRUMFs09efpUZL+KtUfVo1GW/umNHC3pOhRLtiwfSbwZS6wV9IJfRdreuBBYH0a2STp9r4G+8jbXgc8mzoDT8VSO00ClwDv1ZR7XyylC4ec7ejaLUmdsV6Aw7oSbwFXpdFdks7qA6pU1na0aR6owgeIR/1cx63UzjAC0YXYVjMQHlkn6ZtSo21ytuPZGKFagQ/xsXZ/3iGuFrYdjafXG0DiQMeBi47c9/GV3BO247UV38n5o0UAP6xmu7jFOGxjRr66On5NPBDOCBsDTapxjHY1dyOcolNXnYlx1himE53p2PmNkxosevfavhg4Izt2k7TXPwZ2S6p6QZPin/2rwcQ7OKmBohCadJGF1P8PG6aaQBKVX/8AAAAASUVORK5CYII=');
      background-size: 60% 60%;
      background-repeat: no-repeat;
      background-position: center;
      width: 80rpx;
      height: 80rpx;

      &.is-reverse {
        transform: rotateY(180deg);
      }
    }
  }

  .cus-action {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 100rpx;
    padding: 15rpx 24rpx;
    background-color: rgba(0, 0, 0, 0.4);
    z-index: inherit;
    position: relative;

    &::after {
      position: absolute;
      content: '';
      left: 0;
      bottom: 0;
      background: #eaeaea;
      width: 100%;
      height: 1px;
      -webkit-transform: scaleY(0.5);
      -webkit-transform-origin: 0 bottom;
    }

    u-icon {
      padding: 15rpx;
    }
  }

  .rechoose {
    color: $uni-color-primary;
    padding: 0 $uni-spacing-row-lg;
    line-height: 100rpx;
  }

  .choose-btn {
    color: $uni-color-primary;
    text-align: center;
    line-height: 100rpx;
    flex: 1;
  }

  .button {
    margin: auto $uni-spacing-row-lg auto auto;
    background-color: $uni-color-primary;
    color: #fff;
  }
}

.safe-area-inset-bottom {
  padding-bottom: 0;
  padding-bottom: constant(safe-area-inset-bottom); // 兼容 IOS<11.2
  padding-bottom: env(safe-area-inset-bottom); // 兼容 IOS>=11.2
}
</style>
