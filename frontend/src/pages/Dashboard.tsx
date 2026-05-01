import { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Table, Tag, Spin } from 'antd';
import {
  ThunderboltOutlined,
  RobotOutlined,
  NumberOutlined,
} from '@ant-design/icons';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface TokenSummary {
  total_tokens: number;
  total_calls: number;
  by_agent: Record<
    string,
    {
      total_tokens: number;
      prompt_tokens: number;
      completion_tokens: number;
      call_count: number;
    }
  >;
  recent: Array<{
    agent: string;
    task: string;
    tokens: number;
    time: number;
  }>;
}

const API_BASE = '/api/dashboard';

const agentColors: Record<string, string> = {
  orchestrator: '#1677ff',
  researcher: '#52c41a',
  writer: '#faad14',
  reviewer: '#eb2f96',
};

export default function Dashboard() {
  const [summary, setSummary] = useState<TokenSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const res = await fetch(`${API_BASE}/token-summary`);
      const data = await res.json();
      setSummary(data);
    } catch {
      // 后端未启动时显示空数据
      setSummary({ total_tokens: 0, total_calls: 0, by_agent: {}, recent: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const interval = setInterval(fetchSummary, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  const chartData = Object.entries(summary?.by_agent || {}).map(
    ([agent, data]) => ({
      agent,
      tokens: data.total_tokens,
      calls: data.call_count,
    })
  );

  const columns = [
    {
      title: 'Agent',
      dataIndex: 'agent',
      render: (v: string) => (
        <Tag color={agentColors[v] || 'default'}>{v}</Tag>
      ),
    },
    { title: '任务', dataIndex: 'task' },
    {
      title: 'Token 数',
      dataIndex: 'tokens',
      render: (v: number) => v.toLocaleString(),
    },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="总 Token 消耗"
              value={summary?.total_tokens || 0}
              prefix={<ThunderboltOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="LLM 调用次数"
              value={summary?.total_calls || 0}
              prefix={<NumberOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="活跃 Agent 数"
              value={Object.keys(summary?.by_agent || {}).length}
              prefix={<RobotOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card title="各 Agent Token 消耗" style={{ height: 320 }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="agent" stroke="#999" />
                  <YAxis stroke="#999" />
                  <Tooltip />
                  <Bar dataKey="tokens" fill="#1677ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  padding: 80,
                  color: '#666',
                }}
              >
                暂无数据，请先执行一次工作流
              </div>
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Agent 调用统计">
            {Object.entries(summary?.by_agent || {}).map(([agent, data]) => (
              <div
                key={agent}
                style={{
                  marginBottom: 12,
                  padding: '8px 12px',
                  background: '#1a1a1a',
                  borderRadius: 6,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 4,
                  }}
                >
                  <Tag color={agentColors[agent]}>{agent}</Tag>
                  <span style={{ color: '#999' }}>
                    {data.call_count} 次调用
                  </span>
                </div>
                <div
                  style={{
                    background: '#303030',
                    borderRadius: 3,
                    height: 6,
                  }}
                >
                  <div
                    style={{
                      background: agentColors[agent] || '#1677ff',
                      width: `${Math.min((data.total_tokens / Math.max(summary?.total_tokens || 1, 1)) * 100, 100)}%`,
                      height: 6,
                      borderRadius: 3,
                    }}
                  />
                </div>
                <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                  {data.total_tokens.toLocaleString()} tokens
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Card title="最近调用记录">
        <Table
          columns={columns}
          dataSource={summary?.recent || []}
          rowKey={(_, i) => String(i)}
          pagination={{ pageSize: 10 }}
          size="small"
        />
      </Card>
    </div>
  );
}
