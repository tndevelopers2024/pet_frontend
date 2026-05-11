'use client';
import { useState, useEffect } from 'react';
import { 
  Typography, 
  Card, 
  Form, 
  Input, 
  Button, 
  Row, 
  Col, 
  Select, 
  TimePicker, 
  DatePicker, 
  Table, 
  Tag, 
  Progress, 
  message, 
  Popconfirm,
  ConfigProvider,
  InputNumber
} from 'antd';
import { 
  DeleteOutlined, 
  PlusOutlined, 
  ClockCircleOutlined, 
  CalendarOutlined,
  ScissorOutlined
} from '@ant-design/icons';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

export default function AdminSlotsPage() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const fetchSlots = () => {
    api.get('/api/slots').then(setSlots).catch(() => message.error('Failed to load slots'));
  };

  useEffect(() => { fetchSlots(); }, []);

  async function onFinish(values) {
    setLoading(true);
    try {
      const payload = {
        ...values,
        slot_date: values.slot_date.format('YYYY-MM-DD'),
        slot_time: values.slot_time.format('HH:mm'),
      };
      const slot = await api.post('/api/slots', payload);
      setSlots(s => [...s, slot]);
      message.success('Slot created successfully!');
      form.resetFields(['slot_date', 'slot_time']);
    } catch (err) {
      message.error(err.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  }

  async function deleteSlot(id) {
    try {
      await api.delete(`/api/slots/${id}`);
      setSlots(s => s.filter(x => x._id !== id));
      message.success('Slot deleted');
    } catch (err) {
      message.error('Delete failed');
    }
  }

  const columns = [
    {
      title: 'Date & Time',
      key: 'datetime',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text strong><CalendarOutlined className="mr-2" /> {dayjs(record.slot_date).format('MMM D, YYYY')}</Text>
          <Text type="secondary" className="text-xs"><ClockCircleOutlined className="mr-2" /> {record.slot_time}</Text>
        </Space>
      )
    },
    {
      title: 'Service',
      dataIndex: 'service_type',
      key: 'service_type',
      render: (service) => (
        <Tag color="purple" className="rounded-full px-3 font-bold uppercase text-[10px]">
          {service.replace('_', ' + ')}
        </Tag>
      )
    },
    {
      title: 'Booking Status',
      key: 'status',
      render: (_, record) => {
        const percent = Math.round((record.booked_count / record.capacity) * 100);
        return (
          <div className="w-48">
            <div className="flex justify-between mb-1">
              <Text className="text-[10px] font-bold uppercase text-gray-400">
                {record.booked_count} / {record.capacity} Booked
              </Text>
              <Text className="text-[10px] font-bold text-amber-600">{percent}%</Text>
            </div>
            <Progress 
              percent={percent} 
              showInfo={false} 
              strokeColor="#f59e0b" 
              trailColor="#f3f4f6"
              strokeWidth={6}
            />
          </div>
        );
      }
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Popconfirm
          title="Delete Slot"
          description="Are you sure you want to remove this availability?"
          onConfirm={() => deleteSlot(record._id)}
          okText="Yes"
          cancelText="No"
        >
          <Button danger type="text" icon={<DeleteOutlined />} />
        </Popconfirm>
      )
    }
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 16,
        },
      }}
    >
      <div className="space-y-8 pb-10">
        <header>
          <Title level={2} className="!mb-1">Manage Slots</Title>
          <Text type="secondary">Create and organize grooming service availability</Text>
        </header>

        <Row gutter={[32, 32]}>
          <Col xs={24} lg={8}>
            <Card 
              className="shadow-sm border-gray-100 sticky top-8"
              title={<div className="flex items-center gap-2"><PlusOutlined /> Create New Slot</div>}
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                size="large"
                initialValues={{ service_type: 'bath', capacity: 3 }}
              >
                <Form.Item name="slot_date" label="Date" rules={[{ required: true }]}>
                  <DatePicker className="w-full" />
                </Form.Item>
                <Form.Item name="slot_time" label="Time" rules={[{ required: true }]}>
                  <TimePicker className="w-full" format="HH:mm" />
                </Form.Item>
                <Form.Item name="service_type" label="Service Type" rules={[{ required: true }]}>
                  <Select>
                    <Option value="bath">Bath</Option>
                    <Option value="haircut">Haircut</Option>
                    <Option value="bath_haircut">Bath + Haircut</Option>
                  </Select>
                </Form.Item>
                <Form.Item name="capacity" label="Capacity" rules={[{ required: true }]}>
                  <InputNumber min={1} className="w-full" />
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} block className="h-12 font-bold shadow-lg shadow-amber-100 mt-2">
                  Create Availability
                </Button>
              </Form>
            </Card>
          </Col>

          <Col xs={24} lg={16}>
            <Card 
              className="shadow-sm border-gray-100 overflow-hidden"
              title={<div className="flex items-center gap-2"><ScissorOutlined /> Active Slots</div>}
              bodyStyle={{ padding: 0 }}
            >
              <Table 
                columns={columns} 
                dataSource={slots} 
                rowKey="_id" 
                pagination={{ pageSize: 10, className: 'px-8' }}
                className="custom-table"
              />
            </Card>
          </Col>
        </Row>
      </div>
    </ConfigProvider>
  );
}

// Add Space component import since it's used in columns
import { Space } from 'antd';
