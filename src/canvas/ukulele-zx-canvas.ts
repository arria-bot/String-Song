// ========================================
// canvas/ukulele-zx-canvas.ts
// 尤克里里静态字弦绘制
//
// 负责：
// 1. 读取 ukulele.ts 中的琴弦坐标和歌词文本
// 2. 将文字沿琴弦从 start → end 方向排列
// 3. 正确处理 Hawaiian Unicode 字符（ʻ 等）
// 4. 根据实际字符宽度进行排版，避免重叠
//
// 使用方式：
//   import { mountUkuleleStringCanvas } from './canvas/ukulele-zx-canvas'
//   mountUkuleleStringCanvas(instrument)   // instrument.stringConfig 必须存在
// ========================================

import type { Instrument, StringLine } from '../types'

// ========================================
// 类型定义
// ========================================

export type Glyph = {
  character: string
  x: number
  y: number
  angle: number
  fontSize: number
}

export type StringGroup = {
  line: StringLine
  glyphs: Glyph[]
}

type CanvasState = {
  canvas: HTMLCanvasElement
  image: HTMLImageElement
  container: HTMLElement
  instrument: Instrument
  groups: StringGroup[]
  scaleX: number
  scaleY: number
}

// ========================================
// 模块状态
// ========================================

let current: CanvasState | null = null
let resizeListening = false

// ========================================
// 文字排版参数（尤克里里专用）
// ========================================

const TEXT_COLOR = 'rgba(255, 248, 220, 0.92)'

const FONT_FAMILY = '"Noto Sans", "Helvetica Neue", Arial, sans-serif'

const TYPOGRAPHY = {
  maxFontSize: 34,
  minFontSize: 34,

  maxCharSpacing: 14,
  minCharSpacing: 10,
}

const FONT_LOAD_TIMEOUT = 4000

let fontReady = false

// ========================================
// 对外入口：创建尤克里里字弦画布
// ========================================

export function mountUkuleleStringCanvas(instrument: Instrument): void {
  if (!instrument.stringConfig) {
    destroyCurrentCanvas()
    return
  }

  const container = document.querySelector<HTMLElement>('.instrument')
  if (!container) return

  const image = container.querySelector<HTMLImageElement>('img')
  if (!image) return

  destroyCurrentCanvas()

  const canvas = document.createElement('canvas')
  canvas.className = 'string-canvas ukulele-string-canvas'
  container.append(canvas)

  const state: CanvasState = {
    canvas,
    image,
    container,
    instrument,
    groups: [],
    scaleX: 1,
    scaleY: 1,
  }

  current = state

  const imageReady =
    image.naturalWidth === 0
      ? new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), { once: true })
        })
      : Promise.resolve()

  Promise.all([imageReady, ensureFontLoaded()]).then(() => {
    if (current === state) {
      draw()
    }
  })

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
  current.canvas.remove()
  current = null
}

// ========================================
// 重绘全部琴弦
// ========================================

function renderGroups(): void {
  if (!current) return

  const state = current
  const ctx = state.canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, state.canvas.width, state.canvas.height)

  state.groups.forEach((group) => {
    drawGlyphs(ctx, group.glyphs, state.scaleX, state.scaleY)
  })
}

// ========================================
// 确保字体加载完成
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
  const { canvas, image, container, instrument } = state

  if (image.naturalWidth === 0 || image.naturalHeight === 0) {
    return
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const imageRect = image.getBoundingClientRect()
  const containerRect = container.getBoundingClientRect()

  if (imageRect.width === 0 || imageRect.height === 0) {
    return
  }

  canvas.style.left = `${imageRect.left - containerRect.left}px`
  canvas.style.top = `${imageRect.top - containerRect.top}px`
  canvas.style.width = `${imageRect.width}px`
  canvas.style.height = `${imageRect.height}px`

  const pixelRatio = window.devicePixelRatio || 1

  canvas.width = Math.round(imageRect.width * pixelRatio)
  canvas.height = Math.round(imageRect.height * pixelRatio)

  const strings = instrument.stringConfig?.strings
  const text = instrument.stringConfig?.text

  if (!strings || strings.length === 0 || !text) {
    state.groups = []
    return
  }

  state.scaleX = canvas.width / image.naturalWidth
  state.scaleY = canvas.height / image.naturalHeight

  state.groups = getUkuleleLayout(strings, text)

  renderGroups()
}

// ========================================
// 生成全部琴弦的字符排版数据
// ========================================

export function getUkuleleLayout(
  strings: StringLine[],
  text: string,
): StringGroup[] {
  const groups: StringGroup[] = []

  // Unicode 安全：将文本拆分为独立字符
  const chars = Array.from(text)

  // 尤克里里的弦近似垂直，按 start.x 从左到右排序
  const orderedStrings = [...strings].sort(
    (a, b) => a.start.x - b.start.x,
  )

  let charIndex = 0

  for (const line of orderedStrings) {
    const result = TextAlongString(
      line,
      chars,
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

function TextAlongString(
  line: StringLine,
  chars: string[],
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

  if (length < 1 || chars.length === 0) {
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

  const maxCount = chars.length * 2

  while (glyphs.length < maxCount) {
    const charIndex = (startIndex + glyphs.length) % chars.length
    const character = chars[charIndex]

    let position = cursor / length

    let fontSize = lerp(maxFontSize, minFontSize, position)

    let measureCtx = getMeasureContext(fontSize)

    if (!measureCtx) break

    let width = measureCtx.measureText(character).width

    let center = cursor + width / 2

    position = center / length

    fontSize = lerp(maxFontSize, minFontSize, position)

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