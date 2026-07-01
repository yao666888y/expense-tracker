"""
JWT 认证工具模块
负责生成和验证 JWT Token，以及提取当前用户信息
"""
from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from .database import get_db
from .models import User

# HTTP Bearer Token 认证方案
security = HTTPBearer()


def create_access_token(user_id: str) -> str:
    """
    创建 JWT 访问令牌

    Args:
        user_id: 用户唯一ID

    Returns:
        str: JWT Token 字符串
    """
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {
        "sub": user_id,  # 主题：用户ID
        "exp": expire,  # 过期时间
        "iat": datetime.utcnow(),  # 签发时间
    }
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    """
    解码 JWT Token，获取其中的用户信息

    Args:
        token: JWT Token 字符串

    Returns:
        dict | None: 解码后的载荷数据，失败返回 None
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    从请求的 Authorization Header 中提取并验证当前用户
    用作 FastAPI 路由的依赖注入

    Args:
        credentials: HTTP Bearer Token 凭证
        db: 数据库会话

    Returns:
        User: 当前登录的用户对象

    Raises:
        HTTPException 401: Token 无效或过期
    """
    token = credentials.credentials
    payload = decode_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="登录已过期，请重新登录",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id: str = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token无效",
        )

    # 从数据库查询用户
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户不存在",
        )

    return user
