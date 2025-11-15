
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { saveSiteConfig } from "@/lib/firebase/firestore.client";
import { SiteConfig } from "@/lib/site-config";
import { Loader2, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function SettingsClient({ initialConfig }: { initialConfig: SiteConfig }) {
  const { toast } = useToast();
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (path: string, value: any) => {
    setConfig(prevConfig => {
      const newConfig = JSON.parse(JSON.stringify(prevConfig)); // Deep copy
      const keys = path.split('.');
      let current: any = newConfig;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]] = current[keys[i]] || {};
      }
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  };

  const handleSave = async (section: string) => {
    if (!config) return;
    setIsLoading(true);
    try {
      // The 'await' is crucial. It waits for the save operation to complete or fail.
      await saveSiteConfig(config);
      toast({
        title: "Settings Saved",
        description: `Your ${section} settings have been updated successfully.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error Saving Settings",
        description: error.message || "Could not save settings. Check your permissions or the console for more details.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!config) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <Alert variant="destructive">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Admin-Only Area</AlertTitle>
            <AlertDescription>
                Changes saved here will affect the live website content. Only administrators can perform this action.
            </AlertDescription>
        </Alert>
      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="homepage">Homepage & Footer</TabsTrigger>
          <TabsTrigger value="legal">Legal Pages</TabsTrigger>
        </TabsList>
        
        <TabsContent value="homepage">
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Homepage Content</CardTitle>
                        <CardDescription>Edit the raw HTML for the main sections of your homepage (Hero, Features, About, Contact).</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="hero-html">Hero Section HTML</Label>
                            <Textarea id="hero-html" value={config.homepage.heroHtml} onChange={(e) => handleInputChange('homepage.heroHtml', e.target.value)} rows={8} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="features-html">Features/Services Section HTML</Label>
                            <Textarea id="features-html" value={config.homepage.featuresHtml} onChange={(e) => handleInputChange('homepage.featuresHtml', e.target.value)} rows={12}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="about-html">About Section HTML</Label>
                            <Textarea id="about-html" value={config.homepage.aboutHtml} onChange={(e) => handleInputChange('homepage.aboutHtml', e.target.value)} rows={12}/>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="contact-html">Contact Section HTML</Label>
                            <Textarea id="contact-html" value={config.homepage.contactHtml} onChange={(e) => handleInputChange('homepage.contactHtml', e.target.value)} rows={12}/>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Footer Content</CardTitle>
                        <CardDescription>
                            Edit the raw HTML for the site footer. This appears on all public pages.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="footer-html">Footer HTML</Label>
                            <Textarea id="footer-html" value={config.footerHtml} onChange={(e) => handleInputChange('footerHtml', e.target.value)} rows={10} />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center gap-4">
                    <Button onClick={() => handleSave('Homepage & Footer')} disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Homepage &amp; Footer
                    </Button>
                    <p className="text-sm text-muted-foreground">Press 'Save' to update the site instantly.</p>
                </div>
            </div>
        </TabsContent>
        
        <TabsContent value="legal">
          <Card>
            <CardHeader>
              <CardTitle>Legal Pages Content</CardTitle>
              <CardDescription>Edit the HTML content for your privacy policy, terms, and legal notice. This content appears on the /legal page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="space-y-2">
                  <Label htmlFor="privacy-policy">Privacy Policy HTML</Label>
                  <Textarea id="privacy-policy" value={config.legal.privacyPolicy} onChange={(e) => handleInputChange('legal.privacyPolicy', e.target.value)} rows={10} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="terms-and-conditions">Terms &amp; Conditions HTML</Label>
                  <Textarea id="terms-and-conditions" value={config.legal.termsAndConditions} onChange={(e) => handleInputChange('legal.termsAndConditions', e.target.value)} rows={10} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="refund-policy">Legal Notice HTML</Label>
                  <Textarea id="refund-policy" value={config.legal.refundPolicy} onChange={(e) => handleInputChange('legal.refundPolicy', e.target.value)} rows={10} />
                </div>
                 <div className="flex items-center gap-4">
                    <Button onClick={() => handleSave('Legal Pages')} disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Legal Content
                    </Button>
                    <p className="text-sm text-muted-foreground">Press 'Save' to update the site instantly.</p>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
  );
}
