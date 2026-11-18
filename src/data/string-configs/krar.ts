
// krar.ts
// 数据层：决定文字是什么、琴弦在哪里。

import type { StringConfig, StringLine } from '../../types'

// Krar 的六根琴弦
const krarStrings: StringLine[] = [
  { start: { x: 1359, y: 301 }, end: { x: 1253, y: 2296 } },
  { start: { x: 1306, y: 300 }, end: { x: 1246, y: 2296 } },
  { start: { x: 1235, y: 299 }, end: { x: 1240, y: 2296 } },
  { start: { x: 1162, y: 298 }, end: { x: 1237, y: 2297 } },
  { start: { x: 1100, y: 296 }, end: { x: 1239, y: 2297 } },
  { start: { x: 1048, y: 296 }, end: { x: 1231, y: 2299 } },
]

// 导出 Krar 的文字琴弦配置
export const krarStringConfig: StringConfig = {
  text: 'ቀስ በቀስ ዕንቊላል በእግሩ ይሄዳል። ከሩቅ ዘመድ የቅርብ ጐረቤት። አንበሳ ሲያረጅ የዝንብ መጫወቻ ይሆናል።አንድ ዐይን ያለው በአፈር አይጫወትም። አጥብቆ ጠያቂ የናቱን ሞት ይረድዳል። የቸኰለ አፍስሶ ለቀመ።',
  strings: krarStrings,
}
