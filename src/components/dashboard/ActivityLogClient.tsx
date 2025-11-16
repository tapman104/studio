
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
import { Badge } from '../ui/badge';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
  

type ActivityLogClientProps = {
  initialLogs: Activity[];
};

export default function ActivityLogClient({ initialLogs }: ActivityLogClientProps) {

  const getStatusVariant = (status: Activity['status']) => {
    switch (status) {
      case 'success': return 'default';
      case 'failed': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardContent className="p-0">
        <TooltipProvider>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>IP</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {initialLogs.map((log) => (
                <TableRow key={log.id}>
                    <TableCell>{format(new Date(log.timestamp), 'PPpp')}</TableCell>
                    <TableCell>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="underline cursor-pointer">{log.userName || 'System'}</span>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>UID: {log.userId}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TableCell>
                    <TableCell className="font-medium">{log.actionType}</TableCell>
                    <TableCell>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="truncate max-w-[200px] inline-block">{log.details}</span>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{log.details}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TableCell>
                    <TableCell>
                    <Badge variant={getStatusVariant(log.status)} className="capitalize">{log.status}</Badge>
                    </TableCell>
                    <TableCell>{log.deviceIp || 'N/A'}</TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </TooltipProvider>
      </CardContent>
      {initialLogs.length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
              No activity logs found.
          </div>
      )}
    </Card>
  );
}
