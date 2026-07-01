/**
 * 登录页面组件
 * 支持两种登录方式：
 * 1. 微信扫码登录（需要配置微信AppID）
 * 2. 开发环境昵称登录（直接可用）
 */
import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { TrendingUp, User, LogIn, AlertCircle } from 'lucide-react';

export const LoginPage = () => {
  const { devLogin, isLoading } = useAuthStore();
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');

  /**
   * 处理开发环境登录
   */
  const handleDevLogin = async (e: React.FormEvent) => {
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
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* 液态流动背景 */}
      <div className="liquid-bg" />
      <div className="liquid-orb liquid-orb-1" />
      <div className="liquid-orb liquid-orb-2" />
      <div className="liquid-orb liquid-orb-3" />

      {/* 登录卡片 */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/10 backdrop-blur-[20px] border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Logo和标题 */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-[6px] border border-white/25 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">生活费管理</h1>
            <p className="text-white/60 text-sm">大学生理财助手</p>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* 微信扫码登录区域（预留，配置AppID后启用） */}
          <div className="mb-6">
            <h3 className="text-white/70 text-sm font-medium mb-3 text-center">微信扫码登录</h3>
            <div className="bg-white/5 border border-dashed border-white/20 rounded-xl p-8 text-center">
              <div className="w-32 h-32 bg-white/10 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <span className="text-white/30 text-5xl">📱</span>
              </div>
              <p className="text-white/40 text-xs">
                配置微信开放平台 AppID 后即可使用
              </p>
              <p className="text-white/25 text-xs mt-1">
                文件：backend/config.py → WECHAT_APP_ID
              </p>
            </div>
          </div>

          {/* 分隔线 */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/40 text-xs">或使用昵称登录</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* 昵称登录表单 */}
          <form onSubmit={handleDevLogin} className="space-y-4">
            <div>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="输入你的昵称"
                  maxLength={32}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/50 focus:bg-white/15 transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <LogIn className="w-5 h-5" />
              )}
              {isLoading ? '登录中...' : '进入应用'}
            </button>
          </form>

          {/* 底部提示 */}
          <p className="text-white/30 text-xs text-center mt-6">
            登录后数据将保存在云端，多设备同步
          </p>
        </div>
      </div>
    </div>
  );
};
