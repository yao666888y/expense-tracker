"""
微信开放平台 OAuth2.0 登录模块
实现微信扫码登录的完整流程

微信扫码登录流程：
1. 前端调用 /auth/wechat/qrcode 获取登录二维码URL
2. 用户微信扫码后，微信服务器回调 redirect_uri，前端拿到 code
3. 前端将 code 发送给后端 /auth/wechat/callback
4. 后端用 code 换取 access_token 和 openid
5. 后端创建/查找用户，生成 JWT Token 返回
"""
from typing import Optional

import httpx

from .config import WECHAT_APP_ID, WECHAT_APP_SECRET

# 微信 OAuth2.0 接口地址
WECHAT_QR_CONNECT_URL = "https://open.weixin.qq.com/connect/qrconnect"
WECHAT_ACCESS_TOKEN_URL = "https://api.weixin.qq.com/sns/oauth2/access_token"
WECHAT_USER_INFO_URL = "https://api.weixin.qq.com/sns/userinfo"


def get_wechat_qrcode_url(redirect_uri: str, state: str = "login") -> str:
    """
    生成微信扫码登录的二维码URL
    前端将此URL生成二维码，用户扫码后微信会重定向到 redirect_uri

    Args:
        redirect_uri: 授权后的回调地址
        state: 防CSRF的状态参数

    Returns:
        str: 微信扫码页面URL
    """
    params = {
        "appid": WECHAT_APP_ID,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": "snsapi_login",  # 网页应用使用 snsapi_login
        "state": state,
    }
    # 构建查询字符串
    query = "&".join([f"{k}={v}" for k, v in params.items()])
    return f"{WECHAT_QR_CONNECT_URL}?{query}#wechat_redirect"


async def get_wechat_access_token(code: str) -> Optional[dict]:
    """
    用授权码换取微信 access_token 和 openid

    Args:
        code: 微信授权临时code（前端从URL参数获取）

    Returns:
        dict | None: 包含 access_token, openid, unionid 等信息的字典
    """
    params = {
        "appid": WECHAT_APP_ID,
        "secret": WECHAT_APP_SECRET,
        "code": code,
        "grant_type": "authorization_code",
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(WECHAT_ACCESS_TOKEN_URL, params=params)
            data = response.json()

            if "errcode" in data and data["errcode"] != 0:
                print(f"微信登录失败: {data.get('errmsg', '未知错误')}")
                return None

            return data
    except Exception as e:
        print(f"请求微信接口异常: {e}")
        return None


async def get_wechat_user_info(access_token: str, openid: str) -> Optional[dict]:
    """
    用 access_token 和 openid 获取微信用户信息（昵称、头像等）

    Args:
        access_token: 微信接口调用凭证
        openid: 用户唯一标识

    Returns:
        dict | None: 包含 nickname, headimgurl 等用户信息
    """
    params = {
        "access_token": access_token,
        "openid": openid,
        "lang": "zh_CN",
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(WECHAT_USER_INFO_URL, params=params)
            data = response.json()

            if "errcode" in data and data["errcode"] != 0:
                print(f"获取微信用户信息失败: {data.get('errmsg', '未知错误')}")
                return None

            return data
    except Exception as e:
        print(f"请求微信用户信息接口异常: {e}")
        return None
