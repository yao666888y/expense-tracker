import { useDataStore } from '../../store/dataStore';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export const CategoryComparison = () => {
  const { analysis } = useDataStore();
  const { category_analysis, summary } = analysis;

  const sortedCategories = Object.entries(category_analysis)
    .sort(([, a], [, b]) => b.amount - a.amount);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-bold text-gray-800">消费类型对比分析</h3>
        <p className="text-sm text-gray-500">各类型消费金额详细对比</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">消费类型</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">总金额</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">消费次数</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">平均每次</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">占比</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">趋势</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedCategories.map(([category, stats]) => {
              const percentage = formatPercent(stats.amount, summary.total_expense);
              const isTop = stats.amount === Math.max(...Object.values(category_analysis).map(c => c.amount));
              
              return (
                <tr key={category} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${isTop ? 'bg-blue-500' : 'bg-gray-300'}`}></span>
                      <span className={`font-medium ${isTop ? 'text-blue-700' : 'text-gray-800'}`}>
                        {category}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-gray-900">
                    {formatCurrency(stats.amount)}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-600">
                    {stats.count} 次
                  </td>
                  <td className="px-6 py-4 text-right text-gray-600">
                    {formatCurrency(stats.avgAmount)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      parseFloat(percentage) > 20 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {percentage}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {isTop ? (
                      <span className="inline-flex items-center text-emerald-600 text-sm font-medium">
                        最高 ↑
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <span className="font-medium">总计:</span> {sortedCategories.length} 种消费类型
          </div>
          <div className="text-sm font-semibold text-gray-900">
            总支出: {formatCurrency(summary.total_expense)}
          </div>
        </div>
      </div>
    </div>
  );
};