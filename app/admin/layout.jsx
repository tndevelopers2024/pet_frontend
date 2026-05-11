import Sidebar from '@/components/layout/Sidebar';

export default function AdminLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar role="admin" />
      <div className="flex-1 h-screen overflow-y-auto">
        <div className="mx-auto p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
