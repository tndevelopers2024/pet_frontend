'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Typography, Card, Table, Tag, Space, message, ConfigProvider, Avatar
} from 'antd';
import { UserOutlined, CalendarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const STATUS_MAP = {
  requested: { color: 'warning', label: 'Requested' },
  confirmed: { color: 'success', label: 'Confirmed' },
  completed: { color: 'default', label: 'Completed' },
  cancelled: { color: 'error',   label: 'Cancelled'  },
};
const SERVICE_LABELS = { bath: 'Bath', haircut: 'Haircut', bath_haircut: 'Bath + Haircut' };

const STATUS_OPTIONS  = ['all', 'requested', 'confirmed', 'completed', 'cancelled'];
const SERVICE_OPTIONS = ['all', 'bath', 'haircut', 'bath_haircut'];
const SORT_OPTIONS = [
  { value: 'newest',   label: 'Newest First'       },
  { value: 'oldest',   label: 'Oldest First'       },
  { value: 'appt_asc', label: 'Appointment (Soon)' },
  { value: 'appt_desc',label: 'Appointment (Late)' },
];

export default function AdminGroomingPage() {
  const router = useRouter();
  const [grooming, setGrooming] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setLoading(true);
    api.get('/api/grooming/all')
      .then(g => setGrooming(g))
      .catch(() => message.error('Failed to fetch grooming bookings'))
      .finally(() => setLoading(false));
  }, []);

  const displayed = grooming
    .filter(g => {
      if (statusFilter !== 'all' && g.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && g.service_type !== serviceFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!g.user_id?.name?.toLowerCase().includes(q) && !g.pet_id?.name?.toLowerCase().includes(q) && !g.user_id?.email?.toLowerCase().includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest')    return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest')    return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'appt_asc')  return new Date(a.slot_id?.slot_date || 0) - new Date(b.slot_id?.slot_date || 0);
      if (sortBy === 'appt_desc') return new Date(b.slot_id?.slot_date || 0) - new Date(a.slot_id?.slot_date || 0);
      return 0;
    });

  const columns = [
    {
      title: 'Customer & Pet',
      key: 'customer',
      render: (_, record) => (
        <Space size="middle">
          <Avatar icon={<UserOutlined />} style={{ background: '#e0e7ff', color: '#3730a3' }} />
          <div>
            <Text strong style={{ display: 'block' }}>{record.user_id?.name || 'Unknown'}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{record.pet_id?.name}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Appointment',
      key: 'appointment',
      render: (_, record) => (
        <div>
          <Text style={{ display: 'block', fontSize: 13 }}>
            <CalendarOutlined style={{ marginRight: 6, color: '#9ca3af' }} />
            {record.slot_id?.slot_date ? dayjs(record.slot_id.slot_date).format('MMM D, YYYY') : '—'}
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            <ClockCircleOutlined style={{ marginRight: 6, color: '#9ca3af' }} />
            {record.slot_id?.slot_time || '—'}
          </Text>
        </div>
      ),
    },
    {
      title: 'Service',
      dataIndex: 'service_type',
      key: 'service_type',
      render: service => (
        <Tag color={service ? 'purple' : 'orange'} style={{ borderRadius: 100, padding: '2px 10px', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', border: 'none' }}>
          {SERVICE_LABELS[service] || 'Pending Selection'}
        </Tag>
      ),
    },
    {
      title: 'Payment',
      dataIndex: 'payment_mode',
      key: 'payment_mode',
      render: mode => (
        <Text style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>
          {mode === 'package' ? 'Package' : 'Single'}
        </Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: status => (
        <Tag color={STATUS_MAP[status]?.color} style={{ borderRadius: 100, padding: '2px 12px', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', border: 'none' }}>
          {STATUS_MAP[status]?.label ?? status}
        </Tag>
      ),
    },
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 20 } }}>
      <style suppressHydrationWarning>{`
        .filter-pill { padding: 5px 14px; border-radius: 100px; border: 1.5px solid #e5e7eb; background: white; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.15s; color: #6b7280; white-space: nowrap; }
        .filter-pill.active { background: #f59e0b; border-color: #f59e0b; color: white; }
        .filter-pill.svc.active { background: #7c3aed; border-color: #7c3aed; color: white; }
        .filter-pill:hover:not(.active) { border-color: #f59e0b; color: #b45309; }
        .sort-select { height: 36px; padding: 0 12px; border: 1.5px solid #e5e7eb; border-radius: 10px; font-size: 13px; font-weight: 600; color: #374151; background: white; cursor: pointer; outline: none; }
        .sort-select:focus { border-color: #f59e0b; }
        .search-box { height: 36px; padding: 0 12px; border: 1.5px solid #e5e7eb; border-radius: 10px; font-size: 13px; width: 200px; outline: none; }
        .search-box:focus { border-color: #f59e0b; }
        .divider { width: 1px; height: 28px; background: #f3f4f6; flex-shrink: 0; }
        .results-count { font-size: 12px; color: #9ca3af; font-weight: 600; }
      `}</style>
      <div style={{ paddingTop: 16, paddingBottom: 48 }}>
        <Title level={3} style={{ margin: '0 0 4px' }}>Grooming Bookings</Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: 20 }}>Manage all pet grooming appointments</Text>

        {/* Filter bar */}
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f3f4f6', padding: '14px 18px', marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
          <input className="search-box" placeholder="Search customer or pet..." value={search} onChange={e => setSearch(e.target.value)} />
          <div className="divider" />

          {/* Status */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em', marginRight: 2 }}>Status</span>
            {STATUS_OPTIONS.map(s => (
              <button key={s} className={`filter-pill ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
                {s === 'all' ? 'All' : STATUS_MAP[s]?.label}
              </button>
            ))}
          </div>
          <div className="divider" />

          {/* Service */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em', marginRight: 2 }}>Service</span>
            {SERVICE_OPTIONS.map(s => (
              <button key={s} className={`filter-pill svc ${serviceFilter === s ? 'active' : ''}`} onClick={() => setServiceFilter(s)}>
                {s === 'all' ? 'All' : SERVICE_LABELS[s]}
              </button>
            ))}
          </div>
          <div className="divider" />

          <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          <span className="results-count">{displayed.length} result{displayed.length !== 1 ? 's' : ''}</span>
        </div>

        <Card style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: 'none', borderRadius: 20, overflow: 'hidden' }} bodyStyle={{ padding: 0 }}>
          <Table
            columns={columns}
            dataSource={displayed}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 10, style: { padding: '12px 20px' } }}
            onRow={record => ({ onClick: () => router.push(`/admin/grooming/${record._id}`), style: { cursor: 'pointer' } })}
          />
        </Card>
      </div>
    </ConfigProvider>
  );
}
