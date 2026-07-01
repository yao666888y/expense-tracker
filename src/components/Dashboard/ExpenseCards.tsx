// 消费概览卡片组件 - 液态玻璃风格
import { TrendingUp, TrendingDown, DollarSign, Calendar, Receipt, CreditCard } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  description?: string;
  color: 'blue' | 'green' | 'orange' | 'purple' | 'red';
}

// 液态玻璃卡片色系配置
const colorConfig = {
  blue: {
    iconBg: 'bg-blue-500/25',
    iconBorder: 'border-blue-400/30',
    text: 'text-blue-300',
    border: 'border-blue-400/30',
  },
  green: {
    iconBg: 'bg-emerald-500/25',
    iconBorder: 'border-emerald-400/30',
    text: 'text-emerald-300',
    border: 'border-emerald-400/30',
  },
  orange: {
    iconBg: 'bg-orange-500/25',
    iconBorder: 'border-orange-400/30',
    text: 'text-orange-300',
    border: 'border-orange-400/30',
  },
  purple: {
    iconBg: 'bg-purple-500/25',
    iconBorder: 'border-purple-400/30',
    text: 'text-purple-300',
    border: 'border-purple-400/30',
  },
  red: {
    iconBg: 'bg-red-500/25',
    iconBorder: 'border-red-400/30',
    text: 'text-red-300',
    border: 'border-red-400/30',
  },
};

// 单个玻璃统计卡片
const StatCard = ({ title, value, icon, trend, description, color }: StatCardProps) => {
  const colors = colorConfig[color];

  return (
    <div className={`glass-card-heavy p-6 hover:shadow-glass-lg hover:scale-[1.02] transition-all duration-300 ${colors.border}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-glass ${colors.iconBg} backdrop-blur-[6px] border ${colors.iconBorder} flex items-center justify-center shadow-glass-sm`}>
          <div className={colors.text}>{icon}</div>
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-full backdrop-blur-[4px] ${trend >= 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/25' : 'bg-red-500/20 text-red-300 border border-red-400/25'}`}>
            {trend >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <h3 className="text-white/60 text-sm font-medium mb-2">{title}</h3>
      <p className="text-3xl font-bold text-white mb-1">{value}</p>
      {description && (
        <p className="text-white/40 text-xs">{description}</p>
      )}
    </div>
  );
};

// 消费概览卡片容器组件
export const ExpenseCards = () => {
  const { analysis } = useDataStore();
  const { summary } = analysis;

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
