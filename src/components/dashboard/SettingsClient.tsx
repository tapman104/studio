
'use client';

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { saveSiteConfig } from "@/lib/firebase/firestore.client";
import { SiteConfig, defaultFooterHtml } from "@/lib/site-config";
import { Loader2, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export default function SettingsClient({ initialConfig }: { initialConfig: SiteConfig }) {
  const { toast } = useToast();
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [footerHtml, setFooterHtml] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFooterLoading, setIsFooterLoading] = useState(true);

  useEffect(() => {
    const footerDocRef = doc(db, "siteConfig", "footer");
    const unsubscribe = onSnapshot(footerDocRef, (doc) => {
      if (doc.exists()) {
        setFooterHtml(doc.data().html);
      } else {
        setFooterHtml(defaultFooterHtml);
      }
      setIsFooterLoading(false);
    });
    return () => unsubscribe();
  }, []);
  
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
      await saveSiteConfig(config);
      toast({
        title: "Settings Saved",
        description: `Your ${section} settings have been updated successfully.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error Saving Settings",
        description: error.message || "Could not save settings. Check permissions or console for details.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveFooter = async () => {
    setIsLoading(true);
    try {
      const footerDocRef = doc(db, "siteConfig", "footer");
      await setDoc(footerDocRef, { html: footerHtml });
      toast({
        title: "Footer Saved",
        description: "Your footer content has been updated successfully.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error Saving Footer",
        description: error.message || "Could not save footer. Check permissions or console for details.",
      });
    } finally {
      setIsLoading(false);
    }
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general">
            <Card>
                <CardHeader>
                    <CardTitle>General Site Settings</CardTitle>
                    <CardDescription>Manage your website's global settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="site-title">Site Title</Label>
                        <Input id="site-title" value={config.general.siteTitle} onChange={(e) => handleInputChange('general.siteTitle', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="contact-email">Contact Email</Label>
                        <Input id="contact-email" value={config.contact.email} onChange={(e) => handleInputChange('contact.email', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="contact-phone">Contact Phone</Label>
                        <Input id="contact-phone" value={config.contact.phone} onChange={(e) => handleInputChange('contact.phone', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="contact-address">Contact Address</Label>
                        <Input id="contact-address" value={config.contact.address} onChange={(e) => handleInputChange('contact.address', e.target.value)} />
                    </div>
                </CardContent>
            </Card>
            <div className="flex items-center gap-4 mt-6">
                <Button onClick={() => handleSave('General')} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save General Settings
                </Button>
            </div>
        </TabsContent>

        <TabsContent value="homepage">
            <Card>
                <CardHeader>
                    <CardTitle>Homepage Content</CardTitle>
                    <CardDescription>Edit the HTML for the main sections of your homepage (Hero, Features, About, Contact).</CardDescription>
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
            <div className="flex items-center gap-4 mt-6">
                <Button onClick={() => handleSave('Homepage')} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Homepage Content
                </Button>
            </div>
        </TabsContent>

        <TabsContent value="footer">
            <Card>
                <CardHeader>
                    <CardTitle>Footer Content</CardTitle>
                    <CardDescription>
                        Edit the raw HTML for the entire site footer. Your changes will appear live across the site.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="footer-html">Footer HTML</Label>
                        <Textarea 
                            id="footer-html" 
                            value={footerHtml} 
                            onChange={(e) => setFooterHtml(e.target.value)} 
                            rows={20} 
                            disabled={isFooterLoading}
                        />
                    </div>
                </CardContent>
            </Card>
            <div className="flex items-center gap-4 mt-6">
                <Button onClick={handleSaveFooter} disabled={isLoading || isFooterLoading}>
                    {(isLoading || isFooterLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Footer Content
                </Button>
            </div>
        </TabsContent>
        
      </Tabs>
      </div>
  );
}
