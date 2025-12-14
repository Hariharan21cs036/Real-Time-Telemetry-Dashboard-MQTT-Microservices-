import React from 'react';
import { Skeleton, Row, Col, Card } from 'antd';

const SkeletonLoader = () => {
  return (
    <div>
      {/* Header skeleton */}
      <Skeleton paragraph={{ rows: 1 }} active style={{ marginBottom: '24px' }} />
      
      {/* Grid view skeleton */}
      <Row gutter={[24, 24]}>
        {[1, 2, 3, 4, 5].map((item) => (
          <Col xs={24} sm={12} md={12} lg={8} key={item}>
            <Card>
              <Skeleton paragraph={{ rows: 3 }} active />
            </Card>
          </Col>
        ))}
      </Row>
      
      {/* Chart skeleton */}
      <Card style={{ marginTop: '24px' }}>
        <Skeleton paragraph={{ rows: 5 }} active />
      </Card>
    </div>
  );
};

export default SkeletonLoader;