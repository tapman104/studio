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
import { Loader2, Pencil, Home, Phone, Mail } from 'lucide-react';
import { updateUserProfile } from '@/lib/firebase/firestore.client';
import { Separator } from '../ui/separator';

const profileSchema = z.object({
  displayName: z.string().min(2, 'Name must be at least 2 characters.'),
  photoURL: z.string().url('Please enter a valid URL.').or(z.literal('')),
  phoneNumber: z.string().min(10, 'Please enter a valid phone number.').or(z.literal('')),
  billingAddress: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
  })
});

function EditProfileDialog({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: user?.displayName || user?.name || '',
      photoURL: user?.photoURL || '',
      phoneNumber: user?.phoneNumber || '',
      billingAddress: {
        street: user?.billingAddress?.street || '',
        city: user?.billingAddress?.city || '',
        state: user?.billingAddress?.state || '',
        postalCode: user?.billingAddress?.postalCode || '',
        country: user?.billingAddress?.country || '',
      }
    },
  });

  const onSubmit = async (values: z.infer<typeof profileSchema>) => {
    if (!user) return;
    setIsLoading(true);
    try {
      await updateUserProfile(user.uid, values);
      toast({ title: 'Profile Updated', description: 'Your profile has been successfully updated.' });
      onSuccess();
      setOpen(false);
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
          Edit Profile
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>Update your personal and billing information.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="displayName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField control={form.control} name="photoURL" render={({ field }) => (
                <FormItem>
                  <FormLabel>Profile Picture URL</FormLabel>
                  <FormControl><Input placeholder="https://example.com/image.png" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl><Input placeholder="(123) 456-7890" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Separator />
            <p className="font-medium text-sm">Billing Address</p>

            <FormField control={form.control} name="billingAddress.street" render={({ field }) => (
                <FormItem>
                  <FormLabel>Street</FormLabel>
                  <FormControl><Input placeholder="123 Main St" {...field} /></FormControl>
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="billingAddress.city" render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl><Input placeholder="Anytown" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="billingAddress.state" render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <FormControl><Input placeholder="CA" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="billingAddress.postalCode" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal Code</FormLabel>
                      <FormControl><Input placeholder="12345" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="billingAddress.country" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl><Input placeholder="USA" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
            </div>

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

const InfoRow = ({ icon, label, value }: { icon: React.ElementType, label: string, value: string | undefined | null }) => {
    if (!value) return null;
    const Icon = icon;
    return (
        <div className="flex items-center text-sm">
            <Icon className="h-4 w-4 mr-3 text-muted-foreground" />
            <div>
                <span className="font-semibold">{label}: </span>
                <span className="text-muted-foreground">{value}</span>
            </div>
        </div>
    )
};


export default function UserProfilePage() {
  const { user, loading } = useAuth();

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase();
  };

  const formatAddress = (address: User['billingAddress']) => {
    if (!address) return 'Not provided';
    const parts = [address.street, address.city, address.state, address.postalCode, address.country];
    return parts.filter(Boolean).join(', ') || 'Not provided';
  }

  if (loading) {
    return (
        <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">My Profile</h1>
        <p className="text-muted-foreground mb-6">View and manage your account details.</p>
        <Card className="max-w-4xl">
          <CardHeader>
            <div className="flex items-center gap-4">
              <Skeleton className="h-20 w-20 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-5 w-64" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-52" />
            </div>
             <Separator />
             <div className="space-y-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-5 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return <div>Please log in to view your profile.</div>;
  }
  
  const handleSuccess = () => {
    window.location.reload();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight font-headline">My Profile</h1>
      <p className="text-muted-foreground mb-6">View and manage your account details.</p>
      <Card className="max-w-4xl">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-6">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.photoURL || undefined} alt={user.displayName ?? ''} />
                <AvatarFallback>{user.displayName ? getInitials(user.displayName) : 'U'}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl font-headline mb-1">{user.displayName || user.name}</CardTitle>
                <div className="space-y-1">
                    <InfoRow icon={Mail} label="Email" value={user.email} />
                    <InfoRow icon={Phone} label="Phone" value={user.phoneNumber} />
                </div>
              </div>
            </div>
            <EditProfileDialog onSuccess={handleSuccess} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-1">
                <h3 className="font-semibold text-lg">Account Info</h3>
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
            </div>
            <Separator />
            <div className="space-y-1">
                <h3 className="font-semibold text-lg">Billing Address</h3>
                <InfoRow icon={Home} label="Address" value={formatAddress(user.billingAddress)} />
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
