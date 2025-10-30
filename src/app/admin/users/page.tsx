
import UsersClient from '@/components/dashboard/UsersClient';

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Users</h1>
        <p className="text-muted-foreground">View all users and manage their roles. The list updates in real-time.</p>
      </div>
      <UsersClient />
    </div>
  );
}
