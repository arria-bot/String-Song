// krar.ts
// 数据层：决定文字是什么、琴弦在哪里。

import type { StringConfig, StringLine } from '../../types'

// Krar 的六根琴弦
const krarStrings: StringLine[] = [
  { start: { x: 776, y: 311 }, end: { x: 1228, y: 2297 } },
  { start: { x: 1001, y: 299 }, end: { x: 1238, y: 2290 } },
  { start: { x: 1229, y: 298 }, end: { x: 1243, y: 2290 } },
  { start: { x: 1445, y: 300 }, end: { x: 1248, y: 2288 } },
  { start: { x: 1636, y: 303 }, end: { x: 1250, y: 2295 } },
  { start: { x: 1832, y: 303 }, end: { x: 1252, y: 2295 } },
]

// 导出 Krar 的文字琴弦配置
export const krarStringConfig: StringConfig = {
  text: 'ቀስ በቀስ ዕንቊላል በእግሩ ይሄዳል። ከሩቅ ዘመድ የቅርብ ጐረቤት። አንበሳ ሲያረጅ የዝንብ መጫወቻ ይሆናል።አንድ ዐይን ያለው በአፈር አይጫወትም። አጥብቆ ጠያቂ የናቱን ሞት ይረድዳል። የቸኰለ አፍስሶ ለቀመ።',
  strings: krarStrings,
}