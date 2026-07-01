// 消费日历热力图组件 — GitHub 贡献图风格
import { useMemo, useState } from 'react';
import { useDataStore } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';

// 每周天数常量
const WEEK_DAYS = ['一', '二', '三', '四', '五', '六', '日'] as const;
const WEEK_DAYS_SHORT = ['一', '二', '三', '四', '五', '六', '日'] as const;

// 月份名称
const MONTH_NAMES = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

/**
 * 根据消费金额返回热力图颜色
 * level 0: 无消费 (灰色)
 * level 1-4: 从浅到深的蓝色/红色
 */
const getHeatColor = (amount: number, maxAmount: number): { bg: string; text: string } => {
  if (amount === 0) return { bg: 'bg-gray-100', text: 'text-gray-400' };
  const ratio = amount / maxAmount;
  if (ratio <= 0.25) return { bg: 'bg-green-200', text: 'text-green-800' };
  if (ratio <= 0.5) return { bg: 'bg-green-400', text: 'text-white' };
  if (ratio <= 0.75) return { bg: 'bg-orange-400', text: 'text-white' };
  return { bg: 'bg-red-500', text: 'text-white' };
};

/**
 * 生成指定日期范围的日历网格数据
 */
const generateCalendarGrid = (records: { date: string; amount: number }[], startDate: Date, endDate: Date) => {
  // 按日期汇总消费金额
  const dailyAmounts: Record<string, number> = {};
  let maxAmount = 0;
  records.forEach((r) => {
    dailyAmounts[r.date] = (dailyAmounts[r.date] || 0) + r.amount;
    if (dailyAmounts[r.date] > maxAmount) maxAmount = dailyAmounts[r.date];
  });

  // 对齐到周一（getDay: 0=周日, 1=周一...6=周六）
  const startDay = startDate.getDay();
  const offsetStart = new Date(startDate);
  // 调整：如果 startDay 是周日(0)，往前推6天；否则往前推 startDay-1 天
  const daysFromMonday = startDay === 0 ? 6 : startDay - 1;
  offsetStart.setDate(offsetStart.getDate() - daysFromMonday);

  // 对齐到周日
  const endDay = endDate.getDay();
  const offsetEnd = new Date(endDate);
  if (endDay !== 0) {
    offsetEnd.setDate(offsetEnd.getDate() + (7 - endDay));
  }

  // 生成周数据
  const weeks: { date: Date; dateStr: string; amount: number; isInRange: boolean }[][] = [];
  const current = new Date(offsetStart);

  while (current <= offsetEnd) {
    const week: { date: Date; dateStr: string; amount: number; isInRange: boolean }[] = [];
    for (let day = 0; day < 7; day++) {
      const dateStr = current.toISOString().split('T')[0];
      const isInRange = current >= startDate && current <= endDate;
      week.push({
        date: new Date(current),
        dateStr,
        amount: dailyAmounts[dateStr] || 0,
        isInRange,
      });
      current.setDate(current.getDate() + 1);
    }
    weeks.push(week);
  }

  // 生成月份标签（记录每列对应的月份，当月变化时显示）
  const monthLabels: { weekIndex: number; label: string }[] = [];
  weeks.forEach((week, idx) => {
    const month = week[0].date.getMonth();
    const prevMonth = idx > 0 ? weeks[idx - 1][0].date.getMonth() : -1;
    if (month !== prevMonth) {
      monthLabels.push({ weekIndex: idx, label: MONTH_NAMES[month] });
    }
  });

  return { weeks, monthLabels, maxAmount };
};

export const ExpenseCalendar = () => {
  const { records } = useDataStore();

  // 当前显示的月份偏移（0=当前，-1=上个月，以此类推）
  const [monthOffset, setMonthOffset] = useState(0);
  // 悬停提示
  const [hoveredDay, setHoveredDay] = useState<{ dateStr: string; amount: number; x: number; y: number } | null>(null);

  // 计算当前展示的日期范围（近3个月）
  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth() + 1 + monthOffset, 0); // 当月最后一天
    const start = new Date(end.getFullYear(), end.getMonth() - 2, 1); // 往前推2个月的第一天
    return { startDate: start, endDate: end };
  }, [monthOffset]);

  // 筛选日期范围内的记录
  const filteredRecords = useMemo(() => {
    const startStr = startDate.toISOString().split('T')[0];
    const endStr = endDate.toISOString().split('T')[0];
    return records
      .filter((r) => r.date >= startStr && r.date <= endStr)
      .map((r) => ({ date: r.date, amount: r.amount }));
  }, [records, startDate, endDate]);

  // 生成日历网格
  const { weeks, monthLabels, maxAmount } = useMemo(
    () => generateCalendarGrid(filteredRecords, startDate, endDate),
    [filteredRecords, startDate, endDate],
  );

  // 统计信息
  const totalInRange = filteredRecords.reduce((sum, r) => sum + r.amount, 0);
  const daysWithRecords = new Set(filteredRecords.map((r) => r.date)).size;

  // 翻页
  const canGoNext = monthOffset < 0;
  const canGoPrev = true; // 可以一直往前翻

  return (
    <div className="bg-white rounded-2xl p-4 lg:p-6 shadow-sm border border-gray-200">
      {/* 标题栏 + 翻页 */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl lg:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <span className="text-2xl">📅</span>
          消费日历热力图
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMonthOffset((o) => o - 1)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
            title="上个月"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-gray-700 min-w-[100px] text-center">
            {startDate.getFullYear()}年{MONTH_NAMES[startDate.getMonth()]} - {MONTH_NAMES[endDate.getMonth()]}
          </span>
          <button
            onClick={() => canGoNext && setMonthOffset((o) => o + 1)}
            disabled={!canGoNext}
            className={`p-2 rounded-lg transition-colors ${
              canGoNext ? 'hover:bg-gray-100 text-gray-600' : 'text-gray-300 cursor-not-allowed'
            }`}
            title="下个月"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 统计概览 */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-blue-50 rounded-lg p-3 text-center">
          <p className="text-xs text-blue-600 mb-1">总消费</p>
          <p className="text-lg font-bold text-blue-800">{formatCurrency(totalInRange)}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <p className="text-xs text-green-600 mb-1">有消费天数</p>
          <p className="text-lg font-bold text-green-800">{daysWithRecords} 天</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-3 text-center">
          <p className="text-xs text-purple-600 mb-1">日均消费</p>
          <p className="text-lg font-bold text-purple-800">
            {daysWithRecords > 0 ? formatCurrency(Math.round(totalInRange / daysWithRecords)) : '¥0'}
          </p>
        </div>
      </div>

      {/* 热力图主体 */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-flex min-w-full">
          {/* 左侧：星期标签 */}
          <div className="flex flex-col mr-2 pt-6">
            {WEEK_DAYS_SHORT.map((day) => (
              <div
                key={day}
                className="h-[14px] lg:h-[16px] flex items-center justify-end pr-1 mb-[3px]"
              >
                <span className="text-[10px] lg:text-xs text-gray-400">{day}</span>
              </div>
            ))}
          </div>

          {/* 右侧：日历网格 + 月份标签 */}
          <div className="flex-1 relative">
            {/* 月份标签行 */}
            <div className="flex mb-1 h-5 relative">
              {monthLabels.map((ml, idx) => (
                <span
                  key={idx}
                  className="absolute text-[10px] lg:text-xs text-gray-500 font-medium"
                  style={{ left: `${ml.weekIndex * 18}px` }}
                >
                  {ml.label}
                </span>
              ))}
            </div>

            {/* 7行（周一~周日）的网格 */}
            <div className="flex gap-[3px]">
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-[3px]">
                  {week.map((day) => {
                    const colors = getHeatColor(day.amount, maxAmount);
                    const isToday =
                      day.dateStr === new Date().toISOString().split('T')[0];

                    return (
                      <div
                        key={day.dateStr}
                        className={`w-[14px] h-[14px] lg:w-[16px] lg:h-[16px] rounded-sm cursor-pointer transition-transform hover:scale-125 hover:z-10 ${
                          day.isInRange ? colors.bg : 'bg-gray-50'
                        } ${isToday ? 'ring-2 ring-blue-400 ring-offset-1' : ''}`}
                        title={`${day.dateStr}: ${day.amount > 0 ? formatCurrency(day.amount) : '无消费'}`}
                        onMouseEnter={(e) => {
                          const rect = (e.target as HTMLElement).getBoundingClientRect();
                          setHoveredDay({
                            dateStr: day.dateStr,
                            amount: day.amount,
                            x: rect.left + rect.width / 2,
                            y: rect.top - 8,
                          });
                        }}
                        onMouseLeave={() => setHoveredDay(null)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            {/* 图例 */}
            <div className="flex items-center gap-2 mt-4 justify-end">
              <span className="text-xs text-gray-400">少</span>
              <div className="w-[14px] h-[14px] rounded-sm bg-gray-100" />
              <div className="w-[14px] h-[14px] rounded-sm bg-green-200" />
              <div className="w-[14px] h-[14px] rounded-sm bg-green-400" />
              <div className="w-[14px] h-[14px] rounded-sm bg-orange-400" />
              <div className="w-[14px] h-[14px] rounded-sm bg-red-500" />
              <span className="text-xs text-gray-400">多</span>
            </div>
          </div>
        </div>
      </div>

      {/* 悬浮提示 */}
      {hoveredDay && (
        <div
          className="fixed z-50 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg pointer-events-none"
          style={{
            left: `${hoveredDay.x}px`,
            top: `${hoveredDay.y - 40}px`,
            transform: 'translateX(-50%)',
          }}
        >
          <p className="font-medium">{hoveredDay.dateStr}</p>
          <p>{hoveredDay.amount > 0 ? `消费 ${formatCurrency(hoveredDay.amount)}` : '无消费记录'}</p>
        </div>
      )}

      {/* 说明 */}
      <div className="mt-4 flex items-start gap-2 text-gray-400 text-xs">
        <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <span>每个色块代表一天的消费金额。颜色越深，消费越高。点击色块查看详情。蓝色边框标记今天。</span>
      </div>
    </div>
  );
};
