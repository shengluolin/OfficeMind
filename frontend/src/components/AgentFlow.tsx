/** Agent 协作流程可视化组件 */

interface AgentFlowProps {
  agents: Array<{
    name: string;
    action: string;
    detail: string;
  }>;
}

const agentColors: Record<string, string> = {
  orchestrator: '#1677ff',
  researcher: '#52c41a',
  writer: '#faad14',
  reviewer: '#eb2f96',
};

export default function AgentFlow({ agents }: AgentFlowProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 8,
        padding: '16px 0',
      }}
    >
      {agents.map((agent, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              background: '#1a1a1a',
              border: `2px solid ${agentColors[agent.name] || '#1677ff'}`,
              borderRadius: 8,
              padding: '8px 16px',
              textAlign: 'center',
              minWidth: 100,
            }}
          >
            <div
              style={{
                color: agentColors[agent.name] || '#1677ff',
                fontWeight: 'bold',
                fontSize: 13,
              }}
            >
              {agent.name}
            </div>
            <div style={{ color: '#999', fontSize: 11 }}>{agent.action}</div>
          </div>
          {i < agents.length - 1 && (
            <div
              style={{
                width: 40,
                height: 2,
                background: '#303030',
                margin: '0 4px',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
