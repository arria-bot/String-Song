
import type { Instrument, StringLine } from '../types'
import {
  startStringVibration,
  type VibrationOptions,
} from './string-animation'

// ========================================
// 字符排版数据
// ========================================

export type Glyph = {
  character: string
  x: number
  y: number
  angle: number
  fontSize: number
}

// 一根琴弦及其对应的字符
export type StringGroup = {
  line: StringLine
  glyphs: Glyph[]
}

// ========================================
// 当前画布状态
// ========================================

type CanvasState = {
  canvas: HTMLCanvasElement
  image: HTMLImageElement
  container: HTMLElement
  instrument: Instrument

  // 所有琴弦的排版数据
  groups: StringGroup[]

  // 当前画布的坐标缩放比例
  scaleX: number
  scaleY: number

  // 当前正在运行的动画取消函数
  cancelAnimations: Map<number, () => void>
}

let current: CanvasState | null = null

let resizeListening = false

// ========================================
// 文字排版参数
// 单位：原图像素
// ========================================

const TEXT_COLOR = 'rgba(255, 228, 184, 0.95)'

const FONT_FAMILY = '"Source Han Serif SC", serif'

const TYPOGRAPHY = {
  maxFontSize: 40,
  minFontSize: 18,

  maxCharSpacing: 20,
  minCharSpacing: 8,
}

const FONT_LOAD_TIMEOUT = 4000

let fontReady = false

// ========================================
// 对外入口：创建字弦画布
// ========================================

export function mountStringCanvas(instrument: Instrument): void {
  // 没有字弦配置的乐器不需要创建 canvas
  if (!instrument.stringConfig) {
    destroyCurrentCanvas()
    return
  }

  const container = document.querySelector<HTMLElement>('.instrument')
  if (!container) return

  const image = container.querySelector<HTMLImageElement>('img')
  if (!image) return

  // 移除之前的画布和动画
  destroyCurrentCanvas()

  const canvas = document.createElement('canvas')
  canvas.className = 'string-canvas'
  container.append(canvas)

  const state: CanvasState = {
    canvas,
    image,
    container,
    instrument,
    groups: [],
    scaleX: 1,
    scaleY: 1,
    cancelAnimations: new Map(),
  }

  current = state

  // 等待图片和字体加载
  const imageReady =
    image.naturalWidth === 0
      ? new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), {
            once: true,
          })
        })
      : Promise.resolve()

  Promise.all([imageReady, ensureFontLoaded()]).then(() => {
    // 防止乐器切换后，旧画布继续绘制
    if (current === state) {
      draw()
    }
  })

  // 只绑定一次 resize 监听
  if (!resizeListening) {
    window.addEventListener('resize', draw)
    resizeListening = true
  }
}

// ========================================
// 移除当前画布
// ========================================

function destroyCurrentCanvas(): void {
  if (!current) return

  // 停止所有正在运行的动画
  for (const cancel of current.cancelAnimations.values()) {
    cancel()
  }

  current.cancelAnimations.clear()

  // 移除 Canvas
  current.canvas.remove()

  current = null
}

// ========================================
// 对外入口：主动触发某根琴弦振动
// ========================================

export function vibrateString(
  index: number,
  options: VibrationOptions = {},
): void {
  if (!current) return

  const state = current
  const group = state.groups[index]

  if (!group || group.glyphs.length === 0) return

  // 如果同一根琴弦正在振动，先停止旧动画
  state.cancelAnimations.get(index)?.()
  state.cancelAnimations.delete(index)

  const cancel = startStringVibration(
    group.glyphs,
    group.line,
    (animatedGlyphs) => {
      // 乐器已经切换，不再绘制旧画布
      if (current !== state) return

      // 重绘全部琴弦
      renderGroups(index, animatedGlyphs)
    },
    options,
  )

  state.cancelAnimations.set(index, cancel)
}

// ========================================
// 重绘全部琴弦
// ========================================

function renderGroups(
  animatedIndex?: number,
  animatedGlyphs?: Glyph[],
): void {
  if (!current) return

  const state = current

  const ctx = state.canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(
    0,
    0,
    state.canvas.width,
    state.canvas.height,
  )

  state.groups.forEach((group, index) => {
    const glyphs =
      index === animatedIndex && animatedGlyphs
        ? animatedGlyphs
        : group.glyphs

    drawGlyphs(
      ctx,
      glyphs,
      state.scaleX,
      state.scaleY,
    )
  })
}

// ========================================
// 确保思源宋体加载完成
// ========================================

async function ensureFontLoaded(): Promise<void> {
  if (fontReady) return

  const loading = (async () => {
    if (!document.fonts) return

    try {
      await document.fonts.load(
        `${TYPOGRAPHY.maxFontSize}px ${FONT_FAMILY}`,
      )

      await document.fonts.ready
    } catch {
      // 加载失败时使用回退字体
    }
  })()

  await Promise.race([
    loading,
    new Promise<void>((resolve) => {
      setTimeout(resolve, FONT_LOAD_TIMEOUT)
    }),
  ])

  fontReady = true
}

// ========================================
// 离屏画布：测量文字宽度
// ========================================

let measureCanvas: HTMLCanvasElement | null = null

function getMeasureContext(
  fontSize: number,
): CanvasRenderingContext2D | null {
  if (!measureCanvas) {
    measureCanvas = document.createElement('canvas')
  }

  const ctx = measureCanvas.getContext('2d')
  if (!ctx) return null

  ctx.font = `${fontSize}px ${FONT_FAMILY}`

  return ctx
}

// ========================================
// 线性插值
// ========================================

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t
}

// ========================================
// 主绘制函数
// ========================================

function draw(): void {
  if (!current) return

  const state = current

  const {
    canvas,
    image,
    container,
    instrument,
  } = state

  if (image.naturalWidth === 0 || image.naturalHeight === 0) {
    return
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // ========================================
  // 第一步：获取图片显示尺寸
  // ========================================

  const imageRect = image.getBoundingClientRect()
  const containerRect = container.getBoundingClientRect()

  if (imageRect.width === 0 || imageRect.height === 0) {
    return
  }

  // ========================================
  // 第二步：让 Canvas 覆盖在图片上
  // ========================================

  canvas.style.left = `${imageRect.left - containerRect.left}px`
  canvas.style.top = `${imageRect.top - containerRect.top}px`
  canvas.style.width = `${imageRect.width}px`
  canvas.style.height = `${imageRect.height}px`

  // ========================================
  // 第三步：设置 Canvas 内部像素尺寸
  // ========================================

  const pixelRatio = window.devicePixelRatio || 1

  canvas.width = Math.round(imageRect.width * pixelRatio)
  canvas.height = Math.round(imageRect.height * pixelRatio)

  // ========================================
  // 第四步：获取琴弦配置和诗歌
  // ========================================

  const strings = instrument.stringConfig?.strings
  const text = instrument.stringConfig?.text

  if (!strings || strings.length === 0 || !text) {
    state.groups = []
    return
  }

  // ========================================
  // 第五步：计算原图坐标到 Canvas 的缩放比例
  // ========================================

  state.scaleX = canvas.width / image.naturalWidth
  state.scaleY = canvas.height / image.naturalHeight

  // ========================================
  // 第六步：生成每根琴弦的排版数据
  // ========================================

  state.groups = layoutStrings(strings, text)

  // ========================================
  // 第七步：绘制所有琴弦
  // ========================================

  renderGroups()
}

// ========================================
// 生成全部琴弦的字符排版数据
// ========================================

function layoutStrings(
  strings: StringLine[],
  text: string,
): StringGroup[] {
  const groups: StringGroup[] = []

  const orderedStrings = [...strings].sort(
    (a, b) => a.start.y - b.start.y,
  )

  let charIndex = 0

  for (const line of orderedStrings) {
    const result = layoutTextAlongString(
      line,
      text,
      charIndex,
      TYPOGRAPHY.maxFontSize,
      TYPOGRAPHY.minFontSize,
      TYPOGRAPHY.maxCharSpacing,
      TYPOGRAPHY.minCharSpacing,
    )

    groups.push({
      line,
      glyphs: result.glyphs,
    })

    charIndex = result.nextIndex
  }

  return groups
}

// ========================================
// 计算一根琴弦上的字符排版
// ========================================

function layoutTextAlongString(
  line: StringLine,
  text: string,
  startIndex: number,
  maxFontSize: number,
  minFontSize: number,
  maxCharSpacing: number,
  minCharSpacing: number,
): {
  glyphs: Glyph[]
  nextIndex: number
} {
  const dx = line.end.x - line.start.x
  const dy = line.end.y - line.start.y

  const length = Math.hypot(dx, dy)

  if (length < 1 || text.length === 0) {
    return {
      glyphs: [],
      nextIndex: startIndex,
    }
  }

  const angle = Math.atan2(dy, dx)

  const unitX = dx / length
  const unitY = dy / length

  const glyphs: Glyph[] = []

  let cursor = 0

  const maxCount = text.length * 2

  while (glyphs.length < maxCount) {
    const character =
      text[(startIndex + glyphs.length) % text.length]

    let position = cursor / length

    let fontSize = lerp(
      maxFontSize,
      minFontSize,
      position,
    )

    let measureCtx = getMeasureContext(fontSize)

    if (!measureCtx) break

    let width = measureCtx.measureText(character).width

    let center = cursor + width / 2

    position = center / length

    fontSize = lerp(
      maxFontSize,
      minFontSize,
      position,
    )

    measureCtx = getMeasureContext(fontSize)

    if (!measureCtx) break

    width = measureCtx.measureText(character).width

    center = cursor + width / 2

    if (center + width / 2 > length) {
      break
    }

    const x = line.start.x + unitX * center
    const y = line.start.y + unitY * center

    glyphs.push({
      character,
      x,
      y,
      angle,
      fontSize,
    })

    const charSpacing = lerp(
      maxCharSpacing,
      minCharSpacing,
      center / length,
    )

    cursor += width + charSpacing
  }

  return {
    glyphs,
    nextIndex: startIndex + glyphs.length,
  }
}

// ========================================
// 绘制字符
// ========================================

function drawGlyphs(
  ctx: CanvasRenderingContext2D,
  glyphs: readonly Glyph[],
  scaleX: number,
  scaleY: number,
): void {
  ctx.save()

  ctx.scale(scaleX, scaleY)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = TEXT_COLOR

  for (const glyph of glyphs) {
    ctx.save()

    ctx.translate(glyph.x, glyph.y)
    ctx.rotate(glyph.angle)

    ctx.font = `${glyph.fontSize}px ${FONT_FAMILY}`

    ctx.fillText(glyph.character, 0, 0)

    ctx.restore()
  }

  ctx.restore()
}
