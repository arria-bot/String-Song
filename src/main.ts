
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

// main.ts 从 string-canvas.ts 引入一个叫 mountStringCanvas 的函数
// 所以，main.ts 获得了调用这个函数的能力
import {
  mountStringCanvas,
  vibrateString,
} from './canvas/string-canvas'

// main.ts 从 navigation-handler.ts 引入导航点击的监听功能
// 这样 main.ts 自己就不需要再写 addEventListener 了
import { setupNavigationHandler } from './interaction/navigation-handler'





// 记住当前状态：currentIndex，现在是第几种乐器 维护当前乐器
// 0 代表第一种乐器：古琴
let currentIndex = 0


// index.html 先提供了一个空的容器，名字叫 app
// main.ts 通过 document.querySelector('#app') 找到这个容器
// const app = ... 把找到的容器保存到变量 app 里
const app = document.querySelector<HTMLDivElement>('#app')!


// ========================================
// 一、生成页面
// ========================================

// render() 里用 instrument.name、instrument.image、instrument.description 拼出 HTML，塞进 app
// 这一步是“让页面显示当前乐器”
function render() {
  const instrument = instruments[currentIndex]

  app.innerHTML = `
    <main>
      <section class="introduction">
        <p>${instrument.description}</p>

        ${
          instrument.stringConfig
            ? `
              <button
                id="test-vibration"
                type="button"
              >
                测试：拨动第一根字弦
              </button>
            `
            : ''
        }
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

  // 创建字弦 Canvas
  mountStringCanvas(instrument)

  // 绑定测试按钮
  const testButton =
    app.querySelector<HTMLButtonElement>('#test-vibration')

  testButton?.addEventListener('click', () => {
    vibrateString(0)
  })
}


// ========================================
// 二、接收用户选择
// ========================================

// 交给 navigation-handler.ts 的回调
// app：告诉它“在哪个容器上监听点击” app → 赋给形参 root
// (index) => { ... }：这是回调函数，你交给它，它先存着，不执行
// app → 赋给形参 root
// 用户点了导航按钮，它判断出 index 之后，才调用这段代码，并把 index 传进来
setupNavigationHandler(app, (index) => {
  // 更新当前乐器的位置
  currentIndex = index // parameter index → 赋给 currentIndex

  // 根据新的乐器位置，重新生成页面
  render()
})



render()
