import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency, formatPercent } from '../../utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const RegionBar = () => {
  const { analysis } = useDataStore();
  const { category_analysis, summary, top_category } = analysis;

  const sortedCategories = Object.entries(category_analysis)
    .sort(([, a], [, b]) => b.amount - a.amount);

  const labels = sortedCategories.map(([category]) => category);
  const dataValues = sortedCategories.map(([, stats]) => stats.amount);

  const colors = [
    'rgba(59, 130, 246, 0.8)',
    'rgba(16, 185, 129, 0.8)',
    'rgba(249, 115, 22, 0.8)',
    'rgba(139, 92, 246, 0.8)',
    'rgba(236, 72, 153, 0.8)',
    'rgba(20, 184, 166, 0.8)',
    'rgba(251, 146, 60, 0.8)',
    'rgba(99, 102, 241, 0.8)',
  ];

  const backgrounds = labels.map((_, i) => colors[i % colors.length]);
  const borders = labels.map((_, i) => colors[i % colors.length].replace('0.8', '1'));

  const data = {
    labels,
    datasets: [
      {
        label: '消费金额',
        data: dataValues,
        backgroundColor: backgrounds,
        borderColor: borders,
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: backgrounds.map(bg => bg.replace('0.8', '1')),
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(30, 58, 95, 0.95)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => {
            const value = context.raw;
            const percentage = formatPercent(value, summary.total_expense);
            return [
              `消费: ${formatCurrency(value)}`,
              `占比: ${percentage}`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 12,
            weight: 500,
          },
        },
      },
      y: {
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
        },
        ticks: {
          color: '#6B7280',
          callback: (value: any) => `¥${value}`,
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800">消费类型对比</h3>
        <p className="text-sm text-gray-500">各类型消费金额对比分析</p>
      </div>

      <div className="h-80 mb-6">
        <Bar data={data} options={options} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-xs text-blue-600 font-medium">消费最多</span>
          </div>
          <p className="text-lg font-bold text-blue-700">{top_category.name}</p>
          <p className="text-xs text-blue-600">{formatCurrency(top_category.amount)}</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
            <span className="text-xs text-gray-600 font-medium">类型数量</span>
          </div>
          <p className="text-lg font-bold text-gray-700">{labels.length}</p>
          <p className="text-xs text-gray-500">消费类型总数</p>
        </div>
      </div>
    </div>
  );
};