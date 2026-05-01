"""仪表盘 API 路由 — Token 消耗统计"""

from __future__ import annotations

from fastapi import APIRouter

from backend.token_tracker import tracker

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/token-summary")
async def token_summary():
    """获取 Token 消耗汇总"""
    return tracker.get_summary()


@router.get("/workflow-log")
async def workflow_log():
    """获取工作流执行日志"""
    return {"logs": tracker.get_workflow_log()}


@router.post("/reset")
async def reset_tracker():
    """重置 Token 追踪器"""
    tracker.reset()
    return {"status": "ok"}
