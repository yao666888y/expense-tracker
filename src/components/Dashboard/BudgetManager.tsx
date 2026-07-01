// 月度预算管理组件 - 液态玻璃风格
import { useState, useMemo } from 'react';
import { Wallet, AlertTriangle, CheckCircle, TrendingUp, DollarSign, Settings, Trash2, Save } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import type { BudgetUsageResult } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';

const getProgressColor = (percent: number, isOverBudget: boolean): string => {
  if (isOverBudget) return 'bg-red-400';
  if (percent >= 90) return 'bg-orange-400';
  if (percent >= 70) return 'bg-yellow-400';
  return 'bg-green-400';
};

const getProgressBgColor = (percent: number, isOverBudget: boolean): string => {
  if (isOverBudget) return 'bg-white/10';
  if (percent >= 90) return 'bg-white/10';
  if (percent >= 70) return 'bg-white/10';
  return 'bg-white/10';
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

  const [editingTotal, setEditingTotal] = useState(false);
  const [totalInput, setTotalInput] = useState(budgetTotal.toString());
  const [categoryEdits, setCategoryEdits] = useState<Record<string, { editing: boolean; value: string }>>({});

  const budgetUsage = useMemo(() => getBudgetUsage(), [getBudgetUsage]);

  const handleSaveTotal = () => {
    const amount = parseInt(totalInput, 10);
    if (amount > 0) setBudgetTotal(amount);
    setEditingTotal(false);
  };

  const handleStartEditCategory = (category: string) => {
    const currentBudget = budgetCategories[category] || 0;
    setCategoryEdits((prev) => ({ ...prev, [category]: { editing: true, value: currentBudget.toString() } }));
  };

  const handleSaveCategory = (category: string) => {
    const edit = categoryEdits[category];
    if (!edit) return;
    const amount = parseInt(edit.value, 10);
    if (amount >= 0) {
      if (amount === 0) removeCategoryBudget(category);
      else setCategoryBudget(category, amount);
    }
    setCategoryEdits((prev) => { const next = { ...prev }; delete next[category]; return next; });
  };

  const handleCancelEdit = (category: string) => {
    setCategoryEdits((prev) => { const next = { ...prev }; delete next[category]; return next; });
  };

  const budgetedCategories = categories.filter((c) => (budgetCategories[c] || 0) > 0);
  const unbudgetedCategories = categories.filter((c) => !budgetCategories[c] || budgetCategories[c] <= 0);
  const categorizedTotal = budgetedCategories.reduce((sum, c) => sum + (budgetCategories[c] || 0), 0);

  return (
    <div className="space-y-6">
      {/* 总预算概览卡片 */}
      <div className={`rounded-glass-lg p-6 lg:p-8 shadow-glass-lg border backdrop-blur-[12px] transition-colors ${budgetUsage.isOverBudget
          ? 'bg-red-500/20 border-red-400/30 text-white'
          : budgetUsage.usagePercent >= 90
            ? 'bg-orange-500/20 border-orange-400/30 text-white'
            : 'bg-white/15 border-white/25 text-white'
        }`}>
        <div className="flex items-center gap-3 mb-6">
          {budgetUsage.isOverBudget ? (
            <AlertTriangle className="w-7 h-7 lg:w-8 lg:h-8" />
          ) : (
            <Wallet className="w-7 h-7 lg:w-8 lg:h-8" />
          )}
          <h2 className="text-xl lg:text-2xl font-bold">月度预算总览</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-6">
          {[
            { icon: <Settings className="w-5 h-5" />, label: '月度总预算', value: budgetUsage.totalBudget, editing: editingTotal, onEdit: () => { setTotalInput(budgetUsage.totalBudget.toString()); setEditingTotal(true); }, onSave: handleSaveTotal, inputValue: totalInput, setInput: setTotalInput },
            { icon: <TrendingUp className="w-5 h-5" />, label: '已花费', value: budgetUsage.totalSpent, editing: false },
            { icon: <DollarSign className="w-5 h-5" />, label: '剩余预算', value: budgetUsage.remaining, isOver: budgetUsage.isOverBudget },
          ].map((item, i) => (
            <div key={i} className="bg-white/15 backdrop-blur-[6px] rounded-glass p-4 lg:p-5 border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                {item.icon}
                <p className="text-white/70 text-sm font-medium">{item.label}</p>
              </div>
              {'editing' in item && item.editing ? (
                <div className="flex gap-2 mt-2">
                  <input
                    type="number"
                    value={item.inputValue}
                    onChange={(e) => item.setInput?.(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg text-gray-800 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-white"
                    min="0" autoFocus
                    onKeyDown={(e) => { if (e.key === 'Enter') item.onSave?.(); if (e.key === 'Escape') setEditingTotal(false); }}
                  />
                  <button onClick={item.onSave} className="px-4 py-2 bg-white/30 text-white rounded-lg font-medium hover:bg-white/40">
                    <Save className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <p className={`text-2xl lg:text-3xl font-bold ${'isOver' in item && item.isOver ? 'text-red-200' : ''}`}>
                    {'isOver' in item && item.isOver
                      ? `-${formatCurrency(Math.abs(item.value))}`
                      : formatCurrency(item.value)}
                  </p>
                  {'onEdit' in item && (
                    <button onClick={item.onEdit} className="text-white/60 hover:text-white p-1" title="编辑总预算">
                      <Settings className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 总进度条 */}
        <div className="mb-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/70 text-sm">预算使用进度</span>
            <span className="text-white font-bold text-sm">{budgetUsage.usagePercent}%</span>
          </div>
          <div className="w-full h-4 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getProgressColor(budgetUsage.usagePercent, budgetUsage.isOverBudget)}`}
              style={{ width: `${Math.min(budgetUsage.usagePercent, 100)}%` }}
            />
          </div>
        </div>

        {budgetUsage.isOverBudget && (
          <div className="mt-4 flex items-center gap-2 bg-red-500/25 backdrop-blur-[6px] rounded-glass p-3 border border-red-400/30">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">已超出月度预算 {formatCurrency(Math.abs(budgetUsage.remaining))}，请控制消费！</p>
          </div>
        )}
        {!budgetUsage.isOverBudget && budgetUsage.usagePercent >= 90 && (
          <div className="mt-4 flex items-center gap-2 bg-orange-500/25 backdrop-blur-[6px] rounded-glass p-3 border border-orange-400/30">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">预算已使用 {budgetUsage.usagePercent}%，即将超支，请注意！</p>
          </div>
        )}
        {!budgetUsage.isOverBudget && budgetUsage.usagePercent < 90 && (
          <div className="mt-4 flex items-center gap-2 bg-white/10 backdrop-blur-[6px] rounded-glass p-3 border border-white/15">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-green-300" />
            <p className="text-sm font-medium text-white/70">预算使用 {budgetUsage.usagePercent}%，进度正常，继续保持。</p>
          </div>
        )}
      </div>

      {/* 分类预算管理 */}
      <div className="glass-card p-6 lg:p-8">
        <h2 className="text-xl lg:text-2xl font-bold text-white mb-6 flex items-center gap-2">
          📋 分类预算设置
        </h2>
        <p className="text-white/50 text-sm mb-6">
          为各个消费类型设置月度预算上限，更精细地控制开支。
        </p>

        {budgetedCategories.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold text-white/80 mb-4">
              已设置预算 ({budgetedCategories.length} 个类型，合计 {formatCurrency(categorizedTotal)})
            </h3>
            <div className="space-y-4">
              {budgetedCategories.map((category) => {
                const usage = budgetUsage.categoryUsage[category];
                const edit = categoryEdits[category];
                return (
                  <div key={category} className={`rounded-glass p-4 lg:p-5 border backdrop-blur-[4px] ${usage?.isOverBudget ? 'bg-red-500/10 border-red-400/30' : usage && usage.usagePercent >= 90 ? 'bg-orange-500/10 border-orange-400/30' : 'bg-white/5 border-white/15'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-base lg:text-lg font-bold text-white">{category}</span>
                        {usage?.isOverBudget && <span className="px-2 py-0.5 bg-red-500/50 text-white text-xs rounded-full font-medium">超预算</span>}
                        {usage && !usage.isOverBudget && usage.usagePercent >= 90 && <span className="px-2 py-0.5 bg-orange-500/50 text-white text-xs rounded-full font-medium">即将超支</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        {edit?.editing ? (
                          <>
                            <input type="number" value={edit.value} onChange={(e) => setCategoryEdits((prev) => ({ ...prev, [category]: { editing: true, value: e.target.value } }))}
                              className="w-24 px-3 py-1.5 rounded-lg border border-white/30 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/40" min="0" autoFocus
                              onKeyDown={(e) => { if (e.key === 'Enter') handleSaveCategory(category); if (e.key === 'Escape') handleCancelEdit(category); }} />
                            <button onClick={() => handleSaveCategory(category)} className="p-1.5 bg-green-500/70 text-white rounded-glass hover:bg-green-500" title="保存"><Save className="w-4 h-4" /></button>
                          </>
                        ) : (
                          <button onClick={() => handleStartEditCategory(category)} className="text-white/40 hover:text-white/80 p-1" title="编辑预算"><Settings className="w-4 h-4" /></button>
                        )}
                        <button onClick={() => removeCategoryBudget(category)} className="text-white/40 hover:text-red-400 p-1" title="删除预算设置"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>

                    <div className="mb-2">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-white/50 text-xs">已花费 {formatCurrency(usage?.spent || 0)} / 预算 {formatCurrency(usage?.budget || 0)}</span>
                        <span className="text-white/70 text-xs font-bold">{usage?.usagePercent || 0}%</span>
                      </div>
                      <div className="w-full h-3 rounded-full overflow-hidden bg-white/10">
                        <div className={`h-full rounded-full transition-all duration-500 ${getProgressColor(usage?.usagePercent || 0, usage?.isOverBudget || false)}`}
                          style={{ width: `${Math.min(usage?.usagePercent || 0, 100)}%` }} />
                      </div>
                    </div>
                    {usage?.isOverBudget && (
                      <p className="text-red-300 text-xs mt-2 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />超出预算 {formatCurrency(Math.abs(usage.remaining))}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {unbudgetedCategories.length > 0 && (
          <div>
            <h3 className="text-lg font-bold text-white/80 mb-4">未设置预算的类型 ({unbudgetedCategories.length} 个)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {unbudgetedCategories.map((category) => {
                const edit = categoryEdits[category];
                const spent = budgetUsage.categoryUsage[category]?.spent || 0;
                return (
                  <div key={category} className="bg-white/5 rounded-glass p-4 border border-dashed border-white/20 hover:border-white/40 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/80 font-medium">{category}</span>
                      <span className="text-white/40 text-xs">已花费 {formatCurrency(spent)}</span>
                    </div>
                    {edit?.editing ? (
                      <div className="flex gap-2">
                        <input type="number" value={edit.value} onChange={(e) => setCategoryEdits((prev) => ({ ...prev, [category]: { editing: true, value: e.target.value } }))}
                          placeholder="输入预算" className="flex-1 px-3 py-1.5 rounded-lg border border-white/30 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/40" min="0" autoFocus
                          onKeyDown={(e) => { if (e.key === 'Enter') handleSaveCategory(category); if (e.key === 'Escape') handleCancelEdit(category); }} />
                        <button onClick={() => handleSaveCategory(category)} className="px-3 py-1.5 bg-blue-500/70 text-white text-sm rounded-glass hover:bg-blue-500">确定</button>
                      </div>
                    ) : (
                      <button onClick={() => handleStartEditCategory(category)} className="w-full py-2 text-sm text-blue-300 bg-blue-500/15 rounded-glass hover:bg-blue-500/25 transition-colors">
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
      <div className="bg-white/10 backdrop-blur-[6px] border border-white/15 rounded-glass-lg p-6">
        <h3 className="text-lg font-bold text-white mb-3">预算管理说明</h3>
        <ul className="space-y-2 text-white/50 text-sm">
          <li>设置月度总预算后，系统会根据消费记录实时计算使用进度</li>
          <li>可以为各个消费类型单独设置预算上限，实现精细化管理</li>
          <li>预算使用超过 <strong className="text-white/80">70%</strong> 显示黄色预警，超过 <strong className="text-white/80">90%</strong> 显示橙色预警</li>
          <li>超出预算时进度条变为红色，并显示超预算警告</li>
          <li>分类预算独立计算，不受总预算限制</li>
        </ul>
      </div>
    </div>
  );
};
