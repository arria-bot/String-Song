
import './style.css'

import { instruments } from '../../src/data/instruments'

import {
  getGuqinLayout,
} from '../../src/canvas/guqin-zx-canvas'

import {
  getUkuleleLayout,
} from '../../src/canvas/ukulele-zx-canvas'

import {
  getBassLayout,
} from '../../src/canvas/bass-zx-canvas'

import {
  getHarpLayout,
} from '../../src/canvas/harp-zx-canvas'

import {
  getKrarLayout,
} from '../../src/canvas/krar-zx-canvas'

import type {
  Instrument,
  StringGroup,
  StringLine,
} from '../../src/types'

import { mountCanvasRenderer } from './canvas-renderer'

// ========================================
// Layout Function
// 五种乐器使用相同的函数接口
// ========================================

type LayoutFunction = (
  strings: StringLine[],
  text: string,
) => StringGroup[]

const layoutFunctions: Record<string, LayoutFunction> = {
  guqin: getGuqinLayout,
  ukulele: getUkuleleLayout,
  bass: getBassLayout,
  harp: getHarpLayout,
  krar: getKrarLayout,
}

// ========================================
// Application State
// ========================================

let currentInstrument: Instrument = instruments[0]

let destroyCanvas: (() => void) | null = null

// ========================================
// DOM Elements
// ========================================

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Cannot find #app element')
}

// ========================================
// Initial Interface
// ========================================

app.innerHTML = `
  <main class="lab">
    <header class="lab-header">
      <div>
        <h1>String Lab</h1>
        <p>Experiment with text strings</p>
      </div>

      <div class="instrument-selector">
        <label for="instrument-select">
          Instrument
        </label>

        <select id="instrument-select">
          ${instruments.map((instrument) => `
            <option value="${instrument.id}">
              ${instrument.name} · ${instrument.englishName}
            </option>
          `).join('')}
        </select>
      </div>
    </header>

    <section class="instrument-info">
      <h2 id="instrument-name"></h2>
      <p id="instrument-description"></p>
    </section>

    <section class="instrument-stage">
      <div class="instrument-image-container">
        <img
          id="instrument-image"
          alt=""
        />
      </div>
    </section>
  </main>
`

const selector =
  app.querySelector<HTMLSelectElement>('#instrument-select')!

const nameElement =
  app.querySelector<HTMLHeadingElement>('#instrument-name')!

const descriptionElement =
  app.querySelector<HTMLParagraphElement>(
    '#instrument-description',
  )!

const stage =
  app.querySelector<HTMLDivElement>(
    '.instrument-image-container',
  )!

const image =
  app.querySelector<HTMLImageElement>(
    '#instrument-image',
  )!

// ========================================
// Render Instrument
// ========================================

function renderInstrument(instrument: Instrument): void {
  // Clean up the previous Canvas
  destroyCanvas?.()
  destroyCanvas = null

  currentInstrument = instrument

  // Update instrument information
  nameElement.textContent = instrument.name
  descriptionElement.textContent = instrument.description

  // Update instrument image
    image.alt = instrument.name
    image.className = instrument.id
    image.src = instrument.image

  // Find the corresponding layout function
  const layoutFunction = layoutFunctions[instrument.id]

  if (!layoutFunction) {
    console.error(
      `No layout function found for ${instrument.id}`,
    )
    return
  }

  // Get raw string configuration
  const config = instrument.stringConfig

  if (!config) {
    console.error(
      `No string configuration found for ${instrument.id}`,
    )
    return
  }

  // Mount the String Lab Canvas
  destroyCanvas = mountCanvasRenderer(
    stage,
    image,
    config.strings,
    config.text,
    layoutFunction,
  )
}

// ========================================
// Instrument Selection
// ========================================

selector.addEventListener('change', () => {
  const selectedInstrument = instruments.find(
    (instrument) => instrument.id === selector.value,
  )

  if (!selectedInstrument) return

  renderInstrument(selectedInstrument)
})

// ========================================
// Start Application
// ========================================

renderInstrument(currentInstrument)
