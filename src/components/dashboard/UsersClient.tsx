'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import type { User } from '@/types';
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
import { db } from '@/lib/firebase/config';
import { Skeleton } from '../ui/skeleton';
import { FirestorePermissionError } from '@/lib/firebase/errors';
import { errorEmitter } from '@/lib/firebase/error-emitter';

export default function UsersClient() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const isViewingAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    const usersQuery = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(usersQuery, 
      (snapshot) => {
        const usersData = snapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data()
        } as User));
        setUsers(usersData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching users:", error);
        if (error.code === 'permission-denied') {
          const permissionError = new FirestorePermissionError({
              path: 'users',
              operation: 'list',
          });
          errorEmitter.emit('permission-error', permissionError);
        }
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch users. You may not have permission.'
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);


  const handleRoleChange = async (uid: string, newRole: User['role']) => {
    if (!newRole) return;
    
    // Optimistic update is handled by onSnapshot listener
    try {
        await updateUserRole(uid, newRole);
        toast({ title: "Role Updated", description: `User role change initiated.` });
    } catch (error) {
        toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the user role." });
    }
  };

  const handleStatusChange = async (uid: string, disabled: boolean) => {
    // Optimistic update is handled by onSnapshot listener
    try {
        await setUserDisabledStatus(uid, disabled);
        toast({ title: "Status Updated", description: `User status change initiated.` });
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

  if (loading) {
    return (
        <Card>
            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Change Role</TableHead>
                            <TableHead className="text-right">Enable/Disable</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(3)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-8 w-[140px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-6 w-11 ml-auto" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              {isViewingAdmin && (
                <>
                    <TableHead className="text-right">Change Role</TableHead>
                    <TableHead className="text-right">Enable/Disable</TableHead>
                </>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.uid}>
                <TableCell className="font-medium">{user.name || user.displayName}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={getRoleVariant(user.role)}>{user.role || 'N/A'}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(user.disabled)}>{user.disabled ? 'Disabled' : 'Active'}</Badge>
                </TableCell>
                {isViewingAdmin && (
                    <>
                        <TableCell className="text-right">
                            <Select 
                            onValueChange={(value: User['role']) => handleRoleChange(user.uid, value)} 
                            defaultValue={user.role}
                            disabled={user.uid === currentUser?.uid || !isViewingAdmin}
                            >
                                <SelectTrigger className="h-8 w-[140px] ml-auto">
                                    <SelectValue placeholder="Change role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="customer">Customer</SelectItem>
                                    <SelectItem value="staff">Staff</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </TableCell>
                        <TableCell className="text-right">
                        <Switch
                            checked={!user.disabled}
                            onCheckedChange={(checked) => handleStatusChange(user.uid, !checked)}
                            disabled={user.uid === currentUser?.uid || !isViewingAdmin}
                            aria-label={`Disable user ${user.name}`}
                        />
                        </TableCell>
                    </>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      {users.length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
              No users found.
          </div>
      )}
    </Card>
  );
}
