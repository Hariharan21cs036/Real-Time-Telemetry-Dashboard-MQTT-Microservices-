import { useState, useEffect } from 'react';
import { Layout, Menu, Typography, Tabs, Button, Spin, Alert, Table, message, Form, Input, Select, Modal, Card } from 'antd';
import {
  RadarChartOutlined,
  BarChartOutlined,
  LineChartOutlined,
  TableOutlined,
  LogoutOutlined,
  DashboardOutlined,
  UserOutlined,
  SettingOutlined,
  MoonOutlined,
  SunOutlined,
  TeamOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, AreaChart, Area
} from 'recharts';
import Gridview from './Gridview';
import Listview from './Listview';
import AuthWrapper from './AuthWrapper';
import { useTheme } from '../contexts/ThemeContext';
import axios from 'axios';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const SOCKET_IO_URL = process.env.REACT_APP_SOCKET_IO_URL || 'http://localhost:3004';
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="label">{`${label} : ${payload[0].value}`}</p>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('grid');
  const [telemetryData, setTelemetryData] = useState([]);
  const [usersData, setUsersData] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [currentUser, setCurrentUser] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [registrationForm] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    // Get current user from localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setCurrentUser(user);
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }

    const newSocket = io(SOCKET_IO_URL);

    newSocket.on('connect', () => {
      console.log('Connected to Socket.IO server');
      setConnectionStatus('connected');
      setLoading(false);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from Socket.IO server');
      setConnectionStatus('disconnected');
      setLoading(false);
    });

    newSocket.on('connect_error', (error) => {
      console.log('Connection error:', error);
      setConnectionStatus('error');
      setLoading(false);
    });

    newSocket.on('telemetry-update', (data) => {
      setTelemetryData(prevData => {
        const newData = [...prevData, data];
        return newData.length > 50 ? newData.slice(-50) : newData;
      });
    });

    newSocket.emit('join-room', 'param1');
    newSocket.emit('join-room', 'param2');
    newSocket.emit('join-room', 'param3');
    newSocket.emit('join-room', 'param4');
    newSocket.emit('join-room', 'param5');

    return () => {
      newSocket.close();
    };
  }, []);
  
  // Listen for changes in localStorage to update currentUser
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user') {
        if (e.newValue) {
          try {
            const user = JSON.parse(e.newValue);
            setCurrentUser(user);
          } catch (error) {
            console.error('Error parsing user data:', error);
          }
        } else {
          setCurrentUser(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Fetch users data when the users tab is selected
  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      // Get current user from localStorage to ensure we have the latest data
      const userStr = localStorage.getItem('user');
      let currentUserData = currentUser;
      
      if (userStr) {
        try {
          currentUserData = JSON.parse(userStr);
          setCurrentUser(currentUserData);
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      
      // Check if user is admin
      if (currentUserData && currentUserData.role !== 'admin') {
        message.error('Access denied. Admin rights required.');
        setActiveTab('grid');
        setUsersLoading(false);
        return;
      }

      const token = localStorage.getItem('token');
      
      // Check if token exists
      if (!token) {
        message.error('Authentication token not found. Please log in again.');
        handleLogout();
        return;
      }
      
      const response = await axios.get(`${API_BASE_URL}/api/users/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setUsersData(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      
      // Handle specific error cases
      if (error.response) {
        // Server responded with error status
        if (error.response.status === 401 || error.response.status === 403) {
          message.error('Session expired. Please log in again.');
          handleLogout();
        } else {
          message.error(error.response.data.message || 'Failed to fetch users data');
        }
      } else if (error.request) {
        // Request was made but no response received
        message.error('Network error. Please check your connection.');
      } else {
        // Something else happened
        message.error('An unexpected error occurred');
      }
    } finally {
      setUsersLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleTabChange = (key) => {
    // Check if user is trying to access users tab without admin rights
    if (key === 'users') {
      // Get current user from localStorage to ensure we have the latest data
      const userStr = localStorage.getItem('user');
      let currentUserData = currentUser;
      
      if (userStr) {
        try {
          currentUserData = JSON.parse(userStr);
          setCurrentUser(currentUserData);
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
      
      if (currentUserData && currentUserData.role !== 'admin') {
        message.error('Access denied. Admin rights required.');
        return;
      }
    }
    setActiveTab(key);
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    registrationForm.resetFields();
  };

  const handleRegister = async (values) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/api/users/users`, values, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      message.success(response.data.message || 'User registered successfully');
      setIsModalVisible(false);
      registrationForm.resetFields();
      fetchUsers(); // Refresh the users list
    } catch (error) {
      console.error('Error registering user:', error);
      if (error.response) {
        // Server responded with error status
        message.error(error.response.data.message || 'Failed to register user');
      } else if (error.request) {
        // Request was made but no response received
        message.error('Network error. Please check your connection.');
      } else {
        // Something else happened
        message.error('An unexpected error occurred');
      }
    }
  };

  const formatDataForCharts = () => {
    return telemetryData.map((data, index) => ({
      name: `Point ${index + 1}`,
      param1: data.param1,
      param2: data.param2,
      param3: data.param3,
      param4: data.param4,
      param5: data.param5,
      timestamp: new Date(data.timestamp).toLocaleTimeString()
    }));
  };

  const formatDataForRadar = () => {
    if (telemetryData.length === 0) return [];

    const latestData = telemetryData[telemetryData.length - 1];
    return [
      { subject: 'Voltage (V)', A: latestData.param1, fullMark: 110 },
      { subject: 'Current (A)', A: latestData.param2, fullMark: 1.0 },
      { subject: 'AC Current (mA)', A: latestData.param3, fullMark: 600 },
      { subject: 'Indication (mA)', A: latestData.param4, fullMark: 300 },
      { subject: 'Temp (°C)', A: latestData.param5, fullMark: 45 }
    ];
  };

  const getStatusBadge = () => {
    switch (connectionStatus) {
      case 'connected':
        return <span className="status-badge status-connected">Connected</span>;
      case 'connecting':
        return <span className="status-badge status-connecting">Connecting</span>;
      case 'disconnected':
        return <span className="status-badge status-disconnected">Disconnected</span>;
      case 'error':
        return <span className="status-badge status-disconnected">Error</span>;
      default:
        return <span className="status-badge">Unknown</span>;
    }
  };

  const chartData = formatDataForCharts();
  const radarData = formatDataForRadar();

  // Define columns for the users table
  const usersColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
    },
  ];

  // Only show users tab for admin users
  const tabItems = [
    {
      key: 'grid',
      label: <span><TableOutlined /> Grid View</span>,
      children: <Gridview data={telemetryData.length > 0 ? telemetryData[telemetryData.length - 1] : null} loading={loading} />
    },
    {
      key: 'list',
      label: <span><TableOutlined /> List View</span>,
      children: <Listview data={telemetryData} />
    },
    {
      key: 'radar',
      label: <span><RadarChartOutlined /> Radar Analysis</span>,
      children: (
        <div className="chart-container glass-card" style={{ height: '500px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid stroke="var(--bg-tertiary)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)' }} />
              <PolarRadiusAxis tick={{ fill: 'var(--text-secondary)' }} />
              <Radar
                name="Value"
                dataKey="A"
                stroke="var(--accent-primary)"
                fill="var(--accent-primary)"
                fillOpacity={0.5}
              />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      key: 'bar',
      label: <span><BarChartOutlined /> Current Analysis</span>,
      children: (
        <div className="chart-container glass-card" style={{ height: '500px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="timestamp" tick={{ fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fill: 'var(--text-secondary)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="param2" name="DC Input Current" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )
    },
    {
      key: 'line',
      label: <span><LineChartOutlined /> Voltage Trend</span>,
      children: (
        <div className="chart-container glass-card" style={{ height: '500px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorParam3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-secondary)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--accent-secondary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="timestamp" tick={{ fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fill: 'var(--text-secondary)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                dataKey="param3"
                name="AC Input Current"
                stroke="var(--accent-secondary)"
                fillOpacity={1}
                fill="url(#colorParam3)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )
    }
  ];

  // Add users tab only if user is admin
  if (currentUser && currentUser.role === 'admin') {
    tabItems.push({
      key: 'users',
      label: <span><TeamOutlined /> Users Management</span>,
      children: (
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <Typography.Title level={4}>Registered Users</Typography.Title>
            <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
              Register New User
            </Button>
          </div>
          
          <Table
            dataSource={usersData}
            columns={usersColumns}
            loading={usersLoading}
            pagination={{ pageSize: 10 }}
            rowKey="id"
            style={{ marginTop: '24px' }}
          />
          
          <Modal
            title="Register New User"
            visible={isModalVisible}
            onCancel={handleCancel}
            footer={null}
          >
            <Form
              form={registrationForm}
              layout="vertical"
              onFinish={handleRegister}
            >
              <Form.Item
                name="username"
                label="Username"
                rules={[{ required: true, message: 'Please input username!' }]}
              >
                <Input />
              </Form.Item>
              
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Please input email!' },
                  { type: 'email', message: 'Please enter a valid email!' }
                ]}
              >
                <Input />
              </Form.Item>
              
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: 'Please input password!' },
                  { min: 6, message: 'Password must be at least 6 characters!' }
                ]}
              >
                <Input.Password />
              </Form.Item>
              
              <Form.Item
                name="role"
                label="Role"
                rules={[{ required: true, message: 'Please select a role!' }]}
              >
                <Select>
                  <Option value="user">User</Option>
                  <Option value="admin">Admin</Option>
                </Select>
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  Register User
                </Button>
              </Form.Item>
            </Form>
          </Modal>
        </div>
      )
    });
  }

  return (
    <AuthWrapper>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          breakpoint="lg"
          collapsedWidth="0"
          width={240}
        >
          <div className="logo" style={{ margin: '24px', textAlign: 'center' }}>
            <span className="app-logo">TELEMETRY</span>
          </div>
          <Menu
            mode="inline"
            defaultSelectedKeys={['1']}
            items={[
              { key: '1', icon: <DashboardOutlined />, label: 'Dashboard' }
              // Add Users Management menu item for admin users
              ,...(currentUser && currentUser.role === 'admin' ? 
                [{ key: '4', icon: <TeamOutlined />, label: 'Users Management' }] : [])
            ]}
            onClick={({ key }) => {
              switch(key) {
                case '1':
                  setActiveTab('grid');
                  break;
                case '2':
                  // Handle profile navigation if needed
                  break;
                case '3':
                  // Handle settings navigation if needed
                  break;
                case '4':
                  if (currentUser && currentUser.role === 'admin') {
                    setActiveTab('users');
                  }
                  break;
                default:
                  break;
              }
            }}
          />
        </Sider>

        <Layout>
          <Header>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Title level={4} style={{ margin: 0 }}>Dashboard Overview</Title>
              {getStatusBadge()}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Button
                type="ghost"
                icon={theme === 'dark' ? <SunOutlined /> : <MoonOutlined />}
                onClick={toggleTheme}
              />
              <Button
                type="primary"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          </Header>

          <Content style={{ margin: '24px' }}>
            {loading && (
              <div style={{ textAlign: 'center', padding: '48px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Initializing telemetry stream...</div>
              </div>
            )}

            {connectionStatus === 'error' && (
              <Alert
                message="Connection Error"
                description="Unable to connect to the telemetry service. Please check your connection."
                type="error"
                showIcon
                style={{ marginBottom: '24px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
              />
            )}

            {!loading && (
              <div className="glass-card fade-in">
                <Tabs
                  activeKey={activeTab}
                  onChange={handleTabChange}
                  size="large"
                  items={tabItems}
                />
              </div>
            )}
          </Content>

          <div style={{
            textAlign: 'center',
            padding: '24px',
            color: 'var(--text-secondary)',
            fontSize: '13px',
            borderTop: '1px solid rgba(255,255,255,0.05)'
          }}>
            Telemetry Dashboard ©{new Date().getFullYear()} • Real-time Monitoring System
          </div>
        </Layout>
      </Layout>
    </AuthWrapper>
  );
};

export default Dashboard;