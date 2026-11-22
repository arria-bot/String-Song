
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

// 引入静态字弦绘制功能
import { mountGuqinStringCanvas } from './canvas/guqin-zx-canvas'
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


// 页面容器
// go to find the div#app in index.html
// <HTMLDivElement>: type assertion, and #app shoule be a HTMLDivElement
// !: non-null assertion, tell TypeScript that this element is not null
const app = document.querySelector<HTMLDivElement>('#app')!



function render() {

  // 根据当前索引拿到当前乐器对象
  const instrument = instruments[currentIndex]

  // replace the innerHTML of the app container with the new instrument's details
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

  
  // clean up any existing canvases before mounting a new one
  const oldCanvases = app.querySelectorAll(
    '.instrument canvas.string-canvas',
  )
  oldCanvases.forEach((canvas) => canvas.remove())


  //  mount the new canvas
  if (instrument.id === 'guqin') {
    mountGuqinStringCanvas(instrument)
  } else if (instrument.id === 'ukulele') {
    mountUkuleleStringCanvas(instrument)
  } else if (instrument.id === 'bass') {
    mountBassStringCanvas(instrument)
  } else if (instrument.id === 'harp') {
    mountHarpStringCanvas(instrument)
  } else if (instrument.id === 'krar') {
    mountKrarStringCanvas(instrument)
  }
}

// ========================================
// 接收用户选择
// ========================================

// listen for navigation clicks and update currentIndex accordingly
setupNavigationHandler(app, (index) => {
  currentIndex = index // change the currentIndex to the new index selected by user
  render() // call render() to update the page with the new currentIndex
})



// ========================================
// 首次渲染
// ========================================

// call render() to render the page for the first time
// when no user interaction has happened yet
render()
