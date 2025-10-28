import UsersClient from '@/components/dashboard/UsersClient';
import { getUsers } from '@/lib/firebase/firestore.server';

export default async function AdminUsersPage() {
  const initialUsers = await getUsers();

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">User Management</h1>
      <p className="text-muted-foreground mb-6">View users and manage their roles.</p>
      <UsersClient initialUsers={initialUsers} />
    </div>
  );
}
