import { BarChart3, Bell, Search, User, Menu } from 'lucide-react';
import { useState } from 'react';

// 头部组件 - 支持移动端汉堡菜单
export const Header = ({ onToggleSidebar }: { onToggleSidebar: () => void }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 lg:py-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* 移动端汉堡菜单按钮 */}
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors mr-1"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg lg:text-xl font-bold text-gray-800">大学生生活费分析仪表盘</h1>
            <p className="text-xs lg:text-sm text-gray-500">智能生活费预测与管理</p>
          </div>
        </div>

        <div className="flex items-center gap-3 lg:gap-4">
          {/* 搜索框 - 移动端隐藏 */}
          <div className="hidden sm:block relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-40 lg:w-64"
            />
          </div>

          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* 用户信息 - 移动端简化显示 */}
          <div className="flex items-center gap-2 lg:gap-3 pl-3 lg:pl-4 border-l border-gray-200">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block text-sm">
              <p className="font-medium text-gray-800">管理员</p>
              <p className="text-gray-500">数据分析员</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};