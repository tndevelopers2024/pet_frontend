'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import dayjs from 'dayjs';


const STATUS_MAP = {
  confirmed: { label: 'Confirmed', bg: '#f0fdf4', text: '#15803d', dot: '#22c55e', border: '#bbf7d0' },
  completed: { label: 'Completed', bg: '#f8fafc', text: '#475569', dot: '#94a3b8', border: '#e2e8f0' },
  cancelled: { label: 'Cancelled', bg: '#fef2f2', text: '#dc2626', dot: '#f87171', border: '#fecaca' },
};

const SERVICE_LABELS = {
  bath: 'Bath',
  haircut: 'Haircut',
  bath_haircut: 'Bath + Haircut',
};

const SERVICE_COLOR = {
  bath: { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
  haircut: { bg: '#f5f3ff', border: '#ddd6fe', text: '#6d28d9' },
  bath_haircut: { bg: '#fdf4ff', border: '#e9d5ff', text: '#7e22ce' },
};

const TRANSITIONS = {
  confirmed: [
    { action: 'completed', label: 'Mark Completed', style: 'gray' },
    { action: 'cancelled', label: 'Cancel', style: 'red' },
  ],
  completed: [],
  cancelled: [],
};

const BTN_STYLES = {
  gray: { bg: '#f8fafc', border: '#94a3b8', text: '#475569' },
  red:  { bg: '#fef2f2', border: '#f87171', text: '#dc2626' },
};

function petAvatar(pet) {
  if (pet?.image_url) return `${pet.image_url}`;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet?.name || 'Pet')}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`;
}

export default function GroomingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('info');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get(`/api/admin/grooming/${id}`)
      .then(d => { setBooking(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  async function changeStatus(newStatus) {
    setUpdating(true);
    try {
      const updated = await api.put(`/api/admin/grooming/${id}/status`, { status: newStatus });
      setBooking(updated);
    } catch {
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 320, fontFamily: 'DM Sans, sans-serif', color: '#9ca3af', fontSize: 14 }}>
      Loading...
    </div>
  );
  if (!booking) return (
    <div style={{ padding: 32, fontFamily: 'DM Sans, sans-serif', color: '#9ca3af' }}>Booking not found.</div>
  );

  const st = STATUS_MAP[booking.status] || STATUS_MAP.confirmed;
  const actions = TRANSITIONS[booking.status] || [];
  const pet = booking.pet_id || {};
  const owner = booking.user_id || {};
  const slot = booking.slot_id || {};
  const svc = SERVICE_COLOR[booking.service_type] || SERVICE_COLOR.bath;

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=Cormorant+Garamond:wght@500;600;700&display=swap');
        .gd-page { font-family: 'DM Sans', sans-serif; }
        .gd-back { display: inline-flex; align-items: center; gap: 8px; background: white; border: 1.5px solid #e5e7eb; border-radius: 12px; padding: 8px 16px; font-size: 13px; font-weight: 600; color: #374151; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; margin-bottom: 24px; }
        .gd-back:hover { background: #f9fafb; border-color: #d1d5db; }
        .gd-tab { padding: 10px 20px; border: none; background: none; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; border-bottom: 2px solid transparent; color: #9ca3af; transition: all 0.15s; }
        .gd-tab.active { color: #f59e0b; border-bottom-color: #f59e0b; }
        .gd-tab:hover:not(.active) { color: #374151; }
        .gd-action-btn { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 20px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; border-width: 1.5px; border-style: solid; width: 100%; }
        .gd-action-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .info-chip { display: inline-flex; align-items: center; gap: 5px; border-radius: 10px; padding: 5px 12px; font-size: 12px; font-weight: 700; border-width: 1px; border-style: solid; }
        .status-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border-radius: 100px; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; border-width: 1px; border-style: solid; }
      `}</style>

      <div className="gd-page pb-12">
        <button className="gd-back" onClick={() => router.back()}>← Back</button>

        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24, alignItems: 'start' }}>

          {/* Left panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Pet card */}
            <div style={{ background: 'white', borderRadius: 24, border: '1px solid #f3f4f6', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', padding: '28px 20px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <img
                  src={petAvatar(pet)}
                  alt={pet.name}
                  width={80}
                  height={80}
                  style={{ borderRadius: '50%', border: '3px solid white', boxShadow: '0 4px 12px rgba(0,0,0,0.12)', objectFit: 'cover' }}
                />
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>{pet.name || 'Pet'}</p>
                  {pet.breed && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#b45309', fontWeight: 600 }}>{pet.breed}</p>}
                </div>
              </div>

              <div style={{ padding: '16px 20px' }}>
                {pet.age != null && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid #f3f4f6' }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Age</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#1c1917' }}>{pet.age} yr{pet.age !== 1 ? 's' : ''}</span>
                  </div>
                )}
                {pet.notes && (
                  <div style={{ marginTop: 12, background: '#fafaf9', border: '1px solid #e7e5e4', borderRadius: 10, padding: '10px 12px', fontSize: 12, color: '#57534e', fontStyle: 'italic', lineHeight: 1.5 }}>
                    "{pet.notes}"
                  </div>
                )}
              </div>
            </div>

            {/* Owner card */}
            <div style={{ background: 'white', borderRadius: 20, border: '1px solid #f3f4f6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', padding: '18px 20px' }}>
              <p style={{ margin: '0 0 14px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Owner</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(owner.name || owner.email || 'U')}&backgroundColor=e0e7ff&textColor=3730a3&fontSize=40&fontWeight=700`}
                  width={44}
                  height={44}
                  style={{ borderRadius: '50%', border: '2px solid #e0e7ff', flexShrink: 0 }}
                  alt={owner.name}
                />
                <div>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{owner.name || 'Customer'}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6b7280' }}>{owner.email}</p>
                </div>
              </div>
            </div>

            {/* Status + actions */}
            <div style={{ background: 'white', borderRadius: 20, border: '1px solid #f3f4f6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', padding: '18px 20px' }}>
              <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Status</p>
              <span className="status-pill" style={{ background: st.bg, color: st.text, borderColor: st.border }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
                {st.label}
              </span>

              {actions.length > 0 && (
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {actions.map(a => {
                    const s = BTN_STYLES[a.style];
                    return (
                      <button
                        key={a.action}
                        className="gd-action-btn"
                        disabled={updating}
                        onClick={() => changeStatus(a.action)}
                        style={{ background: s.bg, borderColor: s.border, color: s.text }}
                      >
                        {updating ? '...' : a.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right panel */}
          <div>
            <div style={{ marginBottom: 24 }}>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Admin</p>
              <h1 style={{ margin: '4px 0 0', fontSize: 30, fontWeight: 800, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>Grooming Details</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>Session #{booking._id?.slice(-8).toUpperCase()}</p>
            </div>

            <div style={{ background: 'white', borderRadius: 24, border: '1px solid #f3f4f6', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', borderBottom: '1px solid #f3f4f6', padding: '0 8px' }}>
                {['info', 'notes', 'package'].map(t => (
                  <button key={t} className={`gd-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              <div style={{ padding: '28px 32px' }}>
                {tab === 'info' && (
                  <>
                    {/* Session highlight */}
                    <div style={{ background: 'linear-gradient(135deg, #fffbeb, #fef3c7)', borderRadius: 16, padding: '24px 28px', border: '1px solid #fde68a', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 20 }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#92400e' }}>Appointment</p>
                        <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>
                          {slot.slot_date ? dayjs(slot.slot_date).format('MMM D, YYYY') : 'TBD'}
                        </p>
                        {slot.slot_time && (
                          <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 600, color: '#b45309' }}>{slot.slot_time}</p>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                        <span className="info-chip" style={{ background: svc.bg, borderColor: svc.border, color: svc.text }}>
                          {SERVICE_LABELS[booking.service_type] || booking.service_type}
                        </span>
                        <span className="info-chip" style={{ background: '#f9fafb', borderColor: '#e5e7eb', color: '#374151' }}>
                          {booking.payment_mode === 'package' ? 'Package' : 'Single Session'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {[
                        { label: 'Service', value: SERVICE_LABELS[booking.service_type] || booking.service_type },
                        { label: 'Payment', value: booking.payment_mode === 'package' ? 'Package' : 'Single' },
                        { label: 'Slot Date', value: slot.slot_date ? dayjs(slot.slot_date).format('MMM D, YYYY') : 'N/A' },
                        { label: 'Slot Time', value: slot.slot_time || 'N/A' },
                        { label: 'Booked', value: dayjs(booking.createdAt).format('MMM D, YYYY') },
                        { label: 'Pet', value: pet.name || 'N/A' },
                      ].map(item => (
                        <div key={item.label} style={{ background: '#f9fafb', borderRadius: 14, padding: '16px 18px', border: '1px solid #f3f4f6' }}>
                          <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#9ca3af' }}>{item.label}</p>
                          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1c1917' }}>{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {tab === 'notes' && (
                  <div>
                    <p style={{ margin: '0 0 16px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Session Notes</p>
                    <div style={{ background: '#f9fafb', border: '1.5px dashed #e5e7eb', borderRadius: 14, padding: '40px 24px', textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: 14, color: '#9ca3af' }}>No notes for this grooming session</p>
                    </div>
                  </div>
                )}

                {tab === 'package' && (
                  <div>
                    <p style={{ margin: '0 0 16px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Package Info</p>
                    {booking.payment_mode === 'package' && booking.package_id ? (
                      <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 16, padding: '24px 28px' }}>
                        <p style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 800, color: '#4c1d95', fontFamily: 'Cormorant Garamond, serif' }}>{booking.package_id.name}</p>
                        <p style={{ margin: '0 0 16px', fontSize: 13, color: '#6d28d9' }}>{booking.package_id.sessions_total} sessions total</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                          <div style={{ background: 'white', borderRadius: 12, padding: '14px 16px' }}>
                            <p style={{ margin: '0 0 2px', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total Sessions</p>
                            <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1c1917' }}>{booking.package_id.sessions_total}</p>
                          </div>
                          <div style={{ background: 'white', borderRadius: 12, padding: '14px 16px' }}>
                            <p style={{ margin: '0 0 2px', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Price</p>
                            <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1c1917' }}>
                              {booking.package_id.price ? `₹${booking.package_id.price}` : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div style={{ background: '#f9fafb', border: '1.5px dashed #e5e7eb', borderRadius: 14, padding: '40px 24px', textAlign: 'center' }}>
                        <p style={{ margin: 0, fontSize: 14, color: '#9ca3af' }}>Single session — no package applied</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
