'use client';
import { useState, useEffect } from 'react';
import { 
  Typography, 
  Card, 
  Tabs, 
  Table, 
  Tag, 
  Button, 
  Space, 
  message, 
  ConfigProvider, 
  Tooltip,
  Badge,
  Avatar
} from 'antd';
import { 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  HomeOutlined, 
  ScissorOutlined,
  UserOutlined,
  CalendarOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const STATUS_MAP = {
  requested: { color: 'gold', label: 'Requested' },
  approved: { color: 'green', label: 'Approved' },
  active: { color: 'blue', label: 'Active' },
  completed: { color: 'default', label: 'Completed' },
  rejected: { color: 'error', label: 'Rejected' },
  confirmed: { color: 'success', label: 'Confirmed' },
  cancelled: { color: 'default', label: 'Cancelled' },
};

export default function AdminBookingsPage() {
  const [boarding, setBoarding] = useState([]);
  const [grooming, setGrooming] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const b = await api.get('/api/boarding/all');
      const g = await api.get('/api/grooming/all');
      setBoarding(b);
      setGrooming(g);
    } catch (err) {
      message.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  async function handleApprove(id) {
    try {
      const updated = await api.put(`/api/boarding/${id}/approve`);
      setBoarding(b => b.map(x => x._id === id ? { ...x, status: updated.status } : x));
      message.success('Boarding approved');
    } catch (err) {
      message.error('Approval failed');
    }
  }

  async function handleReject(id) {
    try {
      const updated = await api.put(`/api/boarding/${id}/reject`);
      setBoarding(b => b.map(x => x._id === id ? { ...x, status: updated.status } : x));
      message.success('Boarding rejected');
    } catch (err) {
      message.error('Rejection failed');
    }
  }

  const boardingColumns = [
    {
      title: 'Customer & Pet',
      key: 'customer',
      render: (_, record) => (
        <Space size="middle">
          <Avatar icon={<UserOutlined />} className="bg-amber-100 text-amber-600" />
          <div>
            <Text strong className="block">{record.user_id?.name || 'Unknown'}</Text>
            <Text type="secondary" className="text-xs">{record.user_id?.email}</Text>
          </div>
          <Tag color="orange" className="!m-0 rounded-full font-bold px-3">
            {record.pet_id?.name || 'Pet'}
          </Tag>
        </Space>
      ),
    },
    {
      title: 'Duration',
      key: 'duration',
      render: (_, record) => (
        <div>
          <Text className="block text-sm">
            <CalendarOutlined className="mr-2 text-gray-400" />
            {dayjs(record.start_date).format('MMM D')} → {dayjs(record.end_date).format('MMM D')}
          </Text>
          <Text type="secondary" className="text-[10px] font-bold uppercase">
            {record.total_days} Days
          </Text>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={STATUS_MAP[status].color} className="rounded-full px-4 font-bold uppercase text-[10px] tracking-widest border-none">
          {STATUS_MAP[status].label}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        record.status === 'requested' && (
          <Space>
            <Tooltip title="Approve">
              <Button 
                type="primary" 
                shape="circle" 
                icon={<CheckCircleOutlined />} 
                onClick={() => handleApprove(record._id)}
                className="bg-green-500 hover:!bg-green-600 border-none"
              />
            </Tooltip>
            <Tooltip title="Reject">
              <Button 
                type="primary" 
                danger 
                shape="circle" 
                icon={<CloseCircleOutlined />} 
                onClick={() => handleReject(record._id)}
              />
            </Tooltip>
          </Space>
        )
      ),
    },
  ];

  const groomingColumns = [
    {
      title: 'Customer & Pet',
      key: 'customer',
      render: (_, record) => (
        <Space size="middle">
          <Avatar icon={<UserOutlined />} className="bg-blue-100 text-blue-600" />
          <div>
            <Text strong className="block">{record.user_id?.name || 'Unknown'}</Text>
            <Text type="secondary" className="text-xs">{record.pet_id?.name}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Appointment',
      key: 'appointment',
      render: (_, record) => (
        <div>
          <Text className="block text-sm">
            <CalendarOutlined className="mr-2 text-gray-400" />
            {dayjs(record.slot_id?.slot_date).format('MMM D')}
          </Text>
          <Text type="secondary" className="text-xs">
            <ClockCircleOutlined className="mr-2 text-gray-400" />
            {record.slot_id?.slot_time}
          </Text>
        </div>
      ),
    },
    {
      title: 'Service',
      dataIndex: 'service_type',
      key: 'service_type',
      render: (service) => (
        <Tag color="purple" className="rounded-full px-3 font-bold uppercase text-[10px]">
          {service}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={STATUS_MAP[status].color} className="rounded-full px-4 font-bold uppercase text-[10px] tracking-widest border-none">
          {STATUS_MAP[status].label}
        </Tag>
      ),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 20,
        },
      }}
    >
      <div className="py-4">
        <Card className="shadow-2xl border-none bg-white rounded-[40px] overflow-hidden" bodyStyle={{ padding: 0 }}>
          <Tabs
            defaultActiveKey="1"
            size="large"
            className="admin-tabs"
            tabBarStyle={{ padding: '0 24px', marginBottom: 0, borderBottom: '1px solid #f3f4f6' }}
            items={[
              {
                label: <div className="flex items-center gap-2"><HomeOutlined /> Boarding</div>,
                key: '1',
                children: (
                  <Table 
                    columns={boardingColumns} 
                    dataSource={boarding} 
                    rowKey="_id" 
                    loading={loading}
                    className="custom-table"
                    pagination={{ pageSize: 8, className: 'px-8' }}
                  />
                )
              },
              {
                label: <div className="flex items-center gap-2"><ScissorOutlined /> Grooming</div>,
                key: '2',
                children: (
                  <Table 
                    columns={groomingColumns} 
                    dataSource={grooming} 
                    rowKey="_id" 
                    loading={loading}
                    className="custom-table"
                    pagination={{ pageSize: 8, className: 'px-8' }}
                  />
                )
              }
            ]}
          />
        </Card>
      </div>
    </ConfigProvider>
  );
}
