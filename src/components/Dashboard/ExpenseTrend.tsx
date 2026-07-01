// 消费趋势图组件 - 液态玻璃风格
import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { useDataStore } from '../../store/dataStore';
import { getDailyExpense } from '../../data/expenseData';
import { formatCurrency } from '../../utils/formatters';

Chart.register(...registerables);

export const ExpenseTrend = () => {
  const { records } = useDataStore();
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const dailyData = getDailyExpense(records);
    const sortedDates = Object.keys(dailyData).sort();
    
    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: sortedDates.map(date => date.substring(5)),
        datasets: [{
          label: '每日消费',
          data: sortedDates.map(date => dailyData[date]),
          borderColor: 'rgba(96, 165, 250, 0.9)',
          backgroundColor: 'rgba(96, 165, 250, 0.15)',
          tension: 0.3,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: 'rgba(96, 165, 250, 0.9)',
          pointBorderColor: 'rgba(255, 255, 255, 0.8)',
          pointBorderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        color: 'rgba(255, 255, 255, 0.7)',
        plugins: {
          legend: {
            position: 'top',
            labels: { color: 'rgba(255, 255, 255, 0.7)', padding: 20 },
          },
          title: {
            display: true,
            text: '消费趋势变化',
            font: { size: 16, weight: 'bold' },
            color: 'rgba(255, 255, 255, 0.9)',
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
          x: {
            ticks: { color: 'rgba(255, 255, 255, 0.5)' },
            grid: { color: 'rgba(255, 255, 255, 0.1)' },
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: 'rgba(255, 255, 255, 0.5)',
              callback: function(value) { return '¥' + value; },
            },
            grid: { color: 'rgba(255, 255, 255, 0.1)' },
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
      <h3 className="text-lg font-bold text-white mb-4">📈 消费趋势</h3>
      <div style={{ height: '300px' }}>
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};
