'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Typography, Card, Table, Tag, Button, Space, message,
  ConfigProvider, Tooltip, Avatar
} from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, UserOutlined, CalendarOutlined } from '@ant-design/icons';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const STATUS_MAP = {
  requested: { color: 'gold',    label: 'Requested' },
  approved:  { color: 'green',   label: 'Approved'  },
  active:    { color: 'blue',    label: 'Active'    },
  completed: { color: 'default', label: 'Completed' },
  rejected:  { color: 'error',   label: 'Rejected'  },
};

const STATUS_OPTIONS = ['all', 'requested', 'approved', 'active', 'completed', 'rejected'];
const SORT_OPTIONS = [
  { value: 'newest',   label: 'Newest First'   },
  { value: 'oldest',   label: 'Oldest First'   },
  { value: 'longest',  label: 'Longest Stay'   },
  { value: 'shortest', label: 'Shortest Stay'  },
  { value: 'checkin',  label: 'Check-in Date'  },
];

export default function AdminBoardingPage() {
  const router = useRouter();
  const [boarding, setBoarding] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setLoading(true);
    api.get('/api/boarding/all')
      .then(b => setBoarding(b))
      .catch(() => message.error('Failed to fetch boarding bookings'))
      .finally(() => setLoading(false));
  }, []);

  async function handleApprove(id) {
    try {
      const updated = await api.put(`/api/boarding/${id}/approve`);
      setBoarding(b => b.map(x => x._id === id ? { ...x, status: updated.status } : x));
      message.success('Boarding approved');
    } catch { message.error('Approval failed'); }
  }

  async function handleReject(id) {
    try {
      const updated = await api.put(`/api/boarding/${id}/reject`);
      setBoarding(b => b.map(x => x._id === id ? { ...x, status: updated.status } : x));
      message.success('Boarding rejected');
    } catch { message.error('Rejection failed'); }
  }

  const displayed = boarding
    .filter(b => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!b.user_id?.name?.toLowerCase().includes(q) && !b.pet_id?.name?.toLowerCase().includes(q) && !b.user_id?.email?.toLowerCase().includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest')   return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest')   return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'longest')  return (b.total_days || 0) - (a.total_days || 0);
      if (sortBy === 'shortest') return (a.total_days || 0) - (b.total_days || 0);
      if (sortBy === 'checkin')  return new Date(a.start_date) - new Date(b.start_date);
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
            <Text type="secondary" style={{ fontSize: 12 }}>{record.user_id?.email}</Text>
          </div>
          <Tag color="orange" style={{ margin: 0, borderRadius: 100, fontWeight: 700, padding: '1px 10px' }}>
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
          <Text style={{ display: 'block', fontSize: 13 }}>
            <CalendarOutlined style={{ marginRight: 6, color: '#9ca3af' }} />
            {dayjs(record.start_date).format('MMM D')} → {dayjs(record.end_date).format('MMM D')}
          </Text>
          <Text type="secondary" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>
            {record.total_days} Days
          </Text>
        </div>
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
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => record.status === 'requested' && (
        <Space onClick={e => e.stopPropagation()}>
          <Tooltip title="Approve">
            <Button type="primary" shape="circle" icon={<CheckCircleOutlined />}
              onClick={() => handleApprove(record._id)} style={{ background: '#22c55e', borderColor: '#22c55e' }} />
          </Tooltip>
          <Tooltip title="Reject">
            <Button type="primary" danger shape="circle" icon={<CloseCircleOutlined />}
              onClick={() => handleReject(record._id)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 20 } }}>
      <style suppressHydrationWarning>{`
        .filter-pill { padding: 5px 14px; border-radius: 100px; border: 1.5px solid #e5e7eb; background: white; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.15s; color: #6b7280; white-space: nowrap; }
        .filter-pill.active { background: #f59e0b; border-color: #f59e0b; color: white; }
        .filter-pill:hover:not(.active) { border-color: #f59e0b; color: #b45309; }
        .sort-select { height: 36px; padding: 0 12px; border: 1.5px solid #e5e7eb; border-radius: 10px; font-size: 13px; font-weight: 600; color: #374151; background: white; cursor: pointer; outline: none; }
        .sort-select:focus { border-color: #f59e0b; }
        .search-box { height: 36px; padding: 0 12px; border: 1.5px solid #e5e7eb; border-radius: 10px; font-size: 13px; width: 220px; outline: none; }
        .search-box:focus { border-color: #f59e0b; }
        .results-count { font-size: 12px; color: #9ca3af; font-weight: 600; }
      `}</style>
      <div style={{ paddingTop: 16, paddingBottom: 48 }}>
        <Title level={3} style={{ margin: '0 0 4px' }}>Boarding Bookings</Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: 20 }}>Manage all pet boarding requests</Text>

        {/* Filter bar */}
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f3f4f6', padding: '14px 18px', marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
          {/* Search */}
          <input className="search-box" placeholder="Search customer or pet..." value={search} onChange={e => setSearch(e.target.value)} />

          <div style={{ width: 1, height: 28, background: '#f3f4f6' }} />

          {/* Status pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUS_OPTIONS.map(s => (
              <button key={s} className={`filter-pill ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
                {s === 'all' ? 'All' : STATUS_MAP[s]?.label}
              </button>
            ))}
          </div>

          <div style={{ width: 1, height: 28, background: '#f3f4f6' }} />

          {/* Sort */}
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
            onRow={record => ({ onClick: () => router.push(`/admin/boarding/${record._id}`), style: { cursor: 'pointer' } })}
          />
        </Card>
      </div>
    </ConfigProvider>
  );
}
