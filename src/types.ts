
export type Point = { x: number; y: number }

// 表示一根琴弦的起点和终点
export type StringLine = {
  start: Point
  end: Point
}

// 一根弦从哪里拉到哪里 + 用哪些字
// 它还没有算出每一个字具体落在哪里、歪多少度、字号多大
export type StringConfig = {
  text: string
  strings: StringLine[]  // 一份字弦配置包含一段文本，以及多根琴弦的坐标
}


// 画布上的一个字符块：要画的字、中心坐标、旋转角度和字号
export type Glyph = {
  character: string
  x: number
  y: number
  angle: number
  fontSize: number
}

// Canvas / Layout（排版与绘制层）
// 这一整条字弦算完排版后，里面每一个字（Glyph）的精确位置和角度
export type StringGroup = {
  line: StringLine
  glyphs: Glyph[]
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

// Canvas 状态：画布、图片、容器、乐器、排版结果、缩放比例
export type CanvasState = {
  canvas: HTMLCanvasElement
  image: HTMLImageElement
  container: HTMLElement
  instrument: Instrument
  groups: StringGroup[]
  scaleX: number
  scaleY: number
}
