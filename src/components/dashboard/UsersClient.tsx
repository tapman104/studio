'use client';

import { useState } from 'react';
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

type UsersClientProps = {
  initialUsers: User[];
};

export default function UsersClient({ initialUsers }: UsersClientProps) {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState(initialUsers);
  const { toast } = useToast();
  
  const isViewingAdmin = currentUser?.role === 'admin';

  const handleRoleChange = async (uid: string, newRole: User['role']) => {
    if (!newRole) return;
    const originalUsers = [...users];
    const updatedUsers = users.map(u => u.uid === uid ? { ...u, role: newRole } : u);
    setUsers(updatedUsers);

    try {
        await updateUserRole(uid, newRole);
        toast({ title: "Role Updated", description: `User role changed to ${newRole}.` });
    } catch (error) {
        setUsers(originalUsers);
        toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the user role." });
    }
  };

  const handleStatusChange = async (uid: string, disabled: boolean) => {
    const originalUsers = [...users];
    const updatedUsers = users.map(u => u.uid === uid ? { ...u, disabled } : u);
    setUsers(updatedUsers);

    try {
        await setUserDisabledStatus(uid, disabled);
        toast({ title: "Status Updated", description: `User has been ${disabled ? 'disabled' : 'enabled'}.` });
    } catch (error) {
        setUsers(originalUsers);
        toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the user status." });
    }
  };

  const getRoleVariant = (role: User['role']) => {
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
                  <Badge variant={getRoleVariant(user.role)}>{user.role}</Badge>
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
