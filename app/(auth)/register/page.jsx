'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Card, 
  Form, 
  Input, 
  Button, 
  Typography, 
  message, 
  ConfigProvider 
} from 'antd';
import { MailOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { PawPrint } from 'lucide-react';
import { api } from '@/lib/api';

const { Title, Text } = Typography;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onFinish(values) {
    setLoading(true);
    try {
      await api.post('/api/auth/register', values);
      const user = await api.post('/api/auth/login', { email: values.email, password: values.password });
      if (user.token) { const { saveToken } = await import('@/lib/auth'); saveToken(user.token); }
      message.success('Account created! Let\'s onboard your pet.');
      router.push('/onboarding');
    } catch (err) {
      message.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 16,
        },
      }}
    >
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <Card className="w-full max-w-[400px] shadow-2xl border-none p-4">
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-amber-500 rounded-[20px] flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-amber-200">
              <PawPrint size={32} />
            </div>
            <Title level={2} className="!mb-1 !tracking-tighter">Create Account</Title>
            <Text type="secondary">Join the Cutz to Cuddlez family</Text>
          </div>

          <Form
            name="register"
            layout="vertical"
            onFinish={onFinish}
            size="large"
            className="space-y-4"
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: 'Please input your full name!' }]}
            >
              <Input prefix={<UserOutlined className="text-gray-300" />} placeholder="Full Name" />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[{ required: true, message: 'Please input your email!' }, { type: 'email' }]}
            >
              <Input prefix={<MailOutlined className="text-gray-300" />} placeholder="Email Address" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Please input your password!' }, { min: 6, message: 'Password must be at least 6 characters' }]}
            >
              <Input.Password prefix={<LockOutlined className="text-gray-300" />} placeholder="Password" />
            </Form.Item>

            <Form.Item className="!mb-0">
              <Button type="primary" htmlType="submit" loading={loading} block className="h-12 font-bold shadow-lg shadow-amber-100 mt-2">
                Create Account
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center mt-8">
            <Text type="secondary">
              Already have an account? <Link href="/login" className="text-amber-600 font-bold">Sign in</Link>
            </Text>
          </div>
        </Card>
      </div>
    </ConfigProvider>
  );
}
