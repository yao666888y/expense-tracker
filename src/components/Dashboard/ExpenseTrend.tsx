// 消费趋势图组件
import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { useDataStore } from '../../store/dataStore';
import { getDailyExpense } from '../../data/expenseData';
import { formatCurrency } from '../../utils/formatters';

// 注册 Chart.js 组件
Chart.register(...registerables);

export const ExpenseTrend = () => {
  const { records } = useDataStore();
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // 销毁旧的图表实例
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // 获取每日消费数据
    const dailyData = getDailyExpense(records);
    const sortedDates = Object.keys(dailyData).sort();
    
    // 创建新的图表
    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: sortedDates.map(date => date.substring(5)), // 只显示月-日
        datasets: [{
          label: '每日消费',
          data: sortedDates.map(date => dailyData[date]),
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.3,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: '消费趋势变化',
            font: {
              size: 16,
              weight: 'bold',
            },
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `消费: ${formatCurrency(context.parsed.y)}`;
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '¥' + value;
              },
            },
          },
        },
      },
    });

    // 清理函数
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [records]);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
      <h3 className="text-lg font-bold text-gray-800 mb-4">📈 消费趋势</h3>
      <div style={{ height: '300px' }}>
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};