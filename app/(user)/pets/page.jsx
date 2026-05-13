'use client';
import { useState, useEffect, useRef } from 'react';
import {
  Form, Input, InputNumber, Select, Radio, Popconfirm,
  ConfigProvider, message, Modal,
} from 'antd';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { getToken } from '@/lib/auth';

const { Option } = Select;

function petAvatar(pet) {
  if (pet.image_url) return pet.image_url;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet.name)}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`;
}

function VaxBadge({ ok, label }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: ok === true ? '#f0fdf4' : ok === false ? '#fef2f2' : '#f9fafb',
      border: `1px solid ${ok === true ? '#bbf7d0' : ok === false ? '#fecaca' : '#e5e7eb'}`,
      borderRadius: 8, padding: '2px 8px', fontSize: 11, fontWeight: 600,
      color: ok === true ? '#15803d' : ok === false ? '#dc2626' : '#9ca3af',
    }}>
      {ok === true ? '✓' : ok === false ? '✗' : '–'} {label}
    </span>
  );
}

function Tag({ children }) {
  return (
    <span style={{
      display: 'inline-block', background: '#f9fafb', border: '1px solid #f3f4f6',
      borderRadius: 8, padding: '2px 9px', fontSize: 11, color: '#6b7280', fontWeight: 500,
    }}>
      {children}
    </span>
  );
}

export default function PetsPage() {
  const router = useRouter();
  const [pets, setPets] = useState([]);
  const [editPet, setEditPet] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const fileInputRef = useRef(null);
  const [pendingUploadPet, setPendingUploadPet] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/api/pets').then(setPets).catch(() => {});
  }, []);

  function openEdit(pet) {
    setEditPet(pet);
    form.setFieldsValue({
      name: pet.name,
      breed: pet.breed || '',
      gender: pet.gender || '',
      weight_kg: pet.weight_kg || null,
      size: pet.size || '',
      coat: pet.coat || '',
      age: pet.age || null,
      notes: pet.notes || '',
    });
  }

  async function saveEdit(values) {
    setEditLoading(true);
    try {
      const updated = await api.put(`/api/pets/${editPet._id}`, values);
      setPets(p => p.map(x => x._id === editPet._id ? updated : x));
      setEditPet(null);
      message.success('Pet updated');
    } catch (err) {
      message.error(err.message || 'Update failed');
    } finally {
      setEditLoading(false);
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/api/pets/${id}`);
      setPets(p => p.filter(x => x._id !== id));
      message.success('Pet removed');
    } catch {
      message.error('Failed to delete');
    }
  }

  function triggerImageUpload(pet) {
    setPendingUploadPet(pet);
    fileInputRef.current?.click();
  }

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file || !pendingUploadPet) return;
    e.target.value = '';
    setUploadingId(pendingUploadPet._id);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const token = getToken();
      const res = await fetch(`/api/pets/${pendingUploadPet._id}/image`, {
        method: 'POST',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const updated = await res.json();
      setPets(p => p.map(x => x._id === updated._id ? updated : x));
      message.success('Photo updated!');
    } catch {
      message.error('Image upload failed');
    } finally {
      setUploadingId(null);
      setPendingUploadPet(null);
    }
  }

  function mealCount(pet) {
    return (pet.meals || []).filter(m => m.time || m.diet).length;
  }

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        .pets-page { font-family: 'DM Sans', sans-serif; }
        .pet-card { background: white; border-radius: 20px; border: 1px solid #f3f4f6; box-shadow: 0 2px 12px rgba(0,0,0,0.04); overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; }
        .pet-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.1); transform: translateY(-2px); }
        .pet-action-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 14px; border-radius: 10px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; transition: all 0.15s; }
        .pet-action-btn.edit { background: #fef3c7; color: #b45309; }
        .pet-action-btn.edit:hover { background: #fde68a; }
        .pet-action-btn.delete { background: #fef2f2; color: #dc2626; }
        .pet-action-btn.delete:hover { background: #fee2e2; }
        .pet-action-btn.photo { background: #f0fdf4; color: #15803d; }
        .pet-action-btn.photo:hover { background: #dcfce7; }
        .avatar-wrap { position: relative; cursor: pointer; display: inline-block; }
        .avatar-wrap:hover .avatar-overlay { opacity: 1; }
        .avatar-overlay { position: absolute; inset: 0; border-radius: 50%; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; font-size: 18px; }
        .upload-spin { animation: spin 1s linear infinite; display: inline-block; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .onboard-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 22px; border-radius: 14px; background: #f59e0b; color: white; font-weight: 700; font-size: 14px; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: background 0.15s; }
        .onboard-btn:hover { background: #d97706; }
      `}</style>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={handleImageChange}
      />

      <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 12, fontFamily: 'DM Sans, sans-serif' } }}>
        <div className="pets-page pb-12">

          {/* Header */}
          <div style={{ marginBottom: 36, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Your Animals</p>
              <h1 style={{ margin: '4px 0 4px', fontSize: 34, fontWeight: 700, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>My Pets</h1>
              <p style={{ margin: 0, fontSize: 14, color: '#78716c' }}>Manage your furry family members</p>
            </div>
            <button className="onboard-btn" onClick={() => router.push('/onboarding')}>
              + Add Pet via Onboarding
            </button>
          </div>

          {/* Pet Cards Grid */}
          {pets.length === 0 ? (
            <div style={{ background: 'white', borderRadius: 20, padding: '64px 24px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
              <p style={{ color: '#9ca3af', fontSize: 15, margin: '0 0 4px', fontWeight: 600 }}>No pets yet</p>
              <p style={{ color: '#d1d5db', fontSize: 13, margin: '0 0 20px' }}>Register your pets through the onboarding form</p>
              <button className="onboard-btn" onClick={() => router.push('/onboarding')}>
                Start Onboarding
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
              {pets.map(pet => (
                <div key={pet._id} className="pet-card">
                  {/* Card top */}
                  <div style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', padding: '24px 20px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <div
                      className="avatar-wrap"
                      onClick={() => triggerImageUpload(pet)}
                      title="Click to change photo"
                    >
                      {uploadingId === pet._id ? (
                        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#fde68a', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
                          <span className="upload-spin" style={{ fontSize: 22 }}>⏳</span>
                        </div>
                      ) : (
                        <img
                          src={petAvatar(pet)}
                          alt={pet.name}
                          width={72}
                          height={72}
                          style={{ borderRadius: '50%', border: '3px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', objectFit: 'cover', display: 'block' }}
                        />
                      )}
                      <div className="avatar-overlay">📷</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>{pet.name}</p>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: '#b45309', fontWeight: 600 }}>{pet.breed || 'Unknown Breed'}</p>
                    </div>
                  </div>

                  {/* Card body — rich detail */}
                  <div style={{ padding: '16px 20px' }}>
                    {/* Tags row */}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                      {pet.gender && <Tag>{pet.gender}</Tag>}
                      {pet.size && <Tag>{pet.size}</Tag>}
                      {pet.coat && <Tag>{pet.coat} coat</Tag>}
                      {pet.weight_kg && <Tag>{pet.weight_kg} kg</Tag>}
                      {!pet.gender && !pet.size && (pet.age != null) && <Tag>{pet.age} yr{pet.age !== 1 ? 's' : ''}</Tag>}
                    </div>

                    {/* Vaccination badges */}
                    {(pet.vaccination && (pet.vaccination.is_vaccinated != null || pet.vaccination.is_neutered_spayed != null)) && (
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                        <VaxBadge ok={pet.vaccination.is_vaccinated} label="Vaccinated" />
                        <VaxBadge ok={pet.vaccination.is_neutered_spayed} label="Neutered/Spayed" />
                        {pet.vaccination.tick_prevention != null && (
                          <VaxBadge ok={pet.vaccination.tick_prevention} label="Tick Prevention" />
                        )}
                      </div>
                    )}

                    {/* Meals */}
                    {mealCount(pet) > 0 && (
                      <p style={{ margin: '0 0 10px', fontSize: 12, color: '#78716c' }}>
                        🍽 {mealCount(pet)} meal{mealCount(pet) !== 1 ? 's' : ''}/day
                        {pet.dietary_preference ? ` · ${pet.dietary_preference}` : ''}
                      </p>
                    )}

                    {/* Behaviours */}
                    {(pet.behaviours || []).length > 0 && (
                      <p style={{ margin: '0 0 10px', fontSize: 11, color: '#9ca3af', fontStyle: 'italic' }}>
                        {pet.behaviours.slice(0, 3).join(', ')}{pet.behaviours.length > 3 ? ` +${pet.behaviours.length - 3} more` : ''}
                      </p>
                    )}

                    {/* Vet / guardian */}
                    {pet.medical?.vet_name && (
                      <p style={{ margin: '0 0 10px', fontSize: 12, color: '#6b7280' }}>
                        🏥 {pet.medical.vet_name}
                      </p>
                    )}

                    {/* Notes (fallback for pets added without onboarding) */}
                    {pet.notes && !pet.gender && (
                      <p style={{ margin: '0 0 12px', fontSize: 12, color: '#78716c', fontStyle: 'italic', background: '#fafaf9', border: '1px solid #e7e5e4', borderRadius: 10, padding: '8px 12px' }}>
                        "{pet.notes}"
                      </p>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
                      <button className="pet-action-btn edit" onClick={() => openEdit(pet)}>Edit</button>
                      <button className="pet-action-btn photo" onClick={() => triggerImageUpload(pet)}>Photo</button>
                      <Popconfirm
                        title="Remove Pet"
                        description="Are you sure you want to delete this pet?"
                        onConfirm={() => handleDelete(pet._id)}
                        okText="Yes, remove"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                      >
                        <button className="pet-action-btn delete">Remove</button>
                      </Popconfirm>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit Modal */}
        <Modal
          title={`Edit ${editPet?.name || 'Pet'}`}
          open={!!editPet}
          onCancel={() => setEditPet(null)}
          onOk={() => form.submit()}
          okText="Save Changes"
          confirmLoading={editLoading}
          okButtonProps={{ style: { background: '#f59e0b', borderColor: '#f59e0b' } }}
        >
          <Form form={form} layout="vertical" onFinish={saveEdit} style={{ marginTop: 16 }}>
            <Form.Item name="name" label="Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="breed" label="Breed">
              <Input placeholder="e.g. Golden Retriever" />
            </Form.Item>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item name="gender" label="Gender">
                <Select allowClear placeholder="Select">
                  <Option value="Male">Male</Option>
                  <Option value="Female">Female</Option>
                </Select>
              </Form.Item>
              <Form.Item name="size" label="Size">
                <Select allowClear placeholder="Select">
                  <Option value="Small">Small</Option>
                  <Option value="Medium">Medium</Option>
                  <Option value="Large">Large</Option>
                </Select>
              </Form.Item>
              <Form.Item name="coat" label="Coat">
                <Select allowClear placeholder="Select">
                  <Option value="Short">Short</Option>
                  <Option value="Medium">Medium</Option>
                  <Option value="Long">Long</Option>
                </Select>
              </Form.Item>
              <Form.Item name="weight_kg" label="Weight (kg)">
                <InputNumber min={0} max={200} style={{ width: '100%' }} />
              </Form.Item>
            </div>
            <Form.Item name="age" label="Age (years)">
              <InputNumber min={0} max={30} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="notes" label="Notes">
              <Input.TextArea rows={2} placeholder="Medical needs, diet, temperament..." />
            </Form.Item>
          </Form>
        </Modal>
      </ConfigProvider>
    </>
  );
}
