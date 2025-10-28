import UserDebugTool from '@/components/dashboard/UserDebugTool';

export default async function AdminDebugUserPage() {

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">User Debug Tool</h1>
        <p className="text-muted-foreground">Diagnose issues with user accounts by checking their status in Auth and Firestore.</p>
      </div>
      <UserDebugTool />
    </div>
  );
}
