"""Writer Agent — 撰写智能体，含自我反思循环"""

from __future__ import annotations

from backend.agents.base import BaseAgent


class WriterAgent(BaseAgent):
    name = "writer"
    role = "撰写智能体"
    description = "基于研究结果进行多轮思维链推理，自我批判并生成高质量内容"

    DRAFT_PROMPT = """你是一个专业的办公文档撰写智能体。请根据研究结果撰写内容。

用户原始请求：{query}
研究结果：{research}

请撰写一份结构清晰、内容完整的专业文档。包含：
- 摘要/概述
- 详细内容（分章节）
- 关键结论
- 建议的后续行动

要求：专业、准确、条理清晰。"""

    REFLECT_PROMPT = """你是一个文档质量审视智能体。请审视你刚才撰写的文档：

{draft}

请批判性地评估：
1. 是否完整覆盖了用户的请求？
2. 结构是否清晰？
3. 是否有不准确或模糊的表述？
4. 是否可以改进？

如果有需要改进的地方，请直接输出改进后的完整文档。
如果质量已经足够好，请输出：
APPROVED
{draft}"""

    def __init__(self) -> None:
        super().__init__()
        self.max_revision_rounds = 2

    async def run(self, state: dict) -> dict:
        query = state.get("query", "")
        research = state.get("research_results", [])
        research_text = "\n".join(
            f"【{r['task']}】\n{r['result']}" for r in research
        )

        # 第一步：起草
        draft_prompt = self.DRAFT_PROMPT.format(query=query, research=research_text)
        draft = self.invoke(draft_prompt, task_type="draft")

        # 第二步：自我反思循环（长链推理核心）
        revision_count = 0
        current_content = draft
        for _ in range(self.max_revision_rounds):
            reflect_prompt = self.REFLECT_PROMPT.format(draft=current_content)
            reflection = self.invoke(reflect_prompt, task_type="self_reflect")

            if reflection.strip().startswith("APPROVED"):
                # 自我审核通过
                current_content = reflection.replace("APPROVED", "", 1).strip()
                break
            else:
                # 使用修订版本
                current_content = reflection
                revision_count += 1

        state["draft"] = current_content
        state["revision_count"] = revision_count
        state["current_step"] = "review"
        state["agent_log"] = state.get("agent_log", [])
        state["agent_log"].append(
            {
                "agent": self.name,
                "action": "内容撰写",
                "detail": f"完成起草 + {revision_count} 轮自我反思修订",
            }
        )
        return state
