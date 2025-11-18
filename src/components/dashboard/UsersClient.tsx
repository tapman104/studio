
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
import { MoreVertical, User as UserIcon, Shield, Briefcase, Search, Settings, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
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

function UserCard({ user, currentUser, onRoleChange, onStatusChange }: { user: User, currentUser: User | null, onRoleChange: (uid: string, role: User['role']) => void, onStatusChange: (uid: string, disabled: boolean) => void }) {
    
    const getInitials = (name?: string | null) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const RoleIcon = roleIcons[user.role || 'customer'] || UserIcon;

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
                        {!user.disabled && <span className="absolute -left-1 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-green-500 animate-pulse-slow"></span>}
                        {user.disabled ? 'Inactive' : 'Active'}
                    </Badge>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                             <DropdownMenuItem disabled={!currentUser || currentUser.uid === user.uid}>
                                <div className="flex items-center justify-between w-full">
                                    <span>{user.disabled ? 'Enable' : 'Disable'} User</span>
                                     <Switch
                                        className="h-5 w-9"
                                        checked={!user.disabled}
                                        onCheckedChange={(checked) => onStatusChange(user.uid, !checked)}
                                        disabled={!currentUser || currentUser.uid === user.uid}
                                    />
                                </div>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem disabled>
                                <Settings className="mr-2" /> Change Role
                            </DropdownMenuItem>
                             <DropdownMenuItem disabled>
                                <Trash2 className="mr-2 text-destructive" /> <span className="text-destructive">Delete User</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </Card>
    );
}

export default function UsersClient() {
  const { user: currentUser } = useAuth();
  const { users, loading } = useUsers();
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
    return filtered;
  }, [users, searchQuery, activeTab]);

  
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

  return (
    <div className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                <TabsList className="grid grid-cols-3 sm:grid-cols-5 w-full sm:w-auto">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="customer">Customer</TabsTrigger>
                    <TabsTrigger value="staff">Staff</TabsTrigger>
                    <TabsTrigger value="admin">Admin</TabsTrigger>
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
