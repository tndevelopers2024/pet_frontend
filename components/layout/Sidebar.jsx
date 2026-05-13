'use client';
import { Layout, Menu, Button, ConfigProvider } from 'antd';
import {
  DashboardOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
  HeartOutlined,
  RocketOutlined,
  HomeOutlined,
  ScissorOutlined,
  WalletOutlined,
  BellOutlined,
  TeamOutlined,
  FormOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { clearToken } from '@/lib/auth';
import NotificationBell from '@/components/notifications/NotificationBell';

const { Sider } = Layout;

const CUSTOMER_LINKS = [
  { key: '/main', label: 'Home', icon: <HomeOutlined /> },
  { key: '/pets', label: 'My Pets', icon: <HeartOutlined /> },
  { key: '/onboarding', label: 'Onboarding', icon: <FormOutlined /> },
  { key: '/boarding', label: 'Boarding', icon: <CalendarOutlined /> },
  { key: '/grooming', label: 'Grooming', icon: <ScissorOutlined /> },
  { key: '/training', label: 'Training', icon: <StarOutlined /> },
  { key: '/packages', label: 'Packages', icon: <WalletOutlined /> },
  { key: '/notifications', label: 'Notifications', icon: <BellOutlined /> },
];

const ADMIN_LINKS = [
  { key: '/admin/dashboard', label: 'Dashboard', icon: <DashboardOutlined /> },
  { key: '/admin/users', label: 'Users', icon: <TeamOutlined /> },
  { key: '/admin/bookings/boarding', label: 'Boarding', icon: <HomeOutlined /> },
  { key: '/admin/bookings/grooming', label: 'Grooming', icon: <ScissorOutlined /> },
  { key: '/admin/bookings/training', label: 'Training', icon: <StarOutlined /> },
  { key: '/admin/slots', label: 'Slots', icon: <ClockCircleOutlined /> },
  { key: '/admin/packages', label: 'Packages', icon: <RocketOutlined /> },
  { key: '/admin/notifications', label: 'Notifications', icon: <BellOutlined /> },
];

export default function Sidebar({ role }) {
  const pathname = usePathname();
  const router = useRouter();
  const links = role === 'admin' ? ADMIN_LINKS : CUSTOMER_LINKS;

  function logout() {
    clearToken();
    api.post('/api/auth/logout', {}).catch(() => {});
    window.location.href = '/login';
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 12,
        },
      }}
    >
      <Sider
        breakpoint="lg"
        collapsedWidth="0"
        width={260}
        theme="light"
        className="h-screen fixed left-0 top-0 border-r border-gray-100 z-50"
      >
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shrink-0">
               <span className="text-xl">🐾</span>
            </div>
            <span className="font-black text-xl tracking-tighter text-gray-900 truncate">
              Cutz to Cuddlez
            </span>
          </div>

          <Menu
            mode="inline"
            selectedKeys={[pathname]}
            items={links}
            onClick={({ key }) => router.push(key)}
            className="border-none flex-1 font-medium text-gray-500"
          />

          <div className="mt-auto pt-4 border-t border-gray-50 space-y-2">
            <NotificationBell />
            <Button
              type="text"
              danger
              icon={<LogoutOutlined />}
              onClick={logout}
              className="w-full h-12 flex items-center gap-3 font-bold rounded-xl"
            >
              Logout
            </Button>
          </div>
        </div>
      </Sider>
    </ConfigProvider>
  );
}
