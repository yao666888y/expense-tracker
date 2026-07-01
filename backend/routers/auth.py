"""
认证路由模块
处理用户登录、注册、Token刷新等接口
"""
import time

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import create_access_token, get_current_user
from ..config import WECHAT_REDIRECT_URI
from ..database import get_db
from ..models import User, UserBudget, UserCategory
from ..schemas import (
    DevLoginRequest,
    TokenResponse,
    UserInfo,
    WechatLoginRequest,
)
from ..wechat import get_wechat_access_token, get_wechat_qrcode_url, get_wechat_user_info

router = APIRouter(prefix="/auth", tags=["认证"])

# 默认消费类型列表
DEFAULT_CATEGORIES = ["餐饮", "服装", "日用品", "聚餐", "娱乐", "交通", "学习", "其他"]


@router.get("/wechat/qrcode", summary="获取微信扫码登录URL")
async def wechat_qrcode():
    """
    生成微信扫码登录的URL
    前端使用此URL生成二维码，用户扫码后微信重定向回前端

    Returns:
        dict: 包含登录URL和state参数
    """
    state = f"login_{int(time.time())}"
    url = get_wechat_qrcode_url(WECHAT_REDIRECT_URI, state)
    return {
        "url": url,
        "state": state,
    }


@router.post("/wechat/callback", response_model=TokenResponse, summary="微信登录回调")
async def wechat_callback(request: WechatLoginRequest, db: AsyncSession = Depends(get_db)):
    """
    处理微信扫码后的登录回调
    前端从URL获取code后，调用此接口完成登录

    Args:
        request: 包含微信授权code
        db: 数据库会话

    Returns:
        TokenResponse: JWT Token和用户信息

    Raises:
        HTTPException 400: 微信授权失败
    """
    # 步骤1：用 code 换取 access_token 和 openid
    token_data = await get_wechat_access_token(request.code)
    if token_data is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="微信授权失败，请重新扫码登录",
        )

    openid = token_data.get("openid")
    access_token = token_data.get("access_token")

    if not openid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="获取微信用户标识失败",
        )

    # 步骤2：查找或创建用户
    result = await db.execute(
        select(User).where(User.wechat_openid == openid)
    )
    user = result.scalar_one_or_none()

    if user is None:
        # 新用户：获取微信用户信息并创建账号
        user_info = await get_wechat_user_info(access_token, openid)
        nickname = user_info.get("nickname", f"用户{openid[:8]}") if user_info else f"用户{openid[:8]}"
        avatar_url = user_info.get("headimgurl") if user_info else None
        unionid = token_data.get("unionid")

        user = User(
            wechat_openid=openid,
            wechat_unionid=unionid,
            nickname=nickname,
            avatar_url=avatar_url,
        )
        db.add(user)
        await db.flush()  # 刷新以获取生成的ID

        # 新用户创建默认预算
        budget = UserBudget(user_id=user.id, total_budget=2000.0, category_budgets="{}")
        db.add(budget)

        # 新用户创建默认消费类型
        for cat_name in DEFAULT_CATEGORIES:
            db.add(UserCategory(user_id=user.id, category_name=cat_name))

    # 步骤3：生成 JWT Token
    jwt_token = create_access_token(user.id)

    return TokenResponse(
        access_token=jwt_token,
        user=UserInfo(
            id=user.id,
            nickname=user.nickname or "",
            avatar_url=user.avatar_url,
            created_at=user.created_at,
        ),
    )


@router.post("/dev-login", response_model=TokenResponse, summary="开发环境登录")
async def dev_login(request: DevLoginRequest, db: AsyncSession = Depends(get_db)):
    """
    开发环境简易登录（无需微信）
    直接用昵称创建或查找用户

    Args:
        request: 包含用户昵称
        db: 数据库会话

    Returns:
        TokenResponse: JWT Token和用户信息
    """
    # 开发环境用昵称作为唯一标识（模拟 openid）
    dev_openid = f"dev_{request.nickname}"

    # 查找或创建用户
    result = await db.execute(
        select(User).where(User.wechat_openid == dev_openid)
    )
    user = result.scalar_one_or_none()

    if user is None:
        user = User(
            wechat_openid=dev_openid,
            nickname=request.nickname,
        )
        db.add(user)
        await db.flush()

        # 新用户创建默认预算
        budget = UserBudget(user_id=user.id, total_budget=2000.0, category_budgets="{}")
        db.add(budget)

        # 新用户创建默认消费类型
        for cat_name in DEFAULT_CATEGORIES:
            db.add(UserCategory(user_id=user.id, category_name=cat_name))

    jwt_token = create_access_token(user.id)

    return TokenResponse(
        access_token=jwt_token,
        user=UserInfo(
            id=user.id,
            nickname=user.nickname or "",
            avatar_url=user.avatar_url,
            created_at=user.created_at,
        ),
    )


@router.get("/me", response_model=UserInfo, summary="获取当前用户信息")
async def get_me(current_user: User = Depends(get_current_user)):
    """
    获取当前登录用户的信息
    需要携带有效的 JWT Token

    Returns:
        UserInfo: 当前用户信息
    """
    return UserInfo(
        id=current_user.id,
        nickname=current_user.nickname or "",
        avatar_url=current_user.avatar_url,
        created_at=current_user.created_at,
    )
