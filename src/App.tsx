/**
 * 应用根组件
 * 整合路由、认证守卫、数据加载
 */
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Calendar } from './pages/Calendar';
import { Savings } from './pages/Savings';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { useAuthStore } from './store/authStore';
import { useDataStore } from './store/dataStore';

/**
 * 主应用布局组件
 * 包含侧边栏、头部导航和主内容区
 */
const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* 液态流动背景层 */}
      <div className="liquid-bg" />
      {/* 浮动光斑点缀 */}
      <div className="liquid-orb liquid-orb-1" />
      <div className="liquid-orb liquid-orb-2" />
      <div className="liquid-orb liquid-orb-3" />

      {/* 移动端侧边栏遮罩 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={closeSidebar}
        />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onToggleSidebar={toggleSidebar} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

/**
 * 数据加载器
 * 登录后自动从后端加载用户数据
 */
const DataLoader = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  const { fetchAllData } = useDataStore();

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user, fetchAllData]);

  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* 所有需要认证的路由 */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DataLoader>
                <AppLayout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/calendar" element={<Calendar />} />
                    <Route path="/savings" element={<Savings />} />
                  </Routes>
                </AppLayout>
              </DataLoader>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
