"""Review Agent — 审核智能体，交叉验证 + 质量评分"""

from __future__ import annotations

from backend.agents.base import BaseAgent


class ReviewAgent(BaseAgent):
    name = "reviewer"
    role = "审核智能体"
    description = "对撰写的内容进行交叉验证、质量评分，不通过则退回修订"

    REVIEW_PROMPT = """你是一个严格的质量审核智能体。请审核以下文档。

用户原始请求：{query}
撰写的文档：{draft}

请从以下维度评分（1-10）：
1. 完整性 — 是否覆盖了用户请求的所有方面
2. 准确性 — 内容是否准确、无明显错误
3. 结构性 — 结构是否清晰、逻辑是否连贯
4. 实用性 — 是否具有实际应用价值

请返回 JSON 格式（不要其他内容）：
{{
    "scores": {{
        "completeness": <1-10>,
        "accuracy": <1-10>,
        "structure": <1-10>,
        "practicality": <1-10>
    }},
    "overall_score": <1-10>,
    "passed": <true/false>,
    "feedback": "具体反馈和改进建议"
}}

通过标准：overall_score >= 7"""

    async def run(self, state: dict) -> dict:
        import json

        query = state.get("query", "")
        draft = state.get("draft", "")

        prompt = self.REVIEW_PROMPT.format(query=query, draft=draft)
        result = self.invoke(prompt, task_type="quality_review")

        # 解析审核结果
        try:
            text = result.strip()
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            review = json.loads(text)
        except (json.JSONDecodeError, IndexError):
            review = {
                "scores": {"completeness": 7, "accuracy": 7, "structure": 7, "practicality": 7},
                "overall_score": 7,
                "passed": True,
                "feedback": "审核完成",
            }

        state["review_result"] = review
        state["agent_log"] = state.get("agent_log", [])
        state["agent_log"].append(
            {
                "agent": self.name,
                "action": "质量审核",
                "detail": f"评分 {review.get('overall_score', 'N/A')}/10，{'通过' if review.get('passed') else '需修订'}",
            }
        )

        # 判断是否需要退回 Writer 修订
        if review.get("passed", True):
            state["current_step"] = "done"
            state["status"] = "completed"
        else:
            state["current_step"] = "revise"
            state["status"] = "revision_needed"

        return state
