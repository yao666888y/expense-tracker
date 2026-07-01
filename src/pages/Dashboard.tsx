// 大学生生活费分析仪表盘页面
import { useState, useMemo } from 'react';
import { ExpenseCards } from '../components/Dashboard/ExpenseCards';
import { ExpenseTrend } from '../components/Dashboard/ExpenseTrend';
import { CategoryPie } from '../components/Dashboard/CategoryPie';
import { PredictionPanel } from '../components/Dashboard/PredictionPanel';
import { CategoryManager } from '../components/Dashboard/CategoryManager';
import { ExpenseManager } from '../components/Dashboard/ExpenseManager';
import { BudgetManager } from '../components/Dashboard/BudgetManager';
import { useDataStore } from '../store/dataStore';
import { formatDate, formatCurrency } from '../utils/formatters';
import { AlertTriangle, Wallet } from 'lucide-react';

export const Dashboard = () => {
  const { analysis, records, getBudgetUsage } = useDataStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'budget' | 'categories' | 'expenses'>('dashboard');
  const [exportMsg, setExportMsg] = useState('');

  const budgetUsage = useMemo(() => getBudgetUsage(), [getBudgetUsage]);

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
    setTimeout(() => setExportMsg(''), 6000);
  };

  return (
    <div className="p-4 lg:p-8">
      {/* 页面标题 + 导出按钮 */}
      <div className="mb-6 lg:mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl lg:text-3xl font-bold text-white mb-2">大学生生活费分析仪表盘</h1>
          <p className="text-sm lg:text-base text-white/50">
            数据周期: {formatDate(analysis.expense_period.start_date)} 至 {formatDate(analysis.expense_period.end_date)}
          </p>
        </div>
        {/* 导出按钮 - 玻璃风格 */}
        <button
          onClick={handleExportJSON}
          className="glass-btn flex items-center gap-2 px-5 py-3 text-white font-semibold text-sm lg:text-base"
        >
          导出Excel报告
        </button>
      </div>
      {/* 导出提示 */}
      {exportMsg && (
        <div className="mb-4 p-3 bg-white/10 backdrop-blur-[8px] border border-white/20 rounded-glass text-sm text-white/80">
          {exportMsg}
        </div>
      )}

      {/* 功能切换标签 */}
      <div className="mb-4 lg:mb-6 flex gap-3 lg:gap-4 overflow-x-auto pb-2 lg:pb-0">
        {(['dashboard', 'budget', 'categories', 'expenses'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-shrink-0 px-4 lg:px-6 py-2 lg:py-3 rounded-glass font-medium transition-all text-sm lg:text-base ${activeTab === tab
              ? 'bg-white/25 backdrop-blur-[8px] text-white shadow-glass border border-white/30'
              : 'bg-white/8 text-white/60 hover:bg-white/15 hover:text-white'
              }`}
          >
            {tab === 'dashboard' && '📊 分析仪表盘'}
            {tab === 'budget' && '💰 月度预算管理'}
            {tab === 'categories' && '🏷️ 消费类型管理'}
            {tab === 'expenses' && '📋 消费记录管理'}
          </button>
        ))}
      </div>

      {/* 内容区 */}
      {activeTab === 'dashboard' && (
        <>
          <ExpenseCards />

          {/* 预算使用概览 */}
          <div className={`rounded-glass-lg p-4 lg:p-6 mb-6 backdrop-blur-[8px] border shadow-glass-sm ${budgetUsage.isOverBudget
            ? 'bg-red-500/15 border-red-400/30'
            : budgetUsage.usagePercent >= 90
              ? 'bg-orange-500/15 border-orange-400/30'
              : 'bg-white/10 border-white/20'
            }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {budgetUsage.isOverBudget ? (
                  <AlertTriangle className="w-5 h-5 text-red-300" />
                ) : (
                  <Wallet className="w-5 h-5 text-blue-300" />
                )}
                <h3 className="text-base lg:text-lg font-bold text-white">
                  月度预算使用情况
                </h3>
              </div>
              <span className={`text-sm font-bold ${budgetUsage.isOverBudget ? 'text-red-300' : 'text-white/70'
                }`}>
                已用 {formatCurrency(budgetUsage.totalSpent)} / 预算 {formatCurrency(budgetUsage.totalBudget)}
              </span>
            </div>
            <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all duration-500 ${budgetUsage.isOverBudget
                  ? 'bg-red-400'
                  : budgetUsage.usagePercent >= 90
                    ? 'bg-orange-400'
                    : budgetUsage.usagePercent >= 70
                      ? 'bg-yellow-400'
                      : 'bg-green-400'
                  }`}
                style={{ width: `${Math.min(budgetUsage.usagePercent, 100)}%` }}
              />
            </div>
            <div className="flex justify-between items-center">
              <span className={`text-sm ${budgetUsage.isOverBudget ? 'text-red-300 font-bold' : 'text-white/50'}`}>
                {budgetUsage.isOverBudget
                  ? `已超支 ${formatCurrency(Math.abs(budgetUsage.remaining))}！`
                  : budgetUsage.usagePercent >= 90
                    ? `即将超支，剩余 ${formatCurrency(budgetUsage.remaining)}`
                    : `剩余 ${formatCurrency(budgetUsage.remaining)}（${budgetUsage.usagePercent}%）`}
              </span>
              <button
                onClick={() => setActiveTab('budget')}
                className="text-sm text-blue-300 hover:text-blue-200 font-medium"
              >
                管理预算 →
              </button>
            </div>
          </div>

          {/* 生活费预测面板 */}
          <PredictionPanel />

          {/* 图表区域 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ExpenseTrend />
            <CategoryPie />
          </div>

          {/* 消费分析总结 */}
          <div className="mt-8 bg-white/10 backdrop-blur-[8px] border border-white/20 rounded-glass-lg p-6">
            <h3 className="text-lg font-bold text-white mb-3">💡 消费分析总结</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/10 rounded-glass p-4 border border-white/15">
                <p className="text-white/60 font-medium mb-1">消费最多的类型</p>
                <p className="text-white font-bold">{analysis.top_category.name}</p>
                <p className="text-white/60">总金额: ¥{analysis.top_category.amount.toLocaleString()}</p>
              </div>
              <div className="bg-white/10 rounded-glass p-4 border border-white/15">
                <p className="text-white/60 font-medium mb-1">日均消费</p>
                <p className="text-white font-bold">¥{analysis.summary.avg_daily_expense}</p>
                <p className="text-white/60">共消费 {analysis.summary.total_days} 天</p>
              </div>
              <div className="bg-white/10 rounded-glass p-4 border border-white/15">
                <p className="text-white/60 font-medium mb-1">消费记录</p>
                <p className="text-white font-bold">{analysis.summary.total_rows} 条</p>
                <p className="text-white/60">平均单笔: ¥{analysis.summary.avg_per_transaction}</p>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'budget' && <BudgetManager />}
      {activeTab === 'categories' && <CategoryManager />}
      {activeTab === 'expenses' && <ExpenseManager />}
    </div>
  );
};
