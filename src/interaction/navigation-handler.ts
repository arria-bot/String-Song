// ========================================
// 监听用户的点击，识别用户点击的是哪个乐器按钮，然后把对应的索引交给 main.ts
// ========================================


//阶段 1 · 注册监听
//有人调用 setupNavigationHandler(root, callback)
// 函数通过 root.addEventListener('click', ...) 告诉浏览器：
// 以后有人在这个区域点击时，通知我


// 阶段 2 · 等待点击
// 用户点击按钮
// 浏览器触发之前注册的事件处理函数，代码开始检查点击目标。


// 阶段 3 · 通知 main.ts
// 调用 onSelectInstrument(Number(index))
// 把乐器索引交给 main.ts，由 main.ts 更新 currentIndex 并调用 render()
 







export function setupNavigationHandler(
  root: HTMLElement, // 第一个参数是 HTML 元素
  onSelectInstrument: (index: number) => void, // 第二个参数是函数
): void {
  root.addEventListener('click', (event) => { // 向浏览器注册一个事件监听器
    // 找到用户实际点击的元素: 用户点击的「尤克里里」按钮
    const target = event.target

    // 如果点击的不是按钮，就不执行后面的操作
    if (!(target instanceof HTMLButtonElement)) return

    const index = target.dataset.index // 拿到按钮上的编号

    if (index === undefined) return

    onSelectInstrument(Number(index))  // 告诉外界："用户点了第 X 个"
  })
}
