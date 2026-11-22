// 数据块，没有逻辑
// 保存五种乐器的名称、图片路径和介绍
// 不负责把乐器画到屏幕上


// 类型定义	检查对象是否符合规定的结构
import type { Instrument } from '../types'

// 从 string-configs/guqin.ts 提供古琴的 raw string coordinates and text
// instruments.ts 将它们放进古琴对象的 stringConfig 属性
// main.ts: mountGuqinStringCanvas(instrument)
//          canvas 接收 instrument，然后从中读取：
//          const strings = instrument.stringConfig?.strings
//          const text = instrument.stringConfig?.text

import { guqinStringConfig } from './string-configs/guqin'

import { ukuleleStringConfig } from './string-configs/ukulele'

import { bassStringConfig } from './string-configs/bass'

import { harpStringConfig } from './string-configs/harp'

import { krarStringConfig } from './string-configs/krar'

// 这是一个由 Instrument 类型对象组成的 array
// export：对外公开。const：常量，不能被修改。instruments：变量名。Instrument[]：类型是 Instrument 类型的数组
export const instruments: Instrument[] = [
  {
    id: 'guqin',
    name: '古琴',
    englishName: 'Guqin',
    image: '/images/guqin.png',
    description: '中国传统拨弦乐器',
    stringConfig: guqinStringConfig, // 把 guqin.ts 中的配置，关联到了 instruments 数组里的古琴对象
  },
  {
    id: 'ukulele',
    name: '尤克里里',
    englishName: 'Ukulele',
    image: '/images/ukulele.png',
    description: '夏威夷代表性拨弦乐器',
    stringConfig: ukuleleStringConfig,
  },
  {
    id: 'bass',
    name: '电贝斯',
    englishName: 'Electric Bass',
    image: '/images/bass.png',
    description: '现代电声拨弦乐器',
    stringConfig: bassStringConfig,
  },
  {
    id: 'harp',
    name: '竖琴',
    englishName: 'Harp',
    image: '/images/harp.png',
    description: '具有悠久历史的拨弦乐器',
    stringConfig: harpStringConfig,
  },
  {
    id: 'krar',
    name: '克拉尔琴',
    englishName: 'Krar',
    image: '/images/krar.png',
    description: '埃塞俄比亚传统里拉琴',
    stringConfig: krarStringConfig,
  },
]
