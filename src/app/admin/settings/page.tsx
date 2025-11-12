
'use client';

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Separator } from "@/components/ui/separator";
import { getSiteConfig, saveSiteConfig } from "@/lib/firebase/firestore.client";
import { SiteConfig, siteConfig as defaultConfig } from "@/lib/site-config";
import { Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      setIsLoading(true);
      const fetchedConfig = await getSiteConfig();
      setConfig(fetchedConfig);
      setIsLoading(false);
    };
    fetchConfig();
  }, []);

  const handleInputChange = (path: string, value: any) => {
    if (!config) return;
    const keys = path.split('.');
    setConfig(prevConfig => {
      const newConfig = JSON.parse(JSON.stringify(prevConfig)); // Deep copy
      let current = newConfig;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  };

  const handleArrayChange = (path: string, value: string) => {
    handleInputChange(path, value.split('\n'));
  };

  const handleSave = async (section: string) => {
    if (!config) return;
    try {
      await saveSiteConfig(config);
      toast({
        title: "Settings Saved",
        description: `Your ${section} settings have been updated.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error Saving",
        description: "Could not save settings to the database.",
      });
    }
  };

  if (isLoading || !config) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Site Configuration</h1>
        <p className="text-muted-foreground">Manage your website's general settings, content, and contact information.</p>
      </div>

      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="contact">Contact &amp; Social</TabsTrigger>
          <TabsTrigger value="legal">Legal Pages</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Manage your site's title and branding.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="site-title">Site Title</Label>
                <Input id="site-title" value={config.general.siteTitle} onChange={(e) => handleInputChange('general.siteTitle', e.target.value)} />
                <p className="text-sm text-muted-foreground">
                  The title that appears in the browser tab.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="favicon-url">Favicon URL</Label>
                <Input id="favicon-url" value={config.general.faviconUrl} onChange={(e) => handleInputChange('general.faviconUrl', e.target.value)} />
                <p className="text-sm text-muted-foreground">
                  The URL of the small icon that appears in the browser tab.
                </p>
              </div>
              <div>
                <Button onClick={() => handleSave('General')}>Save General Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="homepage">
          <Card>
            <CardHeader>
              <CardTitle>Homepage Content</CardTitle>
              <CardDescription>Edit the content displayed on your landing page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <Accordion type="single" collapsible className="w-full" defaultValue="hero">
                    <AccordionItem value="hero">
                        <AccordionTrigger>Hero Section</AccordionTrigger>
                        <AccordionContent className="space-y-4 px-1">
                            <div className="space-y-2">
                                <Label htmlFor="hero-title">Title</Label>
                                <Input id="hero-title" value={config.homepage.hero.title} onChange={(e) => handleInputChange('homepage.hero.title', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="hero-subtitle">Subtitle</Label>
                                <Textarea id="hero-subtitle" value={config.homepage.hero.subtitle} onChange={(e) => handleInputChange('homepage.hero.subtitle', e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="hero-cta">Call to Action Button Text</Label>
                                <Input id="hero-cta" value={config.homepage.hero.cta} onChange={(e) => handleInputChange('homepage.hero.cta', e.target.value)} />
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="services">
                        <AccordionTrigger>Services Section</AccordionTrigger>
                        <AccordionContent className="space-y-6 px-1">
                            <div className="space-y-2">
                                <Label htmlFor="services-title">Section Title</Label>
                                <Input id="services-title" value={config.homepage.services.title} onChange={(e) => handleInputChange('homepage.services.title', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="services-subtitle">Section Subtitle</Label>
                                <Textarea id="services-subtitle" value={config.homepage.services.subtitle} onChange={(e) => handleInputChange('homepage.services.subtitle', e.target.value)} />
                            </div>

                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="screen">
                                    <AccordionTrigger className="text-sm">Screen Repair Tab</AccordionTrigger>
                                    <AccordionContent className="space-y-4 px-1 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="screen-title">Title</Label>
                                            <Input id="screen-title" value={config.homepage.services.tabs.screen.title} onChange={(e) => handleInputChange('homepage.services.tabs.screen.title', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="screen-desc">Description</Label>
                                            <Textarea id="screen-desc" value={config.homepage.services.tabs.screen.description} onChange={(e) => handleInputChange('homepage.services.tabs.screen.description', e.target.value)} />
                                        </div>
                                         <div className="space-y-2">
                                            <Label htmlFor="screen-features">Features (one per line)</Label>
                                            <Textarea id="screen-features" value={config.homepage.services.tabs.screen.features.join('\n')} onChange={(e) => handleArrayChange('homepage.services.tabs.screen.features', e.target.value)} rows={3} />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="battery">
                                    <AccordionTrigger className="text-sm">Battery Replacement Tab</AccordionTrigger>
                                     <AccordionContent className="space-y-4 px-1 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="battery-title">Title</Label>
                                            <Input id="battery-title" value={config.homepage.services.tabs.battery.title} onChange={(e) => handleInputChange('homepage.services.tabs.battery.title', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="battery-desc">Description</Label>
                                            <Textarea id="battery-desc" value={config.homepage.services.tabs.battery.description} onChange={(e) => handleInputChange('homepage.services.tabs.battery.description', e.target.value)} />
                                        </div>
                                         <div className="space-y-2">
                                            <Label htmlFor="battery-features">Features (one per line)</Label>
                                            <Textarea id="battery-features" value={config.homepage.services.tabs.battery.features.join('\n')} onChange={(e) => handleArrayChange('homepage.services.tabs.battery.features', e.target.value)} rows={3} />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                 <AccordionItem value="water">
                                    <AccordionTrigger className="text-sm">Water Damage Tab</AccordionTrigger>
                                     <AccordionContent className="space-y-4 px-1 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="water-title">Title</Label>
                                            <Input id="water-title" value={config.homepage.services.tabs.water.title} onChange={(e) => handleInputChange('homepage.services.tabs.water.title', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="water-desc">Description</Label>
                                            <Textarea id="water-desc" value={config.homepage.services.tabs.water.description} onChange={(e) => handleInputChange('homepage.services.tabs.water.description', e.target.value)} />
                                        </div>
                                         <div className="space-y-2">
                                            <Label htmlFor="water-features">Features (one per line)</Label>
                                            <Textarea id="water-features" value={config.homepage.services.tabs.water.features.join('\n')} onChange={(e) => handleArrayChange('homepage.services.tabs.water.features', e.target.value)} rows={3} />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>

                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
                <div>
                    <Button onClick={() => handleSave('Homepage')}>Save Homepage Settings</Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Contact &amp; Social</CardTitle>
              <CardDescription>Update your public contact information and social media links.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="space-y-2">
                  <Label htmlFor="contact-email">Contact Email</Label>
                  <Input id="contact-email" value={config.contact.email} onChange={(e) => handleInputChange('contact.email', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-phone">Contact Phone</Label>
                  <Input id="contact-phone" value={config.contact.phone} onChange={(e) => handleInputChange('contact.phone', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-address">Business Address</Label>
                  <Input id="contact-address" value={config.contact.address} onChange={(e) => handleInputChange('contact.address', e.target.value)} />
                </div>

                <Separator />

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="facebook-url">Facebook URL</Label>
                      <Input id="facebook-url" value={config.contact.socials.facebook} onChange={(e) => handleInputChange('contact.socials.facebook', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="instagram-url">Instagram URL</Label>
                      <Input id="instagram-url" value={config.contact.socials.instagram} onChange={(e) => handleInputChange('contact.socials.instagram', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="linkedin-url">LinkedIn URL</Label>
                      <Input id="linkedin-url" value={config.contact.socials.linkedin} onChange={(e) => handleInputChange('contact.socials.linkedin', e.target.value)} />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="twitter-url">Twitter URL</Label>
                      <Input id="twitter-url" value={config.contact.socials.twitter} onChange={(e) => handleInputChange('contact.socials.twitter', e.target.value)} />
                    </div>
                </div>

                <div>
                    <Button onClick={() => handleSave('Contact & Social')}>Save Contact Settings</Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="legal">
          <Card>
            <CardHeader>
              <CardTitle>Legal Pages</CardTitle>
              <CardDescription>Edit the content for your privacy policy and terms of service.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="space-y-2">
                  <Label htmlFor="privacy-policy">Privacy Policy</Label>
                  <Textarea id="privacy-policy" value={config.legal.privacyPolicy} onChange={(e) => handleInputChange('legal.privacyPolicy', e.target.value)} rows={10} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="terms-of-service">Terms of Service</Label>
                  <Textarea id="terms-of-service" value={config.legal.termsOfService} onChange={(e) => handleInputChange('legal.termsOfService', e.target.value)} rows={10} />
                </div>
                 <div>
                    <Button onClick={() => handleSave('Legal Pages')}>Save Legal Content</Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle>Footer Details</CardTitle>
              <CardDescription>Edit the content of your website's footer.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="footer-description">Footer Description</Label>
                <Textarea id="footer-description" value={config.footer.description} onChange={(e) => handleInputChange('footer.description', e.target.value)} />
                <p className="text-sm text-muted-foreground">
                  Copyright information or any custom text for the footer.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="footer-links">Footer Links (not yet implemented)</Label>
                <Textarea id="footer-links" value={config.footer.links.join('\n')} onChange={(e) => handleArrayChange('footer.links', e.target.value)} disabled />
                 <p className="text-sm text-muted-foreground">
                  Enter one link label per line. The URL will be configured elsewhere.
                </p>
              </div>
              <div>
                <Button onClick={() => handleSave('Footer')}>Save Footer Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
