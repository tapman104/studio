
import ActivityLogClient from '@/components/dashboard/ActivityLogClient';
import { getActivityLogs } from '@/lib/firebase/firestore.server';

export default async function AdminActivityLogPage() {
  const initialLogs = await getActivityLogs(25);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Activity Log</h1>
        <p className="text-muted-foreground">An audit trail of all significant events in the application.</p>
      </div>
      <ActivityLogClient initialLogs={initialLogs} />
    </div>
  );
}
