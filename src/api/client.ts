/**
 * API 客户端模块
 * 封装所有后端 API 请求，统一处理 Token 和错误
 */

/**
 * 后端 API 基础地址
 * 本地开发：默认 http://localhost:8000
 * 生产环境：通过 VITE_API_URL 环境变量设置（Render 部署时配置）
 */
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// 本地存储中 Token 的键名
const TOKEN_KEY = 'auth_token';

/**
 * 获取存储的 Token
 */
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * 保存 Token 到本地存储
 */
export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * 删除本地存储的 Token（登出时调用）
 */
export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

/**
 * 通用 API 请求函数
 * 自动添加 Token、处理错误
 *
 * @param endpoint API 路径（如 "/data/expenses"）
 * @param options 请求选项
 * @returns 响应数据
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  // 构建请求头：JSON格式 + Token认证
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  // 处理 401 未授权：Token 过期，跳转登录页
  if (response.status === 401) {
    removeToken();
    window.location.href = '/login';
    throw new Error('登录已过期，请重新登录');
  }

  // 处理 204 No Content（删除成功等）
  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json();

  // 处理其他错误
  if (!response.ok) {
    throw new Error(data.detail || `请求失败: ${response.status}`);
  }

  return data as T;
}

// ============================================================
// 类型定义（与后端 Schema 对应）
// ============================================================

/** 用户信息 */
export interface UserInfo {
  id: string;
  nickname: string;
  avatar_url: string | null;
  created_at: string | null;
}

/** 登录响应 */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: UserInfo;
}

/** 消费记录 */
export interface ExpenseRecord {
  id: string;
  date: string;
  category: string;
  amount: number;
  description: string | null;
  payment_method: string | null;
  created_at?: string;
}

/** 创建消费记录参数 */
export interface ExpenseRecordCreate {
  date: string;
  category: string;
  amount: number;
  description?: string;
  payment_method?: string;
}

/** 更新消费记录参数 */
export interface ExpenseRecordUpdate {
  date?: string;
  category?: string;
  amount?: number;
  description?: string;
  payment_method?: string;
}

/** 消费类型 */
export interface CategoryItem {
  id: number;
  category_name: string;
}

/** 预算数据 */
export interface BudgetData {
  total_budget: number;
  category_budgets: Record<string, number>;
}

/** 存钱目标 */
export interface SavingsGoal {
  id: string;
  name: string;
  target_amount: number;
  icon: string;
  color: string;
  created_at: string;
  saved: number;
}

/** 创建存钱目标参数 */
export interface SavingsGoalCreate {
  name: string;
  target_amount: number;
  icon?: string;
  color?: string;
}

/** 存钱记录 */
export interface SavingsRecord {
  id: string;
  date: string;
  amount: number;
  goal_id: string;
  note: string | null;
}

/** 创建存钱记录参数 */
export interface SavingsRecordCreate {
  date: string;
  amount: number;
  goal_id: string;
  note?: string;
}

// ============================================================
// 认证 API
// ============================================================

/**
 * 开发环境登录（用昵称直接登录）
 */
export async function devLogin(nickname: string): Promise<TokenResponse> {
  const data = await request<TokenResponse>('/auth/dev-login', {
    method: 'POST',
    body: JSON.stringify({ nickname }),
  });
  setToken(data.access_token);
  return data;
}

/**
 * 微信登录回调（用code换Token）
 */
export async function wechatLogin(code: string): Promise<TokenResponse> {
  const data = await request<TokenResponse>('/auth/wechat/callback', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  setToken(data.access_token);
  return data;
}

/**
 * 获取微信扫码登录URL
 */
export async function getWechatQrcodeUrl(): Promise<{ url: string; state: string }> {
  return request('/auth/wechat/qrcode');
}

/**
 * 获取当前用户信息
 */
export async function getCurrentUser(): Promise<UserInfo> {
  return request('/auth/me');
}

// ============================================================
// 消费记录 API
// ============================================================

/**
 * 获取消费记录列表
 */
export async function getExpenses(params?: {
  start_date?: string;
  end_date?: string;
  category?: string;
}): Promise<ExpenseRecord[]> {
  const searchParams = new URLSearchParams();
  if (params?.start_date) searchParams.set('start_date', params.start_date);
  if (params?.end_date) searchParams.set('end_date', params.end_date);
  if (params?.category) searchParams.set('category', params.category);

  const query = searchParams.toString();
  return request(`/data/expenses${query ? `?${query}` : ''}`);
}

/**
 * 添加消费记录
 */
export async function createExpense(record: ExpenseRecordCreate): Promise<ExpenseRecord> {
  return request('/data/expenses', {
    method: 'POST',
    body: JSON.stringify(record),
  });
}

/**
 * 更新消费记录
 */
export async function updateExpense(id: string, updates: ExpenseRecordUpdate): Promise<ExpenseRecord> {
  return request(`/data/expenses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

/**
 * 删除消费记录
 */
export async function deleteExpense(id: string): Promise<void> {
  return request(`/data/expenses/${id}`, { method: 'DELETE' });
}

// ============================================================
// 消费类型 API
// ============================================================

/**
 * 获取消费类型列表
 */
export async function getCategories(): Promise<CategoryItem[]> {
  return request('/data/categories');
}

/**
 * 添加消费类型
 */
export async function addCategory(category_name: string): Promise<CategoryItem> {
  return request('/data/categories', {
    method: 'POST',
    body: JSON.stringify({ category_name }),
  });
}

/**
 * 删除消费类型
 */
export async function deleteCategory(id: number): Promise<void> {
  return request(`/data/categories/${id}`, { method: 'DELETE' });
}

// ============================================================
// 预算 API
// ============================================================

/**
 * 获取预算配置
 */
export async function getBudget(): Promise<BudgetData> {
  return request('/data/budget');
}

/**
 * 更新预算配置
 */
export async function updateBudget(data: {
  total_budget?: number;
  category_budgets?: Record<string, number>;
}): Promise<BudgetData> {
  return request('/data/budget', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ============================================================
// 存钱目标 API
// ============================================================

/**
 * 获取存钱目标列表
 */
export async function getSavingsGoals(): Promise<SavingsGoal[]> {
  return request('/data/savings-goals');
}

/**
 * 创建存钱目标
 */
export async function createSavingsGoal(goal: SavingsGoalCreate): Promise<SavingsGoal> {
  return request('/data/savings-goals', {
    method: 'POST',
    body: JSON.stringify(goal),
  });
}

/**
 * 更新存钱目标
 */
export async function updateSavingsGoal(id: string, updates: Partial<SavingsGoalCreate>): Promise<SavingsGoal> {
  return request(`/data/savings-goals/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

/**
 * 删除存钱目标
 */
export async function deleteSavingsGoal(id: string): Promise<void> {
  return request(`/data/savings-goals/${id}`, { method: 'DELETE' });
}

// ============================================================
// 存钱记录 API
// ============================================================

/**
 * 获取存钱记录列表
 */
export async function getSavingsRecords(goal_id?: string): Promise<SavingsRecord[]> {
  const query = goal_id ? `?goal_id=${goal_id}` : '';
  return request(`/data/savings-records${query}`);
}

/**
 * 创建存钱记录
 */
export async function createSavingsRecord(record: SavingsRecordCreate): Promise<SavingsRecord> {
  return request('/data/savings-records', {
    method: 'POST',
    body: JSON.stringify(record),
  });
}

/**
 * 删除存钱记录
 */
export async function deleteSavingsRecord(id: string): Promise<void> {
  return request(`/data/savings-records/${id}`, { method: 'DELETE' });
}
