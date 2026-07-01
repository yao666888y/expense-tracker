"""
FastAPI 后端主入口
启动命令：uvicorn backend.main:app --reload --port 8000
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import CORS_ORIGINS, HOST, PORT
from .database import init_db
from .routers import auth, data


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    应用生命周期管理
    启动时初始化数据库，关闭时清理资源
    """
    # 启动时：创建所有数据库表
    print("正在初始化数据库...")
    await init_db()
    print("数据库初始化完成！")
    yield
    # 关闭时：可以在这里做清理工作
    print("应用正在关闭...")


# 创建 FastAPI 应用实例
app = FastAPI(
    title="生活费管理API",
    description="大学生生活费管理系统的后端API，支持微信登录和多用户数据隔离",
    version="1.0.0",
    lifespan=lifespan,
)

# 配置 CORS 跨域（允许前端开发服务器访问）
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,  # 允许携带Cookie
    allow_methods=["*"],  # 允许所有HTTP方法
    allow_headers=["*"],  # 允许所有请求头
)

# 注册路由
app.include_router(auth.router)
app.include_router(data.router)


@app.get("/", summary="根路径健康检查")
async def root():
    """
    API根路径，返回服务状态
    """
    return {
        "message": "生活费管理API服务运行中",
        "version": "1.0.0",
        "docs": "/docs",
    }


# 程序入口（直接运行 python -m backend.main 时触发）
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "backend.main:app",
        host=HOST,
        port=PORT,
        reload=True,
    )
