
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { saveSiteConfig } from "@/lib/firebase/firestore.client";
import { SiteConfig } from "@/lib/site-config";
import { Loader2 } from "lucide-react";

export default function SettingsClient({ initialConfig }: { initialConfig: SiteConfig }) {
  const { toast } = useToast();
  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [isLoading, setIsLoading] = useState(false);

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

  const handleSave = (section: string) => {
    if (!config) return;
    setIsLoading(true);
    saveSiteConfig(config)
      .then(() => {
        toast({
          title: "Settings Saved",
          description: `Your ${section} settings have been updated.`,
        });
      })
      .catch(error => {
        toast({
          variant: "destructive",
          title: "Error Saving",
          description: "Could not save settings to the database.",
        });
      })
      .finally(() => {
          setIsLoading(false);
      });
  };

  if (!config) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="contact">Contact &amp; Social</TabsTrigger>
          <TabsTrigger value="legal">Legal Pages</TabsTrigger>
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
                <Button onClick={() => handleSave('General')} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save General Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="homepage">
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Hero Section</CardTitle>
                        <CardDescription>The main headline and call to action on your homepage.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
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
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Features Section</CardTitle>
                        <CardDescription>Highlight the key features of your service.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="features-title">Section Title</Label>
                            <Input id="features-title" value={config.homepage.features.title} onChange={(e) => handleInputChange('homepage.features.title', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="features-subtitle">Section Subtitle</Label>
                            <Textarea id="features-subtitle" value={config.homepage.features.subtitle} onChange={(e) => handleInputChange('homepage.features.subtitle', e.target.value)} />
                        </div>
                        <Separator />
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {config.homepage.features.items.map((item, index) => (
                                <div key={index} className="space-y-4 p-4 border rounded-lg">
                                    <h4 className="font-semibold text-center">Feature {index + 1}</h4>
                                    <div className="space-y-2">
                                        <Label htmlFor={`feature-icon-${index}`}>Icon Name</Label>
                                        <Input id={`feature-icon-${index}`} value={item.icon} onChange={(e) => handleInputChange(`homepage.features.items.${index}.icon`, e.target.value)} />
                                        <p className="text-xs text-muted-foreground">Use any name from lucide-react icons.</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor={`feature-title-${index}`}>Title</Label>
                                        <Input id={`feature-title-${index}`} value={item.title} onChange={(e) => handleInputChange(`homepage.features.items.${index}.title`, e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor={`feature-desc-${index}`}>Description</Label>
                                        <Textarea id={`feature-desc-${index}`} value={item.description} onChange={(e) => handleInputChange(`homepage.features.items.${index}.description`, e.target.value)} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Services Section</CardTitle>
                        <CardDescription>The introductory text for your services.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="services-title">Section Title</Label>
                            <Input id="services-title" value={config.homepage.services.title} onChange={(e) => handleInputChange('homepage.services.title', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="services-subtitle">Section Subtitle</Label>
                            <Textarea id="services-subtitle" value={config.homepage.services.subtitle} onChange={(e) => handleInputChange('homepage.services.subtitle', e.target.value)} />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Request a Repair Section</CardTitle>
                        <CardDescription>The introductory text for the repair request form.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="request-title">Section Title</Label>
                            <Input id="request-title" value={config.homepage.requestRepair.title} onChange={(e) => handleInputChange('homepage.requestRepair.title', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="request-subtitle">Section Subtitle</Label>
                            <Textarea id="request-subtitle" value={config.homepage.requestRepair.subtitle} onChange={(e) => handleInputChange('homepage.requestRepair.subtitle', e.target.value)} />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Footer</CardTitle>
                        <CardDescription>Edit the content displayed in your site's footer.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="footer-description">Footer Description</Label>
                            <Textarea id="footer-description" value={config.footer.description} onChange={(e) => handleInputChange('footer.description', e.target.value)} />
                        </div>
                        <Separator />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h4 className="font-semibold mb-2">"About" Links</h4>
                                {config.footer.links.map((link, index) => (
                                    <div key={index} className="flex items-center gap-2 mb-2">
                                        <Input value={link.label} onChange={(e) => handleInputChange(`footer.links.${index}.label`, e.target.value)} placeholder="Link Label" />
                                        <Input value={link.href} onChange={(e) => handleInputChange(`footer.links.${index}.href`, e.target.value)} placeholder="URL (e.g. /about)" />
                                    </div>
                                ))}
                            </div>
                            <div>
                                <h4 className="font-semibold mb-2">"Contact" Links</h4>
                                {config.footer.contact.map((link, index) => (
                                    <div key={index} className="flex items-center gap-2 mb-2">
                                        <Input value={link.label} onChange={(e) => handleInputChange(`footer.contact.${index}.label`, e.target.value)} placeholder="Link Label" />
                                        <Input value={link.href} onChange={(e) => handleInputChange(`footer.contact.${index}.href`, e.target.value)} placeholder="URL (e.g. /contact)" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Button onClick={() => handleSave('Homepage')} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save All Homepage &amp; Footer Settings
                </Button>
            </div>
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
                    <Button onClick={() => handleSave('Contact & Social')} disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Contact Settings
                    </Button>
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
                    <Button onClick={() => handleSave('Legal Pages')} disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Legal Content
                    </Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
  );
}

    