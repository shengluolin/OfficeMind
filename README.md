# OfficeMind（智办）

> AI 多智能体协同办公平台 — 通过长链推理 + 多 Agent 协作自动化办公场景

## 项目简介

OfficeMind 是一个基于多智能体（Multi-Agent）协同的 AI 办公自动化平台。它采用 LangGraph 构建智能体工作流，通过编排者（Orchestrator）将复杂办公任务分解为子任务，调度研究、撰写、审核等专业化智能体协作完成，实现从"用户意图理解"到"多步推理决策"的完整闭环。

## 核心痛点

1. **会议效率低** — 每周 10-20 小时会议，纪要不一致，行动事项遗漏
2. **文档碎片化** — 信息散落在文档/聊天/邮件中，汇总报告耗时长
3. **重复文档工作** — 提案、报告、纪要等重复撰写占工程师 20-30% 时间
4. **信息过载** — 每天大量消息和文档更新，关键信息被淹没

## 多智能体架构

```
┌─────────────────────────────────────────────┐
│            Orchestrator Agent（编排者）        │
│      意图解析 → 任务分解 → Agent 调度          │
└──────────┬──────────┬──────────┬─────────────┘
           │          │          │
    ┌──────▼──┐ ┌─────▼─────┐ ┌─▼──────────┐
    │Research │ │  Writer   │ │  Review    │
    │ Agent   │ │  Agent    │ │  Agent     │
    │(研究)   │ │(撰写)     │ │(审核)      │
    │         │ │           │ │            │
    │多源检索  │ │思维链推理  │ │交叉验证    │
    │信息提取  │ │自我批判    │ │质量评分    │
    │         │ │多轮迭代    │ │退回修订    │
    └─────────┘ └───────────┘ └────────────┘
```

### 长链推理流程

```
用户输入
  │
  ▼
Orchestrator 意图解析 + 任务分解 (~5K tokens)
  │
  ▼
Research Agent 多源信息检索 (~15K tokens)
  │
  ▼
Writer Agent 起草 + 自我反思循环 (~20K tokens)
  │
  ▼
Review Agent 质量验证 + 评分 (~10K tokens)
  │
  ├──[通过] → 输出结果
  │
  └──[不通过] → Writer 修订 (~15K tokens) → Review 再审
```

**单次工作流消耗：约 50K-100K tokens**

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | Python 3.11+ / FastAPI |
| AI 框架 | LangGraph (LangChain) |
| LLM | 国产大模型（OpenAI 兼容接口） |
| 前端 | React 18 + Ant Design 5 + Recharts |
| 存储 | SQLite |

## 快速开始

### 1. 配置环境

```bash
# 复制配置文件
cp .env.example .env

# 编辑 .env，填入你的 LLM API Key
# 支持 DeepSeek、智谱、硅基流动等 OpenAI 兼容接口
```

### 2. 启动后端

```bash
cd backend
pip install -r requirements.txt
python main.py
```

后端运行在 `http://localhost:8000`，API 文档：`http://localhost:8000/docs`

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端运行在 `http://localhost:3000`

### 4. 使用

1. 打开 `http://localhost:3000`
2. 在"工作流"页面输入办公需求（如"帮我总结以下会议记录"）
3. 观察 Agent 协作流程和 Token 消耗
4. 在"仪表盘"查看 Token 使用统计

## 项目结构

```
xiaomi/
├── backend/
│   ├── main.py              # FastAPI 入口
│   ├── config.py            # LLM API 配置
│   ├── graph.py             # LangGraph 工作流状态图
│   ├── token_tracker.py     # Token 消耗追踪
│   ├── agents/
│   │   ├── base.py          # Agent 基类（LLM 调用 + Token 计数）
│   │   ├── orchestrator.py  # 编排 Agent
│   │   ├── researcher.py    # 研究 Agent
│   │   ├── writer.py        # 撰写 Agent（含自我反思）
│   │   └── reviewer.py      # 审核 Agent
│   └── api/
│       ├── workflows.py     # 工作流 API
│       └── dashboard.py     # 仪表盘 API
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx  # Token 消耗仪表盘
│   │   │   └── Workflow.tsx   # 工作流交互界面
│   │   └── components/
│   │       ├── AgentFlow.tsx  # Agent 流程可视化
│   │       └── TokenMeter.tsx # Token 消耗条
│   └── package.json
└── .env.example
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/workflows/run` | 执行多 Agent 工作流 |
| GET | `/api/dashboard/token-summary` | Token 消耗汇总 |
| GET | `/api/dashboard/workflow-log` | 工作流执行日志 |
| GET | `/api/health` | 健康检查 |

## License

MIT
