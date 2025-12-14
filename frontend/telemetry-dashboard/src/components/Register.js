import React, { useState } from 'react';
import { Form, Input, Button, Alert, Typography, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, UserAddOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const { Title, Text } = Typography;

// Connect to API Gateway instead of direct service connection
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    setError('');

    try {
      // Connect through API Gateway to Auth Service
      const response = await axios.post(`${API_BASE_URL}/api/auth/register`, values);
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Row justify="center" align="middle" style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Col xs={22} sm={20} md={16} lg={10} xl={8}>
        <div className="glass-card fade-in">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              background: 'var(--accent-gradient)',
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              margin: '0 auto 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 16px rgba(102, 126, 234, 0.3)'
            }}>
              <UserAddOutlined style={{ fontSize: '28px', color: 'white' }} />
            </div>
            <Title level={2} style={{ marginBottom: '8px' }}>Create Account</Title>
            <Text type="secondary">Join our telemetry dashboard</Text>
          </div>

          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              style={{ marginBottom: '24px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
            />
          )}

          <Form
            name="register"
            className="register-form"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: 'Please input your Username!' }]}
            >
              <Input
                prefix={<UserOutlined className="site-form-item-icon" style={{ color: 'var(--text-secondary)' }} />}
                placeholder="Username"
                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Please input your Email!' },
                { type: 'email', message: 'Please enter a valid email!' }
              ]}
            >
              <Input
                prefix={<MailOutlined className="site-form-item-icon" style={{ color: 'var(--text-secondary)' }} />}
                placeholder="Email"
                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: 'Please input your Password!' },
                { min: 6, message: 'Password must be at least 6 characters long!' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="site-form-item-icon" style={{ color: 'var(--text-secondary)' }} />}
                placeholder="Password"
                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
              />
            </Form.Item>

            <Form.Item
              name="confirm"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Please confirm your Password!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords do not match!'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="site-form-item-icon" style={{ color: 'var(--text-secondary)' }} />}
                placeholder="Confirm Password"
                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className="register-form-button"
                loading={loading}
                block
                icon={<UserAddOutlined />}
                style={{ height: '48px', fontSize: '16px' }}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </Form.Item>

            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <Text type="secondary">Already have an account? </Text>
              <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>Sign in</Link>
            </div>
          </Form>
        </div>
      </Col>
    </Row>
  );
};

export default Register;