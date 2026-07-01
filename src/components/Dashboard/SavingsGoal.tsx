// 存钱目标组件 - 液态玻璃风格
import { useState, useMemo } from 'react';
import { Plus, Trash2, PiggyBank, Target, TrendingUp, Sparkles, Calendar, DollarSign, FileText, X, ChevronRight, Clock } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import type { SavingsGoal, GoalProgress } from '../../store/dataStore';
import { formatCurrency } from '../../utils/formatters';

const PRESET_ICONS = ['✈️', '🎧', '🎁', '📱', '💻', '🎮', '🏖️', '🚗', '📚', '🏠', '💍', '🎸', '🐱', '🌸', '🌟', '🎯'];
const PRESET_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#f97316', '#ef4444', '#84cc16', '#6366f1'];

// 单个目标卡片
const GoalCard = ({ goal }: { goal: SavingsGoal }) => {
  const { savingsRecords, getGoalProgress, addSavingsRecord, removeSavingsRecord, removeSavingsGoal, updateSavingsGoal } = useDataStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [addNote, setAddNote] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [editingAmount, setEditingAmount] = useState(false);
  const [editTarget, setEditTarget] = useState(goal.targetAmount.toString());

  const progress = useMemo(() => getGoalProgress(goal.id), [getGoalProgress, goal.id]);
  const goalRecords = useMemo(() => savingsRecords.filter((r) => r.goalId === goal.id).sort((a, b) => b.date.localeCompare(a.date)), [savingsRecords, goal.id]);

  const handleAddSavings = () => {
    const amount = parseInt(addAmount, 10);
    if (amount > 0) {
      addSavingsRecord({ date: new Date().toISOString().split('T')[0], amount, goalId: goal.id, note: addNote.trim() || '存入' });
      setAddAmount(''); setAddNote(''); setShowAddForm(false);
    }
  };

  return (
    <div className="glass-card-heavy overflow-hidden" style={{ borderTopColor: goal.color, borderTopWidth: '4px' }}>
      <div className="p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl lg:text-4xl animate-bounce" style={{ animationDuration: '2s' }}>{goal.icon}</span>
            <div>
              <h3 className="text-lg lg:text-xl font-bold text-white">{goal.name}</h3>
              {editingAmount ? (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-white/40 text-sm">目标:</span>
                  <input type="number" value={editTarget} onChange={(e) => setEditTarget(e.target.value)}
                    className="w-24 px-2 py-1 rounded border border-white/20 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30" autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { const amt = parseInt(editTarget, 10); if (amt > 0) updateSavingsGoal(goal.id, { targetAmount: amt }); setEditingAmount(false); }
                      if (e.key === 'Escape') setEditingAmount(false);
                    }} />
                </div>
              ) : (
                <p className="text-white/50 text-sm cursor-pointer hover:text-blue-300" onClick={() => { setEditTarget(goal.targetAmount.toString()); setEditingAmount(true); }}>
                  目标: {formatCurrency(goal.targetAmount)}
                </p>
              )}
            </div>
          </div>
          <button onClick={() => removeSavingsGoal(goal.id)} className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/15 rounded-glass transition-colors" title="删除目标">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* 进度条 */}
        <div className="mb-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-white/50">已存 {formatCurrency(progress.saved)}</span>
            <span className={`text-sm font-bold ${progress.percent >= 100 ? 'text-green-300' : 'text-white/70'}`}>
              {progress.percent}%{progress.percent >= 100 && ' 达成！'}
            </span>
          </div>
          <div className="relative w-full h-5 bg-white/10 rounded-full overflow-hidden">
            {progress.percent < 100 && (
              <div className="absolute inset-0 rounded-full opacity-20 animate-pulse" style={{ backgroundColor: goal.color }} />
            )}
            <div className="h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden" style={{ width: `${Math.min(progress.percent, 100)}%`, backgroundColor: goal.color }}>
              <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)', animation: 'shimmer 2s infinite' }} />
            </div>
            {progress.percent >= 100 && <span className="absolute right-0 top-1/2 -translate-y-1/2 text-lg">🎉</span>}
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm mb-4">
          {progress.remaining > 0 ? (
            <div className="flex items-center gap-1 text-orange-300"><Target className="w-4 h-4" /><span>还差 <strong>{formatCurrency(progress.remaining)}</strong></span></div>
          ) : (
            <div className="flex items-center gap-1 text-green-300"><Sparkles className="w-4 h-4" /><span>目标已达成！</span></div>
          )}
          {progress.todaySaved > 0 && (
            <div className="flex items-center gap-1 text-blue-300 ml-auto"><Calendar className="w-4 h-4" /><span>今日存入 <strong>{formatCurrency(progress.todaySaved)}</strong></span></div>
          )}
        </div>

        {!showAddForm ? (
          <button onClick={() => setShowAddForm(true)} className="w-full py-3 rounded-glass font-medium text-white transition-all duration-300 hover:shadow-lg flex items-center justify-center gap-2"
            style={{ backgroundColor: goal.color }}>
            <PiggyBank className="w-5 h-5" />存入一笔钱
          </button>
        ) : (
          <div className="bg-white/5 backdrop-blur-[4px] rounded-glass p-4 border border-white/15 space-y-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-white/50 mb-1 block">存入金额</label>
                <input type="number" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} placeholder="0"
                  className="w-full px-3 py-2 rounded-lg border border-white/20 bg-white/10 text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-white/30" autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSavings()} />
              </div>
              <div className="flex-[2]">
                <label className="text-xs text-white/50 mb-1 block">备注（可选）</label>
                <input type="text" value={addNote} onChange={(e) => setAddNote(e.target.value)} placeholder="如：兼职收入"
                  className="w-full px-3 py-2 rounded-lg border border-white/20 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSavings()} />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleAddSavings} disabled={!addAmount || parseInt(addAmount, 10) <= 0}
                className="flex-1 py-2 rounded-glass text-white font-medium disabled:opacity-50 transition-all" style={{ backgroundColor: goal.color }}>确认存入</button>
              <button onClick={() => { setShowAddForm(false); setAddAmount(''); setAddNote(''); }} className="px-4 py-2 rounded-glass bg-white/10 text-white/70 font-medium hover:bg-white/20">取消</button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {[10, 20, 50, 100, 200].map((amt) => (
                <button key={amt} onClick={() => setAddAmount((prev) => { const current = parseInt(prev, 10) || 0; return (current + amt).toString(); })}
                  className="px-2 py-1 text-xs rounded-glass bg-white/10 border border-white/15 hover:bg-white/20 text-white/60 transition-colors">+¥{amt}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {goalRecords.length > 0 && (
        <div className="border-t border-white/10">
          <button onClick={() => setShowHistory(!showHistory)}
            className="w-full px-5 py-3 flex items-center justify-between text-sm text-white/50 hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2"><Clock className="w-4 h-4" /><span>存入记录 ({goalRecords.length} 笔)</span></div>
            <ChevronRight className={`w-4 h-4 transition-transform ${showHistory ? 'rotate-90' : ''}`} />
          </button>
          {showHistory && (
            <div className="px-5 pb-4 space-y-2 max-h-48 overflow-y-auto">
              {goalRecords.map((record) => (
                <div key={record.id} className="flex items-center justify-between py-2 px-3 bg-white/5 rounded-glass group border border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="text-green-400 font-bold">{formatCurrency(record.amount)}</span>
                    <span className="text-white/30 text-xs">{record.date}</span>
                    <span className="text-white/50 text-xs">{record.note}</span>
                  </div>
                  <button onClick={() => removeSavingsRecord(record.id)} className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 transition-all" title="删除记录">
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
      addSavingsGoal({ name: name.trim(), targetAmount: parseInt(amount, 10), icon, color });
      onClose();
    }
  };

  return (
    <div className="bg-white/8 backdrop-blur-[8px] border-2 border-dashed border-white/25 rounded-glass-lg p-5 lg:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2"><Plus className="w-5 h-5 text-blue-300" />创建新存钱目标</h3>
        <button onClick={onClose} className="p-1 text-white/40 hover:text-white"><X className="w-5 h-5" /></button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="text-sm font-medium text-white/70 mb-1 block">目标名称</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="如：暑假旅游"
            className="w-full px-4 py-2.5 rounded-lg border border-white/20 bg-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/30"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
        </div>
        <div>
          <label className="text-sm font-medium text-white/70 mb-1 block">目标金额</label>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="如：3000"
            className="w-full px-4 py-2.5 rounded-lg border border-white/20 bg-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/30"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
        </div>
      </div>
      <div className="mb-4">
        <label className="text-sm font-medium text-white/70 mb-2 block">选择图标</label>
        <div className="flex flex-wrap gap-2">
          {PRESET_ICONS.map((ic) => (
            <button key={ic} onClick={() => setIcon(ic)}
              className={`w-10 h-10 rounded-glass text-xl flex items-center justify-center transition-all ${icon === ic ? 'bg-blue-500/50 scale-110 shadow-lg border border-blue-400/40' : 'bg-white/10 hover:bg-white/20 border border-white/15'}`}>{ic}</button>
          ))}
        </div>
      </div>
      <div className="mb-4">
        <label className="text-sm font-medium text-white/70 mb-2 block">主题颜色</label>
        <div className="flex gap-2">
          {PRESET_COLORS.map((c) => (
            <button key={c} onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-all ${color === c ? 'ring-2 ring-white/50 ring-offset-2 ring-offset-transparent scale-110' : ''}`}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <button onClick={handleCreate} disabled={!name.trim() || !amount || parseInt(amount, 10) <= 0}
        className="w-full py-3 bg-blue-500/70 text-white rounded-glass font-medium hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
        <PiggyBank className="w-5 h-5" />创建目标
      </button>
    </div>
  );
};

// 存钱目标主组件
export const SavingsGoalPanel = () => {
  const { savingsGoals } = useDataStore();
  const [showCreate, setShowCreate] = useState(false);

  const totalStats = useMemo(() => {
    const totalTarget = savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
    return { totalGoals: savingsGoals.length, totalTarget };
  }, [savingsGoals]);

  return (
    <div className="space-y-6">
      {/* 顶部横幅 */}
      <div className="bg-white/15 backdrop-blur-[16px] border border-white/25 rounded-glass-lg p-5 lg:p-8 shadow-glass-lg text-white">
        <div className="flex items-center gap-3 mb-4">
          <PiggyBank className="w-7 h-7 lg:w-8 lg:h-8" />
          <h2 className="text-xl lg:text-2xl font-bold">我的存钱目标</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white/15 backdrop-blur-[4px] rounded-glass p-4 border border-white/20">
            <p className="text-white/60 text-sm mb-1">存钱目标数</p>
            <p className="text-2xl lg:text-3xl font-bold">{totalStats.totalGoals} 个</p>
          </div>
          <div className="bg-white/15 backdrop-blur-[4px] rounded-glass p-4 border border-white/20">
            <p className="text-white/60 text-sm mb-1">目标总金额</p>
            <p className="text-2xl lg:text-3xl font-bold">{formatCurrency(totalStats.totalTarget)}</p>
          </div>
          <div className="bg-white/15 backdrop-blur-[4px] rounded-glass p-4 col-span-2 lg:col-span-1 border border-white/20">
            <p className="text-white/60 text-sm mb-1">每日提醒</p>
            <p className="text-base font-medium">坚持存钱，梦想更近一步！💪</p>
          </div>
        </div>
      </div>

      {/* 目标卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {savingsGoals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}
        {!showCreate && (
          <button onClick={() => setShowCreate(true)}
            className="min-h-[200px] bg-white/5 backdrop-blur-[4px] border-2 border-dashed border-white/20 rounded-glass-lg flex flex-col items-center justify-center gap-3 hover:border-white/40 hover:bg-white/10 transition-all group">
            <div className="w-14 h-14 rounded-full bg-white/10 group-hover:bg-white/20 flex items-center justify-center transition-colors">
              <Plus className="w-7 h-7 text-white/40 group-hover:text-white/70 transition-colors" />
            </div>
            <span className="text-white/40 group-hover:text-white/70 font-medium transition-colors">添加新目标</span>
          </button>
        )}
      </div>

      {showCreate && <CreateGoalForm onClose={() => setShowCreate(false)} />}

      {/* 小贴士 */}
      <div className="bg-white/8 backdrop-blur-[6px] border border-white/15 rounded-glass-lg p-6">
        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2"><Sparkles className="w-5 h-5" />存钱小贴士</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {[
            { title: '52周存钱法', desc: '第一周存10元，每周递增10元，一年可存13,780元！' },
            { title: '零钱归整法', desc: '每天把零钱凑整存入，积少成多，不知不觉就攒下一笔。' },
            { title: '心愿清单法', desc: '为每个心愿设立独立目标，看到进度条一点点填满，动力满满！' },
          ].map((tip, i) => (
            <div key={i} className="bg-white/10 rounded-glass p-4 border border-white/10">
              <p className="text-white font-medium mb-1">{tip.title}</p>
              <p className="text-white/60">{tip.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
