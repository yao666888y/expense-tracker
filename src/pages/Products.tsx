import { CategoryComparison } from '../components/Products/CategoryComparison';
import { useDataStore } from '../store/dataStore';
import { ExpenseManager } from '../components/Dashboard/ExpenseManager';
import { RotateCcw } from 'lucide-react';

export const Products = () => {
  const { analysis, resetData } = useDataStore();

  return (
    <div className="p-4 lg:p-8">
      {/* 页面标题 */}
      <div className="mb-6 lg:mb-8">
        <h1 className="text-xl lg:text-3xl font-bold text-gray-800 mb-2">消费记录管理</h1>
        <p className="text-sm lg:text-base text-gray-500">
          数据周期: {analysis.expense_period.start_date} 至 {analysis.expense_period.end_date}
        </p>
      </div>

      {/* 移动端：消费统计放在顶部，使用卡片网格 */}
      <div className="lg:hidden mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
            <p className="text-white/80 text-xs mb-1">总支出</p>
            <p className="text-xl font-bold">¥{analysis.summary.total_expense}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
            <p className="text-white/80 text-xs mb-1">消费记录</p>
            <p className="text-xl font-bold">{analysis.summary.total_rows} 条</p>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white">
            <p className="text-white/80 text-xs mb-1">消费类型</p>
            <p className="text-xl font-bold">{Object.keys(analysis.category_analysis).length} 种</p>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-4 text-white">
            <p className="text-white/80 text-xs mb-1">消费最多</p>
            <p className="text-lg font-bold">{analysis.top_category.name}</p>
          </div>
        </div>
      </div>

      {/* 桌面端：左右布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ExpenseManager />
        </div>

        {/* 消费统计面板 - 仅桌面端显示 */}
        <div className="hidden lg:block lg:col-span-1">
          <div className="bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl p-6 text-white shadow-xl">
            <h3 className="text-lg font-bold mb-4">📊 消费统计</h3>
            <div className="space-y-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-white/80 text-sm mb-1">总支出</p>
                <p className="text-2xl font-bold">¥{analysis.summary.total_expense}</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-white/80 text-sm mb-1">消费记录</p>
                <p className="text-2xl font-bold">{analysis.summary.total_rows} 条</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-white/80 text-sm mb-1">消费类型</p>
                <p className="text-2xl font-bold">{Object.keys(analysis.category_analysis).length} 种</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <p className="text-white/80 text-sm mb-1">消费最多</p>
                <p className="text-xl font-bold">{analysis.top_category.name}</p>
                <p className="text-sm">¥{analysis.top_category.amount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 消费对比表格 */}
      <div className="mt-6">
        <CategoryComparison />
      </div>

      {/* 重置数据按钮 */}
      <div className="mt-6 bg-red-50 rounded-xl p-4 lg:p-6 border border-red-200">
        <h3 className="text-base lg:text-lg font-bold text-red-800 mb-3 flex items-center gap-2">
          <RotateCcw className="w-5 h-5" />
          重置数据
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          点击下方按钮可以将所有消费记录和消费类型恢复到系统默认状态。此操作不可撤销，请谨慎使用！
        </p>
        <button
          onClick={() => {
            if (confirm('确定要重置所有数据吗？此操作将清除所有自定义数据并恢复到默认状态，不可撤销！')) {
              resetData();
            }
          }}
          className="px-4 lg:px-6 py-2 lg:py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 flex items-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          重置为默认数据
        </button>
      </div>
    </div>
  );
};