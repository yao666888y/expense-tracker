// 存钱目标组件 — 带生动动画的存钱罐进度条
import { useState, useMemo, useCallback } from 'react';
import {
  Plus, Trash2, PiggyBank, Target, TrendingUp, Sparkles,
  Calendar, DollarSign, FileText, X, ChevronRight, Clock,
} from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import type { SavingsGoal, GoalProgress } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';

// 预设图标列表（好看的emoji）
const PRESET_ICONS = ['✈️', '🎧', '🎁', '📱', '💻', '🎮', '🏖️', '🚗', '📚', '🏠', '💍', '🎸', '🐱', '🌸', '🌟', '🎯'];

// 预设颜色列表
const PRESET_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981',
  '#06b6d4', '#f97316', '#ef4444', '#84cc16', '#6366f1',
];

// 单个目标进度卡片组件
const GoalCard = ({ goal }: { goal: SavingsGoal }) => {
  const {
    savingsRecords,
    getGoalProgress,
    addSavingsRecord,
    removeSavingsRecord,
    removeSavingsGoal,
    updateSavingsGoal,
  } = useDataStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [addNote, setAddNote] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [editingAmount, setEditingAmount] = useState(false);
  const [editTarget, setEditTarget] = useState(goal.targetAmount.toString());

  // 计算进度
  const progress = useMemo(() => getGoalProgress(goal.id), [getGoalProgress, goal.id]);

  // 该目标的存钱记录（按日期倒序）
  const goalRecords = useMemo(
    () => savingsRecords.filter((r) => r.goalId === goal.id).sort((a, b) => b.date.localeCompare(a.date)),
    [savingsRecords, goal.id],
  );

  // 存入一笔钱
  const handleAddSavings = () => {
    const amount = parseInt(addAmount, 10);
    if (amount > 0) {
      addSavingsRecord({
        date: new Date().toISOString().split('T')[0],
        amount,
        goalId: goal.id,
        note: addNote.trim() || '存入',
      });
      setAddAmount('');
      setAddNote('');
      setShowAddForm(false);
    }
  };

  return (
    <div
      className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300"
      style={{ borderTopColor: goal.color, borderTopWidth: '4px' }}
    >
      {/* 顶部信息栏 */}
      <div className="p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl lg:text-4xl animate-bounce" style={{ animationDuration: '2s' }}>
              {goal.icon}
            </span>
            <div>
              <h3 className="text-lg lg:text-xl font-bold text-gray-800">{goal.name}</h3>
              {editingAmount ? (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-gray-400 text-sm">目标:</span>
                  <input
                    type="number"
                    value={editTarget}
                    onChange={(e) => setEditTarget(e.target.value)}
                    className="w-24 px-2 py-1 rounded border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const amt = parseInt(editTarget, 10);
                        if (amt > 0) {
                          updateSavingsGoal(goal.id, { targetAmount: amt });
                        }
                        setEditingAmount(false);
                      }
                      if (e.key === 'Escape') setEditingAmount(false);
                    }}
                  />
                </div>
              ) : (
                <p
                  className="text-gray-500 text-sm cursor-pointer hover:text-blue-500"
                  onClick={() => {
                    setEditTarget(goal.targetAmount.toString());
                    setEditingAmount(true);
                  }}
                  title="点击修改目标金额"
                >
                  目标: {formatCurrency(goal.targetAmount)}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => removeSavingsGoal(goal.id)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="删除目标"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* 进度条 — 带动画效果 */}
        <div className="mb-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500">
              已存 {formatCurrency(progress.saved)}
            </span>
            <span
              className={`text-sm font-bold ${progress.percent >= 100 ? 'text-green-500' : 'text-gray-700'
                }`}
            >
              {progress.percent}%
              {progress.percent >= 100 && ' 达成！'}
            </span>
          </div>
          {/* 进度条容器 */}
          <div className="relative w-full h-5 bg-gray-100 rounded-full overflow-hidden shadow-inner">
            {/* 背景闪烁动画 */}
            {progress.percent < 100 && (
              <div
                className="absolute inset-0 rounded-full opacity-20 animate-pulse"
                style={{ backgroundColor: goal.color }}
              />
            )}
            {/* 实际进度 */}
            <div
              className="h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden"
              style={{
                width: `${Math.min(progress.percent, 100)}%`,
                backgroundColor: goal.color,
              }}
            >
              {/* 进度条光泽动画 */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
                  animation: 'shimmer 2s infinite',
                }}
              />
            </div>
            {/* 小旗子标记（如果达成100%） */}
            {progress.percent >= 100 && (
              <span className="absolute right-0 top-1/2 -translate-y-1/2 text-lg">🎉</span>
            )}
          </div>
        </div>

        {/* 距离目标还差 */}
        <div className="flex items-center gap-4 text-sm mb-4">
          {progress.remaining > 0 ? (
            <div className="flex items-center gap-1 text-orange-500">
              <Target className="w-4 h-4" />
              <span>还差 <strong>{formatCurrency(progress.remaining)}</strong></span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-green-500">
              <Sparkles className="w-4 h-4" />
              <span>目标已达成！太棒了！</span>
            </div>
          )}
          {progress.todaySaved > 0 && (
            <div className="flex items-center gap-1 text-blue-500 ml-auto">
              <Calendar className="w-4 h-4" />
              <span>今日存入 <strong>{formatCurrency(progress.todaySaved)}</strong></span>
            </div>
          )}
        </div>

        {/* 快速存入按钮 */}
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full py-3 rounded-xl font-medium text-white transition-all duration-300 hover:shadow-lg flex items-center justify-center gap-2"
            style={{ backgroundColor: goal.color }}
          >
            <PiggyBank className="w-5 h-5" />
            存入一笔钱
          </button>
        ) : (
          /* 存入表单 */
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 space-y-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">存入金额</label>
                <input
                  type="number"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg font-bold"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSavings()}
                />
              </div>
              <div className="flex-[2]">
                <label className="text-xs text-gray-500 mb-1 block">备注（可选）</label>
                <input
                  type="text"
                  value={addNote}
                  onChange={(e) => setAddNote(e.target.value)}
                  placeholder="如：兼职收入"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSavings()}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAddSavings}
                disabled={!addAmount || parseInt(addAmount, 10) <= 0}
                className="flex-1 py-2 rounded-lg text-white font-medium disabled:opacity-50 transition-all"
                style={{ backgroundColor: goal.color }}
              >
                确认存入
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setAddAmount('');
                  setAddNote('');
                }}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-600 font-medium hover:bg-gray-300"
              >
                取消
              </button>
            </div>
            {/* 快捷金额按钮 */}
            <div className="flex gap-2 flex-wrap">
              {[10, 20, 50, 100, 200].map((amt) => (
                <button
                  key={amt}
                  onClick={() => {
                    setAddAmount((prev) => {
                      const current = parseInt(prev, 10) || 0;
                      return (current + amt).toString();
                    });
                  }}
                  className="px-2 py-1 text-xs rounded-md bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors"
                >
                  +¥{amt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 存入历史 — 可展开 */}
      {goalRecords.length > 0 && (
        <div className="border-t border-gray-100">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="w-full px-5 py-3 flex items-center justify-between text-sm text-gray-500 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>存入记录 ({goalRecords.length} 笔)</span>
            </div>
            <ChevronRight
              className={`w-4 h-4 transition-transform ${showHistory ? 'rotate-90' : ''}`}
            />
          </button>
          {showHistory && (
            <div className="px-5 pb-4 space-y-2 max-h-48 overflow-y-auto">
              {goalRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-green-500 font-bold">{formatCurrency(record.amount)}</span>
                    <span className="text-gray-400 text-xs">{record.date}</span>
                    <span className="text-gray-500 text-xs">{record.note}</span>
                  </div>
                  <button
                    onClick={() => removeSavingsRecord(record.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
                    title="删除记录"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 创建新目标表单
const CreateGoalForm = ({ onClose }: { onClose: () => void }) => {
  const { addSavingsGoal } = useDataStore();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [icon, setIcon] = useState('🎯');
  const [color, setColor] = useState('#3b82f6');

  const handleCreate = () => {
    if (name.trim() && parseInt(amount, 10) > 0) {
      addSavingsGoal({
        name: name.trim(),
        targetAmount: parseInt(amount, 10),
        icon,
        color,
      });
      onClose();
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-5 lg:p-6 border-2 border-dashed border-blue-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Plus className="w-5 h-5 text-blue-500" />
          创建新存钱目标
        </h3>
        <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">目标名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="如：暑假旅游"
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">目标金额</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="如：3000"
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
        </div>
      </div>

      {/* 选择图标 */}
      <div className="mb-4">
        <label className="text-sm font-medium text-gray-700 mb-2 block">选择图标</label>
        <div className="flex flex-wrap gap-2">
          {PRESET_ICONS.map((ic) => (
            <button
              key={ic}
              onClick={() => setIcon(ic)}
              className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${icon === ic ? 'bg-blue-500 scale-110 shadow-lg' : 'bg-white hover:bg-gray-100 border border-gray-200'
                }`}
            >
              {ic}
            </button>
          ))}
        </div>
      </div>

      {/* 选择颜色 */}
      <div className="mb-4">
        <label className="text-sm font-medium text-gray-700 mb-2 block">主题颜色</label>
        <div className="flex gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-all ${color === c ? 'ring-2 ring-offset-2 scale-110' : ''
                }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <button
        onClick={handleCreate}
        disabled={!name.trim() || !amount || parseInt(amount, 10) <= 0}
        className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      >
        <PiggyBank className="w-5 h-5" />
        创建目标
      </button>
    </div>
  );
};

// 存钱目标主组件
export const SavingsGoalPanel = () => {
  const { savingsGoals } = useDataStore();
  const [showCreate, setShowCreate] = useState(false);

  // 计算总进度
  const totalStats = useMemo(() => {
    const totalTarget = savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
    // 这个需要在外部计算，这里我们用 records 来算
    return { totalGoals: savingsGoals.length, totalTarget };
  }, [savingsGoals]);

  return (
    <div className="space-y-6">
      {/* 页面顶部横幅 — 总览 */}
      <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 rounded-2xl p-5 lg:p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <PiggyBank className="w-7 h-7 lg:w-8 lg:h-8" />
          <h2 className="text-xl lg:text-2xl font-bold">我的存钱目标</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
            <p className="text-white/80 text-sm mb-1">存钱目标数</p>
            <p className="text-2xl lg:text-3xl font-bold">{totalStats.totalGoals} 个</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
            <p className="text-white/80 text-sm mb-1">目标总金额</p>
            <p className="text-2xl lg:text-3xl font-bold">{formatCurrency(totalStats.totalTarget)}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 col-span-2 lg:col-span-1">
            <p className="text-white/80 text-sm mb-1">每日提醒</p>
            <p className="text-base font-medium">坚持存钱，梦想更近一步！💪</p>
          </div>
        </div>
      </div>

      {/* 目标卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {savingsGoals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}

        {/* 添加新目标入口 */}
        {!showCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="min-h-[200px] bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:bg-blue-50 transition-all group"
          >
            <div className="w-14 h-14 rounded-full bg-gray-200 group-hover:bg-blue-200 flex items-center justify-center transition-colors">
              <Plus className="w-7 h-7 text-gray-400 group-hover:text-blue-500 transition-colors" />
            </div>
            <span className="text-gray-400 group-hover:text-blue-500 font-medium transition-colors">
              添加新目标
            </span>
          </button>
        )}
      </div>

      {/* 创建新目标表单 */}
      {showCreate && <CreateGoalForm onClose={() => setShowCreate(false)} />}

      {/* 存钱小贴士 */}
      <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-2xl p-6 border border-green-200">
        <h3 className="text-lg font-bold text-green-800 mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          存钱小贴士
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white/60 rounded-lg p-4">
            <p className="text-green-700 font-medium mb-1">52周存钱法</p>
            <p className="text-green-600">第一周存10元，每周递增10元，一年可存13,780元！</p>
          </div>
          <div className="bg-white/60 rounded-lg p-4">
            <p className="text-green-700 font-medium mb-1">零钱归整法</p>
            <p className="text-green-600">每天把零钱凑整存入，积少成多，不知不觉就攒下一笔。</p>
          </div>
          <div className="bg-white/60 rounded-lg p-4">
            <p className="text-green-700 font-medium mb-1">心愿清单法</p>
            <p className="text-green-600">为每个心愿设立独立目标，看到进度条一点点填满，动力满满！</p>
          </div>
        </div>
      </div>
    </div>
  );
};
