## 1. Architecture Design
```mermaid
flowchart TD
    A[用户浏览器] --> B[React前端]
    B --> C[静态数据文件]
    B --> D[Chart.js图表库]
    B --> E[Tailwind CSS样式]
```

## 2. Technology Description
- Frontend: React@18 + TypeScript + tailwindcss@3 + vite
- Initialization Tool: vite-init (react-ts template)
- 图表库: chart.js + react-chartjs-2
- 状态管理: zustand (轻量级状态管理)
- 路由: react-router-dom

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | 仪表盘主页，展示数据概览和主要图表 |
| /products | 产品分析页，展示详细类别对比数据 |

## 4. API Definitions
本项目为纯前端项目，使用静态数据文件，无需后端API。

数据文件路径: `src/data/salesData.ts`

## 5. Server Architecture Diagram
不适用，本项目为纯前端项目。

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
    SALES_DATA {
        string date PK "日期"
        string category "产品类别"
        number sales "销售额"
        number units "销量"
        string region "地区"
    }
    
    ANALYSIS_RESULT {
        number total_sales "总销售额"
        number total_units "总销量"
        number avg_sales "平均单价"
        object category_stats "类别统计"
        object region_stats "地区统计"
        object top_performers "最佳表现"
    }
```

### 6.2 Data Definition Language
不适用，本项目使用TypeScript接口定义数据结构。

### 6.3 TypeScript接口定义
```typescript
interface SalesRecord {
  date: string;
  category: string;
  sales: number;
  units: number;
  region: string;
}

interface CategoryStats {
  sales: number;
  units: number;
  count: number;
}

interface AnalysisResult {
  summary: {
    total_rows: number;
    total_sales: number;
    total_units: number;
    avg_sales_per_order: number;
  };
  category_analysis: Record<string, CategoryStats>;
  region_analysis: Record<string, number>;
  top_performers: {
    top_category: string;
    top_category_sales: number;
    top_region: string;
    top_region_sales: number;
  };
  data_period: {
    start_date: string;
    end_date: string;
  };
}
```

## 7. Project Structure
```
src/
├── components/
│   ├── Dashboard/
│   │   ├── StatCard.tsx        # 数据概览卡片
│   │   ├── SalesTrend.tsx      # 销售趋势图
│   │   ├── CategoryPie.tsx     # 类别占比饼图
│   │   └── RegionBar.tsx       # 地区对比柱状图
│   ├── Layout/
│   │   ├── Header.tsx          # 页头导航
│   │   └── Sidebar.tsx         # 侧边栏
│   └── Products/
│       └── CategoryComparison.tsx  # 类别对比表格
├── pages/
│   ├── Dashboard.tsx           # 仪表盘主页
│   └── Products.tsx            # 产品分析页
├── data/
│   └── salesData.ts            # 销售数据
├── store/
│   └── dataStore.ts            # 数据状态管理
├── utils/
│   └── formatters.ts           # 格式化工具函数
├── App.tsx
├── main.tsx
└── index.css
```