// 生活费预测面板组件 - 液态玻璃风格
import { TrendingUp, AlertCircle, DollarSign, Calendar } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';

export const PredictionPanel = () => {
  const { analysis } = useDataStore();
  const { prediction } = analysis;

  const suggestedBudget = Math.round(prediction.monthly_prediction * 1.1);
  const emergencyFund = Math.round(prediction.monthly_prediction * 0.1);

  return (
    <div className="bg-white/15 backdrop-blur-[16px] border border-white/25 rounded-glass-lg p-4 lg:p-8 shadow-glass-lg mb-6 lg:mb-8 text-white">
      <div className="flex items-center gap-3 mb-4 lg:mb-6">
        <TrendingUp className="w-6 lg:w-8 h-6 lg:h-8" />
        <h2 className="text-xl lg:text-2xl font-bold">生活费智能预测</h2>
      </div>

      {/* 核心数据卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-4 lg:mb-6">
        <div className="bg-white/15 backdrop-blur-[6px] rounded-glass p-4 lg:p-6 border border-white/20">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5" />
            <p className="text-white/70 text-sm font-medium">日均消费</p>
          </div>
          <p className="text-2xl lg:text-3xl font-bold mb-2">{formatCurrency(prediction.daily_avg)}</p>
          <p className="text-white/50 text-xs">基于历史数据计算</p>
        </div>

        <div className="bg-white/25 backdrop-blur-[6px] rounded-glass p-4 lg:p-6 border border-white/30">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5" />
            <p className="text-white/70 text-sm font-medium">预测月度生活费</p>
          </div>
          <p className="text-3xl lg:text-4xl font-bold mb-2">{formatCurrency(prediction.monthly_prediction)}</p>
          <p className="text-white/50 text-xs">基于历史数据预测</p>
        </div>

        <div className="bg-white/15 backdrop-blur-[6px] rounded-glass p-4 lg:p-6 border border-white/20">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5" />
            <p className="text-white/70 text-sm font-medium">建议月预算</p>
          </div>
          <p className="text-2xl lg:text-3xl font-bold mb-2">{formatCurrency(suggestedBudget)}</p>
          <p className="text-white/50 text-xs">包含10%缓冲空间</p>
        </div>
      </div>

      {/* 各类型预测 */}
      <div className="bg-white/8 backdrop-blur-[6px] rounded-glass p-4 lg:p-6 mb-4 lg:mb-6 border border-white/15">
        <h3 className="text-base lg:text-lg font-bold mb-3 lg:mb-4">📊 各类型月度预测消费</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4">
          {Object.entries(prediction.category_predictions)
            .sort(([, a], [, b]) => b - a)
            .map(([category, amount]) => (
              <div key={category} className="bg-white/15 rounded-glass p-3 lg:p-4 border border-white/15">
                <p className="text-white/60 text-xs lg:text-sm mb-1">{category}</p>
                <p className="text-lg lg:text-xl font-bold">{formatCurrency(amount)}</p>
              </div>
            ))}
        </div>
      </div>

      {/* 理财建议 */}
      <div className="bg-white/10 backdrop-blur-[6px] rounded-glass p-4 lg:p-6 border border-white/15">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 lg:w-6 h-5 lg:h-6 mt-1" />
          <div>
            <h3 className="text-base lg:text-lg font-bold mb-2">💡 理财建议</h3>
            <ul className="space-y-2 text-white/80 text-xs lg:text-sm">
              <li>建议每月预留 <strong className="text-white">{formatCurrency(emergencyFund)}</strong> 作为应急资金</li>
              <li>合理控制餐饮消费，可尝试食堂就餐减少外卖支出</li>
              <li>定期记录消费数据，培养良好的理财习惯</li>
              <li>根据实际情况调整预算，避免超支</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
