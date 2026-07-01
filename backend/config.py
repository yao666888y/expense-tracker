"""
应用配置文件
管理所有环境变量和可配置参数
本地开发用默认值，生产环境通过环境变量注入
"""
import os

# 项目根目录（backend 的上级目录）
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 数据库配置
# 本地开发：默认使用 SQLite
# 生产环境：通过 DATABASE_URL 环境变量传入 PostgreSQL 连接串
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"sqlite+aiosqlite:///{os.path.join(BASE_DIR, 'data.db')}"
)

# JWT 认证配置
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production-2024")
ALGORITHM = "HS256"  # JWT 签名算法
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # Token 过期时间：7天

# 微信开放平台配置（需要在微信开放平台注册应用后获取）
WECHAT_APP_ID = os.getenv("WECHAT_APP_ID", "")
WECHAT_APP_SECRET = os.getenv("WECHAT_APP_SECRET", "")
# 微信授权回调地址
WECHAT_REDIRECT_URI = os.getenv(
    "WECHAT_REDIRECT_URI",
    "http://localhost:5173/login/callback"
)

# 服务器配置
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))

# CORS 跨域配置
# 本地开发前端地址 + 生产环境前端地址（部署后替换为实际域名）
CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"
).split(",")
