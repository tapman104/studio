'use client';

import { useState, useMemo } from 'react';
import type { User } from '@/types';
import { useUsers } from '@/hooks/use-users';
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
import { MoreVertical, User as UserIcon, Shield, Briefcase, Search, Settings, Trash2, CheckCircle, XCircle, ChevronDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '../ui/button';

const roleIcons: { [key: string]: React.ElementType } = {
  admin: Shield,
  staff: Briefcase,
  customer: UserIcon,
};

function UserCardSkeleton() {
    return (
        <Card className="p-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-1">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                </div>
            </div>
        </Card>
    );
}

function UserCard({ user, currentUser, onRoleChange, onStatusChange }: { user: User, currentUser: User | null, onRoleChange: (uid: string, newRole: User['role'], oldRole: User['role']) => void, onStatusChange: (uid: string, disabled: boolean) => void }) {
    
    const getInitials = (name?: string | null) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const RoleIcon = roleIcons[user.role || 'customer'] || UserIcon;
    const canPerformActions = currentUser && currentUser.uid !== user.uid;

    return (
        <Card className="p-4 transition-all hover:shadow-md animate-fade-in-up">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                        <AvatarImage src={user.photoURL || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/50 font-semibold">
                            {getInitials(user.name || user.displayName)}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold text-card-foreground">{user.name || user.displayName}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 ml-auto sm:ml-0">
                    <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'staff' ? 'secondary' : 'outline'} className="flex items-center gap-1.5 capitalize">
                        <RoleIcon className="h-3.5 w-3.5" />
                        {user.role}
                    </Badge>
                     <Badge variant={user.disabled ? 'outline' : 'default'} className="relative flex items-center gap-1.5">
                        {user.disabled ? <XCircle className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                        {user.disabled ? 'Inactive' : 'Active'}
                    </Badge>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={!canPerformActions}>
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                             <DropdownMenuItem onClick={() => onStatusChange(user.uid, !user.disabled)}>
                                {user.disabled ? <CheckCircle className="mr-2 h-4 w-4" /> : <XCircle className="mr-2 h-4 w-4" />}
                                <span>{user.disabled ? 'Enable' : 'Disable'} User</span>
                            </DropdownMenuItem>
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                   <Briefcase className="mr-2 h-4 w-4" />
                                   <span>Change Role</span>
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem onClick={() => onRoleChange(user.uid, 'customer', user.role)}>
                                        <UserIcon className="mr-2 h-4 w-4" />
                                        Customer
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => onRoleChange(user.uid, 'staff', user.role)}>
                                        <Briefcase className="mr-2 h-4 w-4" />
                                        Staff
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => onRoleChange(user.uid, 'admin', user.role)}>
                                        <Shield className="mr-2 h-4 w-4" />
                                        Admin
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </Card>
    );
}

export default function UsersClient() {
  const { user: currentUser } = useAuth();
  const { users, setUsers, loading } = useUsers();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  
  const filteredUsers = useMemo(() => {
    let filtered = users;

    if (activeTab !== 'all') {
        filtered = filtered.filter(user => user.role === activeTab);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(user => {
        const name = user.name || user.displayName || '';
        const email = user.email || '';
        return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
               email.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }
    return filtered.sort((a, b) => (a.name || a.displayName || '').localeCompare(b.name || b.displayName || ''));
  }, [users, searchQuery, activeTab]);

  
  const handleRoleChange = (uid: string, newRole: User['role'], oldRole: User['role']) => {
    if (!newRole || !currentUser || currentUser.uid === uid || oldRole === newRole) {
      if(currentUser && currentUser.uid === uid) {
        toast({ variant: 'destructive', title: "Action Not Allowed", description: "You cannot change your own role." });
      }
      return;
    };
    
    // Optimistic UI update
    setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, role: newRole } : u));
    
    updateUserRole(uid, newRole)
        .then(() => toast({ title: "Role Updated", description: `User role changed to ${newRole}.` }))
        .catch(() => {
            // Revert on failure
            setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, role: oldRole } : u));
            toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the user role." });
        });
  };

  const handleStatusChange = (uid: string, disabled: boolean) => {
     if (!currentUser || currentUser.uid === uid) {
        if(currentUser && currentUser.uid === uid) {
            toast({ variant: 'destructive', title: "Action Not Allowed", description: "You cannot disable your own account." });
        }
        return;
    };
    
    // Optimistic UI update
    setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, disabled } : u));

    setUserDisabledStatus(uid, disabled)
        .then(() => toast({ title: "Status Updated", description: `User has been ${disabled ? 'disabled' : 'enabled'}.` }))
        .catch(() => {
            // Revert on failure
            setUsers(prevUsers => prevUsers.map(u => u.uid === uid ? { ...u, disabled: !disabled } : u));
            toast({ variant: 'destructive', title: "Update Failed", description: "Could not update the user status." });
        });
  };

  return (
    <div className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                <TabsList className="grid grid-cols-4 w-full sm:w-auto">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="customer">Customers</TabsTrigger>
                    <TabsTrigger value="staff">Staff</TabsTrigger>
                    <TabsTrigger value="admin">Admins</TabsTrigger>
                </TabsList>
                <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search by name or email…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                </div>
            </div>
            
            <div className="space-y-4">
                {loading ? (
                    [...Array(5)].map((_, i) => <UserCardSkeleton key={i} />)
                ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                        <UserCard 
                            key={user.uid} 
                            user={user} 
                            currentUser={currentUser} 
                            onRoleChange={handleRoleChange} 
                            onStatusChange={handleStatusChange} 
                        />
                    ))
                ) : (
                    <div className="text-center py-16 text-muted-foreground">
                        <p>No users found matching your criteria.</p>
                    </div>
                )}
            </div>
        </Tabs>
    </div>
  );
}
