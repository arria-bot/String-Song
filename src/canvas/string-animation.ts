
import type { StringLine } from '../types'
import type { Glyph } from './string-canvas'

// ========================================
// 动画参数
// 单位：原图像素
// ========================================

export type VibrationOptions = {
  // 最大振动幅度
  amplitude?: number

  // 每秒振动次数
  frequency?: number

  // 振动衰减速度
  damping?: number

  // 动画持续时间（毫秒）
  duration?: number

  // 拨动位置，0 表示琴头，1 表示琴尾
  pluckPosition?: number
}

const DEFAULT_OPTIONS: Required<VibrationOptions> = {
  amplitude: 24,
  frequency: 5,
  damping: 3,
  duration: 1600,
  pluckPosition: 0.5,
}

// ========================================
// 对外入口
// ========================================

export function startStringVibration(
  glyphs: readonly Glyph[],
  line: StringLine,
  onFrame: (animatedGlyphs: Glyph[]) => void,
  options: VibrationOptions = {},
): () => void {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  }

  // ========================================
  // 第一步：计算琴弦的方向
  // ========================================

  const dx = line.end.x - line.start.x
  const dy = line.end.y - line.start.y

  const length = Math.hypot(dx, dy)

  if (length < 1 || glyphs.length === 0) {
    return () => {}
  }

  // 琴弦方向的单位向量
  const unitX = dx / length
  const unitY = dy / length

  // 琴弦垂直方向的单位向量
  const normalX = -unitY
  const normalY = unitX

  // 限制拨动位置在琴弦范围内
  const pluckPosition = Math.max(
    0.01,
    Math.min(0.99, settings.pluckPosition),
  )

  // ========================================
  // 第二步：保存动画开始时间
  // ========================================

  const startTime = performance.now()

  let animationId = 0
  let cancelled = false

  // ========================================
  // 第三步：逐帧计算振动
  // ========================================

  function animate(now: number): void {
    if (cancelled) return

    const elapsed = now - startTime
    const elapsedSeconds = elapsed / 1000

    // 动画进度
    const progress = Math.min(
      elapsed / settings.duration,
      1,
    )

    // 振幅随时间指数衰减
    const decay = Math.exp(
      -settings.damping * elapsedSeconds,
    )

    // 当前时刻的振动相位
    const phase =
      2 * Math.PI * settings.frequency * elapsedSeconds

    // ========================================
    // 计算每个字符的新位置
    // ========================================

    const animatedGlyphs = glyphs.map((glyph) => {
      // 计算字符在琴弦上的相对位置
      const relativeX = glyph.x - line.start.x
      const relativeY = glyph.y - line.start.y

      const distance =
        relativeX * unitX +
        relativeY * unitY

      const position = Math.max(
        0,
        Math.min(1, distance / length),
      )

      // 根据拨动位置计算初始振动形状。
      // 拨动位置振幅最大，琴弦两端振幅为零。
      const shape =
        position <= pluckPosition
          ? position / pluckPosition
          : (1 - position) / (1 - pluckPosition)

      // 计算当前字符的振动幅度
      const displacement =
        settings.amplitude *
        shape *
        Math.sin(phase) *
        decay

      // 沿琴弦的垂直方向移动字符
      return {
        ...glyph,
        x: glyph.x + normalX * displacement,
        y: glyph.y + normalY * displacement,
      }
    })

    // 将当前帧的字符位置交给绘制模块
    onFrame(animatedGlyphs)

    // ========================================
    // 判断动画是否结束
    // ========================================

    if (progress >= 1) {
      // 恢复所有字符的原始位置
      onFrame([...glyphs])
      return
    }

    // 请求下一帧
    animationId = requestAnimationFrame(animate)
  }

  // 启动动画
  animationId = requestAnimationFrame(animate)

  // ========================================
  // 返回取消函数
  // ========================================

  return () => {
    cancelled = true
    cancelAnimationFrame(animationId)

    // 取消时恢复原始位置
    onFrame([...glyphs])
  }
}
