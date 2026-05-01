"""Orchestrator Agent — 编排者，负责意图解析和任务分解"""

from __future__ import annotations

import json

from backend.agents.base import BaseAgent


class OrchestratorAgent(BaseAgent):
    name = "orchestrator"
    role = "编排者"
    description = "解析用户意图，将复合任务分解为可执行的子任务链"

    ANALYSIS_PROMPT = """你是一个办公任务编排智能体。分析用户的请求，将其分解为子任务。

可用子任务类型：
- research: 搜索和检索相关信息
- write: 撰写和生成内容
- review: 审核和验证质量

用户请求：{query}

请返回 JSON 格式（不要其他内容）：
{{
    "intent": "意图描述",
    "subtasks": [
        {{"type": "research", "description": "具体研究内容"}},
        {{"type": "write", "description": "具体撰写内容"}},
        {{"type": "review", "description": "审核要点"}}
    ]
}}"""

    async def run(self, state: dict) -> dict:
        query = state.get("query", "")

        # 第一步：意图解析 + 任务分解（长链推理）
        prompt = self.ANALYSIS_PROMPT.format(query=query)
        result = self.invoke(prompt, task_type="intent_analysis")

        # 解析结果
        try:
            # 尝试提取 JSON
            text = result.strip()
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            plan = json.loads(text)
        except (json.JSONDecodeError, IndexError):
            plan = {
                "intent": query,
                "subtasks": [
                    {"type": "research", "description": f"研究与「{query}」相关的信息"},
                    {"type": "write", "description": f"根据研究结果撰写关于「{query}」的内容"},
                    {"type": "review", "description": "审核生成内容的质量和准确性"},
                ],
            }

        state["plan"] = plan
        state["current_step"] = "research"
        state["agent_log"] = state.get("agent_log", [])
        state["agent_log"].append(
            {"agent": self.name, "action": "任务分解", "detail": plan["intent"], "subtasks": len(plan["subtasks"])}
        )
        return state
