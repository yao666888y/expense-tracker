// 大学生生活费数据类型定义

// 消费记录接口
export interface ExpenseRecord {
    id: string; // 记录唯一ID
    date: string; // 消费日期
    category: string; // 消费类型
    amount: number; // 消费金额
    description: string; // 消费描述
    paymentMethod?: string; // 支付方式（可选）
}

// 消费类型统计接口
export interface CategoryStats {
    amount: number; // 该类型总金额
    count: number; // 该类型消费次数
    avgAmount: number; // 平均每次消费金额
}

// 分析结果接口
export interface AnalysisResult {
    summary: {
        total_rows: number; // 总记录数
        total_expense: number; // 总支出
        total_days: number; // 总天数
        avg_daily_expense: number; // 日均消费
        avg_per_transaction: number; // 平均单笔消费
    };
    category_analysis: Record<string, CategoryStats>; // 各类型统计
    top_category: {
        name: string; // 消费最多的类型
        amount: number; // 该类型总金额
    };
    expense_period: {
        start_date: string; // 开始日期
        end_date: string; // 结束日期
    };
    prediction: {
        daily_avg: number; // 日均消费
        monthly_prediction: number; // 月度预测金额
        category_predictions: Record<string, number>; // 各类型月度预测
    };
}

// 默认消费类型列表
export const DEFAULT_CATEGORIES = [
    '餐饮',
    '服装',
    '日用品',
    '聚餐',
    '娱乐',
    '交通',
    '学习',
    '其他',
] as const;

// 示例消费数据（贴近大学生生活）— 与Python Agent A的模拟数据保持一致
export const expenseRecords: ExpenseRecord[] = [
    { id: '1', date: '2024-06-01', category: '餐饮', amount: 18, description: '午餐 - 食堂' },
    { id: '2', date: '2024-06-01', category: '餐饮', amount: 15, description: '晚餐 - 食堂' },
    { id: '3', date: '2024-06-02', category: '日用品', amount: 45, description: '洗发水、牙膏' },
    { id: '4', date: '2024-06-03', category: '餐饮', amount: 35, description: '外卖 - 麻辣烫' },
    { id: '5', date: '2024-06-04', category: '娱乐', amount: 80, description: '电影票 + 爆米花' },
    { id: '6', date: '2024-06-05', category: '餐饮', amount: 20, description: '早餐 + 午餐' },
    { id: '7', date: '2024-06-05', category: '交通', amount: 15, description: '共享单车月卡' },
    { id: '8', date: '2024-06-06', category: '聚餐', amount: 120, description: '宿舍聚餐 - 火锅' },
    { id: '9', date: '2024-06-07', category: '服装', amount: 180, description: '夏季T恤 x 2' },
    { id: '10', date: '2024-06-08', category: '餐饮', amount: 22, description: '晚餐 - 食堂' },
    { id: '11', date: '2024-06-08', category: '学习', amount: 60, description: '笔记本 + 笔' },
    { id: '12', date: '2024-06-09', category: '餐饮', amount: 25, description: '午餐 - 校外快餐' },
    { id: '13', date: '2024-06-09', category: '娱乐', amount: 50, description: '网吧开黑' },
    { id: '14', date: '2024-06-10', category: '餐饮', amount: 18, description: '午餐 - 食堂' },
    { id: '15', date: '2024-06-10', category: '日用品', amount: 30, description: '纸巾、洗衣液' },
    { id: '16', date: '2024-06-11', category: '聚餐', amount: 150, description: '社团聚餐 - 烧烤' },
    { id: '17', date: '2024-06-12', category: '餐饮', amount: 20, description: '早餐 + 午餐' },
    { id: '18', date: '2024-06-12', category: '交通', amount: 25, description: '地铁往返市区' },
    { id: '19', date: '2024-06-13', category: '服装', amount: 250, description: '运动鞋' },
    { id: '20', date: '2024-06-14', category: '餐饮', amount: 30, description: '外卖 - 披萨' },
    { id: '21', date: '2024-06-14', category: '娱乐', amount: 35, description: 'KTV' },
    { id: '22', date: '2024-06-15', category: '学习', amount: 45, description: '参考书' },
    { id: '23', date: '2024-06-15', category: '餐饮', amount: 18, description: '晚餐 - 食堂' },
    { id: '24', date: '2024-06-16', category: '日用品', amount: 65, description: '沐浴露、洗面奶' },
    { id: '25', date: '2024-06-17', category: '聚餐', amount: 80, description: '和同学聚餐 - 自助餐' },
    { id: '26', date: '2024-06-18', category: '餐饮', amount: 22, description: '午餐 - 食堂' },
    { id: '27', date: '2024-06-18', category: '交通', amount: 8, description: '公交充值' },
    { id: '28', date: '2024-06-19', category: '娱乐', amount: 68, description: '演唱会门票' },
    { id: '29', date: '2024-06-20', category: '餐饮', amount: 25, description: '晚餐 - 校外小吃' },
    { id: '30', date: '2024-06-20', category: '学习', amount: 80, description: '网课费用' },
];

/**
 * 分析消费数据
 * 
 * @param records 消费记录数组
 * @returns 分析结果
 */
export const analyzeExpenseData = (records: ExpenseRecord[]): AnalysisResult => {
    const total_rows = records.length;
    const total_expense = records.reduce((sum, r) => sum + r.amount, 0);
    const avg_per_transaction = total_rows > 0 ? total_expense / total_rows : 0;

    // 计算消费天数
    const uniqueDates = new Set(records.map(r => r.date));
    const total_days = uniqueDates.size;

    // 计算日均消费（处理空数据情况）
    let start_date = new Date().toISOString().split('T')[0];
    let end_date = new Date().toISOString().split('T')[0];
    let actualDays = 0;

    if (records.length > 0) {
        const dates = records.map(r => new Date(r.date).getTime());
        start_date = new Date(Math.min(...dates)).toISOString().split('T')[0];
        end_date = new Date(Math.max(...dates)).toISOString().split('T')[0];

        const startDateObj = new Date(start_date);
        const endDateObj = new Date(end_date);
        actualDays = Math.ceil((endDateObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    }

    const avg_daily_expense = actualDays > 0 ? total_expense / actualDays : 0;

    // 按类型统计
    const category_analysis: Record<string, CategoryStats> = {};
    records.forEach(record => {
        if (!category_analysis[record.category]) {
            category_analysis[record.category] = { amount: 0, count: 0, avgAmount: 0 };
        }
        category_analysis[record.category].amount += record.amount;
        category_analysis[record.category].count += 1;
    });

    // 计算每个类型的平均消费
    Object.keys(category_analysis).forEach(category => {
        category_analysis[category].avgAmount =
            category_analysis[category].amount / category_analysis[category].count;
    });

    // 找出消费最多的类型
    let top_category_name = '';
    let top_category_amount = 0;
    Object.entries(category_analysis).forEach(([category, stats]) => {
        if (stats.amount > top_category_amount) {
            top_category_name = category;
            top_category_amount = stats.amount;
        }
    });

    // 生活费预测（基于当前消费趋势）
    const prediction = {
        daily_avg: avg_daily_expense,
        monthly_prediction: Math.round(avg_daily_expense * 30), // 预测月度生活费
        category_predictions: {} as Record<string, number>,
    };

    // 预测各类型月度消费
    Object.entries(category_analysis).forEach(([category, stats]) => {
        const dailyCategoryAvg = stats.amount / actualDays;
        prediction.category_predictions[category] = Math.round(dailyCategoryAvg * 30);
    });

    return {
        summary: {
            total_rows,
            total_expense,
            total_days,
            avg_daily_expense: Math.round(avg_daily_expense * 100) / 100,
            avg_per_transaction: Math.round(avg_per_transaction * 100) / 100,
        },
        category_analysis,
        top_category: {
            name: top_category_name,
            amount: top_category_amount,
        },
        expense_period: {
            start_date,
            end_date,
        },
        prediction,
    };
};

/**
 * 获取每日消费统计
 * 
 * @param records 消费记录数组
 * @returns 每日消费金额映射
 */
export const getDailyExpense = (records: ExpenseRecord[]) => {
    const dailyData: Record<string, number> = {};
    records.forEach(record => {
        dailyData[record.date] = (dailyData[record.date] || 0) + record.amount;
    });
    return dailyData;
};

/**
 * 获取类型消费占比
 * 
 * @param records 消费记录数组
 * @returns 类型消费金额映射
 */
export const getCategoryExpense = (records: ExpenseRecord[]) => {
    const categoryData: Record<string, number> = {};
    records.forEach(record => {
        categoryData[record.category] = (categoryData[record.category] || 0) + record.amount;
    });
    return categoryData;
};

// 初始分析结果
export const analysisResult = analyzeExpenseData(expenseRecords);