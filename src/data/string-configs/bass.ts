
// bass.ts
// 数据层：决定文字是什么、琴弦在哪里。

import type { StringConfig, StringLine } from '../../types'

// 电贝斯的四根琴弦
const bassStrings: StringLine[] = [
  { start: { x: 2119, y: 173 }, end: { x: 308, y: 1808 } },
  { start: { x: 2205, y: 130 }, end: { x: 338, y: 1843 } },
  { start: { x: 2279, y: 97 }, end: { x: 370, y: 1878 } },
  { start: { x: 2359, y: 53 }, end: { x: 410, y: 1911 } },
]

// 导出电贝斯的文字琴弦配置
export const bassStringConfig: StringConfig = {
  text: `When John Henry was a little baby,
Just a sittin' on his mammy's knee,
Said, "The Big Bend Tunnel on that C&O Road
Gonna be the death of me, Lord God,
Going to be the death of me."

Well John Henry said to the Captain,
I'm gonna take a little trip downtown,
Get me a thirty pound hammer with that nine foot handle,
I'll beat your steam drill down, Lord God,
I'll beat your steam drill down.

Well John Henry hammered on that mountain,
Till his hammer was striking fire,
And the very last words that I heard that boy say was,
"Cool drink of water 'fore I die, Lord God,
Cool drink of water 'fore I die."

Well they carried him down to the graveyard,
And they buried him in the sand,
And every locomotive came a roarin' on by,
They cried out, "There lies a steel drivin' man, Lord God,
There lies a steel drivin' man."`,
  strings: bassStrings,
}
