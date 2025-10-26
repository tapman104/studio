import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRole="staff">
      <DashboardLayout>
        {children}
      </DashboardLayout>
    </ProtectedRoute>
  );
}
