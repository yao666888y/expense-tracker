# 大学生生活费收支和预算记录

## 介绍
用于记录和管理大学生日常收支情况，包含预算管理功能和数据可视化分析。

## 软件架构
```
├── agents/           # 智能体模块
│   ├── agent_a.py    # 数据分析师智能体
│   └── agent_b.py    # 协作推荐智能体
├── src/              # 前端源码
│   ├── components/   # React组件
│   ├── pages/        # 页面组件
│   ├── data/         # 数据文件
│   ├── store/        # Zustand状态管理
│   └── utils/        # 工具函数
├── main.py           # 主程序入口（双智能体协作）
├── export_excel.py   # Excel导出脚本
└── package.json      # 前端依赖配置
```

## 技术栈
- **前端**: React 18 + TypeScript + Vite
- **样式**: Tailwind CSS 3
- **状态管理**: Zustand
- **图表**: Chart.js + react-chartjs-2
- **后端**: Python 3
- **Excel操作**: OpenPyXL + MCP

## 安装教程

1. 安装前端依赖
```bash
npm install
```

2. 安装Python依赖（可选，用于智能体和Excel导出）
```bash
pip install openpyxl
```

## 使用说明

### 启动前端开发服务器
```bash
npm run dev
```

### 运行双智能体协作流程
```bash
python main.py
```

### 导出Excel报告
```bash
python export_excel.py
```

### 构建生产版本
```bash
npm run build
```

## 功能特性
- 📊 数据可视化仪表盘
- 💰 消费记录管理
- 🏷️ 消费类型管理
- 📈 生活费预测
- 📝 分析报告生成
- 📤 Excel导出（通过MCP）

## 协作机制
智能体A完成数据分析后自动触发智能体B，生成协作建议。

## 参与贡献
1. Fork 本仓库
2. 新建 Feat_xxx 分支
3. 提交代码
4. 新建 Pull Request

## License
MIT License