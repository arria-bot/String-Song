# 字弦字体：思源宋体 Source Han Serif SC

## 文件

| 文件 | 说明 |
|---|---|
| `SourceHanSerifSC-Regular.otf` | 思源宋体 SC Regular，23.4 MB，OpenType/CFF（OTTO），**未做任何修改** |
| `LICENSE.txt` | SIL Open Font License 1.1 全文（取自 Adobe 官方仓库） |

## 来源

- 字体原作者：Adobe（与 Google 联合开发）
- 官方仓库：https://github.com/adobe-fonts/source-han-serif
- 本文件取自 npm 包 `@fontpkg/source-han-serif-sc@2.3.3` 中的 `SourceHanSerifSC-Regular.otf`，
  该文件即 Adobe 官方发布的思源宋体 SC Regular 原字体文件，字形与 `2.003R` 版本一致。
- 许可文本取自官方仓库 `release` 分支的 `LICENSE.txt`。

## 许可

SIL Open Font License 1.1（OFL-1.1）。允许免费使用、修改、再分发，
包括嵌入网页和商业项目；要求保留版权与许可声明，且**修改后的字体不得使用保留字名 "Source"**。

本项目的字体文件未作修改，因此可以继续使用原名。

## 使用方式

`src/style.css` 中声明：

```css
@font-face {
  font-family: 'Source Han Serif SC';
  src: url('/fonts/SourceHanSerifSC-Regular.otf') format('opentype');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

Canvas 绘制前会调用 `document.fonts.load()` 等字体真正加载完成，
避免用系统回退字体画出一帧错误的字形（见 `src/canvas/string-canvas.ts` 的 `ensureFontLoaded()`）。

## 体积提示

当前是完整字库（约 2.4 万个汉字），所以文件较大（23.4 MB）。
如果以后只显示固定的几段文字，可以用 `fonttools` 把它子集化到实际用到的字符，
体积能降到几十 KB；但子集化属于“修改字体”，按 OFL 需要重命名内部字体名。
