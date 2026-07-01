"""
双智能体协作项目 - 主程序入口
实现智能体A和智能体B之间的协作触发机制
规则：智能体A完成后自动触发智能体B
"""
import os
import sys
import io
import json
from datetime import datetime

# 设置控制台编码为UTF-8，解决Windows中文输出问题
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


class CollaborationManager:
    """协作管理器 - 负责协调两个智能体的工作流程"""
    
    def __init__(self, config_path=None):
        """初始化协作管理器
        
        Args:
            config_path: 配置文件路径
        """
        self.config = self._load_config(config_path)
        self.agent_a = None
        self.agent_b = None
        self.execution_log = []
        self.output_dir = self.config.get('output_dir', 'output')
        
        # 确保输出目录存在
        os.makedirs(self.output_dir, exist_ok=True)
    
    def _load_config(self, config_path):
        """加载全局规则配置
        
        Args:
            config_path: 配置文件路径
            
        Returns:
            dict: 配置字典
        """
        default_config = {
            'output_dir': 'output',
            'config_file': 'config/global_rules.json'
        }
        
        # 尝试加载全局规则配置
        if os.path.exists(default_config['config_file']):
            try:
                with open(default_config['config_file'], 'r', encoding='utf-8') as f:
                    global_rules = json.load(f)
                default_config['global_rules'] = global_rules
            except Exception as e:
                print(f"加载全局规则配置失败: {e}")
        
        if config_path and os.path.exists(config_path):
            try:
                with open(config_path, 'r', encoding='utf-8') as f:
                    config = json.load(f)
                default_config.update(config)
            except Exception as e:
                print(f"加载配置文件失败，使用默认配置: {e}")
        
        return default_config
    
    def _log(self, message, level='INFO'):
        """记录执行日志
        
        Args:
            message: 日志消息
            level: 日志级别
        """
        log_entry = {
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'level': level,
            'message': message
        }
        self.execution_log.append(log_entry)
        print(f"[{level}] {message}")
    
    def _load_agents(self):
        """动态加载智能体模块
        
        Returns:
            bool: 是否成功加载
        """
        self._log("开始加载智能体模块...")
        
        try:
            # 动态导入智能体A
            from agents.agent_a import AgentA
            self.agent_a = AgentA()
            self._log("智能体A加载成功")
            
            # 动态导入智能体B
            from agents.agent_b import AgentB
            self.agent_b = AgentB()
            self._log("智能体B加载成功")
            
            return True
        except ImportError as e:
            self._log(f"加载智能体模块失败: {e}", 'ERROR')
            return False
        except Exception as e:
            self._log(f"加载智能体时发生未知错误: {e}", 'ERROR')
            return False
    
    def _check_rules(self):
        """检查全局规则是否满足
        
        Returns:
            bool: 是否满足所有规则
        """
        self._log("检查全局规则...")
        
        rules = self.config.get('global_rules', {}).get('rules', {})
        if not rules:
            self._log("未找到全局规则配置", 'WARNING')
            return True
        
        # 显示规则检查结果
        for rule_id, rule_desc in rules.items():
            self._log(f"规则 {rule_id}: {rule_desc}", 'INFO')
        
        self._log("全局规则检查完成")
        return True
    
    def _execute_agent_a(self):
        """执行智能体A的工作流程
        
        Returns:
            bool: 是否成功
        """
        self._log("=" * 60)
        self._log("开始执行智能体A - 数据分析师")
        self._log("=" * 60)
        
        try:
            # 执行智能体A
            success = self.agent_a.run()
            
            if success:
                self._log("智能体A执行成功")
                self._log(f"  - 读取数据行数: {self.agent_a.data.get('total_rows', 0)}")
                self._log(f"  - 生成报告已保存到: output/")
            else:
                self._log("智能体A执行失败", 'ERROR')
            
            return success
        except Exception as e:
            self._log(f"智能体A执行异常: {e}", 'ERROR')
            return False
    
    def _execute_agent_b(self, agent_a_output):
        """执行智能体B的工作流程
        
        Args:
            agent_a_output: 智能体A的输出数据
            
        Returns:
            bool: 是否成功
        """
        self._log("=" * 60)
        self._log("开始执行智能体B - 协作推荐智能体")
        self._log("=" * 60)
        
        try:
            # 执行智能体B（传入智能体A的输出）
            success = self.agent_b.run(agent_a_output)
            
            if success:
                self._log("智能体B执行成功")
                self._log(f"  - 生成协作建议数量: {len(self.agent_b.suggestions)} 条")
                self._log(f"  - 建议报告已保存到: output/")
            else:
                self._log("智能体B执行失败", 'ERROR')
            
            return success
        except Exception as e:
            self._log(f"智能体B执行异常: {e}", 'ERROR')
            return False
    
    def _save_execution_log(self):
        """保存执行日志到文件
        
        Returns:
            str: 日志文件路径
        """
        log_file = os.path.join(self.output_dir, f"execution_log_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json")
        
        try:
            with open(log_file, 'w', encoding='utf-8') as f:
                json.dump(self.execution_log, f, ensure_ascii=False, indent=2)
            
            self._log(f"执行日志已保存到: {log_file}")
            return log_file
        except Exception as e:
            self._log(f"保存执行日志失败: {e}", 'ERROR')
            return None
    
    def _display_results(self):
        """展示执行结果摘要"""
        self._log("")
        self._log("=" * 60)
        self._log("          双智能体协作执行结果摘要")
        self._log("=" * 60)
        
        # 显示智能体A的结果
        if self.agent_a and self.agent_a.report:
            self._log("【智能体A - 数据分析报告】")
            # 提取报告关键信息显示
            lines = self.agent_a.report.split('\n')
            for line in lines[:15]:
                self._log(line)
            self._log("...")
        
        # 显示智能体B的结果
        if self.agent_b and self.agent_b.suggestions:
            self._log("")
            self._log("【智能体B - 协作建议（前3条）】")
            top_suggestions = self.agent_b.get_top_suggestions(3)
            for idx, suggestion in enumerate(top_suggestions, 1):
                self._log(f"  {idx}. [{suggestion['priority']}优先级] {suggestion['task_name']}")
                self._log(f"     匹配理由: {suggestion['matching_reason'][:50]}...")
        
        self._log("")
        self._log("=" * 60)
        self._log("                    执行完成")
        self._log("=" * 60)
    
    def run(self):
        """执行双智能体协作的完整流程
        
        Returns:
            bool: 是否成功
        """
        self._log("=" * 60)
        self._log("    双智能体协作项目 - 数据分析报告生成器")
        self._log("=" * 60)
        self._log(f"启动时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        self._log("项目描述: 基于MCP和Skill的双智能体协作系统")
        self._log("")
        
        try:
            # 步骤1: 检查全局规则
            rules_ok = self._check_rules()
            if not rules_ok:
                self._log("规则检查失败，流程终止", 'ERROR')
                return False
            
            # 步骤2: 加载智能体模块
            load_ok = self._load_agents()
            if not load_ok:
                self._log("智能体加载失败，流程终止", 'ERROR')
                return False
            
            # 步骤3: 执行智能体A（独立完成任务）
            agent_a_ok = self._execute_agent_a()
            if not agent_a_ok:
                self._log("智能体A执行失败，流程终止", 'ERROR')
                self._save_execution_log()
                return False
            
            # 步骤4: 获取智能体A的输出（准备传递给智能体B）
            agent_a_output = self.agent_a.get_output_for_agent_b()
            if agent_a_output is None:
                self._log("智能体A输出为空，流程终止", 'ERROR')
                self._save_execution_log()
                return False
            
            self._log("")
            self._log("【协作触发】智能体A完成，自动触发智能体B...")
            self._log("")
            
            # 步骤5: 执行智能体B（接收A的输出，生成协作建议）
            agent_b_ok = self._execute_agent_b(agent_a_output)
            if not agent_b_ok:
                self._log("智能体B执行失败", 'WARNING')
            
            # 步骤6: 展示执行结果
            self._display_results()
            
            # 步骤7: 保存执行日志
            self._save_execution_log()
            
            self._log("")
            self._log("双智能体协作流程执行完毕！")
            return True
            
        except Exception as e:
            self._log(f"协作流程执行异常: {e}", 'ERROR')
            self._save_execution_log()
            return False


def main():
    """主程序入口"""
    print("")
    print("╔════════════════════════════════════════════════════════════════╗")
    print("║           双智能体协作项目 - 数据分析报告生成器                ║")
    print("║                         (主程序)                              ║")
    print("╠════════════════════════════════════════════════════════════════╣")
    print("║  智能体A: 数据分析师 - 读取Excel数据、分析、生成报告            ║")
    print("║  智能体B: 协作推荐 - 接收A的输出，生成协作建议清单              ║")
    print("║  协作机制: A完成后自动触发B                                    ║")
    print("║  使用工具: Excel MCP + web-artisan Skill                       ║")
    print("╚════════════════════════════════════════════════════════════════╝")
    print("")
    
    # 创建协作管理器并执行
    manager = CollaborationManager()
    success = manager.run()
    
    # 根据执行结果返回退出码
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()