'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Pencil } from 'lucide-react';
import { updateUserName } from '@/lib/firebase/firestore.client';

const nameSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
});

function EditNameDialog({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof nameSchema>>({
    resolver: zodResolver(nameSchema),
    defaultValues: {
      name: user?.displayName || user?.name || '',
    },
  });

  const onSubmit = async (values: z.infer<typeof nameSchema>) => {
    if (!user) return;
    setIsLoading(true);
    try {
      await updateUserName(user.uid, values.name);
      toast({ title: 'Name Updated', description: 'Your name has been successfully updated.' });
      onSuccess();
      setOpen(false);
      // No need to reset form, as component will re-render with new data
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message || 'Something went wrong.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Pencil className="mr-2 h-4 w-4" />
          Edit Name
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Name</DialogTitle>
          <DialogDescription>Update your display name.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function UserProfilePage() {
  const { user, loading } = useAuth();
  // We need a way to force a re-render when the name is updated
  const [_, setForceRender] = useState(0);

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-8 w-3/4" />
      </div>
    );
  }

  if (!user) {
    return <div>Please log in to view your profile.</div>;
  }
  
  const handleSuccess = () => {
    // This is a bit of a hack, but it forces the parent to re-render
    // and thus the useAuth hook provides the fresh user object.
    // A more complex solution might involve a global state manager.
    window.location.reload();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">My Profile</h1>
      <p className="text-muted-foreground mb-6">View your account details below.</p>
      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user.photoURL || undefined} alt={user.displayName ?? ''} />
                <AvatarFallback>{user.displayName ? getInitials(user.displayName) : 'U'}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl font-headline">{user.displayName || user.name}</CardTitle>
                <CardDescription>{user.email}</CardDescription>
              </div>
            </div>
            <EditNameDialog onSuccess={handleSuccess} />
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <span className="font-semibold">Role: </span>
            <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'staff' ? 'secondary' : 'outline'}>
              {user.role}
            </Badge>
          </div>
          <div>
            <span className="font-semibold">User ID: </span>
            <span className="text-sm text-muted-foreground">{user.uid}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
