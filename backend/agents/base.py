"""Agent 基类 — 封装 LLM 调用 + Token 计数"""

from __future__ import annotations

from abc import ABC, abstractmethod

from langchain_openai import ChatOpenAI

from backend.config import settings
from backend.token_tracker import tracker


class BaseAgent(ABC):
    """所有 Agent 的基类，提供统一的 LLM 调用和 Token 追踪能力"""

    name: str = "base"
    role: str = ""
    description: str = ""

    def __init__(self) -> None:
        self.llm = ChatOpenAI(
            api_key=settings.llm_api_key,
            base_url=settings.llm_base_url,
            model=settings.llm_model,
            max_tokens=settings.llm_max_tokens,
            temperature=settings.llm_temperature,
        )

    def _track(self, response: dict, task_type: str) -> dict:
        """从 LLM response 中提取 token 并记录"""
        usage = response.get("usage_metadata", {}) if isinstance(response, dict) else {}
        if not usage and hasattr(response, "usage_metadata"):
            usage = response.usage_metadata or {}

        prompt_tokens = usage.get("input_tokens", 0)
        completion_tokens = usage.get("output_tokens", 0)

        tracker.record(
            agent_name=self.name,
            task_type=task_type,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
        )
        return {"prompt_tokens": prompt_tokens, "completion_tokens": completion_tokens}

    def invoke(self, prompt: str, task_type: str = "default") -> str:
        """调用 LLM 并追踪 Token"""
        response = self.llm.invoke(prompt)
        self._track(
            response if isinstance(response, dict) else {"usage_metadata": getattr(response, "usage_metadata", {})},
            task_type,
        )
        return response.content if hasattr(response, "content") else str(response)

    @abstractmethod
    async def run(self, state: dict) -> dict:
        """执行 Agent 任务，接收状态字典，返回更新后的状态"""
        ...
