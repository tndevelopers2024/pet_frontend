'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import dayjs from 'dayjs';


const STATUS_MAP = {
  requested: { label: 'Requested', bg: '#fffbeb', text: '#b45309', dot: '#f59e0b', border: '#fde68a' },
  approved:  { label: 'Approved',  bg: '#f0fdf4', text: '#15803d', dot: '#22c55e', border: '#bbf7d0' },
  active:    { label: 'Active',    bg: '#eff6ff', text: '#1d4ed8', dot: '#3b82f6', border: '#bfdbfe' },
  completed: { label: 'Completed', bg: '#f8fafc', text: '#475569', dot: '#94a3b8', border: '#e2e8f0' },
  rejected:  { label: 'Rejected',  bg: '#fef2f2', text: '#dc2626', dot: '#f87171', border: '#fecaca' },
};

const TRANSITIONS = {
  requested: [
    { action: 'approved', label: 'Approve', style: 'green' },
    { action: 'rejected', label: 'Reject', style: 'red' },
  ],
  approved: [
    { action: 'active', label: 'Mark Active', style: 'blue' },
    { action: 'rejected', label: 'Reject', style: 'red' },
  ],
  active: [
    { action: 'completed', label: 'Mark Completed', style: 'gray' },
  ],
  completed: [],
  rejected: [],
};

function petAvatar(pet) {
  if (pet?.image_url) return `${pet.image_url}`;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet?.name || 'Pet')}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`;
}

const BTN_STYLES = {
  green: { bg: '#f0fdf4', border: '#22c55e', text: '#15803d', hover: '#dcfce7' },
  red:   { bg: '#fef2f2', border: '#f87171', text: '#dc2626', hover: '#fee2e2' },
  blue:  { bg: '#eff6ff', border: '#3b82f6', text: '#1d4ed8', hover: '#dbeafe' },
  gray:  { bg: '#f8fafc', border: '#94a3b8', text: '#475569', hover: '#f1f5f9' },
};

export default function BoardingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('info');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get(`/api/admin/boarding/${id}`)
      .then(d => { setBooking(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  async function changeStatus(newStatus) {
    setUpdating(true);
    try {
      const updated = await api.put(`/api/admin/boarding/${id}/status`, { status: newStatus });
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

  const st = STATUS_MAP[booking.status] || STATUS_MAP.requested;
  const actions = TRANSITIONS[booking.status] || [];
  const nights = booking.total_days ?? dayjs(booking.end_date).diff(dayjs(booking.start_date), 'day');
  const pet = booking.pet_id || {};
  const owner = booking.user_id || {};

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=Cormorant+Garamond:wght@500;600;700&display=swap');
        .bd-page { font-family: 'DM Sans', sans-serif; }
        .bd-back { display: inline-flex; align-items: center; gap: 8px; background: white; border: 1.5px solid #e5e7eb; border-radius: 12px; padding: 8px 16px; font-size: 13px; font-weight: 600; color: #374151; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; margin-bottom: 24px; }
        .bd-back:hover { background: #f9fafb; border-color: #d1d5db; }
        .bd-tab { padding: 10px 20px; border: none; background: none; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; border-bottom: 2px solid transparent; color: #9ca3af; transition: all 0.15s; }
        .bd-tab.active { color: #f59e0b; border-bottom-color: #f59e0b; }
        .bd-tab:hover:not(.active) { color: #374151; }
        .bd-action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 20px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; border-width: 1.5px; border-style: solid; }
        .bd-action-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .info-row { display: flex; align-items: center; gap: 10px; padding: 14px 0; border-bottom: 1px solid #f3f4f6; }
        .info-row:last-child { border-bottom: none; }
        .info-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #9ca3af; width: 110px; flex-shrink: 0; }
        .info-value { font-size: 14px; font-weight: 600; color: #1c1917; }
        .timeline-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .status-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border-radius: 100px; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; border-width: 1px; border-style: solid; }
      `}</style>

      <div className="bd-page pb-12">
        <button className="bd-back" onClick={() => router.back()}>← Back</button>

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
                  <div className="info-row">
                    <span className="info-label">Age</span>
                    <span className="info-value">{pet.age} yr{pet.age !== 1 ? 's' : ''}</span>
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

            {/* Status */}
            <div style={{ background: 'white', borderRadius: 20, border: '1px solid #f3f4f6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', padding: '18px 20px' }}>
              <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Status</p>
              <span className="status-pill" style={{ background: st.bg, color: st.text, borderColor: st.border }}>
                <span className="timeline-dot" style={{ background: st.dot }} />
                {st.label}
              </span>

              {actions.length > 0 && (
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {actions.map(a => {
                    const s = BTN_STYLES[a.style];
                    return (
                      <button
                        key={a.action}
                        className="bd-action-btn"
                        disabled={updating}
                        onClick={() => changeStatus(a.action)}
                        style={{ background: s.bg, borderColor: s.border, color: s.text, width: '100%', justifyContent: 'center' }}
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
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Admin</p>
              <h1 style={{ margin: '4px 0 0', fontSize: 30, fontWeight: 800, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>Boarding Details</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>Request #{booking._id?.slice(-8).toUpperCase()}</p>
            </div>

            {/* Tabs */}
            <div style={{ background: 'white', borderRadius: 24, border: '1px solid #f3f4f6', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', borderBottom: '1px solid #f3f4f6', padding: '0 8px' }}>
                {['info', 'notes', 'timeline'].map(t => (
                  <button key={t} className={`bd-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              <div style={{ padding: '28px 32px' }}>
                {tab === 'info' && (
                  <>
                    {/* Dates visual */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 16, alignItems: 'center', marginBottom: 32, background: '#fafaf9', borderRadius: 16, padding: '24px 28px', border: '1px solid #f3f4f6' }}>
                      <div>
                        <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Check In</p>
                        <p style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>{dayjs(booking.start_date).format('MMM D')}</p>
                        <p style={{ margin: '2px 0 0', fontSize: 13, color: '#6b7280' }}>{dayjs(booking.start_date).format('YYYY, dddd')}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <div style={{ width: 32, height: 1, background: '#e5e7eb' }} />
                        <span style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 100, padding: '4px 12px', fontSize: 12, fontWeight: 700, color: '#b45309' }}>
                          {nights} night{nights !== 1 ? 's' : ''}
                        </span>
                        <div style={{ width: 32, height: 1, background: '#e5e7eb' }} />
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Check Out</p>
                        <p style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>{dayjs(booking.end_date).format('MMM D')}</p>
                        <p style={{ margin: '2px 0 0', fontSize: 13, color: '#6b7280' }}>{dayjs(booking.end_date).format('YYYY, dddd')}</p>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {[
                        { label: 'Service', value: 'Overnight Boarding' },
                        { label: 'Duration', value: `${nights} night${nights !== 1 ? 's' : ''}` },
                        { label: 'Request Date', value: dayjs(booking.createdAt).format('MMM D, YYYY') },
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
                    <p style={{ margin: '0 0 16px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Special Instructions</p>
                    {booking.notes ? (
                      <div style={{ background: '#fafaf9', border: '1px solid #e7e5e4', borderRadius: 14, padding: '20px 22px', fontSize: 14, color: '#44403c', lineHeight: 1.7, fontStyle: 'italic' }}>
                        "{booking.notes}"
                      </div>
                    ) : (
                      <div style={{ background: '#f9fafb', border: '1.5px dashed #e5e7eb', borderRadius: 14, padding: '40px 24px', textAlign: 'center' }}>
                        <p style={{ margin: 0, fontSize: 14, color: '#9ca3af' }}>No special notes provided</p>
                      </div>
                    )}
                  </div>
                )}

                {tab === 'timeline' && (
                  <div>
                    <p style={{ margin: '0 0 20px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Status Timeline</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                      {['requested', 'approved', 'active', 'completed'].map((s, i) => {
                        const statusOrder = ['requested', 'approved', 'active', 'completed', 'rejected'];
                        const currentIdx = statusOrder.indexOf(booking.status);
                        const stepIdx = statusOrder.indexOf(s);
                        const isRejected = booking.status === 'rejected';
                        const isDone = isRejected ? false : stepIdx <= currentIdx;
                        const isCurrent = booking.status === s;
                        const sm = STATUS_MAP[s];
                        return (
                          <div key={s} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                              <div style={{ width: 14, height: 14, borderRadius: '50%', background: isDone || isCurrent ? sm.dot : '#e5e7eb', border: isCurrent ? `3px solid ${sm.dot}` : '2px solid transparent', boxShadow: isCurrent ? `0 0 0 3px ${sm.bg}` : 'none', transition: 'all 0.2s', marginTop: 2 }} />
                              {i < 3 && <div style={{ width: 2, height: 32, background: isDone ? '#fde68a' : '#f3f4f6', marginTop: 3 }} />}
                            </div>
                            <div style={{ paddingBottom: i < 3 ? 20 : 0 }}>
                              <p style={{ margin: 0, fontSize: 14, fontWeight: isCurrent ? 700 : 600, color: isDone || isCurrent ? '#1c1917' : '#9ca3af' }}>{sm.label}</p>
                              {isCurrent && <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>Current status</p>}
                            </div>
                          </div>
                        );
                      })}
                      {booking.status === 'rejected' && (
                        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginTop: 8 }}>
                          <div style={{ width: 14, height: 14, borderRadius: '50%', background: STATUS_MAP.rejected.dot, marginTop: 2 }} />
                          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: STATUS_MAP.rejected.text }}>Rejected</p>
                        </div>
                      )}
                    </div>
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
