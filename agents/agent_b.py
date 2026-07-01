"""
智能体B - 大学生生活费协作推荐智能体
为智能体A推荐可搭配完成的协作任务，并给出匹配理由
使用web-artisan Skill创建可视化报告
"""
import json
import os
from datetime import datetime


class AgentB:
    """大学生生活费协作推荐智能体"""
    
    def __init__(self, config_path=None):
        """初始化智能体B
        
        Args:
            config_path: 配置文件路径
        """
        self.config = self._load_config(config_path)
        self.agent_a_output = None
        self.suggestions = None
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
            'suggestion_template': '大学生生活费协作建议清单'
        }
        
        if config_path and os.path.exists(config_path):
            try:
                with open(config_path, 'r', encoding='utf-8') as f:
                    config = json.load(f)
                default_config.update(config)
            except Exception as e:
                print(f"配置文件加载失败，使用默认配置: {e}")
        
        return default_config
    
    def receive_input(self, agent_a_output):
        """接收智能体A的输出数据
        
        Args:
            agent_a_output: 智能体A的分析结果
            
        Returns:
            bool: 是否成功接收
        """
        print("[智能体B] 接收智能体A的分析结果...")
        
        if agent_a_output is None:
            print("[智能体B] 错误: 输入数据为空")
            return False
        
        self.agent_a_output = agent_a_output
        print("[智能体B] 成功接收输入数据")
        return True
    
    def generate_suggestions(self):
        """生成协作建议清单（不直接执行任务，只输出建议）
        
        Returns:
            list: 建议列表
        """
        print("[智能体B] 开始生成协作建议...")
        
        if self.agent_a_output is None:
            print("[智能体B] 错误: 没有输入数据，请先接收智能体A的输出")
            return None
        
        try:
            data = self.agent_a_output
            
            # 分析数据特征，生成针对性建议
            suggestions = []
            
            # 建议1: 创建生活费可视化仪表盘（高优先级）
            suggestion_1 = {
                'id': 'S001',
                'task_name': '创建生活费可视化仪表盘',
                'tool': 'web-artisan Skill',
                'description': '使用web-artisan技能创建交互式生活费可视化仪表盘，包含消费趋势图、类型占比饼图、预测面板',
                'matching_reason': f"当前分析结果包含{len(data.get('category_data', {}))}个消费类型，总支出{data.get('analysis_summary', {}).get('total_expense', 0)}元，适合通过可视化图表直观展示大学生的消费情况",
                'priority': '高',
                'expected_outcome': '生成一个交互式HTML网页，包含多种图表展示生活费数据',
                'data_required': ['category_data', 'prediction', 'top_category']
            }
            suggestions.append(suggestion_1)
            
            # 建议2: 创建消费类型对比分析页面（高优先级）
            suggestion_2 = {
                'id': 'S002',
                'task_name': '创建消费类型对比分析页面',
                'tool': 'web-artisan Skill',
                'description': '创建各消费类型之间的对比分析页面，展示餐饮、服装、日用品等类型的消费金额对比',
                'matching_reason': f"当前分析涵盖{len(data.get('category_data', {}))}种消费类型，消费最多的类型为{data.get('top_category', {}).get('name', '')}，占比最高，适合进行类型对比分析",
                'priority': '高',
                'expected_outcome': '生成消费类型对比分析的可视化页面',
                'data_required': ['category_data']
            }
            suggestions.append(suggestion_2)
            
            # 建议3: 创建生活费预算规划页面（中优先级）
            suggestion_3 = {
                'id': 'S003',
                'task_name': '创建生活费预算规划页面',
                'tool': 'web-artisan Skill',
                'description': '基于预测结果创建月度生活费预算规划页面，帮助大学生合理规划每月生活费',
                'matching_reason': f"预测结果显示月度生活费需{data.get('prediction', {}).get('monthly_prediction', 0)}元，建议预算{data.get('prediction', {}).get('monthly_prediction', 0) * 1.1:.0f}元，适合创建预算规划工具",
                'priority': '中',
                'expected_outcome': '生成包含预算建议和规划工具的页面',
                'data_required': ['prediction', 'analysis_summary']
            }
            suggestions.append(suggestion_3)
            
            # 建议4: 创建消费记录管理界面（中优先级）
            suggestion_4 = {
                'id': 'S004',
                'task_name': '创建消费记录管理界面',
                'tool': 'web-artisan Skill',
                'description': '创建支持用户添加、编辑、删除消费记录的交互界面，方便大学生记录日常消费',
                'matching_reason': f"总数据量{data.get('total_rows', 0)}条，涵盖{data.get('analysis_summary', {}).get('total_days', 0)}天的消费数据，适合构建消费记录管理工具",
                'priority': '中',
                'expected_outcome': '生成支持消费记录增删改查的交互式界面',
                'data_required': ['category_data', 'expense_period']
            }
            suggestions.append(suggestion_4)
            
            # 建议5: 创建理财建议报告页面（低优先级）
            suggestion_5 = {
                'id': 'S005',
                'task_name': '创建理财建议报告页面',
                'tool': 'web-artisan Skill',
                'description': '创建包含理财建议、消费习惯分析的报告页面，帮助大学生培养良好理财习惯',
                'matching_reason': f"日均消费{data.get('analysis_summary', {}).get('avg_daily_expense', 0)}元，{data.get('top_category', {}).get('name', '')}消费占比最高，适合提供针对性理财建议",
                'priority': '低',
                'expected_outcome': '生成包含理财建议的报告页面',
                'data_required': ['analysis_summary', 'category_data', 'top_category']
            }
            suggestions.append(suggestion_5)
            
            # 建议6: 创建移动端适配的生活费分析应用（低优先级）
            suggestion_6 = {
                'id': 'S006',
                'task_name': '创建移动端适配的生活费分析应用',
                'tool': 'web-artisan Skill',
                'description': '创建响应式设计的生活费分析应用，支持手机、平板等设备浏览和使用',
                'matching_reason': "大学生需要随时随地记录和分析消费情况，创建移动端适配的应用可以提升使用便利性",
                'priority': '低',
                'expected_outcome': '生成响应式设计的移动端适配应用',
                'data_required': ['analysis_summary', 'category_data', 'prediction']
            }
            suggestions.append(suggestion_6)
            
            self.suggestions = suggestions
            print(f"[智能体B] 成功生成 {len(suggestions)} 条协作建议")
            return suggestions
        except Exception as e:
            print(f"[智能体B] 生成建议失败: {e}")
            return None
    
    def generate_suggestion_report(self):
        """生成建议报告文件
        
        Returns:
            str: 报告内容
        """
        print("[智能体B] 开始生成建议报告...")
        
        if self.suggestions is None:
            print("[智能体B] 错误: 没有建议数据，请先生成建议")
            return None
        
        try:
            # 构建报告内容
            report_lines = []
            report_lines.append("=" * 60)
            report_lines.append(f"         {self.config['suggestion_template']}")
            report_lines.append("=" * 60)
            report_lines.append(f"生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            report_lines.append(f"数据来源: 智能体A分析结果")
            report_lines.append(f"建议数量: {len(self.suggestions)} 条")
            report_lines.append("")
            report_lines.append("【协作建议清单】")
            report_lines.append("-" * 60)
            
            for idx, suggestion in enumerate(self.suggestions, 1):
                report_lines.append(f"\n建议 {idx}: [{suggestion['priority']}优先级]")
                report_lines.append(f"ID: {suggestion['id']}")
                report_lines.append(f"任务名称: {suggestion['task_name']}")
                report_lines.append(f"使用工具: {suggestion['tool']}")
                report_lines.append(f"任务描述: {suggestion['description']}")
                report_lines.append(f"匹配理由: {suggestion['matching_reason']}")
                report_lines.append(f"预期成果: {suggestion['expected_outcome']}")
                report_lines.append(f"所需数据: {', '.join(suggestion['data_required'])}")
                report_lines.append("-" * 60)
            
            report_lines.append("")
            report_lines.append("【执行建议】")
            report_lines.append("  1. 优先执行高优先级任务（S001, S002）- 生活费可视化仪表盘和消费类型对比")
            report_lines.append("  2. 根据用户需求选择中优先级任务（S003, S004）- 预算规划和消费记录管理")
            report_lines.append("  3. 低优先级任务（S005, S006）可在后续迭代中考虑")
            report_lines.append("  4. 所有建议均使用web-artisan Skill实现，确保良好的用户体验")
            report_lines.append("")
            report_lines.append("=" * 60)
            report_lines.append("                    报告结束")
            report_lines.append("=" * 60)
            
            report = "\n".join(report_lines)
            
            # 保存报告到文件
            report_file = os.path.join(self.output_dir, f"suggestions_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt")
            with open(report_file, 'w', encoding='utf-8') as f:
                f.write(report)
            
            print(f"[智能体B] 建议报告已保存到: {report_file}")
            return report
        except Exception as e:
            print(f"[智能体B] 生成建议报告失败: {e}")
            return None
    
    def get_top_suggestions(self, count=3):
        """获取优先级最高的建议
        
        Args:
            count: 返回建议数量
            
        Returns:
            list: 优先级最高的建议
        """
        if self.suggestions is None:
            return None
        
        priority_order = {'高': 0, '中': 1, '低': 2}
        sorted_suggestions = sorted(
            self.suggestions,
            key=lambda x: priority_order.get(x['priority'], 3)
        )
        
        return sorted_suggestions[:count]
    
    def run(self, agent_a_output=None):
        """执行智能体B的完整工作流程
        
        Args:
            agent_a_output: 智能体A的输出数据
            
        Returns:
            bool: 是否成功
        """
        print("=" * 70)
        print("          智能体B - 大学生生活费协作推荐智能体开始工作")
        print("=" * 70)
        
        # 如果没有传入数据，尝试使用已接收的数据
        if agent_a_output is not None:
            success = self.receive_input(agent_a_output)
            if not success:
                print("[智能体B] 接收数据失败，流程终止")
                return False
        
        if self.agent_a_output is None:
            print("[智能体B] 错误: 没有输入数据")
            return False
        
        # 生成建议
        success = self.generate_suggestions()
        if not success:
            print("[智能体B] 生成建议失败，流程终止")
            return False
        
        # 生成建议报告
        success = self.generate_suggestion_report()
        if not success:
            print("[智能体B] 生成建议报告失败，流程终止")
            return False
        
        print("=" * 70)
        print("          智能体B - 大学生生活费协作推荐智能体工作完成")
        print("=" * 70)
        
        return True


if __name__ == "__main__":
    # 独立运行测试（模拟智能体A的输出）
    # 模拟智能体A的输出数据（大学生生活费分析）
    mock_agent_a_output = {
        'analysis_summary': {
            'total_rows': 30,
            'total_expense': 2333,
            'total_days': 20,
            'avg_daily_expense': 116.65,
            'avg_per_transaction': 77.77
        },
        'category_data': {
            '餐饮': {'amount': 233, 'count': 8, 'avg_amount': 29.13},
            '服装': {'amount': 430, 'count': 2, 'avg_amount': 215},
            '日用品': {'amount': 140, 'count': 3, 'avg_amount': 46.67},
            '聚餐': {'amount': 350, 'count': 3, 'avg_amount': 116.67},
            '娱乐': {'amount': 233, 'count': 4, 'avg_amount': 58.25},
            '交通': {'amount': 48, 'count': 3, 'avg_amount': 16},
            '学习': {'amount': 185, 'count': 3, 'avg_amount': 61.67}
        },
        'top_category': {
            'name': '服装',
            'amount': 430
        },
        'expense_period': {
            'start_date': '2024-06-01',
            'end_date': '2024-06-20'
        },
        'prediction': {
            'daily_avg': 116.65,
            'monthly_prediction': 3500,
            'category_predictions': {
                '餐饮': 873,
                '服装': 1290,
                '日用品': 420,
                '聚餐': 1050,
                '娱乐': 699,
                '交通': 144,
                '学习': 555
            },
            'prediction_note': '基于20天的消费数据，按当前趋势预测'
        },
        'total_rows': 30
    }
    
    agent_b = AgentB()
    agent_b.run(mock_agent_a_output)