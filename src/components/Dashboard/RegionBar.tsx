import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency, formatPercent } from '../../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export const RegionBar = () => {
  const { analysis } = useDataStore();
  const { category_analysis, summary, top_category } = analysis;
  const sortedCategories = Object.entries(category_analysis).sort(([, a], [, b]) => b.amount - a.amount);
  const labels = sortedCategories.map(([category]) => category);
  const dataValues = sortedCategories.map(([, stats]) => stats.amount);

  const colors = [
    'rgba(96, 165, 250, 0.75)',
    'rgba(52, 211, 153, 0.75)',
    'rgba(251, 146, 60, 0.75)',
    'rgba(167, 139, 250, 0.75)',
    'rgba(244, 114, 182, 0.75)',
    'rgba(45, 212, 191, 0.75)',
    'rgba(253, 224, 71, 0.75)',
    'rgba(148, 163, 184, 0.75)',
  ];

  const backgrounds = labels.map((_, i) => colors[i % colors.length]);
  const borders = labels.map((_, i) => colors[i % colors.length]);

  const data = {
    labels,
    datasets: [{
      label: '消费金额', data: dataValues, backgroundColor: backgrounds, borderColor: borders,
      borderWidth: 2, borderRadius: 8, borderSkipped: false,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    color: 'rgba(255, 255, 255, 0.7)',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#fff', bodyColor: '#fff',
        borderColor: 'rgba(96, 165, 250, 0.6)', borderWidth: 1, padding: 12, cornerRadius: 8,
        callbacks: {
          label: (context: any) => {
            const value = context.raw;
            const percentage = formatPercent(value, summary.total_expense);
            return [`消费: ${formatCurrency(value)}`, `占比: ${percentage}`];
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 12 } } },
      y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: 'rgba(255,255,255,0.5)', callback: (value: any) => `¥${value}` } },
    },
  };

  return (
    <div className="glass-card-heavy p-6">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-white">消费类型对比</h3>
        <p className="text-sm text-white/50">各类型消费金额对比分析</p>
      </div>
      <div className="h-80 mb-6"><Bar data={data} options={options} /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-500/10 backdrop-blur-[4px] rounded-glass p-4 border border-blue-400/20">
          <div className="flex items-center gap-2 mb-2"><div className="w-2 h-2 rounded-full bg-blue-400"></div><span className="text-xs text-blue-300 font-medium">消费最多</span></div>
          <p className="text-lg font-bold text-blue-200">{top_category.name}</p>
          <p className="text-xs text-blue-300/70">{formatCurrency(top_category.amount)}</p>
        </div>
        <div className="bg-white/5 backdrop-blur-[4px] rounded-glass p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2"><div className="w-2 h-2 rounded-full bg-white/30"></div><span className="text-xs text-white/50 font-medium">类型数量</span></div>
          <p className="text-lg font-bold text-white">{labels.length}</p>
          <p className="text-xs text-white/40">消费类型总数</p>
        </div>
      </div>
    </div>
  );
};
