// guqin.ts 按图纸填数据
// 数据层：决定文字是什么、琴弦在哪里。

import type { StringConfig, StringLine } from '../../types'

// 古琴的七根琴弦
const guqinStrings: StringLine[] = [
  { start: { x: 254, y: 1536 }, end: { x: 2298, y: 577 } },
  { start: { x: 455, y: 1804 }, end: { x: 2354, y: 613 } },
  { start: { x: 350, y: 1645 }, end: { x: 2325, y: 593 } },
  { start: { x: 282, y: 1561 }, end: { x: 2306, y: 584 } },
  { start: { x: 314, y: 1607 }, end: { x: 2316, y: 589 } },
  { start: { x: 384, y: 1696 }, end: { x: 2337, y: 599 } },
  { start: { x: 416, y: 1746 }, end: { x: 2343, y: 605 } },
]

// export 公开 古琴的文字琴弦配置
// 这里的 StringConfig 确保古琴配置符合规定的数据结构
export const guqinStringConfig: StringConfig = {
  text: '今夕何夕兮,搴舟中流.今日何日兮,得与王子同舟.蒙羞被好兮,不訾诟耻.心几烦而不绝兮,得知王子.山有木兮木有枝,心悦君兮君不知',
  strings: guqinStrings,
}


// 七组坐标、一段《越人歌》，组成一个 StringConfig，
// 导出成 guqinStringConfig，古琴字弦配置