import { create } from 'zustand';
import { analysisResult, expenseRecords, analyzeExpenseData, DEFAULT_CATEGORIES } from '../data/expenseData';
import type { AnalysisResult, ExpenseRecord } from '../data/expenseData';

// localStorage 存储键名
const STORAGE_KEY_RECORDS = 'expense_records';
const STORAGE_KEY_CATEGORIES = 'expense_categories';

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

// 数据存储接口
interface DataStore {
  analysis: AnalysisResult; // 分析结果
  records: ExpenseRecord[]; // 消费记录
  categories: string[]; // 消费类型列表
  selectedCategory: string | null; // 选中的消费类型
  isLoading: boolean; // 加载状态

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

export const useDataStore = create<DataStore>((set, get) => ({
  analysis: initialAnalysis,
  records: initialRecords,
  categories: initialCategories,
  selectedCategory: null,
  isLoading: false,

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
    set({
      records: expenseRecords,
      categories: [...DEFAULT_CATEGORIES],
      analysis: analyzeExpenseData(expenseRecords),
      selectedCategory: null
    });
  },
}));