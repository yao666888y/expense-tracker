/**
 * 数据状态管理 Store
 * 所有数据通过 API 从后端数据库获取，替代原来的 localStorage
 * 每个用户的数据完全隔离
 */
import { create } from 'zustand';
import { analyzeExpenseData, DEFAULT_CATEGORIES } from '../data/expenseData';
import type { AnalysisResult, ExpenseRecord } from '../data/expenseData';
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getCategories,
  addCategory,
  deleteCategory,
  getBudget,
  updateBudget,
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  getSavingsRecords,
  createSavingsRecord,
  deleteSavingsRecord,
  type SavingsGoal as ApiSavingsGoal,
  type SavingsRecord as ApiSavingsRecord,
} from '../api/client';

// ============================================================
// 本地类型定义（保持与原来兼容）
// ============================================================

// 存钱目标类型
export interface SavingsGoal {
  id: string; // 唯一ID
  name: string; // 目标名称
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

// 预算使用返回结果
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

// ============================================================
// Store 接口定义
// ============================================================

interface DataStore {
  analysis: AnalysisResult; // 分析结果
  records: ExpenseRecord[]; // 消费记录（本地格式）
  categories: string[]; // 消费类型列表
  selectedCategory: string | null; // 选中的消费类型
  isLoading: boolean; // 数据加载状态

  // 预算相关
  budgetTotal: number; // 月度总预算
  budgetCategories: Record<string, number>; // 各类型预算
  setBudgetTotal: (amount: number) => Promise<void>; // 设置月度总预算
  setCategoryBudget: (category: string, amount: number) => Promise<void>; // 设置某类型预算
  removeCategoryBudget: (category: string) => Promise<void>; // 删除某类型的预算
  getBudgetUsage: () => BudgetUsageResult; // 获取预算使用情况

  // 存钱目标相关
  savingsGoals: SavingsGoal[]; // 存钱目标列表
  savingsRecords: SavingsRecord[]; // 存钱记录列表
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => Promise<void>; // 添加存钱目标
  removeSavingsGoal: (goalId: string) => Promise<void>; // 删除存钱目标
  updateSavingsGoal: (goalId: string, updates: Partial<SavingsGoal>) => Promise<void>; // 更新目标
  addSavingsRecord: (record: Omit<SavingsRecord, 'id'>) => Promise<void>; // 添加存钱记录
  removeSavingsRecord: (recordId: string) => Promise<void>; // 删除存钱记录
  getGoalProgress: (goalId: string) => GoalProgress; // 获取某个目标的进度

  // 设置选中的消费类型
  setSelectedCategory: (category: string | null) => void;

  // 加载用户所有数据（登录后调用）
  fetchAllData: () => Promise<void>;

  // 添加消费类型
  addCategory: (category: string) => Promise<void>;

  // 删除消费类型
  removeCategory: (category: string) => Promise<void>;

  // 添加消费记录
  addExpenseRecord: (record: Omit<ExpenseRecord, 'id'>) => Promise<void>;

  // 删除消费记录
  removeExpenseRecord: (id: string) => Promise<void>;

  // 更新消费记录
  updateExpenseRecord: (id: string, record: Partial<ExpenseRecord>) => Promise<void>;

  // 重置所有数据（登出时调用）
  resetData: () => void;
}

/**
 * 将后端 API 返回的存钱目标转为本地格式
 */
const mapApiGoal = (g: ApiSavingsGoal): SavingsGoal => ({
  id: g.id,
  name: g.name,
  targetAmount: g.target_amount,
  icon: g.icon,
  color: g.color,
  createdAt: g.created_at,
});

/**
 * 将后端 API 返回的存钱记录转为本地格式
 */
const mapApiRecord = (r: ApiSavingsRecord): SavingsRecord => ({
  id: r.id,
  date: r.date,
  amount: r.amount,
  goalId: r.goal_id,
  note: r.note || '',
});

export const useDataStore = create<DataStore>((set, get) => ({
  // 初始状态：空数据
  analysis: analyzeExpenseData([]),
  records: [],
  categories: [...DEFAULT_CATEGORIES],
  selectedCategory: null,
  isLoading: false,

  // 预算初始状态
  budgetTotal: 2000,
  budgetCategories: {},

  // 存钱目标初始状态
  savingsGoals: [],
  savingsRecords: [],

  /**
   * 从后端加载用户所有数据
   * 登录成功后调用，一次性获取消费记录、预算、目标等
   */
  fetchAllData: async () => {
    set({ isLoading: true });
    try {
      // 并行请求所有数据
      const [expenses, categories, budget, goals, records] = await Promise.all([
        getExpenses(),
        getCategories(),
        getBudget(),
        getSavingsGoals(),
        getSavingsRecords(),
      ]);

      // 转换数据格式
      const localRecords: ExpenseRecord[] = expenses.map((e) => ({
        id: e.id,
        date: e.date,
        category: e.category,
        amount: e.amount,
        description: e.description || '',
        paymentMethod: e.payment_method || undefined,
      }));

      // 获取自定义类型列表
      const customCats = categories.map((c) => c.category_name);
      // 合并默认类型和自定义类型，去重
      const allCats = [...new Set([...DEFAULT_CATEGORIES, ...customCats])];

      set({
        records: localRecords,
        analysis: analyzeExpenseData(localRecords),
        categories: allCats,
        budgetTotal: budget.total_budget,
        budgetCategories: budget.category_budgets,
        savingsGoals: goals.map(mapApiGoal),
        savingsRecords: records.map(mapApiRecord),
        isLoading: false,
      });
    } catch (error) {
      console.error('加载数据失败:', error);
      set({ isLoading: false });
    }
  },

  // ============================================================
  // 预算相关方法
  // ============================================================

  setBudgetTotal: async (amount: number) => {
    try {
      await updateBudget({ total_budget: amount });
      set({ budgetTotal: amount });
    } catch (error) {
      console.error('更新总预算失败:', error);
    }
  },

  setCategoryBudget: async (category: string, amount: number) => {
    const { budgetCategories } = get();
    const newCategories = { ...budgetCategories, [category]: amount };
    try {
      await updateBudget({ category_budgets: newCategories });
      set({ budgetCategories: newCategories });
    } catch (error) {
      console.error('更新分类预算失败:', error);
    }
  },

  removeCategoryBudget: async (category: string) => {
    const { budgetCategories } = get();
    const newCategories = { ...budgetCategories };
    delete newCategories[category];
    try {
      await updateBudget({ category_budgets: newCategories });
      set({ budgetCategories: newCategories });
    } catch (error) {
      console.error('删除分类预算失败:', error);
    }
  },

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

  // ============================================================
  // 存钱目标相关方法
  // ============================================================

  addSavingsGoal: async (goal) => {
    try {
      const newGoal = await createSavingsGoal({
        name: goal.name,
        target_amount: goal.targetAmount,
        icon: goal.icon,
        color: goal.color,
      });
      const { savingsGoals } = get();
      set({ savingsGoals: [...savingsGoals, mapApiGoal(newGoal)] });
    } catch (error) {
      console.error('创建存钱目标失败:', error);
    }
  },

  removeSavingsGoal: async (goalId: string) => {
    try {
      await deleteSavingsGoal(goalId);
      const { savingsGoals, savingsRecords } = get();
      set({
        savingsGoals: savingsGoals.filter((g) => g.id !== goalId),
        savingsRecords: savingsRecords.filter((r) => r.goalId !== goalId),
      });
    } catch (error) {
      console.error('删除存钱目标失败:', error);
    }
  },

  updateSavingsGoal: async (goalId: string, updates: Partial<SavingsGoal>) => {
    try {
      const apiUpdates: Record<string, unknown> = {};
      if (updates.name !== undefined) apiUpdates.name = updates.name;
      if (updates.targetAmount !== undefined) apiUpdates.target_amount = updates.targetAmount;
      if (updates.icon !== undefined) apiUpdates.icon = updates.icon;
      if (updates.color !== undefined) apiUpdates.color = updates.color;

      await updateSavingsGoal(goalId, apiUpdates as Record<string, string | number>);

      const { savingsGoals } = get();
      set({
        savingsGoals: savingsGoals.map((g) =>
          g.id === goalId ? { ...g, ...updates } : g,
        ),
      });
    } catch (error) {
      console.error('更新存钱目标失败:', error);
    }
  },

  addSavingsRecord: async (record) => {
    try {
      const newRecord = await createSavingsRecord({
        date: record.date,
        amount: record.amount,
        goal_id: record.goalId,
        note: record.note,
      });
      const { savingsRecords } = get();
      set({ savingsRecords: [...savingsRecords, mapApiRecord(newRecord)] });
    } catch (error) {
      console.error('添加存钱记录失败:', error);
    }
  },

  removeSavingsRecord: async (recordId: string) => {
    try {
      await deleteSavingsRecord(recordId);
      const { savingsRecords } = get();
      set({ savingsRecords: savingsRecords.filter((r) => r.id !== recordId) });
    } catch (error) {
      console.error('删除存钱记录失败:', error);
    }
  },

  getGoalProgress: (goalId: string) => {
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

  // ============================================================
  // 消费类型相关方法
  // ============================================================

  setSelectedCategory: (category: string | null) => {
    set({ selectedCategory: category });
  },

  addCategory: async (category: string) => {
    const { categories } = get();
    if (!categories.includes(category)) {
      try {
        await addCategory(category);
        set({ categories: [...categories, category] });
      } catch (error) {
        console.error('添加消费类型失败:', error);
      }
    }
  },

  removeCategory: async (category: string) => {
    const { categories, selectedCategory } = get();
    if (categories.includes(category)) {
      try {
        // 需要先找到该类别在数据库中的ID
        const cats = await getCategories();
        const target = cats.find((c) => c.category_name === category);
        if (target) {
          await deleteCategory(target.id);
        }
        set({
          categories: categories.filter((c) => c !== category),
          selectedCategory: selectedCategory === category ? null : selectedCategory,
        });
      } catch (error) {
        console.error('删除消费类型失败:', error);
      }
    }
  },

  // ============================================================
  // 消费记录相关方法
  // ============================================================

  addExpenseRecord: async (record) => {
    try {
      const newRecord = await createExpense({
        date: record.date,
        category: record.category,
        amount: record.amount,
        description: record.description,
        payment_method: record.paymentMethod,
      });

      const localRecord: ExpenseRecord = {
        id: newRecord.id,
        date: newRecord.date,
        category: newRecord.category,
        amount: newRecord.amount,
        description: newRecord.description || '',
        paymentMethod: newRecord.payment_method || undefined,
      };

      const { records } = get();
      const newRecords = [...records, localRecord];
      set({
        records: newRecords,
        analysis: analyzeExpenseData(newRecords),
      });
    } catch (error) {
      console.error('添加消费记录失败:', error);
    }
  },

  removeExpenseRecord: async (id: string) => {
    try {
      await deleteExpense(id);
      const { records } = get();
      const newRecords = records.filter((r) => r.id !== id);
      set({
        records: newRecords,
        analysis: analyzeExpenseData(newRecords),
      });
    } catch (error) {
      console.error('删除消费记录失败:', error);
    }
  },

  updateExpenseRecord: async (id: string, updates: Partial<ExpenseRecord>) => {
    try {
      await updateExpense(id, {
        date: updates.date,
        category: updates.category,
        amount: updates.amount,
        description: updates.description,
        payment_method: updates.paymentMethod,
      });

      const { records } = get();
      const newRecords = records.map((r) =>
        r.id === id ? { ...r, ...updates } : r,
      );
      set({
        records: newRecords,
        analysis: analyzeExpenseData(newRecords),
      });
    } catch (error) {
      console.error('更新消费记录失败:', error);
    }
  },

  /**
   * 重置所有数据为初始状态（登出时调用）
   */
  resetData: () => {
    set({
      records: [],
      categories: [...DEFAULT_CATEGORIES],
      analysis: analyzeExpenseData([]),
      selectedCategory: null,
      budgetTotal: 2000,
      budgetCategories: {},
      savingsGoals: [],
      savingsRecords: [],
    });
  },
}));
