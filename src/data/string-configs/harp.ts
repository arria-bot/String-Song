
// harp.ts
// 数据层：决定文字是什么、琴弦在哪里。

import type { StringConfig, StringLine } from '../../types'

// 竖琴的 47 根琴弦
const harpStrings: StringLine[] = [
  { start: { x: 1169, y: 650 }, end: { x: 1209, y: 809 } },
  { start: { x: 1160, y: 659 }, end: { x: 1196, y: 827 } },
  { start: { x: 1152, y: 666 }, end: { x: 1189, y: 851 } },
  { start: { x: 1141, y: 675 }, end: { x: 1175, y: 871 } },
  { start: { x: 1132, y: 687 }, end: { x: 1164, y: 897 } },
  { start: { x: 1118, y: 702 }, end: { x: 1151, y: 920 } },
  { start: { x: 1106, y: 714 }, end: { x: 1140, y: 945 } },
  { start: { x: 1093, y: 730 }, end: { x: 1126, y: 970 } },
  { start: { x: 1084, y: 747 }, end: { x: 1114, y: 999 } },
  { start: { x: 1068, y: 761 }, end: { x: 1102, y: 1022 } },
  { start: { x: 1052, y: 772 }, end: { x: 1085, y: 1043 } },
  { start: { x: 1040, y: 782 }, end: { x: 1076, y: 1068 } },
  { start: { x: 1027, y: 792 }, end: { x: 1062, y: 1093 } },
  { start: { x: 1012, y: 795 }, end: { x: 1048, y: 1116 } },
  { start: { x: 996, y: 798 }, end: { x: 1037, y: 1146 } },
  { start: { x: 980, y: 798 }, end: { x: 1017, y: 1171 } },
  { start: { x: 963, y: 794 }, end: { x: 1008, y: 1198 } },
  { start: { x: 950, y: 782 }, end: { x: 992, y: 1230 } },
  { start: { x: 931, y: 768 }, end: { x: 976, y: 1262 } },
  { start: { x: 912, y: 753 }, end: { x: 964, y: 1290 } },
  { start: { x: 895, y: 725 }, end: { x: 948, y: 1317 } },
  { start: { x: 880, y: 690 }, end: { x: 931, y: 1346 } },
  { start: { x: 864, y: 664 }, end: { x: 914, y: 1380 } },
  { start: { x: 851, y: 618 }, end: { x: 898, y: 1410 } },
  { start: { x: 832, y: 578 }, end: { x: 881, y: 1441 } },
  { start: { x: 816, y: 536 }, end: { x: 867, y: 1470 } },
  { start: { x: 796, y: 481 }, end: { x: 848, y: 1507 } },
  { start: { x: 779, y: 439 }, end: { x: 832, y: 1532 } },
  { start: { x: 761, y: 392 }, end: { x: 815, y: 1564 } },
  { start: { x: 737, y: 349 }, end: { x: 800, y: 1595 } },
  { start: { x: 720, y: 306 }, end: { x: 787, y: 1625 } },
  { start: { x: 701, y: 271 }, end: { x: 769, y: 1658 } },
  { start: { x: 676, y: 242 }, end: { x: 756, y: 1686 } },
  { start: { x: 655, y: 214 }, end: { x: 735, y: 1719 } },
  { start: { x: 636, y: 194 }, end: { x: 721, y: 1746 } },
  { start: { x: 617, y: 174 }, end: { x: 704, y: 1777 } },
  { start: { x: 596, y: 158 }, end: { x: 687, y: 1811 } },
  { start: { x: 577, y: 148 }, end: { x: 670, y: 1842 } },
  { start: { x: 556, y: 136 }, end: { x: 654, y: 1876 } },
  { start: { x: 536, y: 129 }, end: { x: 636, y: 1911 } },
  { start: { x: 517, y: 118 }, end: { x: 616, y: 1947 } },
  { start: { x: 497, y: 113 }, end: { x: 600, y: 1981 } },
  { start: { x: 472, y: 106 }, end: { x: 581, y: 2016 } },
  { start: { x: 452, y: 102 }, end: { x: 562, y: 2055 } },
  { start: { x: 430, y: 101 }, end: { x: 538, y: 2098 } },
  { start: { x: 404, y: 98 }, end: { x: 523, y: 2137 } },
  { start: { x: 386, y: 96 }, end: { x: 496, y: 2173 } },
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
