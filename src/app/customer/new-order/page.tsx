
'use client';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { createRepairOrder } from '@/lib/firebase/firestore.client';
import { Loader2, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { PageSkeleton } from '@/components/dashboard/PageSkeleton';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  deviceType: z.string().min(1, 'Please select a device type.'),
  deviceBrand: z.string().min(2, 'Brand is required.'),
  deviceModel: z.string().min(2, 'Model is required.'),
  issueCategory: z.enum(['hardware', 'software', 'other'], {
    required_error: "Please select an issue category."
  }),
  issueName: z.string().min(3, "Please specify the issue."),
  issueDescription: z.string(),
  preferredDate: z.date({
    required_error: 'A preferred date is required.',
  }),
});

const ISSUE_SUGGESTIONS = {
    hardware: ['Broken Screen', 'No Display', 'Battery Draining', 'Not Charging (Port Fault)', 'Speaker/Mic Issue', 'Camera Fault', 'Water Damage', 'Physical Damage'],
    software: ['OS/UI Crash', 'Boot Loop (Software)', 'FRP Lock', 'Slow Performance', 'App Crashes', 'Frequent Restarts', 'Virus/Malware Issue'],
};

export default function NewRepairRequestPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deviceType: '',
      deviceBrand: '',
      deviceModel: '',
      issueCategory: undefined,
      issueName: '',
      issueDescription: '',
    },
  });

  const issueCategory = useWatch({
      control: form.control,
      name: 'issueCategory',
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to create an order.' });
      return;
    }
    setIsLoading(true);
    try {
      await createRepairOrder({
        userId: user.uid,
        userName: user.displayName || user.email || 'Unknown',
        deviceType: values.deviceType as "mobile" | "laptop" | "tablet" | "other",
        deviceBrand: values.deviceBrand,
        deviceModel: values.deviceModel,
        category: values.issueCategory,
        issueDescription: `${values.issueName} - ${values.issueDescription}`, // Combine for backward compatibility
        issuePhotos: [], // Placeholder for photo URLs
        preferredDate: values.preferredDate,
      });
      toast({ title: 'Repair Request Submitted', description: 'We will review your request and get back to you shortly.' });
      router.push('/customer/orders');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message || 'Failed to submit repair request.' });
    } finally {
      setIsLoading(false);
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(Array.from(event.target.files));
    }
  };

  if (authLoading) {
    return <PageSkeleton title="Request a New Repair" description="Fill out the details below to submit your repair request."/>
  }

  return (
    <div className="space-y-6">
       <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Request a New Repair</h1>
            <p className="text-muted-foreground mb-6">Fill out the details below to submit your repair request.</p>
        </div>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline">Device & Issue Details</CardTitle>
          <CardDescription>The more details you provide, the faster we can help.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="deviceType"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Device Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger><SelectValue placeholder="Select a device type" /></SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="mobile">Mobile Phone</SelectItem>
                                <SelectItem value="laptop">Laptop</SelectItem>
                                <SelectItem value="tablet">Tablet</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="issueCategory"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Issue Category</FormLabel>
                            <Select onValueChange={(value) => {
                                field.onChange(value);
                                form.setValue('issueName', ''); // Reset issue name when category changes
                            }} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger><SelectValue placeholder="Select an issue category" /></SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="hardware">Hardware Issue</SelectItem>
                                <SelectItem value="software">Software Issue</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="deviceBrand" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Brand</FormLabel>
                        <FormControl><Input placeholder="e.g., Apple, Samsung" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="deviceModel" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Model</FormLabel>
                        <FormControl><Input placeholder="e.g., iPhone 14 Pro" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}/>
                </div>
                
                {/* Dynamic Issue Input */}
                <div className="space-y-2">
                    {(issueCategory === 'hardware' || issueCategory === 'software') && (
                        <FormField
                            control={form.control}
                            name="issueName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Issue</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger><SelectValue placeholder={`Select a ${issueCategory} issue`} /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {ISSUE_SUGGESTIONS[issueCategory].map(issue => (
                                        <SelectItem key={issue} value={issue}>{issue}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                    {issueCategory === 'other' && (
                        <FormField
                            control={form.control}
                            name="issueName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Issue Name</FormLabel>
                                <FormControl><Input placeholder="e.g., Custom modification" {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>

                <FormField control={form.control} name="issueDescription" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Additional Details</FormLabel>
                    <FormControl><Textarea placeholder="Describe the problem in more detail..." {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}/>
                <div className="space-y-2">
                    <Label htmlFor="issue-photos">Issue Photos (Optional)</Label>
                    <Input id="issue-photos" type="file" multiple onChange={handleFileChange} />
                    <p className="text-sm text-muted-foreground">Upload images of the issue. This helps us diagnose the problem faster.</p>
                </div>
                <FormField
                    control={form.control}
                    name="preferredDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Preferred Date for Repair</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn( "w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground" )}>
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date() } initialFocus />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Repair Request
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
