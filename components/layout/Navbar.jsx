'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const CUSTOMER_LINKS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/pets', label: 'My Pets' },
  { href: '/boarding', label: 'Boarding' },
  { href: '/grooming', label: 'Grooming' },
  { href: '/packages', label: 'Packages' },
];

const ADMIN_LINKS = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/bookings', label: 'Bookings' },
  { href: '/admin/slots', label: 'Slots' },
];

export default function Navbar({ role }) {
  const router = useRouter();
  const links = role === 'admin' ? ADMIN_LINKS : CUSTOMER_LINKS;

  async function logout() {
    await api.post('/api/auth/logout', {});
    router.push('/login');
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <span className="font-bold text-amber-600 text-lg">Cutz to Cuddlez</span>
      <div className="flex items-center gap-4">
        {links.map(l => (
          <Link key={l.href} href={l.href} className="text-sm text-gray-600 hover:text-amber-600 transition">
            {l.label}
          </Link>
        ))}
        <button onClick={logout} className="text-sm text-red-500 hover:underline cursor-pointer">Logout</button>
      </div>
    </nav>
  );
}
