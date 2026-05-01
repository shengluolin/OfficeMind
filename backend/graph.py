"""LangGraph 工作流定义 — 多智能体协作状态图"""

from __future__ import annotations

from langgraph.graph import END, StateGraph
from typing_extensions import TypedDict

from backend.agents.orchestrator import OrchestratorAgent
from backend.agents.researcher import ResearchAgent
from backend.agents.reviewer import ReviewAgent
from backend.agents.writer import WriterAgent


class WorkflowState(TypedDict, total=False):
    query: str
    plan: dict
    research_results: list
    draft: str
    review_result: dict
    revision_count: int
    current_step: str
    status: str
    agent_log: list


# Agent 实例
orchestrator = OrchestratorAgent()
researcher = ResearchAgent()
writer = WriterAgent()
reviewer = ReviewAgent()


async def orchestrate(state: WorkflowState) -> WorkflowState:
    return await orchestrator.run(state)


async def research(state: WorkflowState) -> WorkflowState:
    return await researcher.run(state)


async def write(state: WorkflowState) -> WorkflowState:
    return await writer.run(state)


async def do_review(state: WorkflowState) -> WorkflowState:
    return await reviewer.run(state)


def should_continue(state: WorkflowState) -> str:
    """路由决策：审核通过则结束，否则退回 Writer"""
    step = state.get("current_step", "done")
    if step == "done":
        return "end"
    elif step == "revise":
        return "revise"
    else:
        return step


def build_graph() -> StateGraph:
    """构建多智能体工作流状态图"""
    graph = StateGraph(WorkflowState)

    # 添加节点
    graph.add_node("orchestrate", orchestrate)
    graph.add_node("research", research)
    graph.add_node("write", write)
    graph.add_node("review", do_review)

    # 定义边 — 线性主流程
    graph.set_entry_point("orchestrate")
    graph.add_edge("orchestrate", "research")
    graph.add_edge("research", "write")
    graph.add_edge("write", "review")

    # 条件边：审核通过→结束，不通过→退回 Writer 修订
    graph.add_conditional_edges(
        "review",
        should_continue,
        {"end": END, "revise": "write", "research": "research", "write": "write"},
    )

    return graph.compile()


# 编译后的工作流
workflow = build_graph()
