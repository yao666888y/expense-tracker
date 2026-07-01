import { TrendingUp, TrendingDown, DollarSign, Package, ShoppingBag, Users } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  description?: string;
  color: 'blue' | 'green' | 'orange' | 'purple' | 'red';
}

// 液态玻璃卡片色系配置 - 每种颜色配对应渐变
const colorConfig = {
  blue: {
    bg: 'from-blue-500/30 to-blue-600/20',
    light: 'bg-blue-400/20',
    text: 'text-blue-300',
    border: 'border-blue-400/30',
    iconBg: 'bg-blue-500/25',
    iconBorder: 'border-blue-400/30',
  },
  green: {
    bg: 'from-emerald-500/30 to-emerald-600/20',
    light: 'bg-emerald-400/20',
    text: 'text-emerald-300',
    border: 'border-emerald-400/30',
    iconBg: 'bg-emerald-500/25',
    iconBorder: 'border-emerald-400/30',
  },
  orange: {
    bg: 'from-orange-500/30 to-orange-600/20',
    light: 'bg-orange-400/20',
    text: 'text-orange-300',
    border: 'border-orange-400/30',
    iconBg: 'bg-orange-500/25',
    iconBorder: 'border-orange-400/30',
  },
  purple: {
    bg: 'from-purple-500/30 to-purple-600/20',
    light: 'bg-purple-400/20',
    text: 'text-purple-300',
    border: 'border-purple-400/30',
    iconBg: 'bg-purple-500/25',
    iconBorder: 'border-purple-400/30',
  },
  red: {
    bg: 'from-red-500/30 to-red-600/20',
    light: 'bg-red-400/20',
    text: 'text-red-300',
    border: 'border-red-400/30',
    iconBg: 'bg-red-500/25',
    iconBorder: 'border-red-400/30',
  },
};

const StatCard = ({ title, value, icon, trend, description, color }: StatCardProps) => {
  const colors = colorConfig[color];

  return (
    <div className={`glass-card-heavy p-6 hover:shadow-glass-lg hover:scale-[1.02] transition-all duration-300 ${colors.border}`}>
      <div className="flex items-start justify-between mb-4">
        {/* 图标区域 - 带颜色玻璃效果 */}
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

export const StatCards = () => {
  const { analysis } = useDataStore();
  const { summary, top_category, expense_period } = analysis;

  const stats = [
    {
      title: '总支出',
      value: formatCurrency(summary.total_expense),
      icon: <DollarSign className="w-6 h-6" />,
      color: 'red' as const,
      description: `数据范围: ${expense_period.start_date} ~ ${expense_period.end_date}`,
    },
    {
      title: '消费天数',
      value: `${summary.total_days} 天`,
      icon: <ShoppingBag className="w-6 h-6" />,
      color: 'blue' as const,
      description: '记录消费的天数',
    },
    {
      title: '日均消费',
      value: formatCurrency(summary.avg_daily_expense),
      icon: <Package className="w-6 h-6" />,
      color: 'orange' as const,
      description: '平均每天支出',
    },
    {
      title: '消费记录数',
      value: summary.total_rows,
      icon: <Users className="w-6 h-6" />,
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
