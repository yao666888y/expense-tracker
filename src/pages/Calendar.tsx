// 消费日历页面 — 热力图 + 消费记录一览
import { ExpenseCalendar } from '../components/Dashboard/ExpenseCalendar';
import { ExpenseManager } from '../components/Dashboard/ExpenseManager';

export const Calendar = () => {
  return (
    <div className="p-4 lg:p-8">
      {/* 页面标题 */}
      <div className="mb-6 lg:mb-8">
        <h1 className="text-xl lg:text-3xl font-bold text-gray-800 mb-2">消费日历</h1>
        <p className="text-sm lg:text-base text-gray-500">
          以热力图形式直观展示每日消费情况，支持翻页查看历史数据
        </p>
      </div>

      {/* 消费日历热力图 */}
      <div className="mb-6 lg:mb-8">
        <ExpenseCalendar />
      </div>

      {/* 消费记录列表 */}
      <ExpenseManager />
    </div>
  );
};
