"""
数据库 ORM 模型定义
定义用户、消费记录、预算、存钱目标等数据表
"""
import uuid
from datetime import datetime

from sqlalchemy import Column, String, Float, Integer, ForeignKey, Text, DateTime
from sqlalchemy.orm import relationship

from .database import Base


def generate_uuid() -> str:
    """生成唯一ID"""
    return uuid.uuid4().hex[:16]


class User(Base):
    """
    用户表
    存储微信登录用户的基本信息
    """
    __tablename__ = "users"

    id = Column(String(32), primary_key=True, default=generate_uuid)  # 用户唯一ID
    wechat_openid = Column(String(128), unique=True, nullable=True, index=True)  # 微信OpenID（唯一标识）
    wechat_unionid = Column(String(128), unique=True, nullable=True)  # 微信UnionID（跨应用统一ID）
    nickname = Column(String(64), nullable=True)  # 微信昵称
    avatar_url = Column(String(512), nullable=True)  # 微信头像URL
    created_at = Column(DateTime, default=datetime.utcnow)  # 注册时间
    last_login_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)  # 最后登录时间

    # 关联关系：一个用户有多条消费记录
    expense_records = relationship("ExpenseRecord", back_populates="user", cascade="all, delete-orphan")
    # 关联关系：一个用户有多个存钱目标
    savings_goals = relationship("SavingsGoal", back_populates="user", cascade="all, delete-orphan")
    # 关联关系：一个用户有多条存钱记录
    savings_records = relationship("SavingsRecord", back_populates="user", cascade="all, delete-orphan")


class ExpenseRecord(Base):
    """
    消费记录表
    存储用户的每一笔消费
    """
    __tablename__ = "expense_records"

    id = Column(String(32), primary_key=True, default=generate_uuid)  # 记录唯一ID
    user_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)  # 所属用户ID
    date = Column(String(10), nullable=False, index=True)  # 消费日期（格式：YYYY-MM-DD）
    category = Column(String(32), nullable=False)  # 消费类型（如：餐饮、交通）
    amount = Column(Float, nullable=False)  # 消费金额
    description = Column(String(256), nullable=True)  # 消费描述
    payment_method = Column(String(32), nullable=True)  # 支付方式
    created_at = Column(DateTime, default=datetime.utcnow)  # 创建时间

    # 关联关系
    user = relationship("User", back_populates="expense_records")


class UserCategory(Base):
    """
    用户自定义消费类型表
    每个用户可以有自己的消费分类
    """
    __tablename__ = "user_categories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)  # 所属用户ID
    category_name = Column(String(32), nullable=False)  # 类型名称


class UserBudget(Base):
    """
    用户预算表
    存储用户的总预算和各类型预算
    """
    __tablename__ = "user_budgets"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String(32), ForeignKey("users.id"), unique=True, nullable=False, index=True)  # 所属用户ID（一对一）
    total_budget = Column(Float, default=2000.0)  # 月度总预算，默认2000
    category_budgets = Column(Text, default="{}")  # 各类型预算（JSON字符串，如 {"餐饮":800,"交通":200}）


class SavingsGoal(Base):
    """
    存钱目标表
    存储用户的存钱目标（如"暑假旅游"）
    """
    __tablename__ = "savings_goals"

    id = Column(String(32), primary_key=True, default=generate_uuid)  # 目标唯一ID
    user_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)  # 所属用户ID
    name = Column(String(64), nullable=False)  # 目标名称
    target_amount = Column(Float, nullable=False)  # 目标金额
    icon = Column(String(8), default="💰")  # 图标emoji
    color = Column(String(16), default="#3b82f6")  # 主题色
    created_at = Column(String(10), nullable=False)  # 创建日期

    # 关联关系
    user = relationship("User", back_populates="savings_goals")
    records = relationship("SavingsRecord", back_populates="goal", cascade="all, delete-orphan")


class SavingsRecord(Base):
    """
    存钱记录表
    存储用户每次向目标存入的金额记录
    """
    __tablename__ = "savings_records"

    id = Column(String(32), primary_key=True, default=generate_uuid)  # 记录唯一ID
    user_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)  # 所属用户ID
    date = Column(String(10), nullable=False)  # 存钱日期
    amount = Column(Float, nullable=False)  # 存入金额
    goal_id = Column(String(32), ForeignKey("savings_goals.id"), nullable=False, index=True)  # 关联的目标ID
    note = Column(String(256), nullable=True)  # 备注

    # 关联关系
    user = relationship("User", back_populates="savings_records")
    goal = relationship("SavingsGoal", back_populates="records")
