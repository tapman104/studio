
import UsersClient from '@/components/dashboard/UsersClient';
import { getUsers } from '@/lib/firebase/firestore.server';

export default async function AdminUsersPage() {
  const initialUsers = await getUsers();
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Manage Users</h1>
        <p className="text-muted-foreground">View all users and manage their roles.</p>
      </div>
      <UsersClient initialUsers={initialUsers} />
    </div>
  );
}
