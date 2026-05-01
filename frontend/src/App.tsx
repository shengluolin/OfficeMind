import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ConfigProvider, Layout, Menu, theme } from 'antd';
import {
  DashboardOutlined,
  RobotOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import Dashboard from './pages/Dashboard';
import Workflow from './pages/Workflow';
import { useState } from 'react';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
  { key: '/workflow', icon: <RobotOutlined />, label: '工作流' },
];

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: { colorPrimary: '#1677ff' },
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
          <div
            style={{
              height: 48,
              margin: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: collapsed ? 14 : 18,
              fontWeight: 'bold',
            }}
          >
            <ThunderboltOutlined style={{ marginRight: collapsed ? 0 : 8 }} />
            {!collapsed && 'OfficeMind'}
          </div>
          <Menu
            theme="dark"
            mode="inline"
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            selectedKeys={[location.pathname || '/dashboard']}
          />
        </Sider>
        <Layout>
          <Header
            style={{
              padding: '0 24px',
              background: '#141414',
              borderBottom: '1px solid #303030',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span style={{ color: '#fff', fontSize: 16 }}>
              AI 多智能体协同办公平台
            </span>
          </Header>
          <Content style={{ margin: 16 }}>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/workflow" element={<Workflow />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}

function App() {
  return (
    <HashRouter>
      <AppLayout />
    </HashRouter>
  );
}

export default App;
