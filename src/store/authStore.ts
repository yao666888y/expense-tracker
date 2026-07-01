/**
 * 认证状态管理 Store
 * 管理用户登录状态、Token、用户信息
 */
import { create } from 'zustand';
import {
  getToken,
  setToken,
  removeToken,
  devLogin as apiDevLogin,
  getCurrentUser,
  type UserInfo,
} from '../api/client';

// 认证状态接口
interface AuthStore {
  user: UserInfo | null; // 当前用户信息
  token: string | null; // JWT Token
  isLoading: boolean; // 是否正在检查登录状态
  isLoginModalOpen: boolean; // 登录弹窗是否显示

  // 操作方法
  initAuth: () => Promise<void>; // 初始化认证（检查Token有效性）
  devLogin: (nickname: string) => Promise<void>; // 开发环境登录
  logout: () => void; // 登出
  setLoginModalOpen: (open: boolean) => void; // 控制登录弹窗
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: getToken(),
  isLoading: true,
  isLoginModalOpen: false,

  /**
   * 初始化认证状态
   * 应用启动时检查 Token 是否有效
   */
  initAuth: async () => {
    const token = getToken();
    if (!token) {
      set({ isLoading: false });
      return;
    }

    try {
      const user = await getCurrentUser();
      set({ user, token, isLoading: false });
    } catch {
      // Token 无效，清除
      removeToken();
      set({ user: null, token: null, isLoading: false });
    }
  },

  /**
   * 开发环境登录
   * 输入昵称即可登录，不需要微信
   */
  devLogin: async (nickname: string) => {
    set({ isLoading: true });
    try {
      const response = await apiDevLogin(nickname);
      setToken(response.access_token);
      set({
        user: response.user,
        token: response.access_token,
        isLoading: false,
        isLoginModalOpen: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  /**
   * 登出
   * 清除 Token 和用户信息
   */
  logout: () => {
    removeToken();
    set({ user: null, token: null });
    // 刷新页面，清空所有状态
    window.location.href = '/';
  },

  /**
   * 控制登录弹窗显示
   */
  setLoginModalOpen: (open: boolean) => {
    set({ isLoginModalOpen: open });
  },
}));
