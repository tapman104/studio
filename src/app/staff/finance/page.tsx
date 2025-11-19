
import { AuthProvider } from '@/hooks/use-auth';
import FinanceDashboard from '@/components/finance/Dashboard';

export default function StaffFinancePage() {
  return (
    <AuthProvider>
      <FinanceDashboard />
    </AuthProvider>
  );
}
