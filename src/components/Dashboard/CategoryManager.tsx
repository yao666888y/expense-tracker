// 消费类型管理组件
import { useState } from 'react';
import { Plus, Trash2, Edit2, Save, X, RotateCcw } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';

export const CategoryManager = () => {
  const { categories, addCategory, removeCategory, resetData } = useDataStore();
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  // 添加新类型
  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      addCategory(newCategory.trim());
      setNewCategory('');
    }
  };

  // 开始编辑
  const handleStartEdit = (category: string) => {
    setEditingCategory(category);
    setEditValue(category);
  };

  // 保存编辑
  const handleSaveEdit = () => {
    if (editValue.trim() && editValue.trim() !== editingCategory) {
      // 先删除旧类型
      removeCategory(editingCategory!);
      // 添加新类型
      addCategory(editValue.trim());
    }
    setEditingCategory(null);
    setEditValue('');
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingCategory(null);
    setEditValue('');
  };

  // 删除类型
  const handleRemoveCategory = (category: string) => {
    if (confirm(`确定要删除消费类型"${category}"吗？`)) {
      removeCategory(category);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🏷️</span>
        消费类型管理
      </h2>

      {/* 添加新类型 */}
      <div className="mb-6 bg-blue-50 rounded-xl p-6 border border-blue-200">
        <h3 className="text-lg font-bold text-blue-800 mb-4">添加新消费类型</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="输入新的消费类型名称..."
            className="flex-1 px-4 py-3 rounded-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleAddCategory}
            disabled={!newCategory.trim() || categories.includes(newCategory.trim())}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            添加
          </button>
        </div>
        {newCategory.trim() && categories.includes(newCategory.trim()) && (
          <p className="text-red-500 text-sm mt-2">该类型已存在</p>
        )}
      </div>

      {/* 类型列表 */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-800 mb-4">现有消费类型 ({categories.length}个)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <div
              key={category}
              className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200 flex items-center justify-between"
            >
              {editingCategory === category ? (
                // 编辑模式
                <div className="flex-1 flex gap-2">
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="flex-1 px-3 py-2 rounded border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSaveEdit}
                    className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="p-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                // 显示模式
                <>
                  <span className="text-gray-800 font-medium">{category}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStartEdit(category)}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded"
                      title="编辑"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemoveCategory(category)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 使用说明 */}
      <div className="mt-6 bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-3">📖 使用说明</h3>
        <ul className="space-y-2 text-gray-600 text-sm">
          <li>• 系统默认提供 8 种常见消费类型（餐饮、服装、日用品、聚餐、娱乐、交通、学习、其他）</li>
          <li>• 点击"添加"按钮可以创建新的消费类型，例如"健身"、"数码"等</li>
          <li>• 点击"编辑"按钮可以修改现有类型的名称</li>
          <li>• 点击"删除"按钮可以移除不需要的消费类型</li>
          <li>• 删除类型不会影响已有的消费记录，但建议谨慎操作</li>
        </ul>
      </div>

      {/* 重置数据按钮 */}
      <div className="mt-6 bg-red-50 rounded-xl p-6 border border-red-200">
        <h3 className="text-lg font-bold text-red-800 mb-3 flex items-center gap-2">
          <RotateCcw className="w-5 h-5" />
          重置数据
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          点击下方按钮可以将所有消费记录和消费类型恢复到系统默认状态。此操作不可撤销，请谨慎使用！
        </p>
        <button
          onClick={() => {
            if (confirm('确定要重置所有数据吗？此操作将清除所有自定义数据并恢复到默认状态，不可撤销！')) {
              resetData();
            }
          }}
          className="px-6 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 flex items-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          重置为默认数据
        </button>
      </div>
    </div>
  );
};