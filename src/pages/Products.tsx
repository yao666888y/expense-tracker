import { CategoryComparison } from '../components/Products/CategoryComparison';
import { useDataStore } from '../store/dataStore';
import { ExpenseManager } from '../components/Dashboard/ExpenseManager';
import { RotateCcw } from 'lucide-react';

export const Products = () => {
  const { analysis, resetData } = useDataStore();

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <h1 className="text-xl lg:text-3xl font-bold text-white mb-2">消费记录管理</h1>
        <p className="text-sm lg:text-base text-white/50">
          数据周期: {analysis.expense_period.start_date} 至 {analysis.expense_period.end_date}
        </p>
      </div>

      {/* 移动端统计卡片 */}
      <div className="lg:hidden mb-6">
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: '总支出', value: `¥${analysis.summary.total_expense}`, bg: 'from-blue-500/30 to-blue-600/20' },
            { label: '消费记录', value: `${analysis.summary.total_rows} 条`, bg: 'from-purple-500/30 to-purple-600/20' },
            { label: '消费类型', value: `${Object.keys(analysis.category_analysis).length} 种`, bg: 'from-green-500/30 to-green-600/20' },
            { label: '消费最多', value: analysis.top_category.name, bg: 'from-orange-500/30 to-orange-600/20' },
          ].map((card, i) => (
            <div key={i} className={`bg-gradient-to-br ${card.bg} backdrop-blur-[8px] border border-white/20 rounded-glass p-4 text-white`}>
              <p className="text-white/60 text-xs mb-1">{card.label}</p>
              <p className="text-xl font-bold">{card.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 桌面端布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><ExpenseManager /></div>
        <div className="hidden lg:block lg:col-span-1">
          <div className="bg-white/15 backdrop-blur-[12px] border border-white/25 rounded-glass-lg p-6 shadow-glass-lg text-white">
            <h3 className="text-lg font-bold mb-4">📊 消费统计</h3>
            <div className="space-y-4">
              {[
                { label: '总支出', value: `¥${analysis.summary.total_expense}` },
                { label: '消费记录', value: `${analysis.summary.total_rows} 条` },
                { label: '消费类型', value: `${Object.keys(analysis.category_analysis).length} 种` },
                { label: '消费最多', value: analysis.top_category.name, sub: `¥${analysis.top_category.amount}` },
              ].map((item, i) => (
                <div key={i} className="bg-white/15 backdrop-blur-[4px] rounded-glass p-4 border border-white/15">
                  <p className="text-white/60 text-sm mb-1">{item.label}</p>
                  <p className="text-2xl font-bold">{item.value}</p>
                  {item.sub && <p className="text-sm text-white/50">{item.sub}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 对比表格 */}
      <div className="mt-6"><CategoryComparison /></div>

      {/* 重置按钮 */}
      <div className="mt-6 bg-red-500/10 backdrop-blur-[6px] rounded-glass-lg p-4 lg:p-6 border border-red-400/25">
        <h3 className="text-base lg:text-lg font-bold text-red-200 mb-3 flex items-center gap-2">
          <RotateCcw className="w-5 h-5" />重置数据
        </h3>
        <p className="text-white/50 text-sm mb-4">点击下方按钮可以将所有消费记录恢复到系统默认状态。此操作不可撤销！</p>
        <button onClick={() => { if (confirm('确定要重置所有数据吗？')) resetData(); }}
          className="px-4 lg:px-6 py-2 lg:py-3 bg-red-500/70 text-white rounded-glass font-medium hover:bg-red-500 flex items-center gap-2 transition-all">
          <RotateCcw className="w-5 h-5" />重置为默认数据
        </button>
      </div>
    </div>
  );
};
