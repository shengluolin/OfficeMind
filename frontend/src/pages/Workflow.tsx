import { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Steps,
  Tag,
  Spin,
  Timeline,
  Typography,
  Space,
} from 'antd';
import {
  SendOutlined,
  RobotOutlined,
  CheckCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import AgentFlow from '../components/AgentFlow';

const { TextArea } = Input;
const { Paragraph } = Typography;

interface AgentLogEntry {
  agent: string;
  action: string;
  detail: string;
}

interface WorkflowResult {
  query: string;
  status: string;
  result: string | null;
  review: { overall_score: number; passed: boolean; feedback: string } | null;
  agent_log: AgentLogEntry[];
  plan: { intent: string; subtasks: Array<{ type: string; description: string }> } | null;
}

const agentLabels: Record<string, string> = {
  orchestrator: '编排者',
  researcher: '研究员',
  writer: '撰写者',
  reviewer: '审核者',
};

const agentColors: Record<string, string> = {
  orchestrator: '#1677ff',
  researcher: '#52c41a',
  writer: '#faad14',
  reviewer: '#eb2f96',
};

const DEMO_QUERIES = [
  '帮我总结以下会议内容，提取关键决策和行动事项：今天的产品评审会讨论了三个议题...',
  '撰写一份关于 Q2 基础设施成本优化的提案',
  '分析最近一周的项目进展，生成项目周报',
];

export default function Workflow() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [error, setError] = useState('');

  const runWorkflow = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    setCurrentStep(0);

    try {
      const res = await fetch('/api/workflows/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) throw new Error(`请求失败: ${res.status}`);

      // 模拟步骤推进（实际后端是同步返回，前端逐步展示）
      setCurrentStep(1);
      await new Promise((r) => setTimeout(r, 300));
      setCurrentStep(2);
      await new Promise((r) => setTimeout(r, 300));
      setCurrentStep(3);
      await new Promise((r) => setTimeout(r, 300));

      const data = await res.json();
      setCurrentStep(4);
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '未知错误');
      setCurrentStep(-1);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: '意图解析', description: 'Orchestrator', icon: <RobotOutlined /> },
    { title: '信息研究', description: 'Researcher', icon: <SyncOutlined /> },
    { title: '内容撰写', description: 'Writer', icon: <RobotOutlined /> },
    { title: '质量审核', description: 'Reviewer', icon: <CheckCircleOutlined /> },
    { title: '完成', description: '输出结果', icon: <CheckCircleOutlined /> },
  ];

  return (
    <div>
      <Card title="AI 工作流" style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <div style={{ marginBottom: 8, color: '#999', fontSize: 13 }}>
              示例指令：
            </div>
            <Space wrap>
              {DEMO_QUERIES.map((q, i) => (
                <Tag
                  key={i}
                  style={{ cursor: 'pointer', maxWidth: 300 }}
                  onClick={() => setQuery(q)}
                >
                  {q.length > 30 ? q.slice(0, 30) + '...' : q}
                </Tag>
              ))}
            </Space>
          </div>
          <TextArea
            rows={4}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入你的办公需求，如：帮我总结今天的会议内容..."
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={runWorkflow}
            loading={loading}
            size="large"
          >
            执行工作流
          </Button>
        </Space>
      </Card>

      {error && (
        <Card style={{ marginBottom: 16, borderColor: '#ff4d4f' }}>
          <span style={{ color: '#ff4d4f' }}>{error}</span>
        </Card>
      )}

      {currentStep >= 0 && (
        <Card title="Agent 协作流程" style={{ marginBottom: 16 }}>
          <Steps current={currentStep} items={steps} />
          {loading && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <Spin size="large" tip="Agent 正在协作处理中..." />
            </div>
          )}
          {result && (
            <div style={{ marginTop: 16 }}>
              <AgentFlow
                agents={result.agent_log.map((log) => ({
                  name: log.agent,
                  action: log.action,
                  detail: log.detail,
                }))}
              />
            </div>
          )}
        </Card>
      )}

      {result && (
        <>
          <Card title="Agent 执行日志" style={{ marginBottom: 16 }}>
            <Timeline
              items={result.agent_log.map((log, i) => ({
                color: agentColors[log.agent] || 'blue',
                children: (
                  <div key={i}>
                    <Tag color={agentColors[log.agent]}>
                      {agentLabels[log.agent] || log.agent}
                    </Tag>
                    <span style={{ color: '#ccc' }}>
                      {log.action} — {log.detail}
                    </span>
                  </div>
                ),
              }))}
            />
          </Card>

          {result.plan && (
            <Card title="任务分解" style={{ marginBottom: 16 }}>
              <Paragraph style={{ color: '#ccc' }}>
                意图：{result.plan.intent}
              </Paragraph>
              <div>
                {result.plan.subtasks.map((task, i) => (
                  <Tag
                    key={i}
                    color={
                      task.type === 'research'
                        ? 'green'
                        : task.type === 'write'
                          ? 'orange'
                          : 'blue'
                    }
                    style={{ marginBottom: 4 }}
                  >
                    {task.type}: {task.description}
                  </Tag>
                ))}
              </div>
            </Card>
          )}

          <Card title="生成结果" style={{ marginBottom: 16 }}>
            <Paragraph>
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  background: '#1a1a1a',
                  padding: 16,
                  borderRadius: 8,
                  maxHeight: 400,
                  overflow: 'auto',
                }}
              >
                {result.result}
              </pre>
            </Paragraph>
          </Card>

          {result.review && (
            <Card title="质量审核">
              <Space direction="vertical">
                <div>
                  综合评分：
                  <Tag
                    color={result.review.overall_score >= 7 ? 'green' : 'orange'}
                  >
                    {result.review.overall_score}/10
                  </Tag>
                  <Tag color={result.review.passed ? 'green' : 'red'}>
                    {result.review.passed ? '通过' : '需修订'}
                  </Tag>
                </div>
                <div style={{ color: '#999' }}>{result.review.feedback}</div>
              </Space>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
