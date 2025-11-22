
import { Skeleton } from '@/components/ui/skeleton';

export function PageSkeleton({ title, description, children }: { title: string, description: string, children?: React.ReactNode }) {
    return (
        <div className="space-y-6 animate-pulse">
            <div>
                <Skeleton className="h-8 w-1/2 mb-2" />
                <Skeleton className="h-5 w-3/4" />
            </div>
            {children || <Skeleton className="h-96 w-full" />}
        </div>
    );
}

    