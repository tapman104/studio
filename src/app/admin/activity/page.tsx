import ActivityLogClient from '@/components/dashboard/ActivityLogClient';
import { getActivityLogs } from '@/lib/firebase/firestore.server';

export default async function AdminActivityLogPage() {
  const initialLogs = await getActivityLogs();

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">Activity Log</h1>
      <p className="text-muted-foreground mb-6">Monitor all significant user and system actions.</p>
      <ActivityLogClient initialLogs={initialLogs} />
    </div>
  );
}
