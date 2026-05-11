'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Typography,
  Card,
  ConfigProvider,
  Row,
  Col,
  Tabs,
  message,
  Space,
  Badge,
  Divider,
  Tag,
  Modal
} from 'antd';
import { 
  ShieldCheck, 
  Heart, 
  Calendar, 
  Star,
  ArrowRight,
  PawPrint,
  User,
  Clock,
  CheckCircle,
  MapPin
} from 'lucide-react';
import { 
  HeartFilled, 
  StarFilled, 
  CheckCircleOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import Image from 'next/image';
import { api } from '@/lib/api';
import { saveToken, clearToken } from '@/lib/auth';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('boarding');
  const [packages, setPackages] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const [authModal, setAuthModal] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [modalView, setModalView] = useState('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authForm] = Form.useForm();
  const [currentUser, setCurrentUser] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    api.get('/api/packages/public').then(setPackages).catch(console.error);
    api.get('/api/auth/me').then(setCurrentUser).catch(() => setCurrentUser(null));
    const handleScroll = () => setScrolled(window.scrollY > 50);
    const handleClick = (e) => { if (!e.target.closest('[data-account-menu]')) setAccountOpen(false); };
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('click', handleClick);
    return () => { window.removeEventListener('scroll', handleScroll); window.removeEventListener('click', handleClick); };
  }, []);

  const onFinish = async (values) => {
    const booking = { ...values, service: activeTab };
    setPendingBooking(booking);

    if (currentUser) {
      // Already logged in — submit directly
      if (activeTab === 'boarding') {
        try {
          const pets = await api.get('/api/pets');
          let pet = pets.find(p => p.name.toLowerCase() === (values.petName || '').toLowerCase());
          if (!pet) pet = await api.post('/api/pets', { name: values.petName, breed: values.petType || '' });
          const startDate = values.date ? dayjs(values.date).format('YYYY-MM-DD') : dayjs().add(1, 'day').format('YYYY-MM-DD');
          const endDate = dayjs(startDate).add(values.nights || 1, 'day').format('YYYY-MM-DD');
          await api.post('/api/boarding', { pet_id: pet._id, start_date: startDate, end_date: endDate });
          message.success('Boarding request submitted!');
          router.push('/boarding');
        } catch {
          message.warning('Could not auto-submit. Redirecting to boarding page.');
          router.push('/boarding');
        }
      } else {
        message.info('Please select a time slot to complete your grooming booking.');
        router.push('/grooming');
      }
      return;
    }

    setModalView('login');
    authForm.resetFields();
    setAuthModal(true);
  };

  async function afterAuth() {
    setAuthModal(false);

    if (!pendingBooking) { router.push('/main'); return; }

    if (pendingBooking.service === 'boarding') {
      try {
        // Find or create the pet
        const pets = await api.get('/api/pets');
        let pet = pets.find(p => p.name.toLowerCase() === (pendingBooking.petName || '').toLowerCase());
        if (!pet) {
          pet = await api.post('/api/pets', {
            name: pendingBooking.petName,
            breed: pendingBooking.petType || '',
          });
        }

        const startDate = pendingBooking.date
          ? dayjs(pendingBooking.date).format('YYYY-MM-DD')
          : dayjs().add(1, 'day').format('YYYY-MM-DD');
        const endDate = dayjs(startDate).add(pendingBooking.nights || 1, 'day').format('YYYY-MM-DD');

        await api.post('/api/boarding', { pet_id: pet._id, start_date: startDate, end_date: endDate });
        message.success('Boarding request submitted! We\'ll confirm within 24 hours.');
        router.push('/boarding');
      } catch {
        message.warning('Logged in! Please complete your boarding request from the booking page.');
        router.push('/boarding');
      }
    } else {
      message.info('Logged in! Please select a time slot to complete your grooming booking.');
      router.push('/grooming');
    }
  }

  async function handleLogin(values) {
    setAuthLoading(true);
    try {
      const user = await api.post('/api/auth/login', values);
      if (user.token) saveToken(user.token);
      message.success('Welcome back!');
      await afterAuth();
    } catch (err) {
      message.error(err.message || 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleRegister(values) {
    setAuthLoading(true);
    try {
      await api.post('/api/auth/register', values);
      const loggedIn = await api.post('/api/auth/login', { email: values.email, password: values.password });
      if (loggedIn.token) saveToken(loggedIn.token);
      message.success('Account created! Welcome to Cutz to Cuddlez!');
      await afterAuth();
    } catch (err) {
      message.error(err.message || 'Registration failed');
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    clearToken();
    api.post('/api/auth/logout').catch(() => {});
    setCurrentUser(null);
    setAccountOpen(false);
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 20,
          fontFamily: 'inherit',
        },
        components: {
          Button: {
            controlHeightLG: 56,
            fontWeight: 700,
          },
          Input: {
            controlHeightLG: 56,
            borderRadius: 16,
          },
          Select: {
            controlHeightLG: 56,
            borderRadius: 16,
          }
        }
      }}
    >
      <div className="min-h-screen bg-white selection:bg-amber-100 selection:text-amber-900">
        {/* Navigation */}
        <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-xl shadow-lg border-b border-gray-100 py-3' : 'bg-transparent py-6'}`}>
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-amber-200">
                <PawPrint size={28} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-gray-900 leading-none">Cutz to Cuddlez</span>
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-[0.2em] mt-1">Premium Pet Care</span>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-10">
              <a href="#services" className="text-sm font-bold text-gray-600 hover:text-amber-600 transition-colors">Services</a>
              <a href="#booking" className="text-sm font-bold text-gray-600 hover:text-amber-600 transition-colors">Book Now</a>
              <a href="#reviews" className="text-sm font-bold text-gray-600 hover:text-amber-600 transition-colors">Reviews</a>

              {currentUser ? (
                <div style={{ position: 'relative' }} data-account-menu="true">
                  <button
                    onClick={() => setAccountOpen(o => !o)}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'white', border: '1.5px solid #e5e7eb', borderRadius: 14, padding: '8px 16px 8px 8px', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', transition: 'all 0.15s' }}
                  >
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.name || currentUser.email)}&backgroundColor=e0e7ff&textColor=3730a3&fontSize=40&fontWeight=700`}
                      width={32} height={32}
                      style={{ borderRadius: '50%', border: '2px solid #fde68a' }}
                      alt="avatar"
                    />
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#1c1917' }}>{currentUser.name?.split(' ')[0] || 'Account'}</span>
                    <span style={{ fontSize: 10, color: '#9ca3af' }}>▼</span>
                  </button>

                  {accountOpen && (
                    <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', background: 'white', border: '1px solid #f3f4f6', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.12)', minWidth: 200, zIndex: 100, overflow: 'hidden' }}>
                      <div style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6' }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#1c1917' }}>{currentUser.name}</p>
                        <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>{currentUser.email}</p>
                      </div>
                      {[
                        { label: '🏠 My Bookings', href: currentUser.role === 'admin' ? '/admin/dashboard' : '/main' },
                        { label: '🐾 My Pets', href: '/pets' },
                        { label: '🔔 Notifications', href: '/notifications' },
                      ].map(item => (
                        <Link key={item.href} href={item.href} onClick={() => setAccountOpen(false)}>
                          <div style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer', transition: 'background 0.1s' }} className="hover:bg-amber-50">
                            {item.label}
                          </div>
                        </Link>
                      ))}
                      <div style={{ borderTop: '1px solid #f3f4f6' }}>
                        <button onClick={handleLogout} style={{ width: '100%', padding: '12px 16px', textAlign: 'left', background: 'none', border: 'none', fontSize: 13, fontWeight: 600, color: '#ef4444', cursor: 'pointer', fontFamily: 'inherit' }}>
                          🚪 Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login">
                  <Button type="primary" className="h-12 px-8 rounded-2xl shadow-xl shadow-amber-500/20">Sign In</Button>
                </Link>
              )}
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative pt-40 pb-32 overflow-hidden bg-gradient-to-b from-amber-50/50 to-white">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-amber-500/5 rounded-bl-[200px] -z-10" />
          
          <div className="max-w-7xl mx-auto px-6">
            <Row gutter={[64, 64]} align="middle">
              <Col xs={24} lg={12}>
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  className="space-y-8"
                >
                  <Badge count="Voted #1 Pet Care in City" className="!bg-amber-500 !shadow-none font-bold uppercase tracking-widest text-[10px] py-1 px-3 rounded-full mb-4" />
                  
                  <Title className="!text-[5rem] !font-black !leading-[1] !m-0 !tracking-tight text-gray-900">
                    Love & Care <br />
                    <span className="text-amber-500 inline-block mt-2 underline decoration-amber-200 underline-offset-[10px]">Your Pet</span> Deserves
                  </Title>
                  
                  <Paragraph className="!text-gray-500 !text-xl !leading-relaxed !max-w-lg">
                    Experience peace of mind while you're away. Our certified caregivers provide elite grooming and luxury boarding in a safe, loving environment.
                  </Paragraph>

                  <div className="flex flex-wrap items-center gap-6 pt-4">
                    <div className="flex -space-x-4">
                      {[1,2,3,4].map(i => (
                        <div key={i} className="w-14 h-14 rounded-full border-4 border-white bg-amber-100 overflow-hidden relative shadow-md">
                          <img src={`https://api.dicebear.com/7.x/initials/svg?seed=Pet${i}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`} alt="happy parent" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-amber-500 mb-1">
                        <StarFilled /><StarFilled /><StarFilled /><StarFilled /><StarFilled />
                      </div>
                      <div className="text-sm font-bold text-gray-900">12k+ Happy Pet Parents</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 max-w-md pt-4">
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-white shadow-sm border border-gray-100">
                      <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                        <CheckCircle size={20} />
                      </div>
                      <span className="text-xs font-bold text-gray-700">Certified Experts</span>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-white shadow-sm border border-gray-100">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <ShieldCheck size={20} />
                      </div>
                      <span className="text-xs font-bold text-gray-700">Full Insurance</span>
                    </div>
                  </div>
                </motion.div>
              </Col>

              <Col xs={24} lg={12}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <Card 
                    id="booking"
                    className="shadow-[0_40px_100px_-20px_rgba(245,158,11,0.15)] border-none p-4 md:p-10 rounded-[40px] bg-white relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-bl-full -z-0" />
                    
                    <div className="relative z-10">
                      <Title level={2} className="!mb-2 !tracking-tighter">Fast Booking</Title>
                      <Paragraph type="secondary" className="mb-8 font-medium">Select a service to check immediate availability.</Paragraph>
                      
                      <div className="bg-gray-50 p-1.5 rounded-[20px] mb-8 flex">
                        {['boarding', 'grooming'].map(tab => (
                          <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-4 rounded-[16px] text-sm font-black transition-all duration-300 capitalize ${activeTab === tab ? 'bg-white shadow-lg text-amber-600 scale-[1.02]' : 'text-gray-400 hover:text-gray-600'}`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>
                      
                      <Form layout="vertical" onFinish={onFinish} size="large" className="space-y-4">
                        <Row gutter={16}>
                          <Col span={12}>
                            <Form.Item name="petName" label={<Text strong className="text-[11px] uppercase tracking-wider text-gray-400">Pet Name</Text>} rules={[{ required: true }]}>
                              <Input placeholder="Buddy" className="bg-gray-50 border-none hover:bg-gray-100 focus:bg-white" />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item name="petType" label={<Text strong className="text-[11px] uppercase tracking-wider text-gray-400">Pet Breed</Text>} rules={[{ required: true }]}>
                              <Select placeholder="Select Breed" className="custom-select">
                                <Option value="dog">Golden Retriever</Option>
                                <Option value="cat">Persian Cat</Option>
                                <Option value="other">Other</Option>
                              </Select>
                            </Form.Item>
                          </Col>
                        </Row>

                        <Form.Item name="date" label={<Text strong className="text-[11px] uppercase tracking-wider text-gray-400">{activeTab === 'boarding' ? 'Check-in Date' : 'Preferred Date'}</Text>} rules={[{ required: true }]}>
                          <DatePicker className="w-full bg-gray-50 border-none hover:bg-gray-100 focus:bg-white" />
                        </Form.Item>

                        {activeTab === 'boarding' ? (
                          <Form.Item name="nights" label={<Text strong className="text-[11px] uppercase tracking-wider text-gray-400">Number of Nights</Text>} rules={[{ required: true }]}>
                            <Select placeholder="How many nights?">
                              {[1,2,3,4,5,7,10,14].map(n => (
                                <Option key={n} value={n}>{n} night{n > 1 ? 's' : ''}</Option>
                              ))}
                            </Select>
                          </Form.Item>
                        ) : (
                          <Form.Item name="package" label={<Text strong className="text-[11px] uppercase tracking-wider text-gray-400">Grooming Package</Text>}>
                            <Select placeholder={packages.length > 0 ? 'Select a package' : 'Choose after sign in'} disabled={packages.length === 0}>
                              {packages.map(pkg => (
                                <Option key={pkg._id} value={pkg._id}>
                                  <span>{pkg.name}</span>
                                  <span className="font-black text-amber-500 ml-2">₹{pkg.price}</span>
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                        )}

                        <Button 
                          type="primary" 
                          block 
                          size="large" 
                          htmlType="submit"
                          className="h-16 font-black text-lg mt-6 shadow-2xl shadow-amber-500/30 rounded-2xl group"
                        >
                          Check Availability <ArrowRightOutlined className="group-hover:translate-x-1 transition-transform ml-2" />
                        </Button>
                        <div className="text-center">
                          <Text type="secondary" className="text-[10px] uppercase font-black tracking-widest">Secure Booking • No Payment Needed Now</Text>
                        </div>
                      </Form>
                    </div>
                  </Card>
                </motion.div>
              </Col>
            </Row>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-32 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
              <Tag color="amber" className="font-black uppercase tracking-widest text-[10px] px-3 py-1 rounded-full border-none">Our Services</Tag>
              <Title level={1} className="!font-black !tracking-tight">Care Beyond Expectations</Title>
              <Paragraph className="text-lg text-gray-500">From spa-like grooming to five-star boarding, we offer a range of premium services to keep your pet happy and healthy.</Paragraph>
            </div>

            <Row gutter={[32, 32]}>
              {[
                {
                  title: 'Luxury Boarding',
                  desc: 'Climate controlled suites with personalized exercise plans and 24/7 monitoring.',
                  icon: <HeartFilled />,
                  color: 'amber',
                  img: '/luxury-boarding.webp'
                },
                {
                  title: 'Elite Grooming',
                  desc: 'Professional styling, herbal baths, and complete hygiene care by expert stylists.',
                  icon: <StarFilled />,
                  color: 'orange',
                  img: '/elite-grooming.jpg'
                },
                {
                  title: 'Day Care',
                  desc: 'Socialization, group play, and mental stimulation in a safe and monitored environment.',
                  icon: <Clock size={24} />,
                  color: 'blue',
                  img: '/daycare.webp'
                }
              ].map((s, i) => (
                <Col key={i} xs={24} md={8}>
                  <motion.div
                    whileHover={{ y: -10 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <Card 
                      hoverable
                      className="h-full border-none shadow-xl shadow-gray-100 rounded-[32px] overflow-hidden group"
                      bodyStyle={{ padding: 0 }}
                    >
                      <div className="relative h-64 overflow-hidden">
                        <img src={s.img} alt={s.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-6 left-6 text-white">
                          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-2">
                            {s.icon}
                          </div>
                          <Title level={3} className="!text-white !m-0 !tracking-tighter">{s.title}</Title>
                        </div>
                      </div>
                      <div className="p-8">
                        <Paragraph className="text-gray-500 font-medium mb-6">{s.desc}</Paragraph>
                        <Button type="link" className="p-0 text-amber-600 font-bold flex items-center gap-2 group">
                          Learn More <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </div>
        </section>

        {/* Testimonials */}
        <section id="reviews" className="py-32 bg-gray-900 overflow-hidden relative">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px]" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <Row gutter={[64, 64]} align="middle">
              <Col xs={24} lg={10}>
                <div className="space-y-6">
                  <span style={{ display: 'inline-block', background: '#f59e0b', color: 'white', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', padding: '4px 14px', borderRadius: 100 }}>Testimonials</span>
                  <h2 style={{ color: 'white', fontSize: 52, fontWeight: 900, margin: '8px 0', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                    What the <span style={{ color: '#f59e0b' }}>Pets</span><br />Are Saying
                  </h2>
                  <p style={{ color: '#9ca3af', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
                    Don't just take our word for it. Hear from thousands of happy tails and their human companions.
                  </p>
                  <div style={{ display: 'flex', gap: 32, paddingTop: 16, alignItems: 'center' }}>
                    <div>
                      <div style={{ color: 'white', fontSize: 36, fontWeight: 900, lineHeight: 1 }}>4.9</div>
                      <div style={{ color: '#f59e0b', fontSize: 11, margin: '4px 0' }}>★★★★★</div>
                      <div style={{ color: '#6b7280', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Google Reviews</div>
                    </div>
                    <div style={{ width: 1, height: 56, background: '#374151' }} />
                    <div>
                      <div style={{ color: 'white', fontSize: 36, fontWeight: 900, lineHeight: 1 }}>98%</div>
                      <div style={{ color: '#f59e0b', fontSize: 11, margin: '4px 0' }}>♥</div>
                      <div style={{ color: '#6b7280', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Recommendation</div>
                    </div>
                  </div>
                </div>
              </Col>

              <Col xs={24} lg={14}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {[
                    { name: 'Sarah Jenkins', pet: 'Luna (Husky)', seed: 'sarah', text: 'Cutz to Cuddlez is literally the only place I trust with Luna. The staff is so knowledgeable and genuinely caring - she comes back happy every single time.' },
                    { name: 'Mark Wilson', pet: 'Toby (Cat)', seed: 'mark', text: 'The grooming results are consistently amazing. Toby comes back smelling incredible and looking like a show cat. Worth every penny!' },
                    { name: 'Priya Nair', pet: 'Milo (Labrador)', seed: 'priya', text: "Boarding here gave me so much peace of mind during my trip. Real-time photo updates, a caring team - couldn't ask for more." },
                  ].map((r, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 24, padding: '24px 28px', backdropFilter: 'blur(8px)', transition: 'background 0.2s' }}>
                      <div style={{ display: 'flex', gap: 18 }}>
                        <img
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(r.name)}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`}
                          alt={r.name}
                          width={56}
                          height={56}
                          style={{ borderRadius: 16, border: '2px solid rgba(245,158,11,0.4)', flexShrink: 0, background: '#fef3c7' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ color: '#f59e0b', fontSize: 11, marginBottom: 10, letterSpacing: 2 }}>★★★★★</div>
                          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15, fontStyle: 'italic', lineHeight: 1.65, margin: '0 0 14px', fontWeight: 400 }}>
                            "{r.text}"
                          </p>
                          <div>
                            <span style={{ color: 'white', fontWeight: 700, fontSize: 14 }}>{r.name}</span>
                            <span style={{ display: 'block', color: '#f59e0b', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 2 }}>{r.pet}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Col>
            </Row>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-20 bg-white border-t border-gray-100 px-6">
          <div className="max-w-7xl mx-auto">
            <Row gutter={[48, 48]}>
              <Col xs={24} md={8}>
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white">
                      <PawPrint size={24} />
                    </div>
                    <span className="text-xl font-black tracking-tighter text-gray-900">Cutz to Cuddlez</span>
                  </div>
                  <Paragraph className="text-gray-500 font-medium leading-relaxed">Providing the highest standard of pet care since 2018. Your pet's comfort and happiness are our top priorities.</Paragraph>
                  <div className="flex gap-4">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:text-amber-500 hover:bg-amber-50 cursor-pointer transition-all">
                        <Star size={18} />
                      </div>
                    ))}
                  </div>
                </div>
              </Col>
              
              <Col xs={12} md={4}>
                <Title level={5} className="!mb-6">Quick Links</Title>
                <div className="flex flex-col gap-4 text-gray-500 font-bold text-sm">
                  <a href="#" className="hover:text-amber-600 transition-colors">Home</a>
                  <a href="#services" className="hover:text-amber-600 transition-colors">Services</a>
                  <a href="#booking" className="hover:text-amber-600 transition-colors">Booking</a>
                  <a href="/login" className="hover:text-amber-600 transition-colors">Login</a>
                </div>
              </Col>

              <Col xs={12} md={4}>
                <Title level={5} className="!mb-6">Support</Title>
                <div className="flex flex-col gap-4 text-gray-500 font-bold text-sm">
                  <a href="#" className="hover:text-amber-600 transition-colors">Privacy Policy</a>
                  <a href="#" className="hover:text-amber-600 transition-colors">Terms of Use</a>
                  <a href="#" className="hover:text-amber-600 transition-colors">Cookie Policy</a>
                  <a href="#" className="hover:text-amber-600 transition-colors">Contact Us</a>
                </div>
              </Col>

              <Col xs={24} md={8}>
                <Title level={5} className="!mb-6">Contact Us</Title>
                <div className="space-y-4">
                  <div className="flex gap-4 items-start p-4 rounded-2xl bg-gray-50">
                    <MapPin className="text-amber-500 flex-shrink-0" size={20} />
                    <Text className="text-gray-600 font-medium">123 Pet Lane, Sunshine Valley, <br />California, CA 90210</Text>
                  </div>
                  <div className="flex gap-4 items-start p-4 rounded-2xl bg-gray-50">
                    <Clock className="text-amber-500 flex-shrink-0" size={20} />
                    <Text className="text-gray-600 font-medium">Mon - Sun: 08:00 AM - 08:00 PM</Text>
                  </div>
                </div>
              </Col>
            </Row>
            
            <Divider className="my-12" />
            <div className="text-center text-gray-400 font-bold text-xs tracking-widest uppercase">
              © 2026 Cutz to Cuddlez • All Rights Reserved
            </div>
          </div>
        </footer>
      </div>

      {/* Inline auth modal */}
      <Modal
        open={authModal}
        onCancel={() => setAuthModal(false)}
        footer={null}
        centered
        width={460}
        styles={{ body: { padding: '32px 36px' } }}
      >
        {/* Booking pill */}
        {pendingBooking && (
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '10px 14px', marginBottom: 24, display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 18 }}>{pendingBooking.service === 'boarding' ? '🏠' : '✂️'}</span>
            <span style={{ fontSize: 13, color: '#92400e', fontWeight: 600 }}>
              {pendingBooking.service === 'boarding' ? 'Luxury Boarding' : 'Elite Grooming'}
              {pendingBooking.petName ? ` · ${pendingBooking.petName}` : ''}
              {pendingBooking.nights ? ` · ${pendingBooking.nights} night${pendingBooking.nights > 1 ? 's' : ''}` : ''}
            </span>
          </div>
        )}

        {/* Tab toggle */}
        <div style={{ display: 'flex', background: '#f9fafb', borderRadius: 14, padding: 4, marginBottom: 24 }}>
          {['login', 'register'].map(v => (
            <button
              key={v}
              onClick={() => { setModalView(v); authForm.resetFields(); }}
              style={{ flex: 1, height: 40, border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
                background: modalView === v ? 'white' : 'transparent',
                color: modalView === v ? '#f59e0b' : '#9ca3af',
                boxShadow: modalView === v ? '0 1px 6px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {v === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        <Form form={authForm} layout="vertical" onFinish={modalView === 'login' ? handleLogin : handleRegister} size="large">
          {modalView === 'register' && (
            <Form.Item name="name" label={<span style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Full Name</span>} rules={[{ required: true }]}>
              <Input placeholder="Your name" style={{ borderRadius: 12 }} />
            </Form.Item>
          )}
          <Form.Item name="email" label={<span style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Email</span>} rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="you@example.com" style={{ borderRadius: 12 }} />
          </Form.Item>
          <Form.Item name="password" label={<span style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Password</span>} rules={[{ required: true, min: 6 }]}>
            <Input.Password placeholder={modalView === 'register' ? 'Min 6 characters' : 'Your password'} style={{ borderRadius: 12 }} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 8 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={authLoading}
              style={{ height: 48, borderRadius: 14, fontWeight: 700, fontSize: 15, boxShadow: '0 4px 16px rgba(245,158,11,0.3)' }}
            >
              {modalView === 'login' ? `Sign In & Go to ${pendingBooking?.service === 'grooming' ? 'Grooming' : 'Boarding'}` : 'Create Account & Continue'}
            </Button>
          </Form.Item>
        </Form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: '#9ca3af' }}>
          {modalView === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setModalView(modalView === 'login' ? 'register' : 'login'); authForm.resetFields(); }} style={{ background: 'none', border: 'none', color: '#f59e0b', fontWeight: 700, cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}>
            {modalView === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>
      </Modal>
    </ConfigProvider>
  );
}
