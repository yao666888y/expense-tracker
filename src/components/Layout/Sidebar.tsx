import { BarChart3, Package, TrendingUp, X, CalendarDays, PiggyBank } from 'lucide-react';
import { NavLink } from 'react-router-dom';

// 侧边栏导航菜单项组件
const SidebarItem = ({
  to,
  icon: Icon,
  label,
  onClick
}: {
  to: string;
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
}) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-glass transition-all duration-300 ${isActive
        ? 'bg-white/20 backdrop-blur-[8px] text-white shadow-glass border border-white/25'
        : 'text-white/60 hover:bg-white/10 hover:text-white hover:backdrop-blur-[6px]'
      }`
    }
  >
    <Icon className="w-5 h-5" />
    <span className="font-medium">{label}</span>
  </NavLink>
);

// 侧边栏组件 - 支持移动端抽屉式显示
export const Sidebar = ({
  isOpen,
  onClose
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  // 移动端点击菜单项后关闭侧边栏
  const handleNavClick = () => {
    if (isOpen) {
      onClose();
    }
  };

  return (
    <aside className={`
      fixed lg:relative top-0 left-0 z-50
      w-64 min-h-screen p-4 flex flex-col
      /* 液态玻璃侧边栏 */
      bg-white/5 backdrop-blur-[16px] border-r border-white/10
      transform transition-transform duration-300 ease-in-out
      lg:translate-x-0 lg:translate-y-0 lg:static
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      {/* Logo区域 */}
      <div className="mb-8 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Logo图标 - 玻璃效果 */}
          <div className="w-10 h-10 bg-white/20 backdrop-blur-[6px] border border-white/25 rounded-glass flex items-center justify-center shadow-glass-sm">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-white font-bold">生活费管理</h2>
            <p className="text-xs text-white/50">大学生理财助手</p>
          </div>
        </div>
        {/* 移动端关闭按钮 */}
        <button
          onClick={onClose}
          className="lg:hidden p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-glass transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 space-y-3">
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4 px-4">
            主菜单
          </h3>
          <div className="space-y-2">
            <SidebarItem
              to="/"
              icon={BarChart3}
              label="分析仪表盘"
              onClick={handleNavClick}
            />
            <SidebarItem
              to="/calendar"
              icon={CalendarDays}
              label="消费日历"
              onClick={handleNavClick}
            />
            <SidebarItem
              to="/savings"
              icon={PiggyBank}
              label="存钱目标"
              onClick={handleNavClick}
            />
            <SidebarItem
              to="/products"
              icon={Package}
              label="消费记录"
              onClick={handleNavClick}
            />
          </div>
        </div>
      </nav>

      {/* 底部信息 - 玻璃卡片 */}
      <div className="border-t border-white/10 pt-4 mt-4">
        <div className="px-4 py-3 bg-white/10 backdrop-blur-[6px] border border-white/15 rounded-glass">
          <p className="text-xs text-white/50 mb-1">数据更新</p>
          <p className="text-sm text-white font-medium">2024年6月20日</p>
          <p className="text-xs text-white/40 mt-1">生活费分析结果</p>
        </div>
      </div>
    </aside>
  );
};
