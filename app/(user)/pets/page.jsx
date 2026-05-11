'use client';
import { useState, useEffect, useRef } from 'react';
import {
  Form,
  Input,
  InputNumber,
  Popconfirm,
  ConfigProvider,
  message,
} from 'antd';
import { api } from '@/lib/api';
import { getToken } from '@/lib/auth';

function petAvatar(pet) {
  if (pet.image_url) return pet.image_url;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet.name)}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`;
}

export default function PetsPage() {
  const [pets, setPets] = useState([]);
  const [form] = Form.useForm();
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const fileInputRef = useRef(null);
  const [pendingUploadPet, setPendingUploadPet] = useState(null);

  useEffect(() => {
    api.get('/api/pets').then(setPets).catch(() => {});
  }, []);

  function startEdit(pet) {
    setEditing(pet._id);
    form.setFieldsValue({ name: pet.name, breed: pet.breed || '', age: pet.age || 0, notes: pet.notes || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditing(null);
    form.resetFields();
  }

  async function onFinish(values) {
    setLoading(true);
    try {
      if (editing) {
        const updated = await api.put(`/api/pets/${editing}`, values);
        setPets(p => p.map(x => x._id === editing ? updated : x));
        setEditing(null);
        message.success('Pet updated!');
      } else {
        const pet = await api.post('/api/pets', values);
        setPets(p => [...p, pet]);
        message.success('Pet added!');
      }
      form.resetFields();
    } catch (err) {
      message.error(err.message || 'Action failed');
    } finally {
      setLoading(false);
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

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        .pets-page { font-family: 'DM Sans', sans-serif; }
        .pet-form-card { background: white; border-radius: 24px; padding: 28px; box-shadow: 0 2px 24px rgba(0,0,0,0.06); border: 1px solid #f3f4f6; }
        .pet-card { background: white; border-radius: 20px; border: 1px solid #f3f4f6; box-shadow: 0 2px 12px rgba(0,0,0,0.04); overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; }
        .pet-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.1); transform: translateY(-2px); }
        .pet-action-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 14px; border-radius: 10px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; transition: all 0.15s; }
        .pet-action-btn.edit { background: #fef3c7; color: #b45309; }
        .pet-action-btn.edit:hover { background: #fde68a; }
        .pet-action-btn.delete { background: #fef2f2; color: #dc2626; }
        .pet-action-btn.delete:hover { background: #fee2e2; }
        .pet-action-btn.photo { background: #f0fdf4; color: #15803d; }
        .pet-action-btn.photo:hover { background: #dcfce7; }
        .submit-btn { width: 100%; height: 48px; background: #f59e0b; border: none; border-radius: 14px; color: white; font-weight: 600; font-size: 15px; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; }
        .submit-btn:hover:not(:disabled) { background: #d97706; transform: translateY(-1px); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .cancel-btn { width: 100%; height: 48px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 14px; color: #6b7280; font-weight: 600; font-size: 15px; font-family: 'DM Sans', sans-serif; cursor: pointer; margin-top: 8px; transition: all 0.15s; }
        .cancel-btn:hover { background: #f3f4f6; }
        .avatar-wrap { position: relative; cursor: pointer; display: inline-block; }
        .avatar-wrap:hover .avatar-overlay { opacity: 1; }
        .avatar-overlay { position: absolute; inset: 0; border-radius: 50%; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; font-size: 18px; }
        .upload-spin { animation: spin 1s linear infinite; display: inline-block; }
        @keyframes spin { to { transform: rotate(360deg); } }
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
          <div style={{ marginBottom: 36 }}>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Your Animals</p>
            <h1 style={{ margin: '4px 0 4px', fontSize: 34, fontWeight: 700, color: '#1c1917', fontFamily: 'Cormorant Garamond, serif' }}>My Pets</h1>
            <p style={{ margin: 0, fontSize: 14, color: '#78716c' }}>Manage your furry family members</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 28, alignItems: 'start' }}>

            {/* Form */}
            <div className="pet-form-card" style={{ position: 'sticky', top: 24 }}>
              <p style={{ margin: '0 0 20px', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>
                {editing ? 'Edit Pet' : 'Add a Pet'}
              </p>

              <Form form={form} layout="vertical" onFinish={onFinish} size="large">
                <Form.Item name="name" label={<span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Name</span>} rules={[{ required: true, message: 'Name is required' }]}>
                  <Input placeholder="e.g. Buddy" style={{ borderRadius: 12 }} />
                </Form.Item>
                <Form.Item name="breed" label={<span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Breed</span>}>
                  <Input placeholder="e.g. Golden Retriever" style={{ borderRadius: 12 }} />
                </Form.Item>
                <Form.Item name="age" label={<span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Age (years)</span>}>
                  <InputNumber min={0} max={30} style={{ width: '100%', borderRadius: 12 }} placeholder="Enter age" />
                </Form.Item>
                <Form.Item name="notes" label={<span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Notes</span>}>
                  <Input.TextArea placeholder="Medical needs, diet, temperament..." rows={3} style={{ borderRadius: 12, resize: 'none' }} />
                </Form.Item>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Saving...' : editing ? 'Save Changes' : '+ Add Pet'}
                </button>
                {editing && (
                  <button type="button" className="cancel-btn" onClick={cancelEdit}>Cancel</button>
                )}
              </Form>
            </div>

            {/* Pet Cards */}
            <div>
              {pets.length === 0 ? (
                <div style={{ background: 'white', borderRadius: 20, padding: '64px 24px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
                    <p style={{ color: '#9ca3af', fontSize: 15, margin: '0 0 4px', fontWeight: 600 }}>No pets yet</p>
                  <p style={{ color: '#d1d5db', fontSize: 13, margin: 0 }}>Add your first furry friend using the form</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                  {pets.map(pet => (
                    <div key={pet._id} className="pet-card">
                      {/* Card top — amber strip with avatar */}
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

                      {/* Card body */}
                      <div style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#f9fafb', border: '1px solid #f3f4f6', borderRadius: 8, padding: '3px 10px', fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
                            {pet.age ?? 0} yr{pet.age !== 1 ? 's' : ''}
                          </span>
                          {pet.image_url && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '3px 10px', fontSize: 12, color: '#15803d', fontWeight: 500 }}>
                              Photo
                            </span>
                          )}
                        </div>

                        {pet.notes && (
                          <p style={{ margin: '0 0 14px', fontSize: 12, color: '#78716c', fontStyle: 'italic', lineHeight: 1.5, background: '#fafaf9', border: '1px solid #e7e5e4', borderRadius: 10, padding: '8px 12px' }}>
                            "{pet.notes}"
                          </p>
                        )}

                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button className="pet-action-btn edit" onClick={() => startEdit(pet)}>Edit</button>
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

          </div>
        </div>
      </ConfigProvider>
    </>
  );
}
