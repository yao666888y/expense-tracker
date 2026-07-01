// 消费记录管理组件 - 液态玻璃风格
import { useState } from 'react';
import { Plus, Trash2, Edit2, Save, X, Calendar, DollarSign, Tag, FileText } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import type { ExpenseRecord } from '../../data/expenseData';
import { formatCurrency } from '../../utils/formatters';

export const ExpenseManager = () => {
  const { records, categories, addExpenseRecord, removeExpenseRecord, updateExpenseRecord } = useDataStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<string | null>(null);

  const [newRecord, setNewRecord] = useState({
    date: new Date().toISOString().split('T')[0],
    category: categories[0] || '餐饮',
    amount: 0,
    description: '',
  });

  const [editRecord, setEditRecord] = useState({ date: '', category: '', amount: 0, description: '' });

  const handleAddRecord = () => {
    if (newRecord.amount > 0 && newRecord.description.trim()) {
      addExpenseRecord({ date: newRecord.date, category: newRecord.category, amount: newRecord.amount, description: newRecord.description });
      setNewRecord({ date: new Date().toISOString().split('T')[0], category: categories[0] || '餐饮', amount: 0, description: '' });
      setShowAddForm(false);
    }
  };

  const handleStartEdit = (record: ExpenseRecord) => {
    setEditingRecord(record.id);
    setEditRecord({ date: record.date, category: record.category, amount: record.amount, description: record.description });
  };

  const handleSaveEdit = (id: string) => {
    if (editRecord.amount > 0 && editRecord.description.trim()) {
      updateExpenseRecord(id, { date: editRecord.date, category: editRecord.category, amount: editRecord.amount, description: editRecord.description });
      setEditingRecord(null);
    }
  };

  const handleCancelEdit = () => setEditingRecord(null);

  const handleRemoveRecord = (id: string) => {
    if (confirm('确定要删除这条消费记录吗？')) removeExpenseRecord(id);
  };

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        💰 消费记录管理
      </h2>

      {/* 添加按钮 */}
      <div className="mb-6">
        <button onClick={() => setShowAddForm(!showAddForm)}
          className="w-full px-6 py-4 bg-white/15 backdrop-blur-[6px] border border-white/25 text-white rounded-glass font-medium hover:bg-white/25 flex items-center justify-center gap-2 text-lg transition-all">
          <Plus className="w-6 h-6" />
          {showAddForm ? '取消添加' : '添加新消费记录'}
        </button>
      </div>

      {/* 添加表单 */}
      {showAddForm && (
        <div className="mb-6 bg-white/8 backdrop-blur-[6px] rounded-glass p-6 border border-white/15">
          <h3 className="text-lg font-bold text-white mb-4">📝 填写消费信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {[
              { label: '消费日期', icon: <Calendar className="w-4 h-4 inline mr-1" />, type: 'date', value: newRecord.date, onChange: (v: string) => setNewRecord({ ...newRecord, date: v }) },
              { label: '消费类型', icon: <Tag className="w-4 h-4 inline mr-1" />, type: 'select', value: newRecord.category, options: categories, onChange: (v: string) => setNewRecord({ ...newRecord, category: v }) },
              { label: '消费金额', icon: <DollarSign className="w-4 h-4 inline mr-1" />, type: 'number', value: newRecord.amount.toString(), onChange: (v: string) => setNewRecord({ ...newRecord, amount: parseFloat(v) || 0 }) },
              { label: '消费描述', icon: <FileText className="w-4 h-4 inline mr-1" />, type: 'text', value: newRecord.description, placeholder: '例如：午餐 - 食堂', onChange: (v: string) => setNewRecord({ ...newRecord, description: v }) },
            ].map((field, i) => (
              <div key={i}>
                <label className="block text-sm font-medium text-white/70 mb-2">{field.icon}{field.label}</label>
                {field.type === 'select' ? (
                  <select value={field.value} onChange={(e) => field.onChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-white/30">
                    {(field.options as string[]).map((opt) => <option key={opt} value={opt} className="bg-gray-800">{opt}</option>)}
                  </select>
                ) : (
                  <input type={field.type} value={field.value} onChange={(e) => field.onChange(e.target.value)}
                    placeholder={'placeholder' in field ? (field.placeholder as string) : ''}
                    className="w-full px-4 py-3 rounded-lg border border-white/20 bg-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/30" />
                )}
              </div>
            ))}
          </div>
          <button onClick={handleAddRecord} disabled={newRecord.amount <= 0 || !newRecord.description.trim()}
            className="w-full px-6 py-3 bg-blue-500/70 text-white rounded-glass font-medium hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all">
            <Save className="w-5 h-5" />保存记录
          </button>
        </div>
      )}

      {/* 记录列表 */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-white mb-4">消费记录列表 ({records.length}条)</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">日期</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">类型</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">金额</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">描述</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-white/60">操作</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-white/5 hover:bg-white/5">
                  {editingRecord === record.id ? (
                    <>
                      <td className="px-4 py-3">
                        <input type="date" value={editRecord.date} onChange={(e) => setEditRecord({ ...editRecord, date: e.target.value })}
                          className="px-3 py-2 rounded border border-white/20 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30" />
                      </td>
                      <td className="px-4 py-3">
                        <select value={editRecord.category} onChange={(e) => setEditRecord({ ...editRecord, category: e.target.value })}
                          className="px-3 py-2 rounded border border-white/20 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30">
                          {categories.map((cat) => <option key={cat} value={cat} className="bg-gray-800">{cat}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input type="text" value={editRecord.amount.toString()} onChange={(e) => setEditRecord({ ...editRecord, amount: parseFloat(e.target.value) || 0 })}
                          className="px-3 py-2 rounded border border-white/20 bg-white/10 text-white text-sm w-24 focus:outline-none focus:ring-2 focus:ring-white/30" />
                      </td>
                      <td className="px-4 py-3">
                        <input type="text" value={editRecord.description} onChange={(e) => setEditRecord({ ...editRecord, description: e.target.value })}
                          className="px-3 py-2 rounded border border-white/20 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30" />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => handleSaveEdit(record.id)} className="p-2 bg-green-500/70 text-white rounded-glass hover:bg-green-500" title="保存"><Save className="w-4 h-4" /></button>
                          <button onClick={handleCancelEdit} className="p-2 bg-white/10 text-white/60 rounded-glass hover:bg-white/20" title="取消"><X className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-white/70">{record.date}</td>
                      <td className="px-4 py-3">
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm font-medium border border-blue-400/25">{record.category}</span>
                      </td>
                      <td className="px-4 py-3 text-red-300 font-bold">{formatCurrency(record.amount)}</td>
                      <td className="px-4 py-3 text-white/70">{record.description}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => handleStartEdit(record)} className="p-2 text-blue-300 hover:bg-blue-500/15 rounded-glass" title="编辑"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => handleRemoveRecord(record.id)} className="p-2 text-red-300 hover:bg-red-500/15 rounded-glass" title="删除"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 使用说明 */}
      <div className="mt-6 bg-white/5 backdrop-blur-[6px] rounded-glass p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white/80 mb-3">📖 使用说明</h3>
        <ul className="space-y-2 text-white/50 text-sm">
          <li>• 点击"添加新消费记录"按钮可以记录新的消费</li>
          <li>• 选择消费日期、类型，填写金额和描述信息</li>
          <li>• 所有修改都会实时更新分析结果和预测数据</li>
        </ul>
      </div>
    </div>
  );
};
