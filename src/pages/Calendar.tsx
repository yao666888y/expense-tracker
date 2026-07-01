// 消费日历页面 - 液态玻璃风格
import { ExpenseCalendar } from '../components/Dashboard/ExpenseCalendar';
import { ExpenseManager } from '../components/Dashboard/ExpenseManager';

export const Calendar = () => {
  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <h1 className="text-xl lg:text-3xl font-bold text-white mb-2">消费日历</h1>
        <p className="text-sm lg:text-base text-white/50">
          以热力图形式直观展示每日消费情况，支持翻页查看历史数据
        </p>
      </div>

      <div className="mb-6 lg:mb-8"><ExpenseCalendar /></div>
      <ExpenseManager />
    </div>
  );
};
