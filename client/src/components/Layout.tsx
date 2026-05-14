import React from 'react';
import type { ReactNode } from 'react';
import { Layout as AntLayout, Menu, Button, Dropdown, Avatar } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  DashboardOutlined, 
  BookOutlined, 
  UserOutlined, 
  FileTextOutlined, 
  MenuOutlined, 
  LogoutOutlined 
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

const { Header, Sider, Content } = AntLayout;

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">工作台</Link>,
    },
    {
      key: '/courses',
      icon: <BookOutlined />,
      label: <Link to="/courses">课程管理</Link>,
    },
    {
      key: '/students',
      icon: <UserOutlined />,
      label: <Link to="/students">学生管理</Link>,
    },
    {
      key: '/summary',
      icon: <FileTextOutlined />,
      label: <Link to="/summary">学习总结</Link>,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenu = [
    {
      key: 'logout',
      label: (
        <Button type="text" danger icon={<LogoutOutlined />} onClick={handleLogout}>
          退出登录
        </Button>
      ),
    },
  ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider
        breakpoint="lg"
        collapsedWidth="0"
        onBreakpoint={(broken) => console.log(broken)}
        onCollapse={(collapsed, type) => console.log(collapsed, type)}
        className="bg-white border-r border-gray-200 transition-all duration-300"
      >
        <div className="flex items-center justify-center h-16 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-xl shadow-md">
          学习管理平台
        </div>
        <Menu
          theme="light"
          mode="inline"
          defaultSelectedKeys={[pathname]}
          items={menuItems}
          className="mt-2 border-0"
          style={{
            backgroundColor: '#ffffff',
            borderRight: 'none',
          }}
        />
      </Sider>
      <AntLayout>
        <Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #e5e7eb',
            transition: 'all 0.3s ease',
          }}
        >
          <Button
            type="text"
            icon={<MenuOutlined />}
            className="lg:hidden hover:bg-gray-100 rounded-full p-2"
          />
          <div className="flex items-center space-x-4">
            <span className="text-gray-700 font-medium">{user?.name || '管理员'}</span>
            <Dropdown menu={{ items: userMenu }}>
              <Avatar 
                size="small" 
                style={{ 
                  backgroundColor: '#3b82f6',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                }}
                className="hover:shadow-md"
              >
                {user?.name?.charAt(0) || '管'}
              </Avatar>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: '32px',
            background: '#ffffff',
            minHeight: 280,
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            transition: 'all 0.3s ease',
          }}
        >
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;