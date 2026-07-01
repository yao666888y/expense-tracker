import { useDataStore } from '../../store/dataStore';
import { formatCurrency, formatPercent } from '../../utils/formatters';

export const CategoryComparison = () => {
  const { analysis } = useDataStore();
  const { category_analysis, summary } = analysis;

  const sortedCategories = Object.entries(category_analysis)
    .sort(([, a], [, b]) => b.amount - a.amount);

  return (
    <div className="glass-card-heavy overflow-hidden">
      <div className="p-6 border-b border-white/10">
        <h3 className="text-lg font-bold text-white">消费类型对比分析</h3>
        <p className="text-sm text-white/50">各类型消费金额详细对比</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-white/5">
              <th className="px-6 py-4 text-left text-sm font-semibold text-white/60">消费类型</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-white/60">总金额</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-white/60">消费次数</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-white/60">平均每次</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-white/60">占比</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-white/60">趋势</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sortedCategories.map(([category, stats]) => {
              const percentage = formatPercent(stats.amount, summary.total_expense);
              const isTop = stats.amount === Math.max(...Object.values(category_analysis).map(c => c.amount));
              
              return (
                <tr key={category} className="hover:bg-white/5">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${isTop ? 'bg-blue-400' : 'bg-white/20'}`}></span>
                      <span className={`font-medium ${isTop ? 'text-blue-300' : 'text-white/80'}`}>
                        {category}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-white">
                    {formatCurrency(stats.amount)}
                  </td>
                  <td className="px-6 py-4 text-right text-white/50">
                    {stats.count} 次
                  </td>
                  <td className="px-6 py-4 text-right text-white/50">
                    {formatCurrency(stats.avgAmount)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      parseFloat(percentage) > 20 ? 'bg-blue-500/25 text-blue-300 border border-blue-400/25' : 'bg-white/10 text-white/60 border border-white/15'
                    }`}>
                      {percentage}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {isTop ? (
                      <span className="inline-flex items-center text-green-300 text-sm font-medium">最高 ↑</span>
                    ) : (
                      <span className="text-white/20">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-white/5 border-t border-white/10">
        <div className="flex items-center justify-between">
          <div className="text-sm text-white/50">
            <span className="font-medium">总计:</span> {sortedCategories.length} 种消费类型
          </div>
          <div className="text-sm font-semibold text-white">
            总支出: {formatCurrency(summary.total_expense)}
          </div>
        </div>
      </div>
    </div>
  );
};
