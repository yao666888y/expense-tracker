"""
Pydantic 数据校验模型（Schema）
用于 API 请求/响应的数据格式定义和校验
"""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# ============================================================
# 认证相关 Schema
# ============================================================

class WechatLoginRequest(BaseModel):
    """微信登录请求：前端传来的授权码"""
    code: str = Field(..., description="微信OAuth2.0授权临时code")


class DevLoginRequest(BaseModel):
    """开发环境登录请求：无需微信，直接用昵称登录"""
    nickname: str = Field(..., min_length=1, max_length=32, description="用户昵称")


class TokenResponse(BaseModel):
    """登录成功返回的Token"""
    access_token: str = Field(..., description="JWT访问令牌")
    token_type: str = Field(default="bearer", description="令牌类型")
    user: "UserInfo" = Field(..., description="用户信息")


class UserInfo(BaseModel):
    """用户公开信息"""
    id: str = Field(..., description="用户ID")
    nickname: str = Field(..., description="用户昵称")
    avatar_url: Optional[str] = Field(None, description="头像URL")
    created_at: Optional[datetime] = Field(None, description="注册时间")

    class Config:
        from_attributes = True  # 支持从ORM对象转换


# ============================================================
# 消费记录相关 Schema
# ============================================================

class ExpenseRecordCreate(BaseModel):
    """创建消费记录的请求体"""
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$", description="消费日期，格式：YYYY-MM-DD")
    category: str = Field(..., min_length=1, max_length=32, description="消费类型")
    amount: float = Field(..., gt=0, description="消费金额（必须大于0）")
    description: Optional[str] = Field(None, max_length=256, description="消费描述")
    payment_method: Optional[str] = Field(None, max_length=32, description="支付方式")


class ExpenseRecordUpdate(BaseModel):
    """更新消费记录的请求体（所有字段可选）"""
    date: Optional[str] = Field(None, pattern=r"^\d{4}-\d{2}-\d{2}$", description="消费日期")
    category: Optional[str] = Field(None, min_length=1, max_length=32, description="消费类型")
    amount: Optional[float] = Field(None, gt=0, description="消费金额")
    description: Optional[str] = Field(None, max_length=256, description="消费描述")
    payment_method: Optional[str] = Field(None, max_length=32, description="支付方式")


class ExpenseRecordResponse(BaseModel):
    """消费记录响应体"""
    id: str
    date: str
    category: str
    amount: float
    description: Optional[str] = None
    payment_method: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ============================================================
# 消费类型相关 Schema
# ============================================================

class CategoryCreate(BaseModel):
    """添加消费类型的请求体"""
    category_name: str = Field(..., min_length=1, max_length=32, description="类型名称")


class CategoryResponse(BaseModel):
    """消费类型响应体"""
    id: int
    category_name: str

    class Config:
        from_attributes = True


# ============================================================
# 预算相关 Schema
# ============================================================

class BudgetUpdate(BaseModel):
    """更新预算的请求体"""
    total_budget: Optional[float] = Field(None, ge=0, description="月度总预算")
    category_budgets: Optional[dict[str, float]] = Field(None, description="各类型预算")


class BudgetResponse(BaseModel):
    """预算响应体"""
    total_budget: float = Field(default=2000.0, description="月度总预算")
    category_budgets: dict[str, float] = Field(default_factory=dict, description="各类型预算")


# ============================================================
# 存钱目标相关 Schema
# ============================================================

class SavingsGoalCreate(BaseModel):
    """创建存钱目标的请求体"""
    name: str = Field(..., min_length=1, max_length=64, description="目标名称")
    target_amount: float = Field(..., gt=0, description="目标金额")
    icon: str = Field(default="💰", max_length=8, description="图标emoji")
    color: str = Field(default="#3b82f6", max_length=16, description="主题色")


class SavingsGoalUpdate(BaseModel):
    """更新存钱目标的请求体"""
    name: Optional[str] = Field(None, min_length=1, max_length=64, description="目标名称")
    target_amount: Optional[float] = Field(None, gt=0, description="目标金额")
    icon: Optional[str] = Field(None, max_length=8, description="图标")
    color: Optional[str] = Field(None, max_length=16, description="主题色")


class SavingsGoalResponse(BaseModel):
    """存钱目标响应体"""
    id: str
    name: str
    target_amount: float
    icon: str
    color: str
    created_at: str
    saved: float = Field(default=0, description="已存金额（计算字段）")

    class Config:
        from_attributes = True


# ============================================================
# 存钱记录相关 Schema
# ============================================================

class SavingsRecordCreate(BaseModel):
    """创建存钱记录的请求体"""
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$", description="存钱日期")
    amount: float = Field(..., gt=0, description="存入金额")
    goal_id: str = Field(..., min_length=1, description="关联的目标ID")
    note: Optional[str] = Field(None, max_length=256, description="备注")


class SavingsRecordResponse(BaseModel):
    """存钱记录响应体"""
    id: str
    date: str
    amount: float
    goal_id: str
    note: Optional[str] = None

    class Config:
        from_attributes = True


# 解决 TokenResponse 中 UserInfo 的前向引用
TokenResponse.model_rebuild()
