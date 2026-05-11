'use client';
import { useState, useEffect } from 'react';
import { Form, Select, DatePicker, Input, message, ConfigProvider } from 'antd';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

function petAvatar(pet) {
  if (pet?.image_url) return `${pet.image_url}`;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet?.name || 'pet')}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`;
}

const STATUS = {
  requested: { label: 'Requested', dot: '#f59e0b', bg: '#fffbeb', text: '#b45309' },
  approved:  { label: 'Approved',  dot: '#22c55e', bg: '#f0fdf4', text: '#15803d' },
  active:    { label: 'Active',    dot: '#3b82f6', bg: '#eff6ff', text: '#1d4ed8' },
  completed: { label: 'Completed', dot: '#94a3b8', bg: '#f8fafc', text: '#475569' },
  rejected:  { label: 'Rejected',  dot: '#f87171', bg: '#fef2f2', text: '#dc2626' },
};

export default function BoardingPage() {
  const [pets, setPets] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/api/pets').then(setPets).catch(() => {});
    api.get('/api/boarding').then(setBookings).catch(() => {});
  }, []);

  async function onFinish(values) {
    setLoading(true);
    try {
      const payload = {
        ...values,
        start_date: values.dates[0].format('YYYY-MM-DD'),
        end_date: values.dates[1].format('YYYY-MM-DD'),
      };
      delete payload.dates;
      const booking = await api.post('/api/boarding', payload);
      setBookings(b => [booking, ...b]);
      message.success('Boarding request submitted!');
      form.resetFields();
    } catch (err) {
      message.error(err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        .brd-page { font-family: 'DM Sans', sans-serif; }
        .brd-page h1 { font-family: 'Cormorant Garamond', serif; }
        .brd-form-card { background: white; border-radius: 24px; padding: 28px; box-shadow: 0 2px 24px rgba(0,0,0,0.06); border: 1px solid #f3f4f6; }
        .brd-book-btn { width: 100%; height: 52px; background: #f59e0b; border: none; border-radius: 14px; color: white; font-weight: 600; font-size: 15px; font-family: 'DM Sans', sans-serif; cursor: pointer; box-shadow: 0 4px 16px rgba(245,158,11,0.3); transition: all 0.2s; }
        .brd-book-btn:hover:not(:disabled) { background: #d97706; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(245,158,11,0.4); }
        .brd-book-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .brd-request-card { background: white; border-radius: 20px; padding: 22px 24px; border: 1px solid #f3f4f6; box-shadow: 0 2px 12px rgba(0,0,0,0.04); margin-bottom: 12px; transition: box-shadow 0.2s; }
        .brd-request-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        .status-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 100px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap; }
        .section-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 14px; }
        .info-chip { display: inline-flex; align-items: center; gap: 5px; background: #f9fafb; border: 1px solid #f3f4f6; border-radius: 8px; padding: 4px 10px; font-size: 12px; color: #6b7280; font-weight: 500; }
        .notes-box { background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 12px; padding: 12px 14px; font-size: 13px; color: #57534e; font-style: italic; margin-top: 12px; line-height: 1.5; }
        .ant-picker-range { border-radius: 12px !important; }
      `}</style>

      <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 12, fontFamily: 'DM Sans, sans-serif' } }}>
        <div className="brd-page pb-12" style={{ background: 'linear-gradient(160deg, #faf7f2 0%, #f5f0e8 100%)', minHeight: 'calc(100vh - 64px)', borderRadius: 24, padding: '32px' }}>

          {/* Header */}
          <div style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}></div>
              <div>
                <h1 style={{ margin: 0, fontSize: 38, fontWeight: 600, color: '#1c1917', lineHeight: 1 }}>Pet Boarding</h1>
                <p style={{ margin: 0, color: '#78716c', fontSize: 14, marginTop: 4 }}>Luxury overnight stays for your beloved pets</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 28, alignItems: 'start' }}>

            {/* Form */}
            <div className="brd-form-card">
              <p className="section-label">New Request</p>

              <Form form={form} layout="vertical" onFinish={onFinish} size="large">
                <Form.Item name="pet_id" label={<span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Pet</span>} rules={[{ required: true }]}>
                  <Select placeholder="Choose a pet" style={{ width: '100%' }}>
                    {pets.map(p => <Option key={p._id} value={p._id}>{p.name}</Option>)}
                  </Select>
                </Form.Item>

                <Form.Item name="dates" label={<span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Duration</span>} rules={[{ required: true }]}>
                  <RangePicker className="w-full" format="MMM D, YYYY" style={{ width: '100%', borderRadius: 12 }} />
                </Form.Item>

                <Form.Item name="notes" label={<span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Special Notes</span>}>
                  <Input.TextArea placeholder="Any medical needs, dietary requirements or preferences?" rows={3} style={{ borderRadius: 12, resize: 'none' }} />
                </Form.Item>

                {/* Info strip */}
                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '12px 14px', marginBottom: 20, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 16 }}>ℹ</span>
                  <p style={{ margin: 0, fontSize: 12, color: '#92400e', lineHeight: 1.5 }}>
                    Requests are reviewed within 24 hours. You'll be notified once approved.
                  </p>
                </div>

                <button type="submit" className="brd-book-btn" disabled={loading}>
                  {loading ? 'Submitting...' : 'Request Boarding'}
                </button>
              </Form>
            </div>

            {/* Requests */}
            <div>
              <p className="section-label">Recent Requests</p>
              {bookings.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 20, padding: '60px 24px', textAlign: 'center', border: '1px solid #f3f4f6' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}></div>
                  <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>No boarding requests yet — request your pet's first stay!</p>
                </div>
              ) : (
                bookings.map(b => {
                  const st = STATUS[b.status] || STATUS.requested;
                  const nights = b.total_days ?? dayjs(b.end_date).diff(dayjs(b.start_date), 'day');
                  return (
                    <div key={b._id} className="brd-request-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ display: 'flex', gap: 14 }}>
                          <img
                            src={petAvatar(b.pet_id)}
                            alt={b.pet_id?.name}
                            width={44}
                            height={44}
                            style={{ borderRadius: '50%', border: '2px solid #fde68a', flexShrink: 0, objectFit: 'cover' }}
                          />
                          <div>
                            <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#1c1917' }}>{b.pet_id?.name || 'Pet'}</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                              <span className="info-chip">
                                {dayjs(b.start_date).format('MMM D')} → {dayjs(b.end_date).format('MMM D')}
                              </span>
                              <span className="info-chip" style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#b45309', fontWeight: 600 }}>
                                {nights} night{nights !== 1 ? 's' : ''}
                              </span>
                            </div>
                            {b.notes && (
                              <div className="notes-box">"{b.notes}"</div>
                            )}
                          </div>
                        </div>
                        <span className="status-pill" style={{ background: st.bg, color: st.text }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
                          {st.label}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </ConfigProvider>
    </>
  );
}
