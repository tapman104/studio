'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { FileQuestion, UserX } from 'lucide-react';

export function PageHeader({ title, description }: { title: string, description: string }) {
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
        </div>
    )
}

export function PageSkeleton() {
    return (
        <div className="space-y-6 mt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
            </div>
            <Skeleton className="h-96 w-full rounded-lg" />
        </div>
    )
}

export function NotLoggedIn() {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <UserX className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold">Authentication Required</h2>
            <p className="text-muted-foreground mt-2">Please log in to access this page.</p>
        </div>
    );
}

export function EmptyState({ message }: { message: string }) {
     return (
        <Card className="mt-6">
            <CardContent className="flex flex-col items-center justify-center h-64 text-center">
                <FileQuestion className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">{message}</p>
            </CardContent>
        </Card>
    );
}

export function ErrorState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center py-16 text-destructive">
            <UserX className="h-16 w-16 mb-4" />
            <h2 className="text-2xl font-semibold">An Error Occurred</h2>
            <p className="mt-2">{message}</p>
        </div>
    );
}
