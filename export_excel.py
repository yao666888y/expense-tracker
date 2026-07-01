"""
导出Excel报告脚本 — 读取前端导出的JSON数据，使用Agent A + MCP生成Excel报告

使用流程:
  1. 在网页上添加/修改消费记录
  2. 点击"导出Excel报告"按钮，下载 expense_data.json
  3. 将 expense_data.json 放到项目根目录
  4. 运行: python export_excel.py
  5. 查看 output/ 目录中的 Excel 报告

MCP调用链:
  excel_create_table  → 创建"消费明细"工作表
  excel_write_to_sheet → 写入消费数据 + 分析汇总
  excel_format_range   → 格式化表头（加粗+蓝色背景）
"""
import json
import os
import sys
import io

# 设置控制台编码为UTF-8
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# 导入Agent A
from agents.agent_a import AgentA


def load_json_data(file_path):
    """加载前端导出的JSON消费数据
    
    Args:
        file_path: JSON文件路径
        
    Returns:
        list: 消费记录列表，格式 [['id', 'date', 'category', amount, 'description'], ...]
    """
    print(f"[导出脚本] 读取JSON数据: {file_path}")
    
    if not os.path.exists(file_path):
        print(f"[导出脚本] 错误: 文件不存在 - {file_path}")
        print(f"[导出脚本] 提示: 请先在网页上点击'导出Excel报告'按钮，下载expense_data.json放到项目根目录")
        return None
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            records = json.load(f)
        
        if not records:
            print("[导出脚本] 错误: JSON文件中没有数据记录")
            return None
        
        # 将前端格式的消费记录转换为Agent A需要的格式
        # 前端: {id, date, category, amount, description}
        # Agent A: ['id', 'date', 'category', amount, 'description']
        rows = []
        for r in records:
            rows.append([
                str(r.get('id', '')),
                r.get('date', ''),
                r.get('category', ''),
                r.get('amount', 0),
                r.get('description', '')
            ])
        
        print(f"[导出脚本] 成功加载 {len(rows)} 条消费记录")
        return rows
    
    except json.JSONDecodeError as e:
        print(f"[导出脚本] JSON解析失败: {e}")
        return None
    except Exception as e:
        print(f"[导出脚本] 读取失败: {e}")
        return None


def export_to_excel_from_json(json_path='expense_data.json'):
    """从前端JSON数据生成Excel报告
    
    MCP调用流程:
    1. excel_create_table   - 创建"消费明细"工作表
    2. excel_write_to_sheet  - 写入30条消费记录
    3. excel_write_to_sheet  - 写入"分析汇总"（概览+类型统计+预测+建议）
    4. excel_format_range    - 格式化（表头加粗蓝色背景、统一边框）
    
    Args:
        json_path: JSON数据文件路径
    """
    print("")
    print("=" * 70)
    print("   前端数据 → Agent A → MCP(Excel) → Excel报告")
    print("=" * 70)
    print("")
    
    # 步骤1: 加载前端数据
    rows = load_json_data(json_path)
    if rows is None:
        return False
    
    # 步骤2: 创建Agent A并注入数据（跳过read_excel_data，直接用前端数据）
    agent = AgentA()
    
    # 构建Agent A需要的数据格式
    agent.data = {
        'sheet_name': '生活费数据',
        'headers': ['ID', '日期', '消费类型', '金额', '描述'],
        'rows': rows,
        'total_rows': len(rows),
        'source_file': json_path  # 标记数据来源为前端JSON
    }
    
    print(f"\n[导出脚本] 数据来源: 前端网页消费记录（共{len(rows)}条）")
    print(f"[导出脚本] 开始分析数据...")
    
    # 步骤3: 执行数据分析
    agent.analyze_data()
    
    print(f"[导出脚本] 分析完成:")
    print(f"  - 总支出: {agent.analysis_result['summary']['total_expense']}元")
    print(f"  - 日均消费: {agent.analysis_result['summary']['avg_daily_expense']}元")
    print(f"  - 消费类型数: {len(agent.analysis_result['category_analysis'])}个")
    print(f"  - 预测月度生活费: {agent.analysis_result['prediction']['monthly_prediction']}元")
    
    # 步骤4: 生成文本报告
    agent.generate_report()
    
    # 步骤5: 使用MCP导出Excel报告
    print(f"\n[导出脚本] ====== 调用MCP生成Excel ======")
    excel_path = agent.export_to_excel()
    
    if excel_path:
        print(f"\n[导出脚本] 完成！Excel报告: {excel_path}")
        print(f"[导出脚本] 流程: 前端数据 → Agent A分析 → MCP导出Excel ✓")
        return True
    else:
        print(f"\n[导出脚本] Excel导出失败")
        return False


if __name__ == "__main__":
    # 默认读取项目根目录下的 expense_data.json
    json_path = 'expense_data.json'
    
    # 也尝试 output 目录
    if not os.path.exists(json_path):
        alt_path = os.path.join('output', 'expense_data.json')
        if os.path.exists(alt_path):
            json_path = alt_path
    
    success = export_to_excel_from_json(json_path)
    
    if success:
        print("\n导出成功！请在 output/ 目录查看Excel报告。")
    else:
        print("\n导出失败，请检查JSON文件是否存在。")
        print("获取JSON文件: 在网页上点击'导出Excel报告'按钮，将下载的expense_data.json放到项目根目录")
    
    sys.exit(0 if success else 1)
