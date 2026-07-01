# TypeScript + React 编码规范

## 变量声明
- 优先使用 `const`，需要重新赋值时使用 `let`，禁止使用 `var`
- 变量名需要有实际含义，避免单字母命名（循环变量除外）

## 函数规范
- 函数应该只做一件事，保持单一职责
- 函数参数不超过 3 个，超过则使用对象参数
- 纯函数优先，避免副作用

```typescript
// ✅ 正确示例 - 对象参数
interface FormatOptions {
  /** 货币符号 */
  currency?: string;
  /** 小数位数 */
  decimals?: number;
}

/** 格式化金额显示 */
const formatCurrency = (value: number, options: FormatOptions = {}): string => {
  const { currency = '¥', decimals = 2 } = options;
  return `${currency}${value.toFixed(decimals)}`;
};
```

## 错误处理
- 使用 try-catch 处理可能出错的操作
- 错误信息使用中文，便于调试
- 不吞掉错误，至少需要 console.error 输出

## 模块导出
- 优先使用命名导出（named export），减少默认导出
- 工具函数统一通过 index 文件导出（barrel export）
- 组件文件和主入口使用默认导出

## 代码格式化
- 使用 2 空格缩进
- 行尾不加分号
- 字符串使用单引号
- 对象和数组最后一项加逗号（trailing comma）

## 性能优化
- 使用 `React.memo` 包裹纯展示组件
- 使用 `useMemo` 和 `useCallback` 避免不必要的重计算
- 列表渲染必须使用稳定的 `key` 值
- 大列表考虑虚拟滚动

## 条件渲染
- 简单条件使用三元运算符
- 复杂条件使用提前 return 或提取为变量
- 避免嵌套三元运算符

```typescript
// ✅ 正确示例
if (loading) {
  return <LoadingSpinner />; // 提前 return
}

if (error) {
  return <ErrorMessage message={error} />;
}

return <DataView data={filteredData} />;
```

## 事件处理
- 事件处理函数以 `handle` 前缀命名（如 `handleClick`）
- 回调函数以 `on` 前缀命名（如 `onSubmit`）
- 避免在 JSX 中使用匿名函数

## 依赖管理
- `useEffect` 依赖数组不能省略
- 不要在 `useEffect` 中直接使用未声明的依赖
- 定时器和事件监听器必须在清理函数中移除
