import React from 'react';
import { Row, Col, Card, Statistic, Typography, Spin, Skeleton } from 'antd';
import { CheckCircleOutlined, WarningOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Gridview = ({ data, loading }) => {
  if (loading) {
    return (
      <div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <Skeleton paragraph={{ rows: 1 }} active style={{ width: '200px' }} />
          <Skeleton paragraph={{ rows: 1 }} active style={{ width: '150px' }} />
        </div>
        
        <Row gutter={[24, 24]}>
          {[1, 2, 3, 4, 5].map((item) => (
            <Col xs={24} sm={12} md={12} lg={8} key={item}>
              <Card>
                <Skeleton paragraph={{ rows: 3 }} active />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ textAlign: 'center', padding: '48px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Waiting for telemetry data...</div>
      </div>
    );
  }

  // Parameter ranges from requirements
  const paramRanges = {
    param1: { min: 86, safe: 90, max: 110, unit: 'V', name: 'Input Voltage' },      // Input Voltage
    param2: { min: 0.321, safe: 0.550, max: 1.00, unit: 'A', name: 'DC Input Current' }, // DC Input Current
    param3: { min: 300, safe: 450, max: 600, unit: 'mA', name: 'AC Input Current' },    // AC Input Current
    param4: { min: 150, safe: 200, max: 300, unit: 'mA', name: 'Indication Voltage' },    // Indication Voltage
    param5: { min: 12, safe: 30, max: 45, unit: '°C', name: 'Temperature' }        // Temperature
  };

  // Determine if value is in safe range
  const isSafe = (param, value) => {
    const range = paramRanges[param];
    return value >= range.safe && value <= range.max;
  };

  // Get status color based on value
  const getStatusColor = (param, value) => {
    const range = paramRanges[param];
    if (value < range.min || value > range.max) return '#ff4d4f'; // Red - Dangerous
    if (!isSafe(param, value)) return '#faad14'; // Orange - Warning
    return '#52c41a'; // Green - Safe
  };

  // Get status icon based on value
  const getStatusIcon = (param, value) => {
    const range = paramRanges[param];
    if (value < range.min || value > range.max) {
      return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />;
    }
    if (!isSafe(param, value)) {
      return <WarningOutlined style={{ color: '#faad14' }} />;
    }
    return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
  };

  // Get status text based on value
  const getStatusText = (param, value) => {
    const range = paramRanges[param];
    if (value < range.min || value > range.max) return 'Dangerous';
    if (!isSafe(param, value)) return 'Warning';
    return 'Normal';
  };

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <Title level={4} style={{ margin: 0 }}>Real-time Telemetry Data</Title>
        <Text type="secondary">
          Last updated: {new Date(data.timestamp).toLocaleString()}
        </Text>
      </div>
      
      <Row gutter={[24, 24]}>
        {Object.keys(paramRanges).map((param) => (
          <Col xs={24} sm={12} md={12} lg={8} key={param}>
            <Card 
              className="statistic-card"
              style={{ 
                borderRadius: '12px',
                borderLeft: `4px solid ${getStatusColor(param, data[param])}`,
                height: '100%'
              }}
              hoverable
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <Text strong style={{ fontSize: '16px', color: '#333' }}>
                    {paramRanges[param].name}
                  </Text>
                  <br />
                  <Text type="secondary">{paramRanges[param].unit}</Text>
                </div>
                <div>
                  {getStatusIcon(param, data[param])}
                </div>
              </div>
              
              <div style={{ marginTop: '16px' }}>
                <Statistic
                  value={data[param]}
                  precision={param === 'param2' ? 3 : 2}
                  valueStyle={{ 
                    color: getStatusColor(param, data[param]),
                    fontSize: '24px',
                    fontWeight: '600'
                  }}
                />
              </div>
              
              <div style={{ marginTop: '8px' }}>
                <Text 
                  style={{ 
                    color: getStatusColor(param, data[param]),
                    fontWeight: '500'
                  }}
                >
                  {getStatusText(param, data[param])}
                </Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      
      <Row style={{ marginTop: '24px' }}>
        <Col span={24}>
          <Card 
            style={{ 
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text style={{ color: 'white', fontSize: '16px', fontWeight: '500' }}>
                  System Status
                </Text>
                <br />
                <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>
                  All systems operational
                </Text>
              </div>
              <CheckCircleOutlined style={{ fontSize: '32px', color: 'white' }} />
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Gridview;