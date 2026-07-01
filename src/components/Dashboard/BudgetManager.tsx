// 月度预算管理组件
import { useState, useMemo } from 'react';
import { Wallet, AlertTriangle, CheckCircle, TrendingUp, DollarSign, Settings, Trash2, Save } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import type { BudgetUsageResult } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';

// 进度条颜色计算 — 根据使用百分比返回对应颜色
const getProgressColor = (percent: number, isOverBudget: boolean): string => {
  if (isOverBudget) return 'bg-red-500'; // 超预算显示红色
  if (percent >= 90) return 'bg-orange-500'; // 即将超预算显示橙色
  if (percent >= 70) return 'bg-yellow-500'; // 使用较多显示黄色
  return 'bg-green-500'; // 正常使用显示绿色
};

// 进度条背景颜色
const getProgressBgColor = (percent: number, isOverBudget: boolean): string => {
  if (isOverBudget) return 'bg-red-100';
  if (percent >= 90) return 'bg-orange-100';
  if (percent >= 70) return 'bg-yellow-100';
  return 'bg-green-100';
};

export const BudgetManager = () => {
  const {
    budgetTotal,
    budgetCategories,
    categories,
    setBudgetTotal,
    setCategoryBudget,
    removeCategoryBudget,
    getBudgetUsage,
  } = useDataStore();

  // 编辑总预算的状态
  const [editingTotal, setEditingTotal] = useState(false);
  const [totalInput, setTotalInput] = useState(budgetTotal.toString());

  // 各类型预算编辑状态 { 餐饮: { editing: true, value: '800' } }
  const [categoryEdits, setCategoryEdits] = useState<Record<string, { editing: boolean; value: string }>>({});

  // 实时计算预算使用情况
  const budgetUsage = useMemo(() => getBudgetUsage(), [getBudgetUsage]);

  // 保存总预算
  const handleSaveTotal = () => {
    const amount = parseInt(totalInput, 10);
    if (amount > 0) {
      setBudgetTotal(amount);
    }
    setEditingTotal(false);
  };

  // 开始编辑某类型预算
  const handleStartEditCategory = (category: string) => {
    const currentBudget = budgetCategories[category] || 0;
    setCategoryEdits((prev) => ({
      ...prev,
      [category]: { editing: true, value: currentBudget.toString() },
    }));
  };

  // 保存某类型预算
  const handleSaveCategory = (category: string) => {
    const edit = categoryEdits[category];
    if (!edit) return;
    const amount = parseInt(edit.value, 10);
    if (amount >= 0) {
      if (amount === 0) {
        // 金额为0则删除该类型的预算
        removeCategoryBudget(category);
      } else {
        setCategoryBudget(category, amount);
      }
    }
    setCategoryEdits((prev) => {
      const next = { ...prev };
      delete next[category];
      return next;
    });
  };

  // 取消编辑某类型预算
  const handleCancelEdit = (category: string) => {
    setCategoryEdits((prev) => {
      const next = { ...prev };
      delete next[category];
      return next;
    });
  };

  // 获取设置了预算的类型列表
  const budgetedCategories = categories.filter((c) => (budgetCategories[c] || 0) > 0);
  const unbudgetedCategories = categories.filter((c) => !budgetCategories[c] || budgetCategories[c] <= 0);

  // 计算已设置预算的类型总预算
  const categorizedTotal = budgetedCategories.reduce((sum, c) => sum + (budgetCategories[c] || 0), 0);

  return (
    <div className="space-y-6">
      {/* ===== 总预算概览卡片 ===== */}
      <div
        className={`rounded-2xl p-6 lg:p-8 shadow-lg border-2 transition-colors ${
          budgetUsage.isOverBudget
            ? 'bg-gradient-to-br from-red-500 to-red-700 border-red-400 text-white'
            : budgetUsage.usagePercent >= 90
              ? 'bg-gradient-to-br from-orange-500 to-orange-700 border-orange-400 text-white'
              : 'bg-gradient-to-br from-blue-500 to-purple-600 border-blue-400 text-white'
        }`}
      >
        <div className="flex items-center gap-3 mb-6">
          {budgetUsage.isOverBudget ? (
            <AlertTriangle className="w-7 h-7 lg:w-8 lg:h-8" />
          ) : (
            <Wallet className="w-7 h-7 lg:w-8 lg:h-8" />
          )}
          <h2 className="text-xl lg:text-2xl font-bold">月度预算总览</h2>
        </div>

        {/* 总预算编辑 / 总花费 / 剩余 三列 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-6">
          {/* 总预算 */}
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 lg:p-5 border border-white/30">
            <div className="flex items-center gap-2 mb-2">
              <Settings className="w-5 h-5" />
              <p className="text-white/80 text-sm font-medium">月度总预算</p>
            </div>
            {editingTotal ? (
              <div className="flex gap-2 mt-2">
                <input
                  type="number"
                  value={totalInput}
                  onChange={(e) => setTotalInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg text-gray-800 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-white"
                  min="0"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveTotal();
                    if (e.key === 'Escape') setEditingTotal(false);
                  }}
                />
                <button
                  onClick={handleSaveTotal}
                  className="px-4 py-2 bg-white/30 text-white rounded-lg font-medium hover:bg-white/40"
                >
                  <Save className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-2xl lg:text-3xl font-bold">{formatCurrency(budgetUsage.totalBudget)}</p>
                <button
                  onClick={() => {
                    setTotalInput(budgetUsage.totalBudget.toString());
                    setEditingTotal(true);
                  }}
                  className="text-white/70 hover:text-white p-1"
                  title="编辑总预算"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* 已花费 */}
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 lg:p-5 border border-white/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5" />
              <p className="text-white/80 text-sm font-medium">已花费</p>
            </div>
            <p className="text-2xl lg:text-3xl font-bold">{formatCurrency(budgetUsage.totalSpent)}</p>
          </div>

          {/* 剩余 */}
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 lg:p-5 border border-white/30">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5" />
              <p className="text-white/80 text-sm font-medium">剩余预算</p>
            </div>
            <p className={`text-2xl lg:text-3xl font-bold ${budgetUsage.isOverBudget ? 'text-red-200' : 'text-green-200'}`}>
              {budgetUsage.isOverBudget
                ? `-${formatCurrency(Math.abs(budgetUsage.remaining))}`
                : formatCurrency(budgetUsage.remaining)}
            </p>
          </div>
        </div>

        {/* 总进度条 */}
        <div className="mb-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/80 text-sm">预算使用进度</span>
            <span className="text-white font-bold text-sm">{budgetUsage.usagePercent}%</span>
          </div>
          <div className={`w-full h-4 rounded-full ${getProgressBgColor(budgetUsage.usagePercent, budgetUsage.isOverBudget)} overflow-hidden`}>
            <div
              className={`h-full rounded-full transition-all duration-500 ${getProgressColor(budgetUsage.usagePercent, budgetUsage.isOverBudget)}`}
              style={{ width: `${Math.min(budgetUsage.usagePercent, 100)}%` }}
            />
          </div>
        </div>

        {/* 超预算预警 */}
        {budgetUsage.isOverBudget && (
          <div className="mt-4 flex items-center gap-2 bg-red-500/30 backdrop-blur-sm rounded-lg p-3 border border-red-300">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">
              已超出月度预算
              {formatCurrency(Math.abs(budgetUsage.remaining))}
              ，请控制消费！
            </p>
          </div>
        )}
        {!budgetUsage.isOverBudget && budgetUsage.usagePercent >= 90 && (
          <div className="mt-4 flex items-center gap-2 bg-orange-500/30 backdrop-blur-sm rounded-lg p-3 border border-orange-300">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">
              预算已使用 {budgetUsage.usagePercent}%，即将超支，请注意！
            </p>
          </div>
        )}
        {!budgetUsage.isOverBudget && budgetUsage.usagePercent < 90 && budgetUsage.usagePercent >= 70 && (
          <div className="mt-4 flex items-center gap-2 bg-yellow-500/30 backdrop-blur-sm rounded-lg p-3 border border-yellow-300">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">预算使用 {budgetUsage.usagePercent}%，进度正常，继续保持。</p>
          </div>
        )}
      </div>

      {/* ===== 分类预算管理 ===== */}
      <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-200">
        <h2 className="text-xl lg:text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <span className="text-2xl">📋</span>
          分类预算设置
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          为各个消费类型设置月度预算上限，更精细地控制开支。已设置预算的类型会显示使用进度。
        </p>

        {/* 已设置的分类预算 */}
        {budgetedCategories.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-700 mb-4">
              已设置预算 ({budgetedCategories.length} 个类型，合计 {formatCurrency(categorizedTotal)})
            </h3>
            <div className="space-y-4">
              {budgetedCategories.map((category) => {
                const usage = budgetUsage.categoryUsage[category];
                const edit = categoryEdits[category];

                return (
                  <div
                    key={category}
                    className={`rounded-xl p-4 lg:p-5 border transition-colors ${
                      usage?.isOverBudget
                        ? 'bg-red-50 border-red-300'
                        : usage && usage.usagePercent >= 90
                          ? 'bg-orange-50 border-orange-300'
                          : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-base lg:text-lg font-bold text-gray-800">{category}</span>
                        {usage?.isOverBudget && (
                          <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full font-medium">
                            超预算
                          </span>
                        )}
                        {usage && !usage.isOverBudget && usage.usagePercent >= 90 && (
                          <span className="px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full font-medium">
                            即将超支
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {edit?.editing ? (
                          <>
                            <input
                              type="number"
                              value={edit.value}
                              onChange={(e) =>
                                setCategoryEdits((prev) => ({
                                  ...prev,
                                  [category]: { editing: true, value: e.target.value },
                                }))
                              }
                              className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="0"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveCategory(category);
                                if (e.key === 'Escape') handleCancelEdit(category);
                              }}
                            />
                            <button
                              onClick={() => handleSaveCategory(category)}
                              className="p-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600"
                              title="保存"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleStartEditCategory(category)}
                            className="text-gray-400 hover:text-blue-500 p-1"
                            title="编辑预算"
                          >
                            <Settings className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => removeCategoryBudget(category)}
                          className="text-gray-400 hover:text-red-500 p-1"
                          title="删除预算设置"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* 分类进度条 */}
                    <div className="mb-2">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-gray-500 text-xs">
                          已花费 {formatCurrency(usage?.spent || 0)} / 预算 {formatCurrency(usage?.budget || 0)}
                        </span>
                        <span className="text-gray-700 text-xs font-bold">
                          {usage?.usagePercent || 0}%
                        </span>
                      </div>
                      <div
                        className={`w-full h-3 rounded-full overflow-hidden ${
                          usage?.isOverBudget ? 'bg-red-100' : 'bg-gray-200'
                        }`}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${getProgressColor(
                            usage?.usagePercent || 0,
                            usage?.isOverBudget || false,
                          )}`}
                          style={{ width: `${Math.min(usage?.usagePercent || 0, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* 超预算提示 */}
                    {usage?.isOverBudget && (
                      <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        超出预算 {formatCurrency(Math.abs(usage.remaining))}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 未设置预算的类型（可快速添加） */}
        {unbudgetedCategories.length > 0 && (
          <div>
            <h3 className="text-lg font-bold text-gray-700 mb-4">
              未设置预算的类型 ({unbudgetedCategories.length} 个)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {unbudgetedCategories.map((category) => {
                const edit = categoryEdits[category];
                const spent = budgetUsage.categoryUsage[category]?.spent || 0;

                return (
                  <div
                    key={category}
                    className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-300 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-700 font-medium">{category}</span>
                      <span className="text-gray-400 text-xs">已花费 {formatCurrency(spent)}</span>
                    </div>
                    {edit?.editing ? (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={edit.value}
                          onChange={(e) =>
                            setCategoryEdits((prev) => ({
                              ...prev,
                              [category]: { editing: true, value: e.target.value },
                            }))
                          }
                          placeholder="输入预算"
                          className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          min="0"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveCategory(category);
                            if (e.key === 'Escape') handleCancelEdit(category);
                          }}
                        />
                        <button
                          onClick={() => handleSaveCategory(category)}
                          className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600"
                        >
                          确定
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleStartEditCategory(category)}
                        className="w-full py-2 text-sm text-blue-500 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        + 设置预算
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 使用说明 */}
      <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-3">预算管理说明</h3>
        <ul className="space-y-2 text-gray-600 text-sm">
          <li>设置月度总预算后，系统会根据消费记录实时计算使用进度</li>
          <li>可以为各个消费类型单独设置预算上限，实现精细化管理</li>
          <li>预算使用超过 <strong>70%</strong> 显示黄色预警，超过 <strong>90%</strong> 显示橙色预警</li>
          <li>超出预算时进度条变为红色，并显示超预算警告</li>
          <li>分类预算独立计算，不受总预算限制 — 可以设置分类预算总和超过总预算</li>
        </ul>
      </div>
    </div>
  );
};
