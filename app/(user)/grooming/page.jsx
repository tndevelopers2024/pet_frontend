'use client';
import { useState, useEffect } from 'react';
import { Form, Select, Button, message, ConfigProvider, Popconfirm } from 'antd';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Option } = Select;

function petAvatar(pet) {
  if (pet?.image_url) return `${pet.image_url}`;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet?.name || 'pet')}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`;
}

const SERVICES = [
  { key: 'bath', label: 'Bath', sub: 'Deep cleanse & blow dry', icon: '', time: '60 min' },
  { key: 'haircut', label: 'Haircut', sub: 'Style, trim & finish', icon: '', time: '45 min' },
  { key: 'bath_haircut', label: 'Bath + Cut', sub: 'Full grooming session', icon: '', time: '90 min' },
];

const STATUS = {
  confirmed: { label: 'Confirmed', dot: '#22c55e', bg: '#f0fdf4', text: '#15803d' },
  requested: { label: 'Requested', dot: '#f59e0b', bg: '#fffbeb', text: '#b45309' },
  completed: { label: 'Completed', dot: '#94a3b8', bg: '#f8fafc', text: '#475569' },
  cancelled: { label: 'Cancelled', dot: '#f87171', bg: '#fef2f2', text: '#dc2626' },
};

const SERVICE_LABELS = { bath: 'Bath Only', haircut: 'Haircut Only', bath_haircut: 'Bath + Haircut' };

export default function GroomingPage() {
  const [pets, setPets] = useState([]);
  const [packages, setPackages] = useState([]);
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedService, setSelectedService] = useState('bath');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedPet, setSelectedPet] = useState(null);
  const [paymentMode, setPaymentMode] = useState('single');
  const [selectedPackage, setSelectedPackage] = useState(null);

  const loadPackages = () =>
    api.get('/api/packages').then(p => setPackages(p.filter(x => x.available_credits > 0))).catch(() => {});

  useEffect(() => {
    api.get('/api/pets').then(setPets).catch(() => {});
    loadPackages();
    api.get('/api/grooming').then(setBookings).catch(() => {});
    api.get('/api/slots?service_type=bath').then(setSlots).catch(() => {});
  }, []);

  function onServiceSelect(key) {
    setSelectedService(key);
    setSelectedSlot(null);
    api.get(`/api/slots?service_type=${key}`).then(setSlots).catch(() => {});
  }

  async function handleBook() {
    if (!selectedPet) return message.warning('Please select a pet');
    if (!selectedSlot) return message.warning('Please select a time slot');
    if (paymentMode === 'package' && !selectedPackage) return message.warning('Please select a package');
    setLoading(true);
    try {
      const booking = await api.post('/api/grooming', {
        pet_id: selectedPet,
        service_type: selectedService,
        slot_id: selectedSlot,
        payment_mode: paymentMode,
        ...(paymentMode === 'package' && { package_id: selectedPackage }),
      });
      setBookings(b => [booking, ...b]);
      message.success('Appointment booked!');
      setSelectedSlot(null);
      setSelectedPet(null);
      loadPackages();
    } catch (err) {
      message.error(err.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  }

  async function cancel(id) {
    try {
      await api.delete(`/api/grooming/${id}`);
      setBookings(b => b.map(x => x._id === id ? { ...x, status: 'cancelled' } : x));
      loadPackages();
      message.success('Appointment cancelled');
    } catch {
      message.error('Failed to cancel');
    }
  }

  const grouped = slots.reduce((acc, s) => {
    const d = dayjs(s.slot_date).format('ddd, MMM D');
    if (!acc[d]) acc[d] = [];
    acc[d].push(s);
    return acc;
  }, {});

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        .grm-page { font-family: 'DM Sans', sans-serif; }
        .grm-page h1, .grm-page .display { font-family: 'Cormorant Garamond', serif; }
        .svc-card { border: 1.5px solid #e5e7eb; border-radius: 16px; padding: 16px; cursor: pointer; transition: all 0.2s; background: white; }
        .svc-card:hover { border-color: #f59e0b; background: #fffbeb; }
        .svc-card.active { border-color: #f59e0b; background: #fffbeb; box-shadow: 0 0 0 3px #fef3c740; }
        .slot-btn { border: 1.5px solid #e5e7eb; border-radius: 10px; padding: 8px 14px; font-size: 13px; font-weight: 500; cursor: pointer; background: white; color: #374151; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
        .slot-btn:hover { border-color: #f59e0b; color: #d97706; }
        .slot-btn.active { background: #f59e0b; border-color: #f59e0b; color: white; }
        .appt-card { background: white; border-radius: 20px; padding: 20px 24px; border: 1px solid #f3f4f6; box-shadow: 0 2px 12px rgba(0,0,0,0.04); transition: box-shadow 0.2s; margin-bottom: 12px; }
        .appt-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        .status-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 100px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
        .book-btn { background: #f59e0b; border: none; border-radius: 14px; height: 52px; font-weight: 600; font-size: 15px; font-family: 'DM Sans', sans-serif; letter-spacing: 0.01em; box-shadow: 0 4px 16px rgba(245,158,11,0.3); transition: all 0.2s; }
        .book-btn:hover { background: #d97706 !important; box-shadow: 0 6px 20px rgba(245,158,11,0.4); transform: translateY(-1px); }
        .form-card { background: white; border-radius: 24px; padding: 28px; box-shadow: 0 2px 24px rgba(0,0,0,0.06); border: 1px solid #f3f4f6; }
        .pet-icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #fef3c7, #fde68a); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
        .section-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin-bottom: 10px; }
      `}</style>

      <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 12, fontFamily: 'DM Sans, sans-serif' } }}>
        <div className="grm-page pb-12" style={{ background: 'linear-gradient(160deg, #faf7f2 0%, #f5f0e8 100%)', minHeight: 'calc(100vh - 64px)', borderRadius: 24, padding: '32px' }}>

          {/* Header */}
          <div style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}></div>
              <div>
                <h1 className="display" style={{ margin: 0, fontSize: 38, fontWeight: 600, color: '#1c1917', lineHeight: 1 }}>Book Grooming</h1>
                <p style={{ margin: 0, color: '#78716c', fontSize: 14, marginTop: 4 }}>Professional styling & spa care for your pets</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 28, alignItems: 'start' }}>

            {/* Booking Form */}
            <div className="form-card">
              <p className="section-label">New Appointment</p>

              {/* Service Selection */}
              <div style={{ marginBottom: 22 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 10 }}>Select Service</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {SERVICES.map(s => (
                    <div key={s.key} className={`svc-card ${selectedService === s.key ? 'active' : ''}`} onClick={() => onServiceSelect(s.key)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 22 }}>{s.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 14, color: '#1c1917' }}>{s.label}</div>
                          <div style={{ fontSize: 12, color: '#9ca3af' }}>{s.sub} · {s.time}</div>
                        </div>
                        {selectedService === s.key && (
                          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pet */}
              <div style={{ marginBottom: 18 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>Pet</p>
                <Select
                  placeholder="Select your pet"
                  value={selectedPet}
                  onChange={setSelectedPet}
                  size="large"
                  style={{ width: '100%' }}
                >
                  {pets.map(p => <Option key={p._id} value={p._id}>{p.name}</Option>)}
                </Select>
              </div>

              {/* Slots */}
              <div style={{ marginBottom: 18 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>Available Slots</p>
                {Object.keys(grouped).length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af', fontSize: 13, background: '#fafafa', borderRadius: 12, border: '1.5px dashed #e5e7eb' }}>
                    No slots available for this service
                  </div>
                ) : (
                  Object.entries(grouped).map(([date, daySlots]) => (
                    <div key={date} style={{ marginBottom: 12 }}>
                      <p style={{ fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{date}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {daySlots.map(s => (
                          <button
                            key={s._id}
                            className={`slot-btn ${selectedSlot === s._id ? 'active' : ''}`}
                            onClick={() => setSelectedSlot(s._id)}
                          >
                            {s.slot_time}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Payment */}
              <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>Payment</p>
                <Select value={paymentMode} onChange={v => { setPaymentMode(v); setSelectedPackage(null); }} size="large" style={{ width: '100%' }}>
                  <Option value="single">Pay per session</Option>
                  <Option value="package">Use package credit</Option>
                </Select>
              </div>

              {paymentMode === 'package' && (
                <div style={{ marginBottom: 20 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8 }}>Select Package</p>
                  <Select placeholder="Choose an active package" value={selectedPackage} onChange={setSelectedPackage} size="large" style={{ width: '100%' }}>
                    {packages.map(p => <Option key={p._id} value={p._id}>{p.name} ({p.available_credits} credits)</Option>)}
                  </Select>
                </div>
              )}

              <button className="book-btn" style={{ width: '100%' }} onClick={handleBook} disabled={loading}>
                {loading ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>

            {/* Appointments */}
            <div>
              <p className="section-label" style={{ marginBottom: 16 }}>My Appointments</p>
              {bookings.filter(b => b.status !== 'cancelled').length === 0 ? (
                <div style={{ background: 'white', borderRadius: 20, padding: '60px 24px', textAlign: 'center', border: '1px solid #f3f4f6' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}></div>
                  <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>No appointments yet — book your pet's first session!</p>
                </div>
              ) : (
                bookings.filter(b => b.status !== 'cancelled').map(b => {
                  const st = STATUS[b.status] || STATUS.requested;
                  return (
                    <div key={b._id} className="appt-card">
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                          <img
                            src={petAvatar(b.pet_id)}
                            alt={b.pet_id?.name}
                            width={44}
                            height={44}
                            style={{ borderRadius: '50%', border: '2px solid #fde68a', flexShrink: 0, objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 16, color: '#1c1917', marginBottom: 4 }}>{b.pet_id?.name}</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                              <span style={{ fontSize: 13, color: '#78716c' }}>
                                {dayjs(b.slot_id?.slot_date).format('ddd, MMM D')} &nbsp;·&nbsp; {b.slot_id?.slot_time}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                              <span style={{ background: '#f3f4f6', borderRadius: 8, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {SERVICE_LABELS[b.service_type]}
                              </span>
                              <span style={{ background: '#eff6ff', borderRadius: 8, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {b.payment_mode === 'package' ? 'Package' : 'Single Session'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                          <span className="status-pill" style={{ background: st.bg, color: st.text }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
                            {st.label}
                          </span>
                          {(b.status === 'confirmed' || b.status === 'requested') && (
                            <Popconfirm title="Cancel this appointment?" onConfirm={() => cancel(b._id)} okText="Yes" cancelText="No">
                              <button style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                                Cancel
                              </button>
                            </Popconfirm>
                          )}
                        </div>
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
