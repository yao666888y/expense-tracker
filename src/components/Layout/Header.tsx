/**
 * 头部导航组件
 * 显示搜索框、通知按钮、当前登录用户信息和登出按钮
 */
import { BarChart3, Bell, Search, User, Menu, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';

export const Header = ({ onToggleSidebar }: { onToggleSidebar: () => void }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuthStore();

  return (
    <header className="bg-white/10 backdrop-blur-[16px] border-b border-white/15 px-4 lg:px-6 py-3 lg:py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* 移动端汉堡菜单按钮 */}
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-glass transition-colors mr-1"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="w-10 h-10 bg-white/20 backdrop-blur-[6px] border border-white/25 rounded-glass flex items-center justify-center shadow-glass-sm">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg lg:text-xl font-bold text-white">大学生生活费分析仪表盘</h1>
            <p className="text-xs lg:text-sm text-white/50">智能生活费预测与管理</p>
          </div>
        </div>

        <div className="flex items-center gap-3 lg:gap-4">
          {/* 搜索框 - 移动端隐藏 */}
          <div className="hidden sm:block relative">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white/10 backdrop-blur-[8px] border border-white/20 rounded-lg text-sm text-white placeholder-white/40
                         focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/30 w-40 lg:w-64 transition-all"
            />
          </div>

          <button className="relative p-2 hover:bg-white/10 rounded-glass transition-colors">
            <Bell className="w-5 h-5 text-white/70" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full shadow-lg shadow-red-400/50"></span>
          </button>

          {/* 用户信息区域 */}
          <div className="flex items-center gap-2 lg:gap-3 pl-3 lg:pl-4 border-l border-white/15">
            <div className="w-8 h-8 bg-white/20 backdrop-blur-[6px] border border-white/25 rounded-full flex items-center justify-center shadow-glass-sm">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block text-sm">
              <p className="font-medium text-white">
                {user?.nickname || '用户'}
              </p>
            </div>
            {/* 登出按钮 */}
            <button
              onClick={logout}
              className="p-2 hover:bg-white/10 rounded-glass transition-colors text-white/50 hover:text-white"
              title="退出登录"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
