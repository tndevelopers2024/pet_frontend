'use client';
import { useState, useEffect } from 'react';
import { Form, Input, InputNumber, message, ConfigProvider, Popconfirm, Switch } from 'antd';
import { api } from '@/lib/api';

const TIER_LABELS = ['B', 'S', 'G', 'P', 'E', 'A', 'X', 'D'];

export default function AdminPackagesPage() {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const fetchOptions = () =>
    api.get('/api/packages/admin/options').then(setOptions).catch(() => message.error('Failed to load packages'));

  useEffect(() => { fetchOptions(); }, []);

  async function onFinish(values) {
    setLoading(true);
    try {
      const newOption = await api.post('/api/packages/admin/options', values);
      setOptions(s => [...s, newOption]);
      message.success('Package created!');
      form.resetFields();
    } catch (err) {
      message.error(err.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/api/packages/admin/options/${id}`);
      setOptions(s => s.filter(o => o._id !== id));
      message.success('Package deleted');
    } catch {
      message.error('Delete failed');
    }
  }

  async function handleToggle(id) {
    try {
      const updated = await api.patch(`/api/packages/admin/options/${id}/toggle`);
      setOptions(s => s.map(o => o._id === id ? { ...o, isActive: updated.isActive } : o));
    } catch {
      message.error('Toggle failed');
    }
  }

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        .pkg-admin { font-family: 'DM Sans', sans-serif; }
        .pkg-form-card { background: white; border-radius: 20px; padding: 24px; box-shadow: 0 2px 20px rgba(0,0,0,0.06); border: 1px solid #f3f4f6; }
        .pkg-create-btn { width: 100%; height: 48px; background: #f59e0b; border: none; border-radius: 12px; color: white; font-weight: 600; font-size: 15px; font-family: 'DM Sans', sans-serif; cursor: pointer; box-shadow: 0 4px 14px rgba(245,158,11,0.3); transition: all 0.2s; }
        .pkg-create-btn:hover:not(:disabled) { background: #d97706; transform: translateY(-1px); }
        .pkg-create-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .pkg-card { background: white; border-radius: 18px; padding: 20px 22px; border: 1px solid #f3f4f6; box-shadow: 0 2px 10px rgba(0,0,0,0.04); transition: all 0.2s; display: flex; align-items: center; gap: 16px; margin-bottom: 10px; }
        .pkg-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        .pkg-card.inactive { opacity: 0.55; }
        .section-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 14px; }
        .credit-badge { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; border-radius: 8px; padding: 3px 10px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
        .del-btn { background: none; border: none; color: #fca5a5; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: color 0.15s; padding: 0; }
        .del-btn:hover { color: #dc2626; }
        .field-label { font-size: 13px; font-weight: 500; color: #374151; margin-bottom: 6px; display: block; }
        .field-label .req { color: #f59e0b; margin-right: 4px; }
      `}</style>

      <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 12, fontFamily: 'DM Sans, sans-serif' } }}>
        <div className="pkg-admin py-2">

          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white' }}>Pkg</div>
              <div>
                <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: '#1c1917' }}>Package Management</h2>
                <p style={{ margin: 0, color: '#78716c', fontSize: 13 }}>Create and manage grooming credit packages</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24, alignItems: 'start' }}>

            {/* Create Form */}
            <div className="pkg-form-card">
              <p className="section-label">Create New Package</p>

              <Form form={form} layout="vertical" onFinish={onFinish}>
                <Form.Item name="name" rules={[{ required: true, message: 'Name required' }]} style={{ marginBottom: 14 }}>
                  <div>
                    <span className="field-label"><span className="req">*</span>Package Name</span>
                    <Input placeholder="e.g. Gold Package" size="large" style={{ borderRadius: 10 }} />
                  </div>
                </Form.Item>

                <Form.Item name="description" style={{ marginBottom: 14 }}>
                  <div>
                    <span className="field-label">Description</span>
                    <Input.TextArea placeholder="e.g. 6 premium grooming sessions" rows={2} style={{ borderRadius: 10, resize: 'none' }} />
                  </div>
                </Form.Item>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <Form.Item name="price" rules={[{ required: true, message: 'Required' }]} style={{ margin: 0 }}>
                    <div>
                      <span className="field-label"><span className="req">*</span>Price (₹)</span>
                      <InputNumber min={1} size="large" style={{ width: '100%', borderRadius: 10 }} placeholder="2500" />
                    </div>
                  </Form.Item>
                  <Form.Item name="credits" rules={[{ required: true, message: 'Required' }]} style={{ margin: 0 }}>
                    <div>
                      <span className="field-label"><span className="req">*</span>Credits</span>
                      <InputNumber min={1} size="large" style={{ width: '100%', borderRadius: 10 }} placeholder="3" />
                    </div>
                  </Form.Item>
                </div>

                {/* Preview */}
                <div style={{ background: 'linear-gradient(135deg, #fffbeb, #fef3c7)', border: '1px solid #fde68a', borderRadius: 12, padding: '14px 16px', marginBottom: 18 }}>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Preview</p>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#1c1917' }}>
                    {form.getFieldValue('name') || 'Package Name'}
                  </p>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#78716c' }}>
                    {form.getFieldValue('credits') || '–'} credits · ₹{form.getFieldValue('price') || '–'}
                  </p>
                </div>

                <button type="submit" className="pkg-create-btn" disabled={loading}>
                  {loading ? 'Creating...' : '+ Create Package'}
                </button>
              </Form>
            </div>

            {/* Package List */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <p className="section-label" style={{ margin: 0 }}>All Packages ({options.length})</p>
                <span style={{ fontSize: 12, color: '#9ca3af' }}>Toggle to show/hide from customers</span>
              </div>

              {options.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 18, padding: '60px 24px', textAlign: 'center', border: '1px solid #f3f4f6' }}>
                    <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>No packages yet — create your first one!</p>
                </div>
              ) : (
                options.map((o, i) => (
                  <div key={o._id} className={`pkg-card ${!o.isActive ? 'inactive' : ''}`}>
                    {/* Icon */}
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: o.isActive ? 'linear-gradient(135deg, #fef3c7, #fde68a)' : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: o.isActive ? '#b45309' : '#9ca3af', flexShrink: 0 }}>
                      {TIER_LABELS[i % TIER_LABELS.length]}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{o.name}</span>
                        <span className="credit-badge">{o.credits} credits</span>
                        {!o.isActive && (
                          <span style={{ background: '#f3f4f6', color: '#9ca3af', borderRadius: 6, padding: '2px 8px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>Hidden</span>
                        )}
                      </div>
                      {o.description && (
                        <p style={{ margin: 0, fontSize: 12, color: '#9ca3af' }}>{o.description}</p>
                      )}
                    </div>

                    {/* Price */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 18, color: '#1c1917' }}>₹{o.price.toLocaleString()}</p>
                      <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>₹{Math.round(o.price / o.credits)} / session</p>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <Switch
                        checked={o.isActive}
                        onChange={() => handleToggle(o._id)}
                        size="small"
                      />
                      <Popconfirm
                        title="Delete this package?"
                        description="This cannot be undone."
                        onConfirm={() => handleDelete(o._id)}
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                        cancelText="Cancel"
                      >
                        <button className="del-btn">Delete</button>
                      </Popconfirm>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </ConfigProvider>
    </>
  );
}
