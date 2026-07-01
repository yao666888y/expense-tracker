"""
数据路由模块
处理消费记录、预算、存钱目标等数据的 CRUD 接口
所有接口都需要登录认证
"""
import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import get_current_user
from ..database import get_db
from ..models import (
    ExpenseRecord,
    SavingsGoal,
    SavingsRecord,
    User,
    UserBudget,
    UserCategory,
)
from ..schemas import (
    BudgetResponse,
    BudgetUpdate,
    CategoryCreate,
    CategoryResponse,
    ExpenseRecordCreate,
    ExpenseRecordResponse,
    ExpenseRecordUpdate,
    SavingsGoalCreate,
    SavingsGoalResponse,
    SavingsGoalUpdate,
    SavingsRecordCreate,
    SavingsRecordResponse,
)

router = APIRouter(prefix="/data", tags=["数据"])


# ============================================================
# 消费记录接口
# ============================================================

@router.get("/expenses", response_model=list[ExpenseRecordResponse], summary="获取消费记录列表")
async def get_expenses(
    start_date: Optional[str] = Query(None, description="开始日期（YYYY-MM-DD）"),
    end_date: Optional[str] = Query(None, description="结束日期（YYYY-MM-DD）"),
    category: Optional[str] = Query(None, description="按类型筛选"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    获取当前用户的所有消费记录，支持按日期和类型筛选

    Returns:
        list[ExpenseRecordResponse]: 消费记录列表
    """
    # 构建查询
    stmt = select(ExpenseRecord).where(
        ExpenseRecord.user_id == current_user.id
    ).order_by(ExpenseRecord.date.desc(), ExpenseRecord.created_at.desc())

    # 按日期范围筛选
    if start_date:
        stmt = stmt.where(ExpenseRecord.date >= start_date)
    if end_date:
        stmt = stmt.where(ExpenseRecord.date <= end_date)
    # 按类型筛选
    if category:
        stmt = stmt.where(ExpenseRecord.category == category)

    result = await db.execute(stmt)
    records = result.scalars().all()
    return records


@router.post("/expenses", response_model=ExpenseRecordResponse, status_code=status.HTTP_201_CREATED, summary="添加消费记录")
async def create_expense(
    record: ExpenseRecordCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    添加一条新的消费记录

    Args:
        record: 消费记录数据

    Returns:
        ExpenseRecordResponse: 创建成功的记录
    """
    expense = ExpenseRecord(
        user_id=current_user.id,
        date=record.date,
        category=record.category,
        amount=record.amount,
        description=record.description,
        payment_method=record.payment_method,
    )
    db.add(expense)
    await db.flush()
    await db.refresh(expense)
    return expense


@router.put("/expenses/{expense_id}", response_model=ExpenseRecordResponse, summary="更新消费记录")
async def update_expense(
    expense_id: str,
    updates: ExpenseRecordUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    更新指定ID的消费记录

    Args:
        expense_id: 记录ID
        updates: 要更新的字段

    Returns:
        ExpenseRecordResponse: 更新后的记录
    """
    # 查找记录（确保是当前用户的记录）
    result = await db.execute(
        select(ExpenseRecord).where(
            ExpenseRecord.id == expense_id,
            ExpenseRecord.user_id == current_user.id,
        )
    )
    expense = result.scalar_one_or_none()

    if expense is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="消费记录不存在")

    # 只更新提供的字段
    update_data = updates.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(expense, key, value)

    await db.flush()
    await db.refresh(expense)
    return expense


@router.delete("/expenses/{expense_id}", status_code=status.HTTP_204_NO_CONTENT, summary="删除消费记录")
async def delete_expense(
    expense_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    删除指定ID的消费记录

    Args:
        expense_id: 记录ID
    """
    result = await db.execute(
        delete(ExpenseRecord).where(
            ExpenseRecord.id == expense_id,
            ExpenseRecord.user_id == current_user.id,
        )
    )
    if result.rowcount == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="消费记录不存在")


# ============================================================
# 消费类型接口
# ============================================================

@router.get("/categories", response_model=list[CategoryResponse], summary="获取消费类型列表")
async def get_categories(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    获取当前用户的所有自定义消费类型

    Returns:
        list[CategoryResponse]: 类型列表
    """
    result = await db.execute(
        select(UserCategory).where(UserCategory.user_id == current_user.id)
    )
    return result.scalars().all()


@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED, summary="添加消费类型")
async def add_category(
    category: CategoryCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    添加一个新的消费类型

    Args:
        category: 类型名称

    Returns:
        CategoryResponse: 创建的类型
    """
    # 检查是否已存在
    result = await db.execute(
        select(UserCategory).where(
            UserCategory.user_id == current_user.id,
            UserCategory.category_name == category.category_name,
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="该消费类型已存在")

    cat = UserCategory(user_id=current_user.id, category_name=category.category_name)
    db.add(cat)
    await db.flush()
    await db.refresh(cat)
    return cat


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT, summary="删除消费类型")
async def remove_category(
    category_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    删除指定的消费类型
    """
    result = await db.execute(
        delete(UserCategory).where(
            UserCategory.id == category_id,
            UserCategory.user_id == current_user.id,
        )
    )
    if result.rowcount == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="消费类型不存在")


# ============================================================
# 预算接口
# ============================================================

@router.get("/budget", response_model=BudgetResponse, summary="获取预算设置")
async def get_budget(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    获取当前用户的预算配置

    Returns:
        BudgetResponse: 预算数据
    """
    result = await db.execute(
        select(UserBudget).where(UserBudget.user_id == current_user.id)
    )
    budget = result.scalar_one_or_none()

    if budget is None:
        return BudgetResponse(total_budget=2000.0, category_budgets={})

    # 解析 JSON 字符串为字典
    try:
        category_budgets = json.loads(budget.category_budgets)
    except (json.JSONDecodeError, TypeError):
        category_budgets = {}

    return BudgetResponse(
        total_budget=budget.total_budget,
        category_budgets=category_budgets,
    )


@router.put("/budget", response_model=BudgetResponse, summary="更新预算设置")
async def update_budget(
    budget_update: BudgetUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    更新当前用户的预算配置

    Args:
        budget_update: 预算更新数据

    Returns:
        BudgetResponse: 更新后的预算
    """
    result = await db.execute(
        select(UserBudget).where(UserBudget.user_id == current_user.id)
    )
    budget = result.scalar_one_or_none()

    if budget is None:
        # 首次设置预算
        budget = UserBudget(user_id=current_user.id)
        db.add(budget)

    # 更新总预算
    if budget_update.total_budget is not None:
        budget.total_budget = budget_update.total_budget

    # 更新分类预算
    if budget_update.category_budgets is not None:
        budget.category_budgets = json.dumps(budget_update.category_budgets, ensure_ascii=False)

    await db.flush()
    await db.refresh(budget)

    try:
        category_budgets = json.loads(budget.category_budgets)
    except (json.JSONDecodeError, TypeError):
        category_budgets = {}

    return BudgetResponse(
        total_budget=budget.total_budget,
        category_budgets=category_budgets,
    )


# ============================================================
# 存钱目标接口
# ============================================================

@router.get("/savings-goals", response_model=list[SavingsGoalResponse], summary="获取存钱目标列表")
async def get_savings_goals(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    获取当前用户的所有存钱目标，包含已存金额

    Returns:
        list[SavingsGoalResponse]: 目标列表（含进度）
    """
    # 查询目标
    result = await db.execute(
        select(SavingsGoal).where(SavingsGoal.user_id == current_user.id)
    )
    goals = result.scalars().all()

    # 查询所有存钱记录，计算每个目标的已存金额
    records_result = await db.execute(
        select(SavingsRecord).where(SavingsRecord.user_id == current_user.id)
    )
    records = records_result.scalars().all()

    # 按goal_id汇总金额
    saved_map: dict[str, float] = {}
    for record in records:
        saved_map[record.goal_id] = saved_map.get(record.goal_id, 0) + record.amount

    # 组装响应
    response = []
    for goal in goals:
        goal_dict = {
            "id": goal.id,
            "name": goal.name,
            "target_amount": goal.target_amount,
            "icon": goal.icon,
            "color": goal.color,
            "created_at": goal.created_at,
            "saved": saved_map.get(goal.id, 0),
        }
        response.append(SavingsGoalResponse(**goal_dict))

    return response


@router.post("/savings-goals", response_model=SavingsGoalResponse, status_code=status.HTTP_201_CREATED, summary="创建存钱目标")
async def create_savings_goal(
    goal: SavingsGoalCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    创建一个新的存钱目标

    Args:
        goal: 目标信息

    Returns:
        SavingsGoalResponse: 创建的目标
    """
    from datetime import date

    savings_goal = SavingsGoal(
        user_id=current_user.id,
        name=goal.name,
        target_amount=goal.target_amount,
        icon=goal.icon,
        color=goal.color,
        created_at=date.today().isoformat(),
    )
    db.add(savings_goal)
    await db.flush()
    await db.refresh(savings_goal)

    return SavingsGoalResponse(
        id=savings_goal.id,
        name=savings_goal.name,
        target_amount=savings_goal.target_amount,
        icon=savings_goal.icon,
        color=savings_goal.color,
        created_at=savings_goal.created_at,
        saved=0,
    )


@router.put("/savings-goals/{goal_id}", response_model=SavingsGoalResponse, summary="更新存钱目标")
async def update_savings_goal(
    goal_id: str,
    updates: SavingsGoalUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    更新指定ID的存钱目标

    Args:
        goal_id: 目标ID
        updates: 更新数据

    Returns:
        SavingsGoalResponse: 更新后的目标
    """
    result = await db.execute(
        select(SavingsGoal).where(
            SavingsGoal.id == goal_id,
            SavingsGoal.user_id == current_user.id,
        )
    )
    goal = result.scalar_one_or_none()

    if goal is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="存钱目标不存在")

    update_data = updates.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(goal, key, value)

    await db.flush()
    await db.refresh(goal)

    # 查询已存金额
    records_result = await db.execute(
        select(SavingsRecord).where(
            SavingsRecord.goal_id == goal_id,
            SavingsRecord.user_id == current_user.id,
        )
    )
    saved = sum(r.amount for r in records_result.scalars().all())

    return SavingsGoalResponse(
        id=goal.id,
        name=goal.name,
        target_amount=goal.target_amount,
        icon=goal.icon,
        color=goal.color,
        created_at=goal.created_at,
        saved=saved,
    )


@router.delete("/savings-goals/{goal_id}", status_code=status.HTTP_204_NO_CONTENT, summary="删除存钱目标")
async def delete_savings_goal(
    goal_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    删除指定ID的存钱目标（同时删除关联的存钱记录）
    """
    # 先删除关联的存钱记录
    await db.execute(
        delete(SavingsRecord).where(
            SavingsRecord.goal_id == goal_id,
            SavingsRecord.user_id == current_user.id,
        )
    )

    # 删除目标本身
    result = await db.execute(
        delete(SavingsGoal).where(
            SavingsGoal.id == goal_id,
            SavingsGoal.user_id == current_user.id,
        )
    )
    if result.rowcount == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="存钱目标不存在")


# ============================================================
# 存钱记录接口
# ============================================================

@router.get("/savings-records", response_model=list[SavingsRecordResponse], summary="获取存钱记录列表")
async def get_savings_records(
    goal_id: Optional[str] = Query(None, description="按目标ID筛选"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    获取当前用户的存钱记录，可按目标筛选

    Returns:
        list[SavingsRecordResponse]: 记录列表
    """
    stmt = select(SavingsRecord).where(SavingsRecord.user_id == current_user.id)

    if goal_id:
        stmt = stmt.where(SavingsRecord.goal_id == goal_id)

    stmt = stmt.order_by(SavingsRecord.date.desc())
    result = await db.execute(stmt)
    return result.scalars().all()


@router.post("/savings-records", response_model=SavingsRecordResponse, status_code=status.HTTP_201_CREATED, summary="添加存钱记录")
async def create_savings_record(
    record: SavingsRecordCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    添加一条存钱记录（向某个目标存钱）

    Args:
        record: 存钱记录数据

    Returns:
        SavingsRecordResponse: 创建成功的记录
    """
    # 验证目标是否存在且属于当前用户
    goal_result = await db.execute(
        select(SavingsGoal).where(
            SavingsGoal.id == record.goal_id,
            SavingsGoal.user_id == current_user.id,
        )
    )
    if goal_result.scalar_one_or_none() is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="存钱目标不存在")

    savings_record = SavingsRecord(
        user_id=current_user.id,
        date=record.date,
        amount=record.amount,
        goal_id=record.goal_id,
        note=record.note,
    )
    db.add(savings_record)
    await db.flush()
    await db.refresh(savings_record)
    return savings_record


@router.delete("/savings-records/{record_id}", status_code=status.HTTP_204_NO_CONTENT, summary="删除存钱记录")
async def delete_savings_record(
    record_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    删除指定ID的存钱记录
    """
    result = await db.execute(
        delete(SavingsRecord).where(
            SavingsRecord.id == record_id,
            SavingsRecord.user_id == current_user.id,
        )
    )
    if result.rowcount == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="存钱记录不存在")
