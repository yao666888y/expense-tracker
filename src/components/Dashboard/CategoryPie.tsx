// 消费类型占比饼图组件 - 液态玻璃风格
import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { useDataStore } from '../../store/dataStore';
import { getCategoryExpense } from '../../data/expenseData';
import { formatCurrency } from '../../utils/formatters';

Chart.register(...registerables);

export const CategoryPie = () => {
  const { records } = useDataStore();
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const categoryData = getCategoryExpense(records);
    const categories = Object.keys(categoryData);
    const amounts = Object.values(categoryData);
    
    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    const colors = [
      'rgba(255, 99, 132, 0.85)',
      'rgba(54, 162, 235, 0.85)',
      'rgba(255, 205, 86, 0.85)',
      'rgba(75, 192, 192, 0.85)',
      'rgba(153, 102, 255, 0.85)',
      'rgba(255, 159, 64, 0.85)',
      'rgba(199, 199, 199, 0.85)',
      'rgba(83, 102, 255, 0.85)',
    ];

    chartInstance.current = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: categories,
        datasets: [{
          data: amounts,
          backgroundColor: colors.slice(0, categories.length),
          borderWidth: 2,
          borderColor: 'rgba(255, 255, 255, 0.2)',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        color: 'rgba(255, 255, 255, 0.7)',
        plugins: {
          legend: {
            position: 'right',
            labels: {
              padding: 20,
              usePointStyle: true,
              color: 'rgba(255, 255, 255, 0.7)',
            },
          },
          title: {
            display: true,
            text: '消费类型占比',
            font: { size: 16, weight: 'bold' },
            color: 'rgba(255, 255, 255, 0.9)',
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                const percentage = ((context.parsed / total) * 100).toFixed(1);
                return `${context.label}: ${formatCurrency(context.parsed)} (${percentage}%)`;
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [records]);

  return (
    <div className="glass-card-heavy p-6">
      <h3 className="text-lg font-bold text-white mb-4">🏷️ 消费类型占比</h3>
      <div style={{ height: '300px' }}>
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};
