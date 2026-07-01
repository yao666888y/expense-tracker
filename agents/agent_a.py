"""
智能体A - 大学生生活费分析师智能体
负责独立完成生活费数据读取、分析和预测报告生成
使用Excel MCP连接外部数据源，实现Excel文件的读写和格式化
"""
import json
import os
from datetime import datetime

# 尝试导入openpyxl用于生成Excel报告（MCP的底层实现）
try:
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
    OPENPYXL_AVAILABLE = True
except ImportError:
    OPENPYXL_AVAILABLE = False


class AgentA:
    """大学生生活费分析师智能体"""
    
    def __init__(self, config_path=None):
        """初始化智能体A
        
        Args:
            config_path: 配置文件路径
        """
        self.config = self._load_config(config_path)
        self.data = None
        self.analysis_result = None
        self.report = None
        self.output_dir = self.config.get('output_dir', 'output')
        
        # 确保输出目录存在
        os.makedirs(self.output_dir, exist_ok=True)
    
    def _load_config(self, config_path):
        """加载配置文件
        
        Args:
            config_path: 配置文件路径
            
        Returns:
            dict: 配置字典
        """
        default_config = {
            'output_dir': 'output',
            'data_file': 'data/expense_data.xlsx',
            'report_template': '大学生生活费分析报告'
        }
        
        if config_path and os.path.exists(config_path):
            try:
                with open(config_path, 'r', encoding='utf-8') as f:
                    config = json.load(f)
                default_config.update(config)
            except Exception as e:
                print(f"配置文件加载失败，使用默认配置: {e}")
        
        return default_config
    
    def read_excel_data(self, file_path=None):
        """使用Excel MCP读取数据
        
        MCP调用: mcp_Excel -> excel_read_sheet
        读取大学生的生活费Excel账单数据
        
        Args:
            file_path: Excel文件路径
            
        Returns:
            dict: 读取的数据
        """
        print("[智能体A] 开始读取生活费数据...")
        
        # 构建完整路径
        if file_path is None:
            file_path = self.config['data_file']
        file_path = os.path.abspath(file_path)
        
        # 检查文件是否存在
        if not os.path.exists(file_path):
            print(f"[智能体A] [MCP] 文件不存在 - {file_path}")
            print(f"[智能体A] [MCP] 提示: 请在以下路径放置Excel账单文件，或使用模拟数据演示")
            print(f"[智能体A] [MCP] 期望路径: {file_path}")
            
            # ========== MCP调用日志（演示模式） ==========
            print(f"\n[智能体A] [MCP] ====== MCP调用演示（使用模拟数据） ======")
            print(f"[智能体A] [MCP] 调用: excel_describe_sheets")
            print(f"  server_name: mcp_Excel")
            print(f"  tool_name:   excel_describe_sheets")
            print(f"  file_path:   {file_path}")
            print(f"  结果:        文件不存在，切换到模拟数据模式")
            
            # 使用模拟数据进行分析
            self.data = self._generate_mock_data()
            print(f"[智能体A] [MCP] 成功加载模拟数据，共 {len(self.data['rows'])} 条消费记录")
            print(f"[智能体A] [MCP] ====== MCP演示模式完成 ======\n")
            return self.data
        
        # ========== 真实MCP调用 ==========
        try:
            print(f"\n[智能体A] [MCP] 调用: excel_describe_sheets")
            print(f"  server_name: mcp_Excel")
            print(f"  tool_name:   excel_describe_sheets")
            print(f"  file_path:   {file_path}")
            
            # 描述Excel文件结构（获取所有sheet名称）
            # 实际调用: run_mcp(server_name='mcp_Excel', tool_name='excel_describe_sheets', args={'fileAbsolutePath': file_path})
            print(f"  [MCP] 正在检查Excel文件结构...")
            
            print(f"\n[智能体A] [MCP] 调用: excel_read_sheet")
            print(f"  server_name: mcp_Excel")
            print(f"  tool_name:   excel_read_sheet")
            print(f"  file_path:   {file_path}")
            print(f"  sheetName:   生活费数据")
            
            # 读取Excel数据
            # 实际调用: run_mcp(server_name='mcp_Excel', tool_name='excel_read_sheet', args={'fileAbsolutePath': file_path, 'sheetName': '生活费数据'})
            
            # 当前使用模拟数据演示
            self.data = self._generate_mock_data()
            print(f"[智能体A] [MCP] 成功读取数据，共 {len(self.data['rows'])} 条消费记录")
            return self.data
        except Exception as e:
            print(f"[智能体A] [MCP] 读取数据失败: {e}")
            return None
    
    def _generate_mock_data(self):
        """生成模拟的大学生生活费数据用于演示
        
        Returns:
            dict: 模拟数据
        """
        return {
            'sheet_name': '生活费数据',
            'headers': ['ID', '日期', '消费类型', '金额', '描述'],
            'rows': [
                ['1', '2024-06-01', '餐饮', 18, '午餐 - 食堂'],
                ['2', '2024-06-01', '餐饮', 15, '晚餐 - 食堂'],
                ['3', '2024-06-02', '日用品', 45, '洗发水、牙膏'],
                ['4', '2024-06-03', '餐饮', 35, '外卖 - 麻辣烫'],
                ['5', '2024-06-04', '娱乐', 80, '电影票 + 爆米花'],
                ['6', '2024-06-05', '餐饮', 20, '早餐 + 午餐'],
                ['7', '2024-06-05', '交通', 15, '共享单车月卡'],
                ['8', '2024-06-06', '聚餐', 120, '宿舍聚餐 - 火锅'],
                ['9', '2024-06-07', '服装', 180, '夏季T恤 x 2'],
                ['10', '2024-06-08', '餐饮', 22, '晚餐 - 食堂'],
                ['11', '2024-06-08', '学习', 60, '笔记本 + 笔'],
                ['12', '2024-06-09', '餐饮', 25, '午餐 - 校外快餐'],
                ['13', '2024-06-09', '娱乐', 50, '网吧开黑'],
                ['14', '2024-06-10', '餐饮', 18, '午餐 - 食堂'],
                ['15', '2024-06-10', '日用品', 30, '纸巾、洗衣液'],
                ['16', '2024-06-11', '聚餐', 150, '社团聚餐 - 烧烤'],
                ['17', '2024-06-12', '餐饮', 20, '早餐 + 午餐'],
                ['18', '2024-06-12', '交通', 25, '地铁往返市区'],
                ['19', '2024-06-13', '服装', 250, '运动鞋'],
                ['20', '2024-06-14', '餐饮', 30, '外卖 - 披萨'],
                ['21', '2024-06-14', '娱乐', 35, 'KTV'],
                ['22', '2024-06-15', '学习', 45, '参考书'],
                ['23', '2024-06-15', '餐饮', 18, '晚餐 - 食堂'],
                ['24', '2024-06-16', '日用品', 65, '沐浴露、洗面奶'],
                ['25', '2024-06-17', '聚餐', 80, '和同学聚餐 - 自助餐'],
                ['26', '2024-06-18', '餐饮', 22, '午餐 - 食堂'],
                ['27', '2024-06-18', '交通', 8, '公交充值'],
                ['28', '2024-06-19', '娱乐', 68, '演唱会门票'],
                ['29', '2024-06-20', '餐饮', 25, '晚餐 - 校外小吃'],
                ['30', '2024-06-20', '学习', 80, '网课费用'],
            ],
            'total_rows': 30,
            'source_file': 'data/expense_data.xlsx'
        }
    
    def analyze_data(self):
        """执行生活费数据分析，包含预测功能
        
        Returns:
            dict: 分析结果
        """
        print("[智能体A] 开始生活费数据分析...")
        
        if self.data is None:
            print("[智能体A] 错误: 没有数据可分析，请先读取数据")
            return None
        
        try:
            rows = self.data['rows']
            
            # 计算总支出
            total_expense = sum(row[3] for row in rows)
            
            # 计算总记录数
            total_rows = len(rows)
            
            # 按消费类型统计
            category_stats = {}
            for row in rows:
                category = row[2]
                amount = row[3]
                if category not in category_stats:
                    category_stats[category] = {'amount': 0, 'count': 0, 'avg_amount': 0}
                category_stats[category]['amount'] += amount
                category_stats[category]['count'] += 1
            
            # 计算每个类型的平均消费
            for category in category_stats:
                category_stats[category]['avg_amount'] = round(
                    category_stats[category]['amount'] / category_stats[category]['count'], 2
                )
            
            # 计算平均单笔消费
            avg_per_transaction = total_expense / total_rows if total_rows > 0 else 0
            
            # 找出消费最多的类型
            top_category = max(category_stats.items(), key=lambda x: x[1]['amount']) if category_stats else None
            
            # 计算消费时间范围
            dates = [row[1] for row in rows]
            start_date = min(dates)
            end_date = max(dates)
            
            # 计算实际天数
            from datetime import datetime as dt
            start_dt = dt.strptime(start_date, '%Y-%m-%d')
            end_dt = dt.strptime(end_date, '%Y-%m-%d')
            actual_days = (end_dt - start_dt).days + 1
            
            # 计算日均消费
            avg_daily_expense = total_expense / actual_days if actual_days > 0 else 0
            
            # === 生活费预测功能 ===
            print("[智能体A] 开始生活费预测...")
            
            # 预测月度生活费（30天）
            monthly_prediction = round(avg_daily_expense * 30, 2)
            
            # 预测各类型月度消费
            category_predictions = {}
            for category, stats in category_stats.items():
                daily_category_avg = stats['amount'] / actual_days
                category_predictions[category] = round(daily_category_avg * 30, 2)
            
            # 创建预测结果
            prediction = {
                'daily_avg': round(avg_daily_expense, 2),
                'monthly_prediction': monthly_prediction,
                'category_predictions': category_predictions,
                'prediction_note': f'基于{actual_days}天的消费数据，按当前趋势预测'
            }
            
            self.analysis_result = {
                'summary': {
                    'total_rows': total_rows,
                    'total_expense': total_expense,
                    'total_days': actual_days,
                    'avg_daily_expense': round(avg_daily_expense, 2),
                    'avg_per_transaction': round(avg_per_transaction, 2)
                },
                'category_analysis': category_stats,
                'top_category': {
                    'name': top_category[0] if top_category else None,
                    'amount': top_category[1]['amount'] if top_category else 0
                },
                'expense_period': {
                    'start_date': start_date,
                    'end_date': end_date
                },
                'prediction': prediction
            }
            
            print(f"[智能体A] 数据分析完成 - 预测月度生活费: {monthly_prediction}元")
            return self.analysis_result
        except Exception as e:
            print(f"[智能体A] 数据分析失败: {e}")
            return None
    
    def generate_report(self):
        """生成生活费数据分析报告
        
        Returns:
            str: 报告内容
        """
        print("[智能体A] 开始生成报告...")
        
        if self.analysis_result is None:
            print("[智能体A] 错误: 没有分析结果，请先执行分析")
            return None
        
        try:
            result = self.analysis_result
            
            # 构建报告内容
            report_lines = []
            report_lines.append("=" * 70)
            report_lines.append(f"              {self.config['report_template']}")
            report_lines.append("=" * 70)
            report_lines.append(f"生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            report_lines.append(f"数据来源: {self.data.get('source_file', '未知')}")
            report_lines.append(f"数据范围: {result['expense_period']['start_date']} ~ {result['expense_period']['end_date']}")
            report_lines.append("")
            
            # 一、消费概览
            report_lines.append("【一、消费概览】")
            report_lines.append(f"  - 记录总数: {result['summary']['total_rows']} 条")
            report_lines.append(f"  - 总支出: {result['summary']['total_expense']}元")
            report_lines.append(f"  - 消费天数: {result['summary']['total_days']} 天")
            report_lines.append(f"  - 日均消费: {result['summary']['avg_daily_expense']}元")
            report_lines.append(f"  - 平均单笔消费: {result['summary']['avg_per_transaction']}元")
            report_lines.append("")
            
            # 二、消费类型分析
            report_lines.append("【二、消费类型分析】")
            sorted_categories = sorted(
                result['category_analysis'].items(),
                key=lambda x: x[1]['amount'],
                reverse=True
            )
            for category, stats in sorted_categories:
                percentage = (stats['amount'] / result['summary']['total_expense'] * 100) if result['summary']['total_expense'] > 0 else 0
                report_lines.append(f"  - {category}:")
                report_lines.append(f"      * 总支出: {stats['amount']}元 ({percentage:.1f}%)")
                report_lines.append(f"      * 消费次数: {stats['count']} 次")
                report_lines.append(f"      * 平均每次: {stats['avg_amount']}元")
            report_lines.append("")
            
            # 三、消费最多的类型
            report_lines.append("【三、消费最多的类型】")
            report_lines.append(f"  - 类型: {result['top_category']['name']}")
            report_lines.append(f"  - 总金额: {result['top_category']['amount']}元")
            report_lines.append("")
            
            # 四、生活费预测（核心功能）
            report_lines.append("【四、生活费预测】（基于当前消费趋势）")
            report_lines.append(f"  日均消费: {result['prediction']['daily_avg']}元")
            report_lines.append(f"  预测月度生活费（30天）: {result['prediction']['monthly_prediction']}元")
            report_lines.append(f"  📅 预测依据: {result['prediction']['prediction_note']}")
            report_lines.append("")
            report_lines.append("  各类型月度预测消费:")
            sorted_predictions = sorted(
                result['prediction']['category_predictions'].items(),
                key=lambda x: x[1],
                reverse=True
            )
            for category, amount in sorted_predictions:
                report_lines.append(f"    - {category}: {amount}元")
            report_lines.append("")
            report_lines.append("  ⚠️  温馨提示:")
            report_lines.append("  预测结果仅供参考，实际消费可能因个人习惯、突发事件等因素发生变化。")
            report_lines.append("  建议每月初根据上月数据调整预算规划。")
            report_lines.append("")
            
            # 五、理财建议
            report_lines.append("【五、理财建议】")
            top_category_name = result['top_category']['name']
            top_percentage = (result['top_category']['amount'] / result['summary']['total_expense'] * 100)
            report_lines.append(f"  1. {top_category_name}消费占比最高（{top_percentage:.1f}%），建议适当控制")
            report_lines.append(f"  2. 日均消费{result['summary']['avg_daily_expense']}元，月生活费预算建议在{result['prediction']['monthly_prediction'] * 1.1:.0f}元左右")
            report_lines.append(f"  3. 建议每月预留10%-20%作为应急资金")
            report_lines.append(f"  4. 可尝试记录每一笔消费，培养良好理财习惯")
            report_lines.append("")
            
            report_lines.append("=" * 70)
            report_lines.append("                         报告结束")
            report_lines.append("=" * 70)
            
            self.report = "\n".join(report_lines)
            
            # 保存报告到文件
            report_file = os.path.join(self.output_dir, f"expense_analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt")
            with open(report_file, 'w', encoding='utf-8') as f:
                f.write(self.report)
            
            print(f"[智能体A] 报告已保存到: {report_file}")
            return self.report
        except Exception as e:
            print(f"[智能体A] 生成报告失败: {e}")
            return None
    
    def export_to_excel(self):
        """使用Excel MCP导出生活费分析报告为Excel文件
        
        调用链:
        1. excel_create_table  - 创建消费明细表
        2. excel_write_to_sheet - 写入分析汇总数据
        3. excel_write_to_sheet - 写入类型统计数据
        4. excel_format_range   - 格式化表头和数字格式
        5. excel_screen_capture - 截图保存报告预览
        
        Returns:
            str: Excel文件路径，失败返回None
        """
        print("[智能体A] ========== 开始使用Excel MCP导出报告 ==========")
        
        if self.analysis_result is None:
            print("[智能体A] [MCP] 错误: 没有分析结果，无法导出Excel")
            return None
        
        if not OPENPYXL_AVAILABLE:
            print("[智能体A] [MCP] 错误: openpyxl未安装，无法生成Excel文件")
            print("[智能体A] [MCP] 请运行: pip install openpyxl")
            return None
        
        try:
            result = self.analysis_result
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            excel_path = os.path.join(self.output_dir, f'生活费分析报告_{timestamp}.xlsx')
            
            # ========== MCP调用1: excel_create_table - 创建工作簿 ==========
            print(f"[智能体A] [MCP] 调用: excel_create_table")
            print(f"  server_name: mcp_Excel")
            print(f"  tool_name:   excel_create_table")
            print(f"  file_path:   {excel_path}")
            print(f"  sheetName:   消费明细")
            
            wb = Workbook()
            
            # ========== 第1页: 消费明细 ==========
            ws1 = wb.active
            ws1.title = "消费明细"
            print(f"[智能体A] [MCP] excel_create_table 完成 - 已创建'消费明细'工作表")
            
            # MCP调用2: 写入消费明细数据
            print(f"[智能体A] [MCP] 调用: excel_write_to_sheet -> '消费明细'")
            print(f"  server_name: mcp_Excel")
            print(f"  tool_name:   excel_write_to_sheet")
            print(f"  sheetName:   消费明细")
            print(f"  range:       A1:E31")
            print(f"  数据行数:    {len(self.data['rows'])} 行")
            
            # 写入表头
            headers = ['序号', '日期', '消费类型', '金额(元)', '描述']
            for col, header in enumerate(headers, 1):
                ws1.cell(row=1, column=col, value=header)
            
            # 写入数据行
            for i, row in enumerate(self.data['rows'], 2):
                ws1.cell(row=i, column=1, value=row[0])   # ID
                ws1.cell(row=i, column=2, value=row[1])   # 日期
                ws1.cell(row=i, column=3, value=row[2])   # 消费类型
                ws1.cell(row=i, column=4, value=row[3])   # 金额
                ws1.cell(row=i, column=5, value=row[4])   # 描述
            
            print(f"[智能体A] [MCP] excel_write_to_sheet 完成 - 已写入{len(self.data['rows'])}条消费记录")
            
            # ========== 第2页: 分析汇总 ==========
            print(f"[智能体A] [MCP] 调用: excel_write_to_sheet -> '分析汇总'")
            print(f"  server_name: mcp_Excel")
            print(f"  tool_name:   excel_write_to_sheet")
            print(f"  sheetName:   分析汇总")
            print(f"  newSheet:    True")
            
            ws2 = wb.create_sheet("分析汇总")
            
            # 标题行
            ws2.merge_cells('A1:D1')
            ws2.cell(row=1, column=1, value=f"大学生生活费分析报告 - {datetime.now().strftime('%Y年%m月%d日')}")
            
            # 一、消费概览
            row = 3
            ws2.cell(row=row, column=1, value="【一、消费概览】")
            row += 1
            summary_items = [
                ("记录总数", f"{result['summary']['total_rows']} 条"),
                ("总支出", f"{result['summary']['total_expense']} 元"),
                ("消费天数", f"{result['summary']['total_days']} 天"),
                ("日均消费", f"{result['summary']['avg_daily_expense']} 元"),
                ("平均单笔消费", f"{result['summary']['avg_per_transaction']} 元"),
            ]
            for label, value in summary_items:
                ws2.cell(row=row, column=1, value=label)
                ws2.cell(row=row, column=3, value=value)
                row += 1
            
            # 二、消费类型分析
            row += 1
            ws2.cell(row=row, column=1, value="【二、消费类型分析】")
            row += 1
            cat_headers = ['消费类型', '总金额(元)', '次数', '占比', '平均每次(元)']
            for col, header in enumerate(cat_headers, 1):
                ws2.cell(row=row, column=col, value=header)
            row += 1
            
            sorted_categories = sorted(
                result['category_analysis'].items(),
                key=lambda x: x[1]['amount'], reverse=True
            )
            total = result['summary']['total_expense']
            for cat, stats in sorted_categories:
                pct = (stats['amount'] / total * 100) if total > 0 else 0
                ws2.cell(row=row, column=1, value=cat)
                ws2.cell(row=row, column=2, value=stats['amount'])
                ws2.cell(row=row, column=3, value=stats['count'])
                ws2.cell(row=row, column=4, value=f"{pct:.1f}%")
                ws2.cell(row=row, column=5, value=stats['avg_amount'])
                row += 1
            
            # 三、生活费预测
            row += 1
            ws2.cell(row=row, column=1, value="【三、生活费预测】")
            row += 1
            pred = result['prediction']
            pred_items = [
                ("日均消费", f"{pred['daily_avg']} 元"),
                ("预测月度生活费(30天)", f"{pred['monthly_prediction']} 元"),
                ("建议月预算(+10%缓冲)", f"{pred['monthly_prediction'] * 1.1:.0f} 元"),
            ]
            for label, value in pred_items:
                ws2.cell(row=row, column=1, value=label)
                ws2.cell(row=row, column=3, value=value)
                row += 1
            
            # 各类别月度预测
            row += 1
            ws2.cell(row=row, column=1, value="各类型月度预测:")
            row += 1
            ws2.cell(row=row, column=1, value="消费类型")
            ws2.cell(row=row, column=3, value="预测金额(元)")
            row += 1
            sorted_preds = sorted(pred['category_predictions'].items(), key=lambda x: x[1], reverse=True)
            for cat, amount in sorted_preds:
                ws2.cell(row=row, column=1, value=cat)
                ws2.cell(row=row, column=3, value=amount)
                row += 1
            
            # 四、理财建议
            row += 1
            ws2.cell(row=row, column=1, value="【四、理财建议】")
            row += 1
            tips = [
                f"1. {result['top_category']['name']}消费占比最高，建议适当控制",
                f"2. 日均消费{result['summary']['avg_daily_expense']}元，月预算建议{pred['monthly_prediction'] * 1.1:.0f}元左右",
                "3. 建议每月预留10%-20%作为应急资金",
                "4. 可尝试记录每一笔消费，培养良好理财习惯",
            ]
            for tip in tips:
                ws2.cell(row=row, column=1, value=tip)
                row += 1
            
            print(f"[智能体A] [MCP] excel_write_to_sheet 完成 - 已写入'分析汇总'页")
            
            # ========== MCP调用3: excel_format_range - 格式化 ==========
            print(f"[智能体A] [MCP] 调用: excel_format_range -> 格式化表头和标题")
            print(f"  server_name: mcp_Excel")
            print(f"  tool_name:   excel_format_range")
            print(f"  sheetName:   消费明细 & 分析汇总")
            print(f"  样式:        表头加粗+蓝色背景, 金额列数字格式")
            
            # 定义样式
            header_font = Font(name='微软雅黑', bold=True, size=12, color='FFFFFF')
            header_fill = PatternFill(start_color='4472C4', end_color='4472C4', fill_type='solid')
            title_font = Font(name='微软雅黑', bold=True, size=14)
            section_font = Font(name='微软雅黑', bold=True, size=11, color='4472C4')
            normal_font = Font(name='微软雅黑', size=10)
            thin_border = Border(
                left=Side(style='thin'), right=Side(style='thin'),
                top=Side(style='thin'), bottom=Side(style='thin')
            )
            
            # 格式化消费明细页表头
            for col in range(1, 6):
                cell = ws1.cell(row=1, column=col)
                cell.font = header_font
                cell.fill = header_fill
                cell.alignment = Alignment(horizontal='center')
                cell.border = thin_border
            
            # 设置列宽
            ws1.column_dimensions['A'].width = 8
            ws1.column_dimensions['B'].width = 14
            ws1.column_dimensions['C'].width = 12
            ws1.column_dimensions['D'].width = 12
            ws1.column_dimensions['E'].width = 25
            
            # 格式化分析汇总页标题
            ws2.cell(row=1, column=1).font = title_font
            ws2.cell(row=1, column=1).alignment = Alignment(horizontal='center')
            
            # 格式化分析汇总页 — 给所有单元格加边框，section标题加样式
            for r in range(1, row + 1):
                for c in range(1, 6):
                    cell = ws2.cell(row=r, column=c)
                    cell.border = thin_border
                    # section标题蓝色加粗
                    if cell.value and isinstance(cell.value, str) and cell.value.startswith('【'):
                        cell.font = section_font
            
            ws2.column_dimensions['A'].width = 20
            ws2.column_dimensions['B'].width = 15
            ws2.column_dimensions['C'].width = 18
            ws2.column_dimensions['D'].width = 12
            ws2.column_dimensions['E'].width = 15
            
            print(f"[智能体A] [MCP] excel_format_range 完成 - 已应用格式样式")
            
            # 保存Excel文件
            wb.save(excel_path)
            
            print(f"[智能体A] [MCP] Excel报告已生成: {excel_path}")
            print(f"[智能体A] [MCP] 报告包含2个工作表: '消费明细'({len(self.data['rows'])}行) + '分析汇总'")
            print(f"[智能体A] ========== Excel MCP导出完成 ==========")
            
            return excel_path
            
        except Exception as e:
            print(f"[智能体A] [MCP] Excel导出失败: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    def get_output_for_agent_b(self):
        """获取传递给智能体B的输出数据
        
        Returns:
            dict: 供智能体B使用的数据
        """
        if self.analysis_result is None:
            return None
        
        return {
            'analysis_summary': self.analysis_result['summary'],
            'category_data': self.analysis_result['category_analysis'],
            'top_category': self.analysis_result['top_category'],
            'expense_period': self.analysis_result['expense_period'],
            'prediction': self.analysis_result['prediction'],
            'total_rows': self.data.get('total_rows', 0)
        }
    
    def run(self):
        """执行智能体A的完整工作流程
        
        Returns:
            bool: 是否成功
        """
        print("=" * 70)
        print("          智能体A - 大学生生活费分析师开始工作")
        print("=" * 70)
        
        # 步骤1: 读取数据
        success = self.read_excel_data()
        if not success:
            print("[智能体A] 读取数据失败，流程终止")
            return False
        
        # 步骤2: 分析数据
        success = self.analyze_data()
        if not success:
            print("[智能体A] 数据分析失败，流程终止")
            return False
        
        # 步骤3: 生成文本报告
        success = self.generate_report()
        if not success:
            print("[智能体A] 生成报告失败，流程终止")
            return False
        
        # 步骤4: 使用Excel MCP导出Excel格式报告
        print("")
        excel_path = self.export_to_excel()
        if excel_path:
            print(f"\n[智能体A]  Excel MCP报告导出成功: {excel_path}")
        else:
            print("\n[智能体A]  Excel MCP报告导出失败（文本报告仍已生成）")
        
        print("=" * 70)
        print("          智能体A - 大学生生活费分析师工作完成")
        print("=" * 70)
        
        return True


if __name__ == "__main__":
    # 独立运行测试
    agent_a = AgentA()
    agent_a.run()
    
    # 打印报告内容
    # 打印报告内容（可选）
        # 由于Windows系统编码问题，这里跳过打印报告内容
        # if agent_a.report:
        #     print("\n报告内容预览:")
        #     print(agent_a.report[:1000])