
// ukulele.ts
// 数据层：决定文字是什么、琴弦在哪里。

import type { StringConfig, StringLine } from '../../types'

// 尤克里里的四根琴弦
const ukuleleStrings: StringLine[] = [
  { start: { x: 832, y: 350 }, end: { x: 806, y: 2115 } },
  { start: { x: 870, y: 180 }, end: { x: 862, y: 2108 } },
  { start: { x: 909, y: 176 }, end: { x: 912, y: 2111 } },
  { start: { x: 945, y: 352 }, end: { x: 966, y: 2110 } },
]

// 导出尤克里里的文字琴弦配置
export const ukuleleStringConfig: StringConfig = {
  text: 'Haʻaheo e ka ua i nā pali, Ke nihi aʻela i ka nahele, E uhai ana paha i ka liko, Pua ʻāhihi lehua o uka, Aloha ʻoe, aloha ʻoe, E ke onaona noho i ka lipo, One fond embrace, A hoʻi aʻe au, Until we meet again',
  strings: ukuleleStrings,
}
