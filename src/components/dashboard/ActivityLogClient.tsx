'use client';

import type { Activity } from '@/types';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';

type ActivityLogClientProps = {
  initialLogs: Activity[];
};

export default function ActivityLogClient({ initialLogs }: ActivityLogClientProps) {

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{format(new Date(log.timestamp), 'PPpp')}</TableCell>
                <TableCell>{log.userName} ({log.userEmail})</TableCell>
                <TableCell className="font-medium">{log.action}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      {initialLogs.length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
              No activity logs found.
          </div>
      )}
    </Card>
  );
}
