"""工作流 API 路由"""

from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel

from backend.graph import workflow

router = APIRouter(prefix="/api/workflows", tags=["workflows"])


class WorkflowRequest(BaseModel):
    query: str


class WorkflowResponse(BaseModel):
    query: str
    status: str
    result: str | None = None
    review: dict | None = None
    agent_log: list = []
    plan: dict | None = None


@router.post("/run", response_model=WorkflowResponse)
async def run_workflow(req: WorkflowRequest):
    """执行完整的多智能体工作流"""
    initial_state = {
        "query": req.query,
        "agent_log": [],
    }

    result = await workflow.ainvoke(initial_state)

    return WorkflowResponse(
        query=req.query,
        status=result.get("status", "unknown"),
        result=result.get("draft"),
        review=result.get("review_result"),
        agent_log=result.get("agent_log", []),
        plan=result.get("plan"),
    )
