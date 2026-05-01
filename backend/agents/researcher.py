"""Research Agent — 研究智能体，负责信息检索与提取"""

from __future__ import annotations

from backend.agents.base import BaseAgent


class ResearchAgent(BaseAgent):
    name = "researcher"
    role = "研究智能体"
    description = "检索和提取相关信息，为撰写智能体提供研究材料"

    RESEARCH_PROMPT = """你是一个办公研究智能体。请根据任务要求，生成详细的研究分析。

研究任务：{task_description}
原始用户请求：{original_query}

请提供：
1. 核心要点分析（至少 3-5 个要点）
2. 关键数据和事实
3. 需要关注的重点方向
4. 潜在的风险或注意事项

请以结构化的方式输出研究结果。"""

    async def run(self, state: dict) -> dict:
        plan = state.get("plan", {})
        subtasks = plan.get("subtasks", [])

        # 找到 research 类型的子任务
        research_tasks = [t for t in subtasks if t["type"] == "research"]
        if not research_tasks:
            research_tasks = [{"description": state.get("query", "")}]

        # 执行研究（多步推理）
        research_results = []
        for task in research_tasks:
            prompt = self.RESEARCH_PROMPT.format(
                task_description=task["description"],
                original_query=state.get("query", ""),
            )
            result = self.invoke(prompt, task_type="research")
            research_results.append({"task": task["description"], "result": result})

        state["research_results"] = research_results
        state["current_step"] = "write"
        state["agent_log"] = state.get("agent_log", [])
        state["agent_log"].append(
            {"agent": self.name, "action": "信息研究", "detail": f"完成 {len(research_results)} 项研究任务"}
        )
        return state
