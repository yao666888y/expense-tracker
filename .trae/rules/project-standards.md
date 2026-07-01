# 数据可视化仪表盘 - 项目开发规则

## 1. 代码注释规范
- **所有代码文件必须包含中文注释**，便于团队维护和理解
- 每个函数、组件、类型定义都需要有中文注释说明其用途
- 复杂逻辑块需要逐行或逐段添加中文注释解释
- 注释应简洁明了，说明"为什么"而不是"做了什么"

```typescript
// ✅ 正确示例
/** 计算指定类别的销售总额 */
const calculateTotalSales = (category: string): number => {
  // 筛选目标类别的数据，累加销售额
  return data
    .filter(item => item.category === category)
    .reduce((sum, item) => sum + item.sales, 0);
};
```

## 2. TypeScript 类型规范
- 所有函数参数和返回值必须显式声明类型
- 禁止使用 `any` 类型，必须定义具体类型或使用 `unknown`
- 接口和类型定义统一放在文件顶部或独立的 `.d.ts` 文件中
- 使用 `interface` 定义对象类型，`type` 定义联合类型和工具类型

## 3. React 组件规范
- 使用函数式组件 + Hooks，禁止使用 Class 组件
- 组件文件使用 PascalCase 命名（如 `StatCards.tsx`）
- 每个组件文件只导出一个主组件
- Props 接口以组件名 + `Props` 命名（如 `StatCardsProps`）
- 使用 `React.FC` 或直接函数声明均可，但要保持一致

```typescript
// ✅ 正确示例
interface StatCardsProps {
  /** 总销售额 */
  totalSales: number;
  /** 总销量 */
  totalUnits: number;
  /** 数据加载状态 */
  loading?: boolean;
}

/**
 * 仪表盘数据概览卡片组件
 * 展示销售额、销量等关键指标
 */
const StatCards: React.FC<StatCardsProps> = ({ totalSales, totalUnits, loading = false }) => {
  // ...
};
```

## 4. 项目结构规则
- `src/components/` - 按功能模块分文件夹存放组件（如 `Dashboard/`、`Products/`）
- `src/data/` - 存放静态数据文件（.ts 格式导出）
- `src/store/` - Zustand 状态管理 store 文件
- `src/utils/` - 工具函数
- `src/hooks/` - 自定义 React Hooks
- `src/pages/` - 页面级组件
- 新增组件必须放在对应的功能文件夹中

## 5. Tailwind CSS 样式规范
- 优先使用 Tailwind 工具类，只在必要时使用自定义 CSS
- 自定义样式放在 `src/index.css` 中，使用 `@layer` 指令分层
- 响应式设计使用 Tailwind 断点前缀（`sm:`、`md:`、`lg:`）
- 颜色使用项目预定义的色板变量

## 6. 状态管理规则（Zustand）
- Store 文件放在 `src/store/` 目录
- 使用 `create` 函数创建 store，类型参数需要显式声明
- 不要在组件内直接操作 store，应通过 store 的方法修改状态

## 7. 数据文件规范
- 静态数据以 TypeScript 文件导出，放在 `src/data/` 目录
- 数据类型必须单独定义并导出
- 数据文件命名使用 camelCase，如 `salesData.ts`

## 8. 命名规范
| 类型 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `StatCards.tsx` |
| 工具文件 | camelCase | `formatters.ts` |
| 类型/接口 | PascalCase | `SalesData` |
| 变量/函数 | camelCase | `totalSales` |
| 常量 | UPPER_SNAKE_CASE | `MAX_RECORDS` |
| CSS类名 | kebab-case | `stat-card` |

## 9. 导入顺序规范
文件导入按以下顺序排列，组间空一行：
1. React 相关（react、react-router-dom）
2. 第三方库（chart.js、zustand、tailwindcss）
3. 项目内部组件
4. 项目内部工具/hooks/store
5. 类型定义
6. 样式文件

## 10. 图表使用规范
- 使用 chart.js + react-chartjs-2 组合
- 图表组件需要注册对应的 Chart.js 组件
- 图表数据从 store 或 data 文件中获取，不在组件内硬编码

## 11. Git 提交规范
- 提交信息使用中文描述
- 格式：`[类型] 简短描述`
- 类型包括：feat（新功能）、fix（修复）、refactor（重构）、style（样式）、docs（文档）
