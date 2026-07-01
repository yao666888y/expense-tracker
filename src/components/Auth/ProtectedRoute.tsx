/**
 * 路由守卫组件
 * 包装需要登录才能访问的页面
 * 未登录时显示登录表单
 */
import React, { useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';

interface ProtectedRouteProps {
  /** 子组件（被保护的页面内容） */
  children: React.ReactNode;
}

/**
 * 嵌入式登录表单（用于路由守卫中的未登录状态）
 */
const LoginForm = () => {
  const { devLogin, isLoading } = useAuthStore();
  const [nickname, setNickname] = React.useState('');
  const [error, setError] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nickname.trim()) {
      setError('请输入昵称');
      return;
    }

    try {
      await devLogin(nickname.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败，请重试');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
          {error}
        </div>
      )}
      <input
        type="text"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        placeholder="输入你的昵称"
        maxLength={32}
        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/50 transition-all"
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <span>进入应用</span>
        )}
      </button>
      <p className="text-white/30 text-xs text-center">
        数据将保存在云端，多设备同步
      </p>
    </form>
  );
};

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, isLoading, initAuth } = useAuthStore();

  // 组件挂载时检查认证状态
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // 正在检查登录状态：显示加载动画
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="liquid-bg" />
        <div className="relative z-10 text-center">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">正在加载...</p>
        </div>
      </div>
    );
  }

  // 未登录：显示登录页面
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
        {/* 液态流动背景 */}
        <div className="liquid-bg" />
        <div className="liquid-orb liquid-orb-1" />
        <div className="liquid-orb liquid-orb-2" />
        <div className="liquid-orb liquid-orb-3" />

        {/* 登录卡片 */}
        <div className="relative z-10 w-full max-w-md mx-4">
          <div className="bg-white/10 backdrop-blur-[20px] border border-white/20 rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-[6px] border border-white/25 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <span className="text-white text-2xl">📊</span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-1">生活费管理</h1>
              <p className="text-white/60 text-sm">请登录后使用</p>
            </div>

            <LoginForm />
          </div>
        </div>
      </div>
    );
  }

  // 已登录：正常渲染子组件
  return <>{children}</>;
};
