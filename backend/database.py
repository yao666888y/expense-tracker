"""
数据库连接和会话管理
使用 SQLAlchemy 支持 SQLite（本地开发）和 PostgreSQL（生产环境）
"""
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

from .config import DATABASE_URL

# 根据数据库类型决定连接参数
# SQLite 需要 check_same_thread=False，PostgreSQL 不需要
_connect_args = {}
if "sqlite" in DATABASE_URL:
    _connect_args = {"check_same_thread": False}

# 创建异步数据库引擎
engine = create_async_engine(
    DATABASE_URL,
    echo=False,  # 生产环境关闭 SQL 日志
    connect_args=_connect_args,
)

# 创建异步会话工厂
async_session = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,  # 提交后不使对象过期
)


# 声明式基类
class Base(DeclarativeBase):
    """所有 ORM 模型的基类"""
    pass


async def get_db() -> AsyncSession:
    """
    获取数据库会话的依赖注入函数
    自动管理会话生命周期，确保请求结束后关闭连接

    Yields:
        AsyncSession: 数据库会话对象
    """
    async with async_session() as session:
        try:
            yield session
            await session.commit()  # 自动提交
        except Exception:
            await session.rollback()  # 发生异常时回滚
            raise
        finally:
            await session.close()  # 确保关闭会话


async def init_db():
    """
    初始化数据库，创建所有表
    在应用启动时调用一次
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
