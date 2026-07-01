// 消费日历热力图组件 - 液态玻璃风格
import { useMemo, useState } from 'react';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';

const WEEK_DAYS = ['一', '二', '三', '四', '五', '六', '日'] as const;
const WEEK_DAYS_SHORT = ['一', '二', '三', '四', '五', '六', '日'] as const;
const MONTH_NAMES = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

const getHeatColor = (amount: number, maxAmount: number): { bg: string; text: string } => {
  if (amount === 0) return { bg: 'bg-white/10', text: 'text-white/30' };
  const ratio = amount / maxAmount;
  if (ratio <= 0.25) return { bg: 'bg-green-500/40', text: 'text-green-300' };
  if (ratio <= 0.5) return { bg: 'bg-green-500/60', text: 'text-white' };
  if (ratio <= 0.75) return { bg: 'bg-orange-500/60', text: 'text-white' };
  return { bg: 'bg-red-500/70', text: 'text-white' };
};

const generateCalendarGrid = (records: { date: string; amount: number }[], startDate: Date, endDate: Date) => {
  const dailyAmounts: Record<string, number> = {};
  let maxAmount = 0;
  records.forEach((r) => {
    dailyAmounts[r.date] = (dailyAmounts[r.date] || 0) + r.amount;
    if (dailyAmounts[r.date] > maxAmount) maxAmount = dailyAmounts[r.date];
  });

  const startDay = startDate.getDay();
  const offsetStart = new Date(startDate);
  const daysFromMonday = startDay === 0 ? 6 : startDay - 1;
  offsetStart.setDate(offsetStart.getDate() - daysFromMonday);

  const endDay = endDate.getDay();
  const offsetEnd = new Date(endDate);
  if (endDay !== 0) offsetEnd.setDate(offsetEnd.getDate() + (7 - endDay));

  const weeks: { date: Date; dateStr: string; amount: number; isInRange: boolean }[][] = [];
  const current = new Date(offsetStart);

  while (current <= offsetEnd) {
    const week: { date: Date; dateStr: string; amount: number; isInRange: boolean }[] = [];
    for (let day = 0; day < 7; day++) {
      const dateStr = current.toISOString().split('T')[0];
      const isInRange = current >= startDate && current <= endDate;
      week.push({ date: new Date(current), dateStr, amount: dailyAmounts[dateStr] || 0, isInRange });
      current.setDate(current.getDate() + 1);
    }
    weeks.push(week);
  }

  const monthLabels: { weekIndex: number; label: string }[] = [];
  weeks.forEach((week, idx) => {
    const month = week[0].date.getMonth();
    const prevMonth = idx > 0 ? weeks[idx - 1][0].date.getMonth() : -1;
    if (month !== prevMonth) monthLabels.push({ weekIndex: idx, label: MONTH_NAMES[month] });
  });

  return { weeks, monthLabels, maxAmount };
};

export const ExpenseCalendar = () => {
  const { records } = useDataStore();
  const [monthOffset, setMonthOffset] = useState(0);
  const [hoveredDay, setHoveredDay] = useState<{ dateStr: string; amount: number; x: number; y: number } | null>(null);

  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth() + 1 + monthOffset, 0);
    const start = new Date(end.getFullYear(), end.getMonth() - 2, 1);
    return { startDate: start, endDate: end };
  }, [monthOffset]);

  const filteredRecords = useMemo(() => {
    const startStr = startDate.toISOString().split('T')[0];
    const endStr = endDate.toISOString().split('T')[0];
    return records.filter((r) => r.date >= startStr && r.date <= endStr).map((r) => ({ date: r.date, amount: r.amount }));
  }, [records, startDate, endDate]);

  const { weeks, monthLabels, maxAmount } = useMemo(
    () => generateCalendarGrid(filteredRecords, startDate, endDate),
    [filteredRecords, startDate, endDate],
  );

  const totalInRange = filteredRecords.reduce((sum, r) => sum + r.amount, 0);
  const daysWithRecords = new Set(filteredRecords.map((r) => r.date)).size;

  return (
    <div className="glass-card p-4 lg:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl lg:text-2xl font-bold text-white flex items-center gap-2">
          📅 消费日历热力图
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={() => setMonthOffset((o) => o - 1)} className="p-2 rounded-glass hover:bg-white/10 text-white/60 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-white/70 min-w-[100px] text-center">
            {startDate.getFullYear()}年{MONTH_NAMES[startDate.getMonth()]} - {MONTH_NAMES[endDate.getMonth()]}
          </span>
          <button onClick={() => monthOffset < 0 && setMonthOffset((o) => o + 1)} disabled={monthOffset >= 0}
            className={`p-2 rounded-glass transition-colors ${monthOffset < 0 ? 'hover:bg-white/10 text-white/60' : 'text-white/20 cursor-not-allowed'}`}>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: '总消费', value: formatCurrency(totalInRange), bg: 'bg-blue-500/10', text: 'text-blue-300', subtext: 'text-blue-200' },
          { label: '有消费天数', value: `${daysWithRecords} 天`, bg: 'bg-green-500/10', text: 'text-green-300', subtext: 'text-green-200' },
          { label: '日均消费', value: daysWithRecords > 0 ? formatCurrency(Math.round(totalInRange / daysWithRecords)) : '¥0', bg: 'bg-purple-500/10', text: 'text-purple-300', subtext: 'text-purple-200' },
        ].map((stat, i) => (
          <div key={i} className={`${stat.bg} backdrop-blur-[4px] rounded-glass p-3 text-center border border-white/10`}>
            <p className="text-xs text-white/50 mb-1">{stat.label}</p>
            <p className={`text-lg font-bold ${stat.text}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex min-w-full">
          <div className="flex flex-col mr-2 pt-6">
            {WEEK_DAYS_SHORT.map((day) => (
              <div key={day} className="h-[14px] lg:h-[16px] flex items-center justify-end pr-1 mb-[3px]">
                <span className="text-[10px] lg:text-xs text-white/30">{day}</span>
              </div>
            ))}
          </div>
          <div className="flex-1 relative">
            <div className="flex mb-1 h-5 relative">
              {monthLabels.map((ml, idx) => (
                <span key={idx} className="absolute text-[10px] lg:text-xs text-white/40 font-medium" style={{ left: `${ml.weekIndex * 18}px` }}>{ml.label}</span>
              ))}
            </div>
            <div className="flex gap-[3px]">
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-[3px]">
                  {week.map((day) => {
                    const colors = getHeatColor(day.amount, maxAmount);
                    const isToday = day.dateStr === new Date().toISOString().split('T')[0];
                    return (
                      <div key={day.dateStr}
                        className={`w-[14px] h-[14px] lg:w-[16px] lg:h-[16px] rounded-sm cursor-pointer transition-transform hover:scale-125 hover:z-10 ${day.isInRange ? colors.bg : 'bg-white/5'} ${isToday ? 'ring-2 ring-blue-400 ring-offset-1 ring-offset-transparent' : ''}`}
                        title={`${day.dateStr}: ${day.amount > 0 ? formatCurrency(day.amount) : '无消费'}`}
                        onMouseEnter={(e) => { const rect = (e.target as HTMLElement).getBoundingClientRect(); setHoveredDay({ dateStr: day.dateStr, amount: day.amount, x: rect.left + rect.width / 2, y: rect.top - 8 }); }}
                        onMouseLeave={() => setHoveredDay(null)} />
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-4 justify-end">
              <span className="text-xs text-white/30">少</span>
              <div className="w-[14px] h-[14px] rounded-sm bg-white/10" />
              <div className="w-[14px] h-[14px] rounded-sm bg-green-500/40" />
              <div className="w-[14px] h-[14px] rounded-sm bg-green-500/60" />
              <div className="w-[14px] h-[14px] rounded-sm bg-orange-500/60" />
              <div className="w-[14px] h-[14px] rounded-sm bg-red-500/70" />
              <span className="text-xs text-white/30">多</span>
            </div>
          </div>
        </div>
      </div>

      {hoveredDay && (
        <div className="fixed z-50 bg-white/15 backdrop-blur-[12px] border border-white/25 text-white text-xs rounded-glass px-3 py-2 shadow-glass pointer-events-none"
          style={{ left: `${hoveredDay.x}px`, top: `${hoveredDay.y - 40}px`, transform: 'translateX(-50%)' }}>
          <p className="font-medium">{hoveredDay.dateStr}</p>
          <p>{hoveredDay.amount > 0 ? `消费 ${formatCurrency(hoveredDay.amount)}` : '无消费记录'}</p>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 text-white/30 text-xs">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <span>每个色块代表一天的消费金额。颜色越深，消费越高。蓝色边框标记今天。</span>
      </div>
    </div>
  );
};
