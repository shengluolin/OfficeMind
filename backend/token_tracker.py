"""Token 消耗追踪器 — 记录每次 LLM 调用的 token 用量"""

from __future__ import annotations

import time
from dataclasses import dataclass, field


@dataclass
class TokenRecord:
    agent_name: str
    task_type: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    timestamp: float = field(default_factory=time.time)


class TokenTracker:
    """全局 Token 追踪器，记录所有 Agent 调用"""

    def __init__(self) -> None:
        self._records: list[TokenRecord] = []

    def record(
        self,
        agent_name: str,
        task_type: str,
        prompt_tokens: int,
        completion_tokens: int,
    ) -> TokenRecord:
        rec = TokenRecord(
            agent_name=agent_name,
            task_type=task_type,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=prompt_tokens + completion_tokens,
        )
        self._records.append(rec)
        return rec

    def get_summary(self) -> dict:
        """返回按 Agent 分组的 token 汇总"""
        by_agent: dict[str, dict] = {}
        for r in self._records:
            if r.agent_name not in by_agent:
                by_agent[r.agent_name] = {
                    "total_tokens": 0,
                    "prompt_tokens": 0,
                    "completion_tokens": 0,
                    "call_count": 0,
                    "tasks": [],
                }
            entry = by_agent[r.agent_name]
            entry["total_tokens"] += r.total_tokens
            entry["prompt_tokens"] += r.prompt_tokens
            entry["completion_tokens"] += r.completion_tokens
            entry["call_count"] += 1
            entry["tasks"].append(
                {
                    "task_type": r.task_type,
                    "total_tokens": r.total_tokens,
                    "timestamp": r.timestamp,
                }
            )

        return {
            "total_tokens": sum(r.total_tokens for r in self._records),
            "total_calls": len(self._records),
            "by_agent": by_agent,
            "recent": [
                {
                    "agent": r.agent_name,
                    "task": r.task_type,
                    "tokens": r.total_tokens,
                    "time": r.timestamp,
                }
                for r in self._records[-20:]
            ],
        }

    def get_workflow_log(self) -> list[dict]:
        """返回工作流执行日志（按时间排序）"""
        return [
            {
                "agent": r.agent_name,
                "task": r.task_type,
                "tokens": r.total_tokens,
                "timestamp": r.timestamp,
            }
            for r in sorted(self._records, key=lambda x: x.timestamp)
        ]

    def reset(self) -> None:
        self._records.clear()


# 全局单例
tracker = TokenTracker()
