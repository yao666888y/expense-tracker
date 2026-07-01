export const formatCurrency = (value: number): string => {
  return `¥${value.toLocaleString('zh-CN')}`;
};

export const formatNumber = (value: number): string => {
  return value.toLocaleString('zh-CN');
};

export const formatPercent = (value: number, total: number): string => {
  if (total === 0) return '0%';
  return `${((value / total) * 100).toFixed(1)}%`;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

export const formatMonth = (monthStr: string): string => {
  const [year, month] = monthStr.split('-');
  return `${year}年${parseInt(month)}月`;
};