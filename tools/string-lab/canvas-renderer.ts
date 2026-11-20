
import type {
  Glyph,
  StringGroup,
  StringLine,
} from '../../src/types'

// ========================================
// Layout Function Type
// ========================================

type LayoutFunction = (
  strings: StringLine[],
  text: string,
) => StringGroup[]

// ========================================
// Drawing Settings
// ========================================

const TEXT_COLOR = 'rgba(255, 228, 184, 0.95)'

const FONT_FAMILY = '"Source Han Serif SC", serif'

// ========================================
// Mount Canvas Renderer
// ========================================

export function mountCanvasRenderer(
  container: HTMLElement,
  image: HTMLImageElement,
  strings: StringLine[],
  text: string,
  layoutFunction: LayoutFunction,
): () => void {

  // Create Canvas
  const canvas = document.createElement('canvas')

  canvas.className = 'string-lab-canvas'

  container.append(canvas)

  const context = canvas.getContext('2d')

  if (!context) {
  canvas.remove()
  return () => {}
  }

const ctx: CanvasRenderingContext2D = context

  let destroyed = false

  // ========================================
  // Draw
  // ========================================

  function draw(): void {
    if (destroyed) return

    if (
      image.naturalWidth === 0 ||
      image.naturalHeight === 0
    ) {
      return
    }

    const imageRect = image.getBoundingClientRect()

    if (
      imageRect.width === 0 ||
      imageRect.height === 0
    ) {
      return
    }

    // Match Canvas size to the displayed image
    const pixelRatio = window.devicePixelRatio || 1

    canvas.width = Math.round(imageRect.width * pixelRatio)
    canvas.height = Math.round(imageRect.height * pixelRatio)

    canvas.style.width = `${imageRect.width}px`
    canvas.style.height = `${imageRect.height}px`

    // Convert original image coordinates
    // into Canvas coordinates
    const scaleX = canvas.width / image.naturalWidth
    const scaleY = canvas.height / image.naturalHeight

    // Generate layout data
    const groups = layoutFunction(strings, text)

    // Clear previous drawing
    ctx.setTransform(1, 0, 0, 1, 0, 0)

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height,
    )

    // Draw all text strings
    ctx.save()

    ctx.scale(scaleX, scaleY)

    for (const group of groups) {
      drawGlyphs(ctx, group.glyphs)
    }

    ctx.restore()
  }

  // ========================================
  // Image Loading
  // ========================================

  function handleImageLoad(): void {
    draw()
  }

  image.addEventListener('load', handleImageLoad)

  if (image.complete && image.naturalWidth > 0) {
    draw()
  }

  // Wait for fonts before redrawing
  document.fonts.ready.then(() => {
    if (!destroyed) {
      draw()
    }
  })

  // ========================================
  // Responsive Canvas
  // ========================================

  const resizeObserver = new ResizeObserver(() => {
    draw()
  })

  resizeObserver.observe(container)

  // ========================================
  // Cleanup
  // ========================================

  return function destroy(): void {
    destroyed = true

    image.removeEventListener('load', handleImageLoad)

    resizeObserver.disconnect()

    canvas.remove()
  }
}

// ========================================
// Draw Glyphs
// ========================================

function drawGlyphs(
  ctx: CanvasRenderingContext2D,
  glyphs: readonly Glyph[],
): void {

  ctx.save()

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
