import { create } from 'zustand';
import { analysisResult, expenseRecords, analyzeExpenseData, DEFAULT_CATEGORIES } from '../data/expenseData';
import type { AnalysisResult, ExpenseRecord } from '../data/expenseData';

// localStorage 存储键名
const STORAGE_KEY_RECORDS = 'expense_records';
const STORAGE_KEY_CATEGORIES = 'expense_categories';
const STORAGE_KEY_BUDGET_TOTAL = 'expense_budget_total';
const STORAGE_KEY_BUDGET_CATEGORIES = 'expense_budget_categories';
const STORAGE_KEY_SAVINGS_GOALS = 'savings_goals';
const STORAGE_KEY_SAVINGS_RECORDS = 'savings_records';

// 从 localStorage 读取数据
const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('读取 localStorage 失败:', e);
  }
  return defaultValue;
};

// 保存数据到 localStorage
const saveToStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('保存 localStorage 失败:', e);
  }
};

// 初始化时从 localStorage 读取数据，如果没有则使用默认数据
const initialRecords = loadFromStorage<ExpenseRecord[]>(STORAGE_KEY_RECORDS, expenseRecords);
const initialCategories = loadFromStorage<string[]>(STORAGE_KEY_CATEGORIES, [...DEFAULT_CATEGORIES]);
const initialAnalysis = analyzeExpenseData(initialRecords);
// 预算数据初始化
const initialBudgetTotal = loadFromStorage<number>(STORAGE_KEY_BUDGET_TOTAL, 2000);
const initialBudgetCategories = loadFromStorage<Record<string, number>>(STORAGE_KEY_BUDGET_CATEGORIES, {});

// 存钱目标类型
export interface SavingsGoal {
  id: string; // 唯一ID
  name: string; // 目标名称，如"暑假旅游"
  targetAmount: number; // 目标金额
  icon: string; // 图标emoji
  color: string; // 主题色
  createdAt: string; // 创建日期
}

// 存钱记录类型
export interface SavingsRecord {
  id: string; // 唯一ID
  date: string; // 存钱日期
  amount: number; // 存入金额
  goalId: string; // 关联的目标ID
  note: string; // 备注
}

// 目标进度类型
export interface GoalProgress {
  saved: number; // 已存金额
  target: number; // 目标金额
  percent: number; // 完成百分比
  remaining: number; // 还差多少
  todaySaved: number; // 今天存了多少
}

// 默认存钱目标示例
const DEFAULT_SAVINGS_GOALS: SavingsGoal[] = [
  { id: 'goal_1', name: '暑假旅游', targetAmount: 3000, icon: '✈️', color: '#3b82f6', createdAt: '2024-06-01' },
  { id: 'goal_2', name: '新耳机', targetAmount: 800, icon: '🎧', color: '#8b5cf6', createdAt: '2024-06-05' },
  { id: 'goal_3', name: '生日礼物', targetAmount: 500, icon: '🎁', color: '#ec4899', createdAt: '2024-06-10' },
];

// 默认存钱记录示例
const DEFAULT_SAVINGS_RECORDS: SavingsRecord[] = [
  { id: 'sr_1', date: '2024-06-01', amount: 200, goalId: 'goal_1', note: '兼职收入' },
  { id: 'sr_2', date: '2024-06-08', amount: 350, goalId: 'goal_1', note: '省下的生活费' },
  { id: 'sr_3', date: '2024-06-15', amount: 150, goalId: 'goal_1', note: '红包' },
  { id: 'sr_4', date: '2024-06-05', amount: 100, goalId: 'goal_2', note: '省下的外卖钱' },
  { id: 'sr_5', date: '2024-06-12', amount: 200, goalId: 'goal_2', note: '兼职' },
  { id: 'sr_6', date: '2024-06-10', amount: 150, goalId: 'goal_3', note: '零花钱' },
  { id: 'sr_7', date: '2024-06-18', amount: 100, goalId: 'goal_3', note: '省下的奶茶钱' },
];

// 存钱数据初始化
const initialSavingsGoals = loadFromStorage<SavingsGoal[]>(STORAGE_KEY_SAVINGS_GOALS, DEFAULT_SAVINGS_GOALS);
const initialSavingsRecords = loadFromStorage<SavingsRecord[]>(STORAGE_KEY_SAVINGS_RECORDS, DEFAULT_SAVINGS_RECORDS);

// 数据存储接口
interface DataStore {
  analysis: AnalysisResult; // 分析结果
  records: ExpenseRecord[]; // 消费记录
  categories: string[]; // 消费类型列表
  selectedCategory: string | null; // 选中的消费类型
  isLoading: boolean; // 加载状态

  // 预算相关
  budgetTotal: number; // 月度总预算
  budgetCategories: Record<string, number>; // 各类型分类预算 { 餐饮: 800, 交通: 200, ... }
  setBudgetTotal: (amount: number) => void; // 设置月度总预算
  setCategoryBudget: (category: string, amount: number) => void; // 设置某类型的预算
  removeCategoryBudget: (category: string) => void; // 删除某类型的预算
  getBudgetUsage: () => BudgetUsageResult; // 获取预算使用情况

  // 存钱目标相关
  savingsGoals: SavingsGoal[]; // 存钱目标列表
  savingsRecords: SavingsRecord[]; // 存钱记录列表
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => void; // 添加存钱目标
  removeSavingsGoal: (goalId: string) => void; // 删除存钱目标
  updateSavingsGoal: (goalId: string, updates: Partial<SavingsGoal>) => void; // 更新目标
  addSavingsRecord: (record: Omit<SavingsRecord, 'id'>) => void; // 添加存钱记录（今日存钱）
  removeSavingsRecord: (recordId: string) => void; // 删除存钱记录
  getGoalProgress: (goalId: string) => GoalProgress; // 获取某个目标的进度

  // 设置选中的消费类型
  setSelectedCategory: (category: string | null) => void;

  // 加载新的消费数据
  loadData: (newRecords: ExpenseRecord[]) => void;

  // 添加消费类型
  addCategory: (category: string) => void;

  // 删除消费类型
  removeCategory: (category: string) => void;

  // 添加消费记录
  addExpenseRecord: (record: Omit<ExpenseRecord, 'id'>) => void;

  // 删除消费记录
  removeExpenseRecord: (id: string) => void;

  // 更新消费记录
  updateExpenseRecord: (id: string, record: Partial<ExpenseRecord>) => void;

  // 重置所有数据为默认值
  resetData: () => void;
}

// 预算使用情况返回结果
export interface BudgetUsageResult {
  totalBudget: number; // 总预算
  totalSpent: number; // 已花费总额
  remaining: number; // 剩余预算
  usagePercent: number; // 使用百分比
  isOverBudget: boolean; // 是否超预算
  categoryUsage: Record<string, {
    budget: number; // 该类型预算
    spent: number; // 该类型已花费
    remaining: number; // 剩余
    usagePercent: number; // 使用百分比
    isOverBudget: boolean; // 是否超预算
  }>;
}

export const useDataStore = create<DataStore>((set, get) => ({
  analysis: initialAnalysis,
  records: initialRecords,
  categories: initialCategories,
  selectedCategory: null,
  isLoading: false,

  // 预算状态初始化
  budgetTotal: initialBudgetTotal,
  budgetCategories: initialBudgetCategories,

  // 存钱目标状态初始化
  savingsGoals: initialSavingsGoals,
  savingsRecords: initialSavingsRecords,

  // 设置月度总预算
  setBudgetTotal: (amount) => {
    saveToStorage(STORAGE_KEY_BUDGET_TOTAL, amount);
    set({ budgetTotal: amount });
  },

  // 设置某类型的分类预算
  setCategoryBudget: (category, amount) => {
    const { budgetCategories } = get();
    const newCategories = { ...budgetCategories, [category]: amount };
    saveToStorage(STORAGE_KEY_BUDGET_CATEGORIES, newCategories);
    set({ budgetCategories: newCategories });
  },

  // 删除某类型的预算设置
  removeCategoryBudget: (category) => {
    const { budgetCategories } = get();
    const newCategories = { ...budgetCategories };
    delete newCategories[category];
    saveToStorage(STORAGE_KEY_BUDGET_CATEGORIES, newCategories);
    set({ budgetCategories: newCategories });
  },

  // 获取预算使用情况（实时计算）
  getBudgetUsage: () => {
    const { analysis, budgetTotal, budgetCategories, categories } = get();
    const totalSpent = analysis.summary.total_expense;
    const remaining = budgetTotal - totalSpent;
    const usagePercent = budgetTotal > 0 ? Math.round((totalSpent / budgetTotal) * 10000) / 100 : 0;

    // 计算各类型的预算使用情况
    const categoryUsage: BudgetUsageResult['categoryUsage'] = {};
    categories.forEach((category) => {
      const budget = budgetCategories[category] || 0;
      const spent = analysis.category_analysis[category]?.amount || 0;
      const catRemaining = budget - spent;
      const catUsagePercent = budget > 0 ? Math.round((spent / budget) * 10000) / 100 : 0;
      categoryUsage[category] = {
        budget,
        spent,
        remaining: catRemaining,
        usagePercent: catUsagePercent,
        isOverBudget: budget > 0 && spent > budget,
      };
    });

    return {
      totalBudget: budgetTotal,
      totalSpent,
      remaining,
      usagePercent,
      isOverBudget: totalSpent > budgetTotal,
      categoryUsage,
    };
  },

  // 添加存钱目标
  addSavingsGoal: (goal) => {
    const { savingsGoals } = get();
    const newGoal: SavingsGoal = {
      ...goal,
      id: `goal_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    const newGoals = [...savingsGoals, newGoal];
    saveToStorage(STORAGE_KEY_SAVINGS_GOALS, newGoals);
    set({ savingsGoals: newGoals });
  },

  // 删除存钱目标（同时删除关联的存钱记录）
  removeSavingsGoal: (goalId) => {
    const { savingsGoals, savingsRecords } = get();
    const newGoals = savingsGoals.filter((g) => g.id !== goalId);
    const newRecords = savingsRecords.filter((r) => r.goalId !== goalId);
    saveToStorage(STORAGE_KEY_SAVINGS_GOALS, newGoals);
    saveToStorage(STORAGE_KEY_SAVINGS_RECORDS, newRecords);
    set({ savingsGoals: newGoals, savingsRecords: newRecords });
  },

  // 更新存钱目标
  updateSavingsGoal: (goalId, updates) => {
    const { savingsGoals } = get();
    const newGoals = savingsGoals.map((g) =>
      g.id === goalId ? { ...g, ...updates } : g,
    );
    saveToStorage(STORAGE_KEY_SAVINGS_GOALS, newGoals);
    set({ savingsGoals: newGoals });
  },

  // 添加存钱记录（存入一笔钱到某个目标）
  addSavingsRecord: (record) => {
    const { savingsRecords } = get();
    const newRecord: SavingsRecord = {
      ...record,
      id: `sr_${Date.now()}`,
    };
    const newRecords = [...savingsRecords, newRecord];
    saveToStorage(STORAGE_KEY_SAVINGS_RECORDS, newRecords);
    set({ savingsRecords: newRecords });
  },

  // 删除存钱记录
  removeSavingsRecord: (recordId) => {
    const { savingsRecords } = get();
    const newRecords = savingsRecords.filter((r) => r.id !== recordId);
    saveToStorage(STORAGE_KEY_SAVINGS_RECORDS, newRecords);
    set({ savingsRecords: newRecords });
  },

  // 获取某个目标的进度
  getGoalProgress: (goalId) => {
    const { savingsGoals, savingsRecords } = get();
    const goal = savingsGoals.find((g) => g.id === goalId);
    if (!goal) return { saved: 0, target: 0, percent: 0, remaining: 0, todaySaved: 0 };

    const today = new Date().toISOString().split('T')[0];
    const goalRecords = savingsRecords.filter((r) => r.goalId === goalId);
    const saved = goalRecords.reduce((sum, r) => sum + r.amount, 0);
    const todaySaved = goalRecords
      .filter((r) => r.date === today)
      .reduce((sum, r) => sum + r.amount, 0);

    return {
      saved,
      target: goal.targetAmount,
      percent: goal.targetAmount > 0 ? Math.min(Math.round((saved / goal.targetAmount) * 10000) / 100, 100) : 0,
      remaining: Math.max(goal.targetAmount - saved, 0),
      todaySaved,
    };
  },

  setSelectedCategory: (category) => set({ selectedCategory: category }),

  loadData: (newRecords) => {
    saveToStorage(STORAGE_KEY_RECORDS, newRecords);
    set({
      records: newRecords,
      analysis: analyzeExpenseData(newRecords)
    });
  },

  // 添加新的消费类型
  addCategory: (category) => {
    const { categories } = get();
    if (!categories.includes(category)) {
      const newCategories = [...categories, category];
      saveToStorage(STORAGE_KEY_CATEGORIES, newCategories);
      set({ categories: newCategories });
    }
  },

  // 删除消费类型
  removeCategory: (category) => {
    const { categories, selectedCategory } = get();
    const newCategories = categories.filter(c => c !== category);
    saveToStorage(STORAGE_KEY_CATEGORIES, newCategories);
    set({
      categories: newCategories,
      selectedCategory: selectedCategory === category ? null : selectedCategory
    });
  },

  // 添加新的消费记录
  addExpenseRecord: (record) => {
    const { records } = get();
    const newRecord: ExpenseRecord = {
      ...record,
      id: Date.now().toString(),
    };
    const newRecords = [...records, newRecord];
    saveToStorage(STORAGE_KEY_RECORDS, newRecords);
    set({
      records: newRecords,
      analysis: analyzeExpenseData(newRecords)
    });
  },

  // 删除消费记录
  removeExpenseRecord: (id) => {
    const { records } = get();
    const newRecords = records.filter(r => r.id !== id);
    saveToStorage(STORAGE_KEY_RECORDS, newRecords);
    set({
      records: newRecords,
      analysis: analyzeExpenseData(newRecords)
    });
  },

  // 更新消费记录
  updateExpenseRecord: (id, updates) => {
    const { records } = get();
    const newRecords = records.map(r =>
      r.id === id ? { ...r, ...updates } : r
    );
    saveToStorage(STORAGE_KEY_RECORDS, newRecords);
    set({
      records: newRecords,
      analysis: analyzeExpenseData(newRecords)
    });
  },

  // 重置所有数据为默认值
  resetData: () => {
    saveToStorage(STORAGE_KEY_RECORDS, expenseRecords);
    saveToStorage(STORAGE_KEY_CATEGORIES, [...DEFAULT_CATEGORIES]);
    // 重置预算数据
    const defaultBudget = 2000;
    const emptyBudgetCategories: Record<string, number> = {};
    saveToStorage(STORAGE_KEY_BUDGET_TOTAL, defaultBudget);
    saveToStorage(STORAGE_KEY_BUDGET_CATEGORIES, emptyBudgetCategories);
    // 重置存钱数据
    saveToStorage(STORAGE_KEY_SAVINGS_GOALS, DEFAULT_SAVINGS_GOALS);
    saveToStorage(STORAGE_KEY_SAVINGS_RECORDS, DEFAULT_SAVINGS_RECORDS);
    set({
      records: expenseRecords,
      categories: [...DEFAULT_CATEGORIES],
      analysis: analyzeExpenseData(expenseRecords),
      selectedCategory: null,
      budgetTotal: defaultBudget,
      budgetCategories: emptyBudgetCategories,
      savingsGoals: DEFAULT_SAVINGS_GOALS,
      savingsRecords: DEFAULT_SAVINGS_RECORDS,
    });
  },
}));