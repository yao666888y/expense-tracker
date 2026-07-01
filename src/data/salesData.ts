export interface SalesRecord {
  date: string;
  category: string;
  sales: number;
  units: number;
  region: string;
}

export interface CategoryStats {
  sales: number;
  units: number;
  count: number;
}

export interface AnalysisResult {
  summary: {
    total_rows: number;
    total_sales: number;
    total_units: number;
    avg_sales_per_order: number;
  };
  category_analysis: Record<string, CategoryStats>;
  region_analysis: Record<string, number>;
  top_performers: {
    top_category: string;
    top_category_sales: number;
    top_region: string;
    top_region_sales: number;
  };
  data_period: {
    start_date: string;
    end_date: string;
  };
}

export const salesRecords: SalesRecord[] = [
  { date: '2024-01-05', category: '电子产品', sales: 15000, units: 60, region: '华东' },
  { date: '2024-01-10', category: '服装', sales: 8000, units: 80, region: '华北' },
  { date: '2024-01-15', category: '食品', sales: 5000, units: 200, region: '华南' },
  { date: '2024-01-20', category: '电子产品', sales: 20000, units: 80, region: '西南' },
  { date: '2024-01-25', category: '服装', sales: 12000, units: 120, region: '华东' },
  { date: '2024-02-01', category: '食品', sales: 6500, units: 260, region: '华北' },
  { date: '2024-02-08', category: '电子产品', sales: 18500, units: 74, region: '华南' },
  { date: '2024-02-12', category: '服装', sales: 9800, units: 98, region: '西南' },
  { date: '2024-02-18', category: '食品', sales: 7200, units: 288, region: '华东' },
  { date: '2024-02-25', category: '电子产品', sales: 22000, units: 88, region: '华北' },
  { date: '2024-03-01', category: '服装', sales: 15000, units: 150, region: '华南' },
  { date: '2024-03-05', category: '食品', sales: 6000, units: 240, region: '西南' },
  { date: '2024-03-08', category: '电子产品', sales: 29000, units: 116, region: '华东' },
  { date: '2024-01-12', category: '服装', sales: 11000, units: 110, region: '华东' },
  { date: '2024-01-18', category: '食品', sales: 5000, units: 200, region: '华北' },
  { date: '2024-02-05', category: '电子产品', sales: 16000, units: 64, region: '西南' },
  { date: '2024-02-15', category: '服装', sales: 10000, units: 100, region: '华南' },
  { date: '2024-02-22', category: '食品', sales: 6000, units: 240, region: '华东' },
  { date: '2024-03-03', category: '电子产品', sales: 17000, units: 68, region: '华北' },
  { date: '2024-03-06', category: '服装', sales: 10000, units: 100, region: '西南' },
];

/**
 * 解析 CSV 字符串为销售记录数组
 * 
 * @param csvContent CSV 文件内容
 * @returns 销售记录数组
 */
const parseCSV = (csvContent: string): SalesRecord[] => {
  const lines = csvContent.trim().split('\n');
  const header = lines[0].split(',');
  const records: SalesRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length >= 5) {
      records.push({
        date: values[0].trim(),
        category: values[1].trim(),
        sales: parseFloat(values[2].trim().replace(/,/g, '')) || 0,
        units: parseInt(values[3].trim().replace(/,/g, '')) || 0,
        region: values[4].trim(),
      });
    }
  }

  return records;
};

/**
 * 从 CSV 文件动态加载销售数据
 * 
 * @returns 销售记录数组（如果加载失败则返回默认数据）
 */
export const loadSalesDataFromCSV = async (): Promise<SalesRecord[]> => {
  try {
    const response = await fetch('/data/sample_data.csv');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const csvContent = await response.text();
    const parsedData = parseCSV(csvContent);
    return parsedData.length > 0 ? parsedData : salesRecords;
  } catch (error) {
    console.warn('无法加载 CSV 数据，使用默认数据:', error);
    return salesRecords;
  }
};

export const analyzeSalesData = (records: SalesRecord[]): AnalysisResult => {
  const total_rows = records.length;
  const total_sales = records.reduce((sum, r) => sum + r.sales, 0);
  const total_units = records.reduce((sum, r) => sum + r.units, 0);
  const avg_sales_per_order = total_rows > 0 ? total_sales / total_rows : 0;

  const category_analysis: Record<string, CategoryStats> = {};
  records.forEach(record => {
    if (!category_analysis[record.category]) {
      category_analysis[record.category] = { sales: 0, units: 0, count: 0 };
    }
    category_analysis[record.category].sales += record.sales;
    category_analysis[record.category].units += record.units;
    category_analysis[record.category].count += 1;
  });

  const region_analysis: Record<string, number> = {};
  records.forEach(record => {
    region_analysis[record.region] = (region_analysis[record.region] || 0) + record.sales;
  });

  let top_category = '';
  let top_category_sales = 0;
  Object.entries(category_analysis).forEach(([category, stats]) => {
    if (stats.sales > top_category_sales) {
      top_category = category;
      top_category_sales = stats.sales;
    }
  });

  let top_region = '';
  let top_region_sales = 0;
  Object.entries(region_analysis).forEach(([region, sales]) => {
    if (sales > top_region_sales) {
      top_region = region;
      top_region_sales = sales;
    }
  });

  const dates = records.map(r => new Date(r.date).getTime());
  const start_date = new Date(Math.min(...dates)).toISOString().split('T')[0];
  const end_date = new Date(Math.max(...dates)).toISOString().split('T')[0];

  return {
    summary: { total_rows, total_sales, total_units, avg_sales_per_order },
    category_analysis,
    region_analysis,
    top_performers: { top_category, top_category_sales, top_region, top_region_sales },
    data_period: { start_date, end_date },
  };
};

export const getMonthlySales = (records: SalesRecord[]) => {
  const monthlyData: Record<string, number> = {};
  records.forEach(record => {
    const month = record.date.substring(0, 7);
    monthlyData[month] = (monthlyData[month] || 0) + record.sales;
  });
  return monthlyData;
};

export const analysisResult = analyzeSalesData(salesRecords);