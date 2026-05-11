'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Typography, 
  Card, 
  Row, 
  Col, 
  Button, 
  List, 
  Avatar, 
  Calendar, 
  ConfigProvider, 
  Space,
  Statistic,
  Divider,
  Tag
} from 'antd';
import { 
  ClockCircleOutlined, 
  CalendarOutlined, 
  ArrowRightOutlined,
  PlusOutlined,
  HeartFilled,
  ScissorOutlined,
  FireOutlined
} from '@ant-design/icons';
import { api } from '@/lib/api';
import dayjs from 'dayjs';
import Link from 'next/link';

const { Title, Text } = Typography;

export default function UserDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({ pets: 0, appointments: 0, credits: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [me, pets, appointments, packages] = await Promise.all([
          api.get('/api/auth/me'),
          api.get('/api/pets'),
          api.get('/api/grooming'),
          api.get('/api/packages')
        ]);

        setUser(me);
        const totalCredits = packages.reduce((acc, curr) => acc + (curr.available_credits || 0), 0);
        
        setStats({
          pets: pets.length,
          appointments: appointments.filter(a => a.status === 'confirmed').length,
          credits: totalCredits
        });

        setRecentBookings(appointments.slice(0, 3));
      } catch (err) {
        console.error('Dashboard load error', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 24,
        },
      }}
    >
      <div className="space-y-8 pb-10">
        <header className="flex justify-between items-end">
          <div>
            <Title level={2} className="!mb-1">Welcome back, {user?.name}!</Title>
            <Text type="secondary">Manage your pets and bookings from your dashboard</Text>
          </div>
          <Button 
            type="primary" 
            size="large" 
            icon={<PlusOutlined />} 
            onClick={() => router.push('/main')}
            className="font-bold shadow-lg shadow-amber-100"
          >
            Quick Booking
          </Button>
        </header>

        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <Card className="shadow-sm border-gray-100 overflow-hidden" bodyStyle={{ padding: 0 }}>
              <div className="p-6 bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                <Statistic 
                  title={<span className="text-white/80 font-bold uppercase text-[10px] tracking-widest">My Pets</span>}
                  value={stats.pets}
                  prefix={<HeartFilled className="mr-2" />}
                  valueStyle={{ color: 'white', fontWeight: 900, fontSize: '36px' }}
                />
                <Link href="/pets" className="text-white/90 text-xs flex items-center gap-1 mt-4 hover:gap-2 transition-all font-bold">
                  Manage Pets <ArrowRightOutlined />
                </Link>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="shadow-sm border-gray-100 overflow-hidden" bodyStyle={{ padding: 0 }}>
              <div className="p-6 bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <Statistic 
                  title={<span className="text-white/80 font-bold uppercase text-[10px] tracking-widest">Active Appointments</span>}
                  value={stats.appointments}
                  prefix={<CalendarOutlined className="mr-2" />}
                  valueStyle={{ color: 'white', fontWeight: 900, fontSize: '36px' }}
                />
                <Link href="/grooming" className="text-white/90 text-xs flex items-center gap-1 mt-4 hover:gap-2 transition-all font-bold">
                  View Schedule <ArrowRightOutlined />
                </Link>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="shadow-sm border-gray-100 overflow-hidden" bodyStyle={{ padding: 0 }}>
              <div className="p-6 bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                <Statistic 
                  title={<span className="text-white/80 font-bold uppercase text-[10px] tracking-widest">Available Credits</span>}
                  value={stats.credits}
                  prefix={<FireOutlined className="mr-2" />}
                  valueStyle={{ color: 'white', fontWeight: 900, fontSize: '36px' }}
                />
                <Link href="/packages" className="text-white/90 text-xs flex items-center gap-1 mt-4 hover:gap-2 transition-all font-bold">
                  Buy More Credits <ArrowRightOutlined />
                </Link>
              </div>
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={16}>
            <Card 
              title={<Title level={4} className="!m-0">Recent Activity</Title>}
              className="shadow-sm border-gray-100 h-full"
              extra={<Link href="/grooming" className="text-amber-600 font-bold text-xs uppercase tracking-widest">See All</Link>}
            >
              <List
                itemLayout="horizontal"
                dataSource={recentBookings}
                renderItem={(b) => (
                  <List.Item className="px-0">
                    <List.Item.Meta
                      avatar={
                        <Avatar className="bg-gray-50 text-amber-500" icon={<ScissorOutlined />} />
                      }
                      title={<Text strong>{b.pet_id?.name} - {b.service_type}</Text>}
                      description={
                        <Space split={<Divider type="vertical" />} className="text-xs">
                          <span className="flex items-center gap-1 text-gray-500"><CalendarOutlined /> {dayjs(b.slot_id?.slot_date).format('MMM D')}</span>
                          <span className="flex items-center gap-1 text-gray-500"><ClockCircleOutlined /> {b.slot_id?.slot_time}</span>
                          <Tag color={b.status === 'confirmed' ? 'green' : 'gold'} className="!m-0 text-[9px] uppercase font-black rounded-full border-none px-2">{b.status}</Tag>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
                locale={{ emptyText: <div className="py-10 text-center text-gray-400">No recent activity</div> }}
              />
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card className="shadow-sm border-gray-100 h-full" bodyStyle={{ padding: '0 12px' }}>
              <Calendar fullscreen={false} className="custom-dashboard-calendar" />
            </Card>
          </Col>
        </Row>
      </div>
    </ConfigProvider>
  );
}
