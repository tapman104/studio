
'use client';

import { useState, useEffect } from 'react';
import type { Activity } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '../ui/badge';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Skeleton } from '../ui/skeleton';

function ActivityLogRow({ log }: { log: Activity }) {
  const getStatusVariant = (status: Activity['status']) => {
    switch (status) {
      case 'success': return 'default';
      case 'failure': return 'destructive';
      case 'info':
      default: return 'secondary';
    }
  };

  return (
    <TableRow>
      <TableCell>{formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}</TableCell>
      <TableCell className="font-medium">{log.user || 'System'}</TableCell>
      <TableCell>{log.action}</TableCell>
      <TableCell>
        <Badge variant={getStatusVariant(log.status)} className="capitalize">{log.status}</Badge>
      </TableCell>
      <TableCell className="font-mono text-xs">
        {log.details ? JSON.stringify(log.details) : 'N/A'}
      </TableCell>
    </TableRow>
  );
}

export default function ActivityLogClient({ initialLogs }: { initialLogs: Activity[] }) {
  const [logs, setLogs] = useState<Activity[]>(initialLogs);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'activity'), orderBy('timestamp', 'desc'), limit(100));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const newLogs = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate(),
        } as Activity;
      });
      setLogs(newLogs);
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
        <CardDescription>Displaying the last 100 events, updated in real-time.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-[120px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[150px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-[70px] rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : logs.length > 0 ? (
              logs.map(log => <ActivityLogRow key={log.id} log={log} />)
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No activity logs found. Perform an action to see logs appear here.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
