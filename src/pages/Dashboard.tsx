// 大学生生活费分析仪表盘页面
import { useState } from 'react';
import { ExpenseCards } from '../components/Dashboard/ExpenseCards';
import { ExpenseTrend } from '../components/Dashboard/ExpenseTrend';
import { CategoryPie } from '../components/Dashboard/CategoryPie';
import { PredictionPanel } from '../components/Dashboard/PredictionPanel';
import { CategoryManager } from '../components/Dashboard/CategoryManager';
import { ExpenseManager } from '../components/Dashboard/ExpenseManager';
import { useDataStore } from '../store/dataStore';
import { formatDate } from '../utils/formatters';

export const Dashboard = () => {
  const { analysis, records } = useDataStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'categories' | 'expenses'>('dashboard');
  const [exportMsg, setExportMsg] = useState(''); // 导出提示信息

  // 导出数据为JSON文件，供Python端Agent A通过MCP生成Excel报告
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(records, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expense_data.json';
    a.click();
    URL.revokeObjectURL(url);
    setExportMsg('JSON数据已下载！请将文件放到项目根目录，然后运行: python export_excel.py');
    setTimeout(() => setExportMsg(''), 6000); // 6秒后清除提示
  };

  return (
    <div className="p-4 lg:p-8">
      {/* 页面标题 + 导出按钮 */}
      <div className="mb-6 lg:mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl lg:text-3xl font-bold text-gray-800 mb-2">大学生生活费分析仪表盘</h1>
          <p className="text-sm lg:text-base text-gray-500">
            数据周期: {formatDate(analysis.expense_period.start_date)} 至 {formatDate(analysis.expense_period.end_date)}
          </p>
        </div>
        {/* 导出Excel按钮 — 下载数据JSON供Python MCP使用 */}
        <button
          onClick={handleExportJSON}
          className="flex items-center gap-2 px-5 py-3 bg-green-600 text-white font-semibold rounded-xl shadow-lg hover:bg-green-700 transition-all text-sm lg:text-base"
        >
          导出Excel报告
        </button>
      </div>
      {/* 导出提示 */}
      {exportMsg && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-300 rounded-lg text-sm text-blue-800">
          {exportMsg}
        </div>
      )}

      {/* 功能切换标签 - 移动端可滚动 */}
      <div className="mb-4 lg:mb-6 flex gap-3 lg:gap-4 overflow-x-auto pb-2 lg:pb-0">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-shrink-0 px-4 lg:px-6 py-2 lg:py-3 rounded-xl font-medium transition-all text-sm lg:text-base ${activeTab === 'dashboard'
              ? 'bg-blue-500 text-white shadow-lg'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
        >
          📊 分析仪表盘
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex-shrink-0 px-4 lg:px-6 py-2 lg:py-3 rounded-xl font-medium transition-all text-sm lg:text-base ${activeTab === 'categories'
              ? 'bg-blue-500 text-white shadow-lg'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
        >
          🏷️ 消费类型管理
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`flex-shrink-0 px-4 lg:px-6 py-2 lg:py-3 rounded-xl font-medium transition-all text-sm lg:text-base ${activeTab === 'expenses'
              ? 'bg-blue-500 text-white shadow-lg'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
        >
          💰 消费记录管理
        </button>
      </div>

      {/* 根据选中的标签显示不同内容 */}
      {activeTab === 'dashboard' && (
        <>
          {/* 数据概览卡片 */}
          <ExpenseCards />

          {/* 生活费预测面板（核心功能） */}
          <PredictionPanel />

          {/* 图表区域 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* 消费趋势图 */}
            <ExpenseTrend />

            {/* 类型占比饼图 */}
            <CategoryPie />
          </div>

          {/* 底部说明 */}
          <div className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-blue-200">
            <h3 className="text-lg font-bold text-blue-800 mb-3">💡 消费分析总结</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/60 rounded-lg p-4">
                <p className="text-blue-600 font-medium mb-1">消费最多的类型</p>
                <p className="text-blue-800 font-bold">{analysis.top_category.name}</p>
                <p className="text-blue-600">总金额: ¥{analysis.top_category.amount.toLocaleString()}</p>
              </div>
              <div className="bg-white/60 rounded-lg p-4">
                <p className="text-blue-600 font-medium mb-1">日均消费</p>
                <p className="text-blue-800 font-bold">¥{analysis.summary.avg_daily_expense}</p>
                <p className="text-blue-600">共消费 {analysis.summary.total_days} 天</p>
              </div>
              <div className="bg-white/60 rounded-lg p-4">
                <p className="text-blue-600 font-medium mb-1">消费记录</p>
                <p className="text-blue-800 font-bold">{analysis.summary.total_rows} 条</p>
                <p className="text-blue-600">平均单笔: ¥{analysis.summary.avg_per_transaction}</p>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'categories' && <CategoryManager />}

      {activeTab === 'expenses' && <ExpenseManager />}
    </div>
  );
};