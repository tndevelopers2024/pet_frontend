'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const STATUS_BOARDING = {
  requested: { label: 'Requested', bg: '#fffbeb', text: '#b45309', dot: '#f59e0b' },
  approved:  { label: 'Approved',  bg: '#f0fdf4', text: '#15803d', dot: '#22c55e' },
  active:    { label: 'Active',    bg: '#eff6ff', text: '#1d4ed8', dot: '#3b82f6' },
  completed: { label: 'Completed', bg: '#f8fafc', text: '#475569', dot: '#94a3b8' },
  rejected:  { label: 'Rejected',  bg: '#fef2f2', text: '#dc2626', dot: '#f87171' },
};
const STATUS_GROOMING = {
  requested: { label: 'Requested', bg: '#fffbeb', text: '#b45309', dot: '#f59e0b' },
  confirmed: { label: 'Confirmed', bg: '#f0fdf4', text: '#15803d', dot: '#22c55e' },
  completed: { label: 'Completed', bg: '#f8fafc', text: '#475569', dot: '#94a3b8' },
  cancelled: { label: 'Cancelled', bg: '#fef2f2', text: '#dc2626', dot: '#f87171' },
};
const STATUS_TRAINING = {
  requested: { label: 'Requested', bg: '#fffbeb', text: '#b45309', dot: '#f59e0b' },
  confirmed: { label: 'Confirmed', bg: '#f0fdf4', text: '#15803d', dot: '#22c55e' },
  active:    { label: 'Active',    bg: '#eff6ff', text: '#1d4ed8', dot: '#3b82f6' },
  completed: { label: 'Completed', bg: '#f8fafc', text: '#475569', dot: '#94a3b8' },
  cancelled: { label: 'Cancelled', bg: '#fef2f2', text: '#dc2626', dot: '#f87171' },
};
const SERVICE_LABELS = { bath: 'Bath', haircut: 'Haircut', bath_haircut: 'Bath + Haircut' };

function BoolBadge({ val, trueLabel, falseLabel }) {
  if (val === null || val === undefined) return <span style={{ fontSize: 11, color: '#d1d5db' }}>—</span>;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: val ? '#f0fdf4' : '#fef2f2',
      color: val ? '#15803d' : '#dc2626',
      borderRadius: 100, padding: '2px 9px', fontSize: 11, fontWeight: 700,
    }}>
      {val ? '✓' : '✗'} {val ? trueLabel : falseLabel}
    </span>
  );
}

function PetDetailCard({ pet }) {
  const [open, setOpen] = useState(false);
  const hasVaccination = pet.vaccination && Object.values(pet.vaccination).some(v => v !== null && v !== undefined && v !== '');
  const hasMedical = pet.medical && Object.values(pet.medical).some(v => v !== null && v !== undefined && v !== '');
  const hasMeals = pet.meals && pet.meals.some(m => m.time || m.diet || m.quantity);
  const hasBehaviours = pet.behaviours && pet.behaviours.length > 0;

  return (
    <div style={{ background: 'white', borderRadius: 18, border: '1px solid #f3f4f6', boxShadow: '0 1px 8px rgba(0,0,0,0.05)', marginBottom: 12, overflow: 'hidden' }}>
      {/* Card header — always visible */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setOpen(o => !o)}
      >
        <img
          src={pet.image_url || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet.name)}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`}
          width={52} height={52}
          style={{ borderRadius: '50%', border: '2px solid #fde68a', objectFit: 'cover', flexShrink: 0 }}
          alt={pet.name}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: '#1c1917' }}>{pet.name}</p>
            {pet.breed && <span style={{ fontSize: 12, color: '#b45309', fontWeight: 600 }}>{pet.breed}</span>}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
            {pet.gender && <span style={{ fontSize: 11, background: '#f3f4f6', borderRadius: 8, padding: '2px 8px', color: '#374151', fontWeight: 600 }}>{pet.gender}</span>}
            {pet.size && <span style={{ fontSize: 11, background: '#f3f4f6', borderRadius: 8, padding: '2px 8px', color: '#374151', fontWeight: 600 }}>{pet.size}</span>}
            {pet.coat && <span style={{ fontSize: 11, background: '#f3f4f6', borderRadius: 8, padding: '2px 8px', color: '#374151', fontWeight: 600 }}>{pet.coat} coat</span>}
            {pet.weight_kg != null && <span style={{ fontSize: 11, background: '#f3f4f6', borderRadius: 8, padding: '2px 8px', color: '#374151', fontWeight: 600 }}>{pet.weight_kg} kg</span>}
            {pet.age != null && <span style={{ fontSize: 11, background: '#f3f4f6', borderRadius: 8, padding: '2px 8px', color: '#374151', fontWeight: 600 }}>{pet.age} yr{pet.age !== 1 ? 's' : ''}</span>}
          </div>
        </div>
        <span style={{ fontSize: 16, color: '#9ca3af', transition: 'transform 0.2s', transform: open ? 'rotate(90deg)' : 'rotate(0)' }}>›</span>
      </div>

      {/* Expanded detail */}
      {open && (
        <div style={{ borderTop: '1px solid #f3f4f6', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>

          {/* Vaccination */}
          {hasVaccination && (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Vaccination & Health</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <BoolBadge val={pet.vaccination?.is_vaccinated} trueLabel="Vaccinated" falseLabel="Not Vaccinated" />
                <BoolBadge val={pet.vaccination?.is_neutered_spayed} trueLabel="Neutered/Spayed" falseLabel="Not Neutered" />
                <BoolBadge val={pet.vaccination?.tick_prevention} trueLabel="Tick Prevention" falseLabel="No Tick Prevention" />
              </div>
              {pet.vaccination?.last_deworming_date && (
                <p style={{ margin: '8px 0 0', fontSize: 12, color: '#6b7280' }}>
                  Last deworming: <strong>{dayjs(pet.vaccination.last_deworming_date).format('MMM D, YYYY')}</strong>
                </p>
              )}
            </div>
          )}

          {/* Medical */}
          {hasMedical && (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Medical</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <BoolBadge val={pet.medical?.ongoing_medication} trueLabel="On Medication" falseLabel="No Medication" />
              </div>
              {pet.medical?.illness_history && (
                <p style={{ margin: '0 0 6px', fontSize: 12, color: '#374151' }}>
                  <span style={{ fontWeight: 600, color: '#6b7280' }}>Illness history: </span>{pet.medical.illness_history}
                </p>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {pet.medical?.vet_name && <p style={{ margin: 0, fontSize: 12, color: '#374151' }}><span style={{ fontWeight: 600, color: '#6b7280' }}>Vet: </span>{pet.medical.vet_name} {pet.medical.vet_phone && `· ${pet.medical.vet_phone}`}</p>}
                {pet.medical?.guardian_name && <p style={{ margin: 0, fontSize: 12, color: '#374151' }}><span style={{ fontWeight: 600, color: '#6b7280' }}>Guardian: </span>{pet.medical.guardian_name} {pet.medical.guardian_phone && `· ${pet.medical.guardian_phone}`}</p>}
              </div>
            </div>
          )}

          {/* Meals */}
          {hasMeals && (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Feeding Schedule</p>
              {pet.dietary_preference && (
                <p style={{ margin: '0 0 8px', fontSize: 12, color: '#374151' }}>
                  <span style={{ fontWeight: 600, color: '#6b7280' }}>Diet type: </span>{pet.dietary_preference}
                  {pet.allergies && <span> · <span style={{ fontWeight: 600, color: '#dc2626' }}>Allergies: </span>{pet.allergies}</span>}
                </p>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {pet.meals.filter(m => m.time || m.diet || m.quantity).map((m, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#fafaf9', borderRadius: 8, padding: '6px 12px' }}>
                    {m.time && <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309', minWidth: 90 }}>{m.time}</span>}
                    {m.diet && <span style={{ fontSize: 12, color: '#374151' }}>{m.diet}</span>}
                    {m.quantity && <span style={{ fontSize: 11, color: '#9ca3af' }}>· {m.quantity}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Behaviours */}
          {hasBehaviours && (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Behaviours</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {pet.behaviours.map(b => (
                  <span key={b} style={{ fontSize: 11, background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 100, padding: '3px 10px', color: '#b45309', fontWeight: 600 }}>{b}</span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {pet.notes && (
            <div>
              <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>Notes</p>
              <p style={{ margin: 0, fontSize: 13, color: '#6b7280', fontStyle: 'italic' }}>"{pet.notes}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function UserDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('boarding');

  useEffect(() => {
    api.get(`/api/admin/users/${id}`).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div style={{ fontSize: 14, color: '#9ca3af' }}>Loading...</div>
    </div>
  );
  if (!data) return <div style={{ padding: 32, color: '#9ca3af' }}>User not found.</div>;

  const { user, pets, boarding, grooming, training = [] } = data;
  const addr = user.address;
  const hasAddress = addr && (addr.line1 || addr.city || addr.state);

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .ud-page { font-family: 'DM Sans', sans-serif; }
        .tab-btn { padding: 8px 20px; border-radius: 10px; border: none; font-weight: 600; font-size: 13px; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; }
        .tab-btn.active { background: #f59e0b; color: white; box-shadow: 0 2px 8px rgba(245,158,11,0.3); }
        .tab-btn.inactive { background: #f3f4f6; color: #6b7280; }
        .status-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
        .booking-card { background: white; border-radius: 16px; padding: 18px 20px; border: 1px solid #f3f4f6; box-shadow: 0 1px 6px rgba(0,0,0,0.04); margin-bottom: 10px; cursor: pointer; transition: box-shadow 0.15s, border-color 0.15s; text-decoration: none; display: block; }
        .booking-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); border-color: #fde68a; }
        .info-chip { display: inline-flex; align-items: center; gap: 5px; background: #f9fafb; border: 1px solid #f3f4f6; border-radius: 8px; padding: 3px 10px; font-size: 12px; color: #6b7280; font-weight: 500; }
        .back-btn { display: inline-flex; align-items: center; gap: 6px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 7px 14px; font-size: 13px; font-weight: 600; color: #374151; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: background 0.15s; margin-bottom: 24px; }
        .back-btn:hover { background: #f3f4f6; }
      `}</style>

      <div className="ud-page pb-12">
        <button className="back-btn" onClick={() => router.push('/admin/users')}>← Back to Users</button>

        {/* Profile card */}
        <div style={{ background: 'white', borderRadius: 24, padding: '28px 32px', border: '1px solid #f3f4f6', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
            <img
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name || user.email)}&backgroundColor=e0e7ff&textColor=3730a3&fontSize=40&fontWeight=700`}
              width={80} height={80}
              style={{ borderRadius: '50%', border: '3px solid #fde68a', flexShrink: 0 }}
              alt={user.name}
            />
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#1c1917' }}>{user.name}</h1>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: user.onboarding_complete ? '#f0fdf4' : '#fffbeb',
                  color: user.onboarding_complete ? '#15803d' : '#b45309',
                  borderRadius: 100, padding: '3px 10px', fontSize: 11, fontWeight: 700,
                }}>
                  {user.onboarding_complete ? '✓ Onboarded' : '⏳ Pending Onboarding'}
                </span>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: 14, color: '#6b7280' }}>{user.email}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="info-chip">Joined {dayjs(user.createdAt).format('MMM D, YYYY')}</span>
                {user.phone && <span className="info-chip">{user.phone}</span>}
                <span className="info-chip">{pets.length} pet{pets.length !== 1 ? 's' : ''}</span>
                <span className="info-chip">{boarding.length} boarding</span>
                <span className="info-chip">{grooming.filter(g => g.status !== 'cancelled').length} grooming</span>
                <span className="info-chip">{training.filter(t => t.status !== 'cancelled').length} training</span>
              </div>
              {hasAddress && (
                <p style={{ margin: '10px 0 0', fontSize: 13, color: '#6b7280' }}>
                  {[addr.line1, addr.line2, addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, alignItems: 'start' }}>

          {/* Pets column */}
          <div>
            <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>
              Pets ({pets.length})
            </p>
            {pets.length === 0 ? (
              <div style={{ background: 'white', borderRadius: 16, padding: '32px 16px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
                <p style={{ color: '#9ca3af', fontSize: 13, margin: 0 }}>No pets added yet</p>
              </div>
            ) : pets.map(pet => (
              <PetDetailCard key={pet._id} pet={pet} />
            ))}
          </div>

          {/* Activity column */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button className={`tab-btn ${tab === 'boarding' ? 'active' : 'inactive'}`} onClick={() => setTab('boarding')}>
                Boarding ({boarding.length})
              </button>
              <button className={`tab-btn ${tab === 'grooming' ? 'active' : 'inactive'}`} onClick={() => setTab('grooming')}>
                Grooming ({grooming.length})
              </button>
              <button className={`tab-btn ${tab === 'training' ? 'active' : 'inactive'}`} onClick={() => setTab('training')}>
                Training ({training.length})
              </button>
            </div>

            {tab === 'boarding' && (
              boarding.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 16, padding: '48px 24px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
                  <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>No boarding history</p>
                </div>
              ) : boarding.map(b => {
                const st = STATUS_BOARDING[b.status] || STATUS_BOARDING.requested;
                const nights = b.total_days ?? dayjs(b.end_date).diff(dayjs(b.start_date), 'day');
                return (
                  <Link key={b._id} href={`/admin/boarding/${b._id}`} className="booking-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{b.pet_id?.name || 'Pet'}</p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <span className="info-chip">{dayjs(b.start_date).format('MMM D')} → {dayjs(b.end_date).format('MMM D, YYYY')}</span>
                          <span className="info-chip" style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#b45309', fontWeight: 600 }}>{nights} night{nights !== 1 ? 's' : ''}</span>
                          {b.boarding_type && <span className="info-chip">{b.boarding_type}</span>}
                        </div>
                        {b.add_on_services?.length > 0 && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                            {b.add_on_services.map(s => (
                              <span key={s} style={{ fontSize: 11, background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 100, padding: '2px 8px', color: '#6d28d9', fontWeight: 600 }}>{s}</span>
                            ))}
                          </div>
                        )}
                        {b.notes && <p style={{ margin: '10px 0 0', fontSize: 12, color: '#78716c', fontStyle: 'italic' }}>"{b.notes}"</p>}
                      </div>
                      <span className="status-pill" style={{ background: st.bg, color: st.text }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
                        {st.label}
                      </span>
                    </div>
                    <p style={{ margin: '10px 0 0', fontSize: 11, color: '#d1d5db' }}>Booked {dayjs(b.createdAt).format('MMM D, YYYY')}</p>
                  </Link>
                );
              })
            )}

            {tab === 'grooming' && (
              grooming.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 16, padding: '48px 24px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
                  <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>No grooming history</p>
                </div>
              ) : grooming.map(g => {
                const st = STATUS_GROOMING[g.status] || STATUS_GROOMING.requested;
                return (
                  <Link key={g._id} href={`/admin/grooming/${g._id}`} className="booking-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{g.pet_id?.name || 'Pet'}</p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {g.slot_id && <span className="info-chip">{dayjs(g.slot_id.slot_date).format('MMM D, YYYY')} · {g.slot_id.slot_time}</span>}
                          <span className="info-chip" style={{ background: '#f5f3ff', borderColor: '#ddd6fe', color: '#6d28d9', fontWeight: 600 }}>
                            {SERVICE_LABELS[g.service_type] || g.service_type}
                          </span>
                          <span className="info-chip">{g.payment_mode === 'package' ? 'Package' : 'Single'}</span>
                        </div>
                      </div>
                      <span className="status-pill" style={{ background: st.bg, color: st.text }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
                        {st.label}
                      </span>
                    </div>
                    <p style={{ margin: '10px 0 0', fontSize: 11, color: '#d1d5db' }}>Booked {dayjs(g.createdAt).format('MMM D, YYYY')}</p>
                  </Link>
                );
              })
            )}

            {tab === 'training' && (
              training.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 16, padding: '48px 24px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
                  <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>No training history</p>
                </div>
              ) : training.map(t => {
                const st = STATUS_TRAINING[t.status] || STATUS_TRAINING.requested;
                return (
                  <div key={t._id} className="booking-card" style={{ cursor: 'default' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{t.pet_id?.name || 'Pet'}</p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <span className="info-chip" style={{ background: '#fef3c7', borderColor: '#fde68a', color: '#b45309', fontWeight: 700 }}>🎓 {t.training_type}</span>
                          <span className="info-chip">📅 {dayjs(t.preferred_date).format('MMM D, YYYY')}</span>
                          <span className="info-chip">⏱ {t.session_duration}</span>
                        </div>
                        {t.notes && <p style={{ margin: '8px 0 0', fontSize: 12, color: '#78716c', fontStyle: 'italic' }}>"{t.notes}"</p>}
                      </div>
                      <span className="status-pill" style={{ background: st.bg, color: st.text }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
                        {st.label}
                      </span>
                    </div>
                    <p style={{ margin: '10px 0 0', fontSize: 11, color: '#d1d5db' }}>Booked {dayjs(t.createdAt).format('MMM D, YYYY')}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}
