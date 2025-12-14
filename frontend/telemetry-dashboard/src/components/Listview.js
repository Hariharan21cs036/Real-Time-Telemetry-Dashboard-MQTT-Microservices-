import React, { useState } from 'react';
import { Table, Tag, Card, Input, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const { Search } = Input;

const Listview = ({ data }) => {
  const [searchText, setSearchText] = useState('');

  // Parameter ranges from requirements
  const paramRanges = {
    param1: { min: 86, safe: 90, max: 110, unit: 'V', name: 'Input Voltage' },
    param2: { min: 0.321, safe: 0.550, max: 1.00, unit: 'A', name: 'DC Input Current' },
    param3: { min: 300, safe: 450, max: 600, unit: 'mA', name: 'AC Input Current' },
    param4: { min: 150, safe: 200, max: 300, unit: 'mA', name: 'Indication Voltage' },
    param5: { min: 12, safe: 30, max: 45, unit: '°C', name: 'Temperature' }
  };

  // Determine status tag based on value
  const getStatusTag = (param, value) => {
    const range = paramRanges[param];
    if (value < range.min || value > range.max) {
      return <Tag color="red">Dangerous</Tag>;
    }
    if (value < range.safe) {
      return <Tag color="orange">Warning</Tag>;
    }
    return <Tag color="green">Normal</Tag>;
  };

  // Filter data based on search text
  const filteredData = data.filter(item => {
    if (!searchText) return true;
    const searchTextLower = searchText.toLowerCase();
    return (
      item.param1.toString().includes(searchTextLower) ||
      item.param2.toString().includes(searchTextLower) ||
      item.param3.toString().includes(searchTextLower) ||
      item.param4.toString().includes(searchTextLower) ||
      item.param5.toString().includes(searchTextLower) ||
      new Date(item.timestamp).toLocaleString().toLowerCase().includes(searchTextLower)
    );
  });

  const columns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (text) => new Date(text).toLocaleString(),
      sorter: (a, b) => new Date(a.timestamp) - new Date(b.timestamp),
      width: '20%',
    },
    {
      title: `${paramRanges.param1.name} (${paramRanges.param1.unit})`,
      dataIndex: 'param1',
      key: 'param1',
      render: (text, record) => (
        <span>
          {text.toFixed(2)} {getStatusTag('param1', text)}
        </span>
      ),
      sorter: (a, b) => a.param1 - b.param1,
    },
    {
      title: `${paramRanges.param2.name} (${paramRanges.param2.unit})`,
      dataIndex: 'param2',
      key: 'param2',
      render: (text, record) => (
        <span>
          {text.toFixed(3)} {getStatusTag('param2', text)}
        </span>
      ),
      sorter: (a, b) => a.param2 - b.param2,
    },
    {
      title: `${paramRanges.param3.name} (${paramRanges.param3.unit})`,
      dataIndex: 'param3',
      key: 'param3',
      render: (text, record) => (
        <span>
          {text.toFixed(2)} {getStatusTag('param3', text)}
        </span>
      ),
      sorter: (a, b) => a.param3 - b.param3,
    },
    {
      title: `${paramRanges.param4.name} (${paramRanges.param4.unit})`,
      dataIndex: 'param4',
      key: 'param4',
      render: (text, record) => (
        <span>
          {text.toFixed(2)} {getStatusTag('param4', text)}
        </span>
      ),
      sorter: (a, b) => a.param4 - b.param4,
    },
    {
      title: `${paramRanges.param5.name} (${paramRanges.param5.unit})`,
      dataIndex: 'param5',
      key: 'param5',
      render: (text, record) => (
        <span>
          {text.toFixed(2)} {getStatusTag('param5', text)}
        </span>
      ),
      sorter: (a, b) => a.param5 - b.param5,
    },
  ];

  return (
    <Card 
      style={{ 
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        border: 'none'
      }}
    >
      <div style={{ marginBottom: '24px' }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Telemetry Data History</h3>
          <p style={{ margin: 0, color: '#666' }}>View and search historical telemetry data</p>
          <Search
            placeholder="Search telemetry data..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={setSearchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ maxWidth: '400px', marginTop: '16px' }}
          />
        </Space>
      </div>
      
      <Table 
        dataSource={filteredData} 
        columns={columns} 
        rowKey={(record, index) => index}
        pagination={{ 
          pageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50', '100']
        }}
        scroll={{ x: 'max-content' }}
        style={{ marginTop: '16px' }}
      />
    </Card>
  );
};

export default Listview;