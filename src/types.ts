// String-Song 的数据规格说明书
// 不负责实际执行功能

// Point 和 StringLine，以后可以直接用于五种乐器的琴弦坐标配置



export type Point = { x: number; y: number }

export type StringLine = {
  start: Point
  end: Point
}

// 字弦配置
// 一份字弦配置（一段文字 + 多根弦）
export type StringConfig = {
  text: string
  strings: StringLine[]  // 一份字弦配置包含一段文本，以及多根琴弦的坐标
}


// 一种乐器（名字、图片、介绍、可选的弦配置）
export type Instrument = {
  id: string
  name: string
  englishName: string
  image: string
  description: string
  stringConfig?: StringConfig
}
