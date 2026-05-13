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
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import { PawPrint } from 'lucide-react';
import { api } from '@/lib/api';
import { saveToken } from '@/lib/auth';

const { Title, Text } = Typography;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onFinish(values) {
    setLoading(true);
    try {
      const user = await api.post('/api/auth/login', values);
      if (user.token) saveToken(user.token);
      message.success('Welcome back!');
      if (user.role === 'admin') router.push('/admin/dashboard');
      else if (!user.onboarding_complete) router.push('/onboarding');
      else router.push('/main');
    } catch (err) {
      message.error(err.message || 'Login failed');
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
            <Title level={2} className="!mb-1 !tracking-tighter">Cutz to Cuddlez</Title>
            <Text type="secondary">Premium Pet Care Services</Text>
          </div>

          <Form
            name="login"
            layout="vertical"
            onFinish={onFinish}
            size="large"
            className="space-y-4"
          >
            <Form.Item
              name="email"
              rules={[{ required: true, message: 'Please input your email!' }, { type: 'email' }]}
            >
              <Input prefix={<MailOutlined className="text-gray-300" />} placeholder="Email Address" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Please input your password!' }]}
            >
              <Input.Password prefix={<LockOutlined className="text-gray-300" />} placeholder="Password" />
            </Form.Item>

            <Form.Item className="!mb-0">
              <Button type="primary" htmlType="submit" loading={loading} block className="h-12 font-bold shadow-lg shadow-amber-100 mt-2">
                Sign In
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center mt-8">
            <Text type="secondary">
              Don't have an account? <Link href="/register" className="text-amber-600 font-bold">Create one</Link>
            </Text>
          </div>
        </Card>
      </div>
    </ConfigProvider>
  );
}
