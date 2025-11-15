'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { updateSiteFooterConfig } from '@/lib/firebase/firestore.client';

export default function SettingsClient({ initialFooterHtml }: { initialFooterHtml: string }) {
  const [footerHtml, setFooterHtml] = useState(initialFooterHtml);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSiteFooterConfig(footerHtml);
      toast({
        title: 'Settings Saved',
        description: 'Your website configuration has been updated.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Saving Settings',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
        <Alert variant="destructive">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Admin-Only Area</AlertTitle>
            <AlertDescription>
                Changes saved here will affect the live website content. Only administrators can perform this action.
            </AlertDescription>
        </Alert>
        <Card>
          <CardHeader>
            <CardTitle>Footer HTML</CardTitle>
            <CardDescription>
              Edit the raw HTML for the site-wide footer.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={footerHtml}
              onChange={(e) => setFooterHtml(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
              placeholder="Enter footer HTML here..."
            />
             <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Footer
            </Button>
          </CardContent>
        </Card>
    </div>
  );
}
