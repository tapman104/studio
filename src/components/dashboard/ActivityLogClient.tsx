
'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Activity, ActivityAction } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { format, formatDistanceToNow } from 'date-fns';
import { Badge } from '../ui/badge';
import { collection, onSnapshot, query, orderBy, limit, startAfter, getDocs, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Eye, Loader2 } from 'lucide-react';

const LOG_PAGE_SIZE = 25;

const ALL_POSSIBLE_ACTIONS: ActivityAction[] = [
    'user-login', 'user-logout', 'user-signup', 'user-created', 'user-deleted', 'email-verified', 
    'password-reset-requested', 'password-reset-completed', 'user-profile-update', 
    'admin-user-role-change', 'admin-user-status-change', 'user-promoted', 'user-demoted', 
    'user-banned', 'user-unbanned', 'user-suspended', 'user-unsuspended', 'admin-create-user-doc',
    'service-create', 'service-update', 'service-delete', 'order-create', 'order-status-update',
    'system-event'
];

function JsonViewer({ data }: { data: object }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Eye className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Log Details</DialogTitle>
                </DialogHeader>
                <pre className="mt-2 rounded-md bg-muted p-4 text-sm overflow-x-auto">
                    {JSON.stringify(data, null, 2)}
                </pre>
            </DialogContent>
        </Dialog>
    )
}

function ActivityLogRow({ log }: { log: Activity }) {
  const getStatusVariant = (status: Activity['status']): "default" | "destructive" | "secondary" => {
    switch (status) {
      case 'success': return 'default';
      case 'failure': return 'destructive';
      case 'info':
      default: return 'secondary';
    }
  };

  const getActionBadgeVariant = (action: string): "default" | "destructive" | "secondary" | "outline" => {
    if (action.includes('delete') || action.includes('remove') || action.includes('banned')) return 'destructive';
    if (action.includes('create') || action.includes('login') || action.includes('signup')) return 'default';
    if (action.includes('update') || action.includes('change') || action.includes('promote')) return 'secondary';
    return 'outline';
  }

  return (
    <TableRow>
        <TableCell>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>
                        <span className="text-muted-foreground">{formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}</span>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{format(new Date(log.timestamp), 'PPpp')}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </TableCell>
      <TableCell className="font-medium">{log.user || 'System'}</TableCell>
      <TableCell>
        <Badge variant={getActionBadgeVariant(log.action)} className="capitalize">{log.action.replace(/-/g, ' ')}</Badge>
      </TableCell>
      <TableCell>
        <Badge variant={getStatusVariant(log.status)} className="capitalize">{log.status}</Badge>
      </TableCell>
      <TableCell className="text-center">
        {log.details ? <JsonViewer data={log.details} /> : 'N/A'}
      </TableCell>
    </TableRow>
  );
}

export default function ActivityLogClient({ initialLogs }: { initialLogs: Activity[] }) {
  const [logs, setLogs] = useState<Activity[]>(initialLogs);
  const [loading, setLoading] = useState(false);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(initialLogs.length === LOG_PAGE_SIZE);

  const [userFilter, setUserFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const userMatch = userFilter ? (log.user || '').toLowerCase().includes(userFilter.toLowerCase()) : true;
      const statusMatch = statusFilter !== 'all' ? log.status === statusFilter : true;
      const actionMatch = actionFilter !== 'all' ? log.action === actionFilter : true;
      return userMatch && statusMatch && actionMatch;
    });
  }, [logs, userFilter, statusFilter, actionFilter]);

  const fetchMoreLogs = async () => {
    if (!lastVisible || !hasMore) return;
    setLoading(true);

    const nextQuery = query(
        collection(db, 'activity'), 
        orderBy('timestamp', 'desc'), 
        startAfter(lastVisible),
        limit(LOG_PAGE_SIZE)
    );

    const documentSnapshots = await getDocs(nextQuery);
    
    const newLogs = documentSnapshots.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate(),
        } as Activity;
    });

    setLogs(prev => [...prev, ...newLogs]);
    setLastVisible(documentSnapshots.docs[documentSnapshots.docs.length - 1]);
    setHasMore(documentSnapshots.docs.length === LOG_PAGE_SIZE);
    setLoading(false);
  }

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'activity'), orderBy('timestamp', 'desc'), limit(LOG_PAGE_SIZE));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const newLogs = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(), // Fallback for new entries
        } as Activity;
      });
      // A real-time update might prepend rather than replace
      setLogs(newLogs);
      setLastVisible(querySnapshot.docs[querySnapshot.docs.length -1]);
      setHasMore(querySnapshot.docs.length === LOG_PAGE_SIZE);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching real-time activity logs:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Events</CardTitle>
        <CardDescription>Displaying recent events, updated in real-time.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-2 mb-4 p-4 border rounded-lg bg-card">
            <Input 
                placeholder="Filter by user email..."
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="max-w-xs"
            />
            <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by action" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Actions</SelectItem>
                    {ALL_POSSIBLE_ACTIONS.sort().map(action => (
                        <SelectItem key={action} value={action}>{action.replace(/-/g, ' ')}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="failure">Failure</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                </SelectContent>
            </Select>
             <Button variant="outline" onClick={() => {setUserFilter(''); setStatusFilter('all'); setActionFilter('all');}}>Clear Filters</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map(log => <ActivityLogRow key={log.id} log={log} />)
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No activity logs found matching your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {hasMore && (
             <div className="mt-6 flex justify-center">
                <Button onClick={fetchMoreLogs} disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Load More
                </Button>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
