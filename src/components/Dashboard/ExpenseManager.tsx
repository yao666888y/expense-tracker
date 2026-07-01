// 消费记录管理组件
import { useState } from 'react';
import { Plus, Trash2, Edit2, Save, X, Calendar, DollarSign, Tag, FileText } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import type { ExpenseRecord } from '../../data/expenseData';
import { formatCurrency } from '../../utils/formatters';

export const ExpenseManager = () => {
  const { records, categories, addExpenseRecord, removeExpenseRecord, updateExpenseRecord } = useDataStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<string | null>(null);

  // 新记录表单状态
  const [newRecord, setNewRecord] = useState({
    date: new Date().toISOString().split('T')[0],
    category: categories[0] || '餐饮',
    amount: 0,
    description: '',
  });

  // 编辑记录表单状态
  const [editRecord, setEditRecord] = useState({
    date: '',
    category: '',
    amount: 0,
    description: '',
  });

  // 添加新记录
  const handleAddRecord = () => {
    if (newRecord.amount > 0 && newRecord.description.trim()) {
      addExpenseRecord({
        date: newRecord.date,
        category: newRecord.category,
        amount: newRecord.amount,
        description: newRecord.description,
      });
      // 重置表单
      setNewRecord({
        date: new Date().toISOString().split('T')[0],
        category: categories[0] || '餐饮',
        amount: 0,
        description: '',
      });
      setShowAddForm(false);
    }
  };

  // 开始编辑记录
  const handleStartEdit = (record: ExpenseRecord) => {
    setEditingRecord(record.id);
    setEditRecord({
      date: record.date,
      category: record.category,
      amount: record.amount,
      description: record.description,
    });
  };

  // 保存编辑
  const handleSaveEdit = (id: string) => {
    if (editRecord.amount > 0 && editRecord.description.trim()) {
      updateExpenseRecord(id, {
        date: editRecord.date,
        category: editRecord.category,
        amount: editRecord.amount,
        description: editRecord.description,
      });
      setEditingRecord(null);
    }
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingRecord(null);
  };

  // 删除记录
  const handleRemoveRecord = (id: string) => {
    if (confirm('确定要删除这条消费记录吗？')) {
      removeExpenseRecord(id);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">💰</span>
        消费记录管理
      </h2>

      {/* 添加新记录按钮 */}
      <div className="mb-6">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-600 flex items-center justify-center gap-2 text-lg"
        >
          <Plus className="w-6 h-6" />
          {showAddForm ? '取消添加' : '添加新消费记录'}
        </button>
      </div>

      {/* 添加记录表单 */}
      {showAddForm && (
        <div className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
          <h3 className="text-lg font-bold text-blue-800 mb-4">📝 填写消费信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                消费日期
              </label>
              <input
                type="date"
                value={newRecord.date}
                onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Tag className="w-4 h-4 inline mr-1" />
                消费类型
              </label>
              <select
                value={newRecord.category}
                onChange={(e) => setNewRecord({ ...newRecord, category: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="w-4 h-4 inline mr-1" />
                消费金额
              </label>
              <input
                type="number"
                value={newRecord.amount}
                onChange={(e) => setNewRecord({ ...newRecord, amount: parseFloat(e.target.value) || 0 })}
                placeholder="输入金额"
                className="w-full px-4 py-3 rounded-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-1" />
                消费描述
              </label>
              <input
                type="text"
                value={newRecord.description}
                onChange={(e) => setNewRecord({ ...newRecord, description: e.target.value })}
                placeholder="例如：午餐 - 食堂"
                className="w-full px-4 py-3 rounded-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <button
            onClick={handleAddRecord}
            disabled={newRecord.amount <= 0 || !newRecord.description.trim()}
            className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            保存记录
          </button>
        </div>
      )}

      {/* 记录列表 */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-800 mb-4">消费记录列表 ({records.length}条)</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">日期</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">类型</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">金额</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">描述</th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">操作</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                  {editingRecord === record.id ? (
                    // 编辑模式
                    <>
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          value={editRecord.date}
                          onChange={(e) => setEditRecord({ ...editRecord, date: e.target.value })}
                          className="px-3 py-2 rounded border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={editRecord.category}
                          onChange={(e) => setEditRecord({ ...editRecord, category: e.target.value })}
                          className="px-3 py-2 rounded border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={editRecord.amount.toString()}
                          onChange={(e) => setEditRecord({ ...editRecord, amount: parseFloat(e.target.value) || 0 })}
                          className="px-3 py-2 rounded border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-24"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={editRecord.description}
                          onChange={(e) => setEditRecord({ ...editRecord, description: e.target.value })}
                          className="px-3 py-2 rounded border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleSaveEdit(record.id)}
                            className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
                            title="保存"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                            title="取消"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    // 显示模式
                    <>
                      <td className="px-4 py-3 text-gray-600">{record.date}</td>
                      <td className="px-4 py-3">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          {record.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-red-600 font-bold">{formatCurrency(record.amount)}</td>
                      <td className="px-4 py-3 text-gray-700">{record.description}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleStartEdit(record)}
                            className="p-2 text-blue-500 hover:bg-blue-50 rounded"
                            title="编辑"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRemoveRecord(record.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded"
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
      <div className="mt-6 bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-3">📖 使用说明</h3>
        <ul className="space-y-2 text-gray-600 text-sm">
          <li>• 点击"添加新消费记录"按钮可以记录新的消费</li>
          <li>• 选择消费日期、类型，填写金额和描述信息</li>
          <li>• 点击"编辑"按钮可以修改已有记录的信息</li>
          <li>• 点击"删除"按钮可以移除错误的消费记录</li>
          <li>• 所有修改都会实时更新分析结果和预测数据</li>
        </ul>
      </div>
    </div>
  );
};