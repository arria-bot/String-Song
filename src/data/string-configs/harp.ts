

import type { StringConfig, StringLine } from '../../types'

// Harp：11 根琴弦
const harpStrings: StringLine[] = [
  {
    start: { x: 974, y: 68 },
    end: { x: 873, y: 2468 },
  },
  {
    start: { x: 1017, y: 91 },
    end: { x: 915, y: 2470 },
  },
  {
    start: { x: 1057, y: 109 },
    end: { x: 962, y: 2470 },
  },
  {
    start: { x: 1095, y: 156 },
    end: { x: 998, y: 2472 },
  },
  {
    start: { x: 1133, y: 248 },
    end: { x: 1042, y: 2471 },
  },
  {
    start: { x: 1164, y: 373 },
    end: { x: 1092, y: 2471 },
  },
  {
    start: { x: 1206, y: 424 },
    end: { x: 1133, y: 2472 },
  },
  {
    start: { x: 1240, y: 457 },
    end: { x: 1181, y: 2472 },
  },
  {
    start: { x: 1274, y: 476 },
    end: { x: 1228, y: 2472 },
  },
  {
    start: { x: 1306, y: 496 },
    end: { x: 1275, y: 2472 },
  },
  {
    start: { x: 1345, y: 523 },
    end: { x: 1314, y: 2472 },
  },
]

// 导出竖琴的文字琴弦配置
export const harpStringConfig: StringConfig = {
  text: `O Fortuna,
velut luna,
statu variabilis,
semper crescis
aut decrescis;
vita detestabilis
nunc obdurat
et tunc curat
ludo mentis aciem,
egestatem,
potestatem
dissolvit ut glaciem.

Sors immanis
et inanis,
rota tu volubilis,
status malus,
vana salus
semper dissolubilis,
obumbrata
et velata
michi quoque niteris;
nunc per ludum
dorsum nudum
fero tui sceleris.

Sors salutis
et virtutis
michi nunc contraria,
est affectus
et defectus
semper in angaria.
Hac in hora
sine mora
corde pulsum tangite;
quod per sortem
sternit fortem,
mecum omnes plangite!`,
  strings: harpStrings,
}
