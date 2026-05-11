'use client';
import { useState, useEffect } from 'react';
import { 
  Typography, 
  Card, 
  Button, 
  Row, 
  Col, 
  message, 
  ConfigProvider, 
  Divider,
  Progress,
  Space
} from 'antd';
import { 
  RocketOutlined, 
  TrophyOutlined, 
  CrownOutlined, 
  CheckCircleFilled,
  WalletOutlined
} from '@ant-design/icons';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

const ICON_MAP = {
  'Silver': <RocketOutlined />,
  'Gold': <TrophyOutlined />,
  'Platinum': <CrownOutlined />,
};

export default function PackagesPage() {
  const [options, setOptions] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { 
    api.get('/api/packages/options').then(setOptions).catch(() => {});
    api.get('/api/packages').then(setPackages).catch(() => {}); 
  }, []);

  async function purchase(optionId) {
    setLoading(true);
    try {
      const pkg = await api.post('/api/packages/purchase', { packageOptionId: optionId });
      setPackages(p => [pkg, ...p]);
      message.success('Package purchased successfully!');
    } catch (err) {
      message.error(err.message || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 24,
        },
      }}
    >
      <div className="space-y-12 pb-16">
        <header>
          <Title level={2} className="!mb-1">Grooming Packages</Title>
          <Text type="secondary">Pre-purchase credits for better value on grooming services</Text>
        </header>

        <section>
          <Title level={4} className="!mb-8 !text-gray-400 !font-black uppercase tracking-widest text-xs">
            Available Offers
          </Title>
          <Row gutter={[24, 24]}>
            {options.map(opt => (
              <Col xs={24} md={8} key={opt._id}>
                <Card 
                  hoverable 
                  className="h-full border-gray-100 shadow-sm transition-all hover:shadow-2xl hover:-translate-y-2 group"
                  bodyStyle={{ padding: '40px 32px' }}
                >
                  <div className="text-amber-500 text-3xl mb-4 group-hover:scale-110 transition-transform">
                    {ICON_MAP[opt.name.split(' ')[0]] || <RocketOutlined />}
                  </div>
                  <Text strong className="text-amber-600 text-[10px] uppercase tracking-[0.2em] block mb-2">
                    {opt.credits} CREDITS
                  </Text>
                  <Title level={3} className="!m-0 !font-black !tracking-tighter !text-gray-900">{opt.name}</Title>
                  <Paragraph className="text-gray-400 text-sm mt-4 min-h-[40px]">
                    {opt.description}
                  </Paragraph>
                  <Divider className="my-6" />
                  <div className="flex items-center justify-between">
                    <div>
                      <Text type="secondary" className="text-[10px] block font-bold uppercase">Price</Text>
                      <Text className="text-3xl font-black text-gray-900">₹{opt.price}</Text>
                    </div>
                    <Button 
                      type="primary" 
                      size="large" 
                      loading={loading} 
                      onClick={() => purchase(opt._id)}
                      className="!rounded-2xl font-bold h-12 shadow-lg shadow-amber-100"
                    >
                      Buy Now
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </section>

        <section>
          <Title level={4} className="!mb-8 !text-gray-400 !font-black uppercase tracking-widest text-xs">
            My Active Packages
          </Title>
          <Row gutter={[16, 16]}>
            {packages.length === 0 ? (
              <Col span={24}>
                <Card className="py-12 border-dashed text-center">
                  <Text type="secondary">You don't have any active packages.</Text>
                </Card>
              </Col>
            ) : packages.map(pkg => (
              <Col xs={24} sm={12} key={pkg._id}>
                <Card className="shadow-sm border-gray-100 overflow-hidden" bodyStyle={{ padding: 0 }}>
                  <div className="flex">
                    <div className="w-2 bg-amber-500" />
                    <div className="flex-1 p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <Title level={5} className="!m-0">{pkg.name || 'Grooming Package'}</Title>
                          <Text type="secondary" className="text-[10px] font-bold uppercase tracking-tighter">
                            Purchased {dayjs(pkg.createdAt).format('MMM D, YYYY')}
                          </Text>
                        </div>
                        <CheckCircleFilled className="text-green-500 text-xl" />
                      </div>
                      
                      <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-600 shadow-sm">
                            <WalletOutlined />
                          </div>
                          <div>
                            <Text className="text-2xl font-black text-gray-900">{pkg.available_credits}</Text>
                            <Text type="secondary" className="text-[10px] block font-bold uppercase tracking-tight leading-none">Credits Left</Text>
                          </div>
                        </div>
                        <div className="w-24">
                           <Progress 
                            percent={Math.round((pkg.available_credits / 5) * 100)} 
                            showInfo={false} 
                            strokeColor="#f59e0b"
                            trailColor="#fff"
                            strokeWidth={8}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </section>
      </div>
    </ConfigProvider>
  );
}
