// 消费类型管理组件 - 液态玻璃风格
import { useState } from 'react';
import { Plus, Trash2, Edit2, Save, X, RotateCcw } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';

export const CategoryManager = () => {
  const { categories, addCategory, removeCategory, resetData } = useDataStore();
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      addCategory(newCategory.trim());
      setNewCategory('');
    }
  };

  const handleStartEdit = (category: string) => { setEditingCategory(category); setEditValue(category); };

  const handleSaveEdit = () => {
    if (editValue.trim() && editValue.trim() !== editingCategory) {
      removeCategory(editingCategory!);
      addCategory(editValue.trim());
    }
    setEditingCategory(null); setEditValue('');
  };

  const handleCancelEdit = () => { setEditingCategory(null); setEditValue(''); };

  const handleRemoveCategory = (category: string) => {
    if (confirm(`确定要删除消费类型"${category}"吗？`)) removeCategory(category);
  };

  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        🏷️ 消费类型管理
      </h2>

      {/* 添加新类型 */}
      <div className="mb-6 bg-blue-500/10 backdrop-blur-[6px] rounded-glass p-6 border border-blue-400/25">
        <h3 className="text-lg font-bold text-blue-200 mb-4">添加新消费类型</h3>
        <div className="flex gap-4">
          <input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
            placeholder="输入新的消费类型名称..."
            className="flex-1 px-4 py-3 rounded-lg border border-white/20 bg-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/30" />
          <button onClick={handleAddCategory} disabled={!newCategory.trim() || categories.includes(newCategory.trim())}
            className="px-6 py-3 bg-blue-500/70 text-white rounded-glass font-medium hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all">
            <Plus className="w-5 h-5" />添加
          </button>
        </div>
        {newCategory.trim() && categories.includes(newCategory.trim()) && (
          <p className="text-red-300 text-sm mt-2">该类型已存在</p>
        )}
      </div>

      {/* 类型列表 */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-white mb-4">现有消费类型 ({categories.length}个)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <div key={category} className="bg-white/5 backdrop-blur-[4px] border border-white/15 rounded-glass p-4 flex items-center justify-between">
              {editingCategory === category ? (
                <div className="flex-1 flex gap-2">
                  <input type="text" value={editValue} onChange={(e) => setEditValue(e.target.value)}
                    className="flex-1 px-3 py-2 rounded border border-white/30 bg-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/30" />
                  <button onClick={handleSaveEdit} className="p-2 bg-green-500/70 text-white rounded-glass hover:bg-green-500"><Save className="w-4 h-4" /></button>
                  <button onClick={handleCancelEdit} className="p-2 bg-white/10 text-white/60 rounded-glass hover:bg-white/20"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <>
                  <span className="text-white/80 font-medium">{category}</span>
                  <div className="flex gap-2">
                    <button onClick={() => handleStartEdit(category)} className="p-2 text-blue-300 hover:bg-blue-500/15 rounded-glass" title="编辑"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleRemoveCategory(category)} className="p-2 text-red-300 hover:bg-red-500/15 rounded-glass" title="删除"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 使用说明 */}
      <div className="mt-6 bg-white/5 backdrop-blur-[6px] rounded-glass p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white/80 mb-3">📖 使用说明</h3>
        <ul className="space-y-2 text-white/50 text-sm">
          <li>• 系统默认提供 8 种常见消费类型（餐饮、服装、日用品、聚餐、娱乐、交通、学习、其他）</li>
          <li>• 点击"添加"按钮可以创建新的消费类型</li>
          <li>• 点击编辑/删除按钮可以修改现有类型</li>
        </ul>
      </div>

      {/* 重置数据 */}
      <div className="mt-6 bg-red-500/10 backdrop-blur-[6px] rounded-glass p-6 border border-red-400/25">
        <h3 className="text-lg font-bold text-red-200 mb-3 flex items-center gap-2">
          <RotateCcw className="w-5 h-5" />重置数据
        </h3>
        <p className="text-white/50 text-sm mb-4">将所有消费记录和类型恢复到默认状态，此操作不可撤销。</p>
        <button onClick={() => { if (confirm('确定要重置所有数据吗？')) resetData(); }}
          className="px-6 py-3 bg-red-500/70 text-white rounded-glass font-medium hover:bg-red-500 flex items-center gap-2 transition-all">
          <RotateCcw className="w-5 h-5" />重置为默认数据
        </button>
      </div>
    </div>
  );
};
