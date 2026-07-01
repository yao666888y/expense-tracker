// 存钱目标页面
import { SavingsGoalPanel } from '../components/Dashboard/SavingsGoal';

export const Savings = () => {
  return (
    <div className="p-4 lg:p-8">
      {/* 页面标题 */}
      <div className="mb-6 lg:mb-8">
        <h1 className="text-xl lg:text-3xl font-bold text-gray-800 mb-2">存钱目标</h1>
        <p className="text-sm lg:text-base text-gray-500">
          设定存钱目标，记录每一笔存款，让梦想可视化
        </p>
      </div>

      <SavingsGoalPanel />
    </div>
  );
};
