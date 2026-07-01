// 消费概览卡片组件
import { TrendingUp, TrendingDown, DollarSign, Calendar, Receipt, CreditCard } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency, formatNumber } from '../../utils/formatters';

// 统计卡片组件属性
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  description?: string;
  color: 'blue' | 'green' | 'orange' | 'purple' | 'red';
}

// 颜色配置映射
const colorConfig = {
  blue: {
    bg: 'from-blue-500 to-blue-700',
    light: 'bg-blue-50',
    text: 'text-blue-600',
    border: 'border-blue-200',
  },
  green: {
    bg: 'from-emerald-500 to-emerald-700',
    light: 'bg-emerald-50',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
  },
  orange: {
    bg: 'from-orange-500 to-orange-700',
    light: 'bg-orange-50',
    text: 'text-orange-600',
    border: 'border-orange-200',
  },
  purple: {
    bg: 'from-purple-500 to-purple-700',
    light: 'bg-purple-50',
    text: 'text-purple-600',
    border: 'border-purple-200',
  },
  red: {
    bg: 'from-red-500 to-red-700',
    light: 'bg-red-50',
    text: 'text-red-600',
    border: 'border-red-200',
  },
};

// 单个统计卡片
const StatCard = ({ title, value, icon, trend, description, color }: StatCardProps) => {
  const colors = colorConfig[color];

  return (
    <div className={`bg-white rounded-2xl p-6 shadow-sm border ${colors.border} hover:shadow-lg transition-shadow`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${colors.light} flex items-center justify-center`}>
          <div className={colors.text}>{icon}</div>
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-sm font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <h3 className="text-gray-500 text-sm font-medium mb-2">{title}</h3>
      <p className="text-3xl font-bold text-gray-800 mb-1">{value}</p>
      {description && (
        <p className="text-gray-400 text-xs">{description}</p>
      )}
    </div>
  );
};

// 数据概览卡片容器组件
export const ExpenseCards = () => {
  const { analysis } = useDataStore();
  const { summary, top_category } = analysis;

  const stats = [
    {
      title: '总支出',
      value: formatCurrency(summary.total_expense),
      icon: <DollarSign className="w-6 h-6" />,
      color: 'red' as const,
      description: `数据范围: ${analysis.expense_period.start_date} ~ ${analysis.expense_period.end_date}`,
    },
    {
      title: '消费天数',
      value: `${summary.total_days} 天`,
      icon: <Calendar className="w-6 h-6" />,
      color: 'blue' as const,
      description: '记录消费的天数',
    },
    {
      title: '日均消费',
      value: formatCurrency(summary.avg_daily_expense),
      icon: <CreditCard className="w-6 h-6" />,
      color: 'orange' as const,
      description: '平均每天的支出金额',
    },
    {
      title: '消费记录数',
      value: summary.total_rows,
      icon: <Receipt className="w-6 h-6" />,
      color: 'purple' as const,
      description: `平均单笔: ¥${summary.avg_per_transaction}`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};