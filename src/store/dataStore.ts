import { create } from 'zustand';
import { analysisResult, expenseRecords, analyzeExpenseData, DEFAULT_CATEGORIES } from '../data/expenseData';
import type { AnalysisResult, ExpenseRecord } from '../data/expenseData';

// localStorage 存储键名
const STORAGE_KEY_RECORDS = 'expense_records';
const STORAGE_KEY_CATEGORIES = 'expense_categories';
const STORAGE_KEY_BUDGET_TOTAL = 'expense_budget_total';
const STORAGE_KEY_BUDGET_CATEGORIES = 'expense_budget_categories';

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
    set({
      records: expenseRecords,
      categories: [...DEFAULT_CATEGORIES],
      analysis: analyzeExpenseData(expenseRecords),
      selectedCategory: null,
      budgetTotal: defaultBudget,
      budgetCategories: emptyBudgetCategories,
    });
  },
}));