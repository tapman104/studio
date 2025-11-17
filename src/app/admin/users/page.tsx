
import UsersClient from '@/components/dashboard/UsersClient';

export default function AdminUsersPage() {
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Users</h1>
        <p className="text-muted-foreground">Edit user roles and manage their credit balance.</p>
      </div>
      <UsersClient />
    </div>
  );
}
