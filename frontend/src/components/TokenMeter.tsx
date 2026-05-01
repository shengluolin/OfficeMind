/** Token 实时消耗显示组件 */

interface TokenMeterProps {
  total: number;
  max?: number;
}

export default function TokenMeter({ total, max = 100000 }: TokenMeterProps) {
  const percent = Math.min((total / max) * 100, 100);

  return (
    <div style={{ padding: '8px 0' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 4,
        }}
      >
        <span style={{ color: '#999', fontSize: 12 }}>Token 消耗</span>
        <span style={{ color: '#1677ff', fontSize: 12 }}>
          {total.toLocaleString()} / {max.toLocaleString()}
        </span>
      </div>
      <div
        style={{
          background: '#1a1a1a',
          borderRadius: 4,
          height: 8,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: `linear-gradient(90deg, #1677ff ${Math.min(percent, 50)}%, #52c41a ${Math.min(percent, 80)}%, #faad14 ${percent}%)`,
            width: `${percent}%`,
            height: 8,
            borderRadius: 4,
            transition: 'width 0.3s ease',
          }}
        />
      </div>
    </div>
  );
}
