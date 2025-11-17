
'use client';

import { useState, useMemo } from 'react';
import type { User } from '@/types';
import { useUsers } from '@/hooks/use-users';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Card, CardContent } from '@/components/ui/card';
import { updateUserRole, setUserDisabledStatus } from '@/lib/firebase/firestore.client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '../ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Button } from '../ui/button';

export default function UsersClient() {
  const { user: currentUser } = useAuth();
  const { users, loading } = useUsers();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    return users.filter(user => {
      const name = user.name || user.displayName || '';
      const email = user.email || '';
      return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             email.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [users, searchQuery]);

  const getInitials = (name?: string | null) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };
  
  const handleRoleChange = (uid: string, newRole: User['role']) => {
    if (!newRole || !currentUser || currentUser.uid === uid) {
      if(currentUser && currentUser.uid === uid) {
        toast({ variant: 'destructive', title: "Action Not Allowed", description: "You cannot change your own role." });
      }
      return;
    };
    
    try {
        updateUserRole(uid, newRole);
        toast({ title: "Role Updated", description: `User role change initiated. The list will update shortly.` });
    } catch (error) {
        toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the user role." });
    }
  };

  const handleStatusChange = (uid: string, disabled: boolean) => {
     if (!currentUser || currentUser.uid === uid) {
        if(currentUser && currentUser.uid === uid) {
            toast({ variant: 'destructive', title: "Action Not Allowed", description: "You cannot disable your own account." });
        }
        return;
    };
    try {
        setUserDisabledStatus(uid, disabled);
        toast({ title: "Status Updated", description: `User status change initiated. The list will update shortly.` });
    } catch (error) {
        toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the user status." });
    }
  };

  const getRoleVariant = (role?: User['role']) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'staff': return 'secondary';
      case 'customer':
      default: return 'outline';
    }
  }

  const getStatusVariant = (disabled?: boolean) => {
    return disabled ? 'secondary' : 'default';
  }

  const renderTable = (userList: User[]) => (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                        <TableCell>
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="space-y-1">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-32" />
                                </div>
                            </div>
                        </TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                        <TableCell className="text-center"><Skeleton className="h-6 w-16 rounded-full mx-auto" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                ))
            ) : (
                userList.map((user) => (
                <TableRow key={user.uid}>
                    <TableCell>
                        <div className="flex items-center gap-3">
                            <Avatar>
                                <AvatarImage src={user.photoURL || undefined} />
                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="font-medium">{user.name || user.displayName}</div>
                                <div className="text-sm text-muted-foreground">{user.email}</div>
                            </div>
                        </div>
                    </TableCell>
                    <TableCell>
                        <Select onValueChange={(value: User['role']) => handleRoleChange(user.uid, value)} defaultValue={user.role} disabled={currentUser?.uid === user.uid}>
                            <SelectTrigger className="h-8 w-[110px]">
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="customer">Customer</SelectItem>
                                <SelectItem value="staff">Staff</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="text-center">
                       <Badge variant={user.disabled ? 'secondary' : 'default'} className="capitalize">
                            {user.disabled ? 'Inactive' : 'Active'}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem disabled>Edit</DropdownMenuItem>
                                <DropdownMenuItem disabled>View Details</DropdownMenuItem>
                                <DropdownMenuItem>
                                     <Switch
                                        id={`status-switch-${user.uid}`}
                                        className="mr-2"
                                        checked={!user.disabled}
                                        onCheckedChange={(checked) => handleStatusChange(user.uid, !checked)}
                                        disabled={currentUser?.uid === user.uid}
                                    />
                                    <label htmlFor={`status-switch-${user.uid}`}>{user.disabled ? 'Activate' : 'Deactivate'}</label>
                                </DropdownMenuItem>
                                <DropdownMenuItem disabled className="text-destructive">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))
            )}
          </TableBody>
        </Table>
        {!loading && userList.length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
              No users found for this filter.
          </div>
      )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
        <Tabs defaultValue="all">
            <div className="flex items-center justify-between">
                <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="customer">Customer</TabsTrigger>
                    <TabsTrigger value="staff">Staff</TabsTrigger>
                    <TabsTrigger value="admin">Admin</TabsTrigger>
                </TabsList>
                <div className="w-full max-w-sm">
                    <Input 
                      placeholder="Search by name or email…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>
            <TabsContent value="all">{renderTable(filteredUsers)}</TabsContent>
            <TabsContent value="customer">{renderTable(filteredUsers.filter(u => u.role === 'customer'))}</TabsContent>
            <TabsContent value="staff">{renderTable(filteredUsers.filter(u => u.role === 'staff'))}</TabsContent>
            <TabsContent value="admin">{renderTable(filteredUsers.filter(u => u.role === 'admin'))}</TabsContent>
        </Tabs>
    </div>
  );
}
