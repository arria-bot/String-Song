
/* 加载 CSS */

import './style.css'

/* ==============================
   1. 创建页面
================================ */

const app = document.querySelector<HTMLDivElement>('#app')!

app.innerHTML = `
  <main>
    <h1>Coordinate Picker</h1>
    <p>坐标拾取器</p>
    <p>Click twice on the image to mark each string.</p>

    <section>
      <h2>Selected Strings</h2>
      <div id="coordinate-list">
        No strings selected yet.
      </div>
    </section>

    <section>
      <button id="undo-button">Undo (Ctrl + Z)</button>
      <button id="reset-button">Reset</button>
      <button id="copy-button">Copy Coordinates</button>
      <p id="status">Ready. Click on the image to select a start point.</p>
    </section>

    <div
      id="image-container"
      style="position: relative; display: inline-block;"
    >
      <img
        id="instrument-image"
        src="/images/guqin.png"
        alt="Guqin"
        style="display: block;"
      >

      <svg
        id="overlay"
        style="
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        "
      ></svg>
    </div>
  </main>
`

/* ==============================
   2. 定义数据结构
================================ */

type Point = {
  x: number
  y: number
}

type StringLine = {
  start: Point
  end: Point
}

/* 已完成的琴弦 */
let strings: StringLine[] = []

/* 当前尚未配对的起点 */
let pendingStart: Point | null = null

/* ==============================
   3. 获取 HTML 元素
================================ */

const image = app.querySelector<HTMLImageElement>(
  '#instrument-image'
)!

const overlay = app.querySelector<SVGSVGElement>(
  '#overlay'
)!

const coordinateList = app.querySelector<HTMLDivElement>(
  '#coordinate-list'
)!

const status = app.querySelector<HTMLParagraphElement>(
  '#status'
)!

const undoButton = app.querySelector<HTMLButtonElement>(
  '#undo-button'
)!

const resetButton = app.querySelector<HTMLButtonElement>(
  '#reset-button'
)!

const copyButton = app.querySelector<HTMLButtonElement>(
  '#copy-button'
)!

/* ==============================
   4. 初始化 SVG 坐标系
================================ */

function initializeOverlay() {
  overlay.setAttribute(
    'viewBox',
    `0 0 ${image.naturalWidth} ${image.naturalHeight}`
  )
}

/* ==============================
   5. 绘制红线和端点
================================ */

function renderOverlay() {
  const drawings: string[] = []

  strings.forEach((line, index) => {
    const number = index + 1

    drawings.push(`
      <line
        x1="${line.start.x}"
        y1="${line.start.y}"
        x2="${line.end.x}"
        y2="${line.end.y}"
        stroke="red"
        stroke-width="5"
      />

      <circle
        cx="${line.start.x}"
        cy="${line.start.y}"
        r="10"
        fill="red"
      />

      <circle
        cx="${line.end.x}"
        cy="${line.end.y}"
        r="10"
        fill="red"
      />

      <text
        x="${line.end.x + 15}"
        y="${line.end.y - 15}"
        fill="red"
        font-size="36"
        font-weight="bold"
      >${number}</text>
    `)
  })

  /* 如果当前已经选了起点，但还没有终点 */
  if (pendingStart !== null) {
    drawings.push(`
      <circle
        cx="${pendingStart.x}"
        cy="${pendingStart.y}"
        r="12"
        fill="red"
        stroke="white"
        stroke-width="3"
      />
    `)
  }

  overlay.innerHTML = drawings.join('')
}

/* ==============================
   6. 更新坐标列表
================================ */

function renderCoordinateList() {
  if (strings.length === 0 && pendingStart === null) {
    coordinateList.textContent = 'No strings selected yet.'
    return
  }

  let html = ''

  strings.forEach((line, index) => {
    html += `
      <div>
        <h3>String ${index + 1}</h3>
        <p>
          Start: X ${line.start.x}, Y ${line.start.y}
        </p>
        <p>
          End: X ${line.end.x}, Y ${line.end.y}
        </p>
      </div>
    `
  })

  if (pendingStart !== null) {
    html += `
      <div>
        <h3>String ${strings.length + 1} (Selecting)</h3>
        <p>
          Start: X ${pendingStart.x}, Y ${pendingStart.y}
        </p>
        <p>Waiting for end point...</p>
      </div>
    `
  }

  coordinateList.innerHTML = html
}

/* ==============================
   7. 统一更新页面
================================ */

function updateDisplay() {
  renderOverlay()
  renderCoordinateList()
}

/* ==============================
   8. 图片点击事件
================================ */

image.addEventListener('click', (event) => {
  const rect = image.getBoundingClientRect()

  /* 转换为 PNG 原始图片坐标 */
  const imageX = Math.round(
    (event.clientX - rect.left) *
    image.naturalWidth / rect.width
  )

  const imageY = Math.round(
    (event.clientY - rect.top) *
    image.naturalHeight / rect.height
  )

  const point: Point = {
    x: imageX,
    y: imageY
  }

  /* 第一次点击：记录起点 */
  if (pendingStart === null) {
    pendingStart = point

    status.textContent =
      `String ${strings.length + 1}: Start point selected. Select end point.`

  } else {
    /* 第二次点击：记录终点，完成一根琴弦 */
    const newString: StringLine = {
      start: pendingStart,
      end: point
    }

    strings.push(newString)

    pendingStart = null

    status.textContent =
      `String ${strings.length} completed. Select the next start point.`
  }

  updateDisplay()
})

/* ==============================
   9. Ctrl + Z 撤销
================================ */

function undo() {
  if (pendingStart !== null) {
    /* 如果只有起点，撤销起点 */
    pendingStart = null
    status.textContent = 'Start point undone.'

  } else if (strings.length > 0) {
    /* 如果已经完成一根弦，撤销终点，
       并恢复该弦的起点 */
    const lastString = strings.pop()!

    pendingStart = lastString.start

    status.textContent =
      'End point undone. Select a new end point.'

  } else {
    status.textContent = 'Nothing to undo.'
  }

  updateDisplay()
}

undoButton.addEventListener('click', undo)

/* 监听键盘快捷键 */
document.addEventListener('keydown', (event) => {
  if (
    event.ctrlKey &&
    event.key.toLowerCase() === 'z'
  ) {
    event.preventDefault()
    undo()
  }
})

/* ==============================
   10. Reset
================================ */

resetButton.addEventListener('click', () => {
  strings = []
  pendingStart = null

  status.textContent =
    'All points cleared. Ready to start again.'

  updateDisplay()
})

/* ==============================
   11. Copy Coordinates
================================ */

copyButton.addEventListener('click', async () => {
  if (strings.length === 0) {
    status.textContent = 'No completed strings to copy.'
    return
  }

  const result = strings.map((line, index) => ({
    string: index + 1,
    start: line.start,
    end: line.end
  }))

  const output = JSON.stringify(result, null, 2)

  try {
    await navigator.clipboard.writeText(output)

    status.textContent =
      `${strings.length} string coordinates copied!`

  } catch {
    status.textContent =
      'Copy failed. Please check browser clipboard permissions.'
  }
})

/* ==============================
   12. 图片加载完成后初始化
================================ */

if (image.complete && image.naturalWidth > 0) {
  initializeOverlay()
} else {
  image.addEventListener('load', initializeOverlay)
}

updateDisplay()
