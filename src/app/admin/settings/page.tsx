'use client';
import { useState, useEffect } from 'react';
import SettingsClient from '@/components/dashboard/SettingsClient';
import { getSiteContentConfig } from '@/lib/firebase/firestore.client';
import type { SiteConfig } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

function SettingsPageSkeleton() {
    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">Site Configuration</h1>
                <p className="text-muted-foreground mb-6">Manage your website's general settings, content, and contact information.</p>
            </div>
            <Skeleton className="h-[400px] w-full rounded-lg" />
        </div>
    )
}

export default function AdminSettingsPage() {
    const [initialContent, setInitialContent] = useState<SiteConfig | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getSiteContentConfig().then(content => {
            setInitialContent(content);
            setLoading(false);
        });
    }, []);

    if (loading || !initialContent) {
        return <SettingsPageSkeleton />;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Site Configuration</h1>
            <p className="text-muted-foreground mb-6">Manage your website's general settings, content, and contact information.</p>
            <SettingsClient
                initialContent={initialContent}
            />
        </div>
    );
}
