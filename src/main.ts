
// ========================================
// main.ts
// 前端程序的入口和协调中心
//
// 主要工作:
// 维护 currentIndex
// 定义 render()
// 接收交互模块交来的索引
// 更新状态、重新渲染
// ========================================

import './style.css'
import { instruments } from './data/instruments'

// 引入古琴静态字弦绘制功能
import { mountStringCanvas } from './canvas/guqin-zx-canvas'
import { mountUkuleleStringCanvas } from './canvas/ukulele-zx-canvas'
import { mountBassStringCanvas } from './canvas/bass-zx-canvas'
import { mountHarpStringCanvas } from './canvas/harp-zx-canvas'
import { mountKrarStringCanvas } from './canvas/krar-zx-canvas'

// 引入导航点击监听功能
import { setupNavigationHandler } from './interaction/navigation-handler'

// ========================================
// 当前状态
// ========================================

// 0 代表第一种乐器：古琴
let currentIndex = 0

// ========================================
// 页面容器
// ========================================

const app = document.querySelector<HTMLDivElement>('#app')!

// ========================================
// 一、生成页面
// ========================================

function render() {
  const instrument = instruments[currentIndex]

  app.innerHTML = `
    <main>
      <section class="introduction">
        <p>${instrument.description}</p>
      </section>

      <section class="instrument">
        <img
          src="${instrument.image}"
          alt="${instrument.name}"
          class="${instrument.id}"
        >
      </section>

      <section class="instrument-name">
        <h1>${instrument.name}</h1>
        <p>${instrument.englishName}</p>
      </section>

      <nav class="navigation">
        ${instruments.map((item, index) => `
          <button
            data-index="${index}"
            ${index === currentIndex ? 'disabled' : ''}
          >
            ${item.name}
          </button>
        `).join('')}
      </nav>
    </main>
  `

  // ========================================
  // 二、清理上一种乐器的 Canvas
  // ========================================

  const oldCanvases = app.querySelectorAll(
    '.instrument canvas.string-canvas',
  )

  oldCanvases.forEach((canvas) => canvas.remove())

  // ========================================
  // 三、根据当前乐器选择绘制模块
  // ========================================

  if (instrument.id === 'guqin') {
    mountStringCanvas(instrument)
  } else if (instrument.id === 'ukulele') {
    mountUkuleleStringCanvas(instrument)
  } else if (instrument.id === 'bass') {
    mountBassStringCanvas(instrument)
  } else if (instrument.id === 'harp') {
    mountHarpStringCanvas(instrument)
  } else if (instrument.id === 'krar') {
    mountKrarStringCanvas(instrument)
  }

  // 其他乐器暂时不绘制字弦
}

// ========================================
// 四、接收用户选择
// ========================================

// 将导航事件交给 navigation-handler.ts 处理
setupNavigationHandler(app, (index) => {
  // 更新当前乐器索引
  currentIndex = index

  // 根据新的乐器状态重新生成页面
  render()
})

// ========================================
// 五、首次渲染
// ========================================

render()
