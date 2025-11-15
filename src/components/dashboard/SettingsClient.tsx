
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
          title: "Error Saving Settings",
          description: error.message || "Could not save settings. Check your permissions or the console for more details.",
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
    <div className="space-y-6">
        <Alert variant="destructive">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Admin-Only Area</AlertTitle>
            <AlertDescription>
                Only admins may edit this content. Changes saved here will affect the live website.
            </AlertDescription>
        </Alert>
      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="contact">Contact & Social</TabsTrigger>
          <TabsTrigger value="legal">Legal Pages</TabsTrigger>
        </TabsList>
        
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
                        <CardDescription>
                            Update the content for the footer columns below. You can use HTML tags (e.g., &lt;h2&gt;, &lt;p&gt;, &lt;a&gt;) for formatting.
                            <br />
                            <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm">
                                &lt;h2&gt;Welcome to 4Ucare!&lt;/h2&gt;
                            </code>
                            <br />
                            <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm">
                                &lt;p&gt;We offer the best repair services in your area.&lt;/p&gt;
                            </code>
                            <br />
                             <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm">
                                &lt;a href='/contact'&gt;Contact Us&lt;/a&gt;
                            </code>
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="footer-description">Footer Description</Label>
                            <Textarea id="footer-description" value={config.footer.description} onChange={(e) => handleInputChange('footer.description', e.target.value)} />
                        </div>
                        <Separator />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <div>
                                <Label htmlFor="footer-about">"About" Column HTML</Label>
                                <Textarea id="footer-about" value={config.footer.aboutColumn} onChange={(e) => handleInputChange('footer.aboutColumn', e.target.value)} rows={8} />
                                <p className="text-xs text-muted-foreground mt-2">Leave blank to hide this section.</p>
                            </div>
                            <div>
                                <Label htmlFor="footer-contact">"Contact" Column HTML</Label>
                                <Textarea id="footer-contact" value={config.footer.contactColumn} onChange={(e) => handleInputChange('footer.contactColumn', e.target.value)} rows={8} />
                                 <p className="text-xs text-muted-foreground mt-2">Leave blank to hide this section.</p>
                            </div>
                            <div>
                                <Label htmlFor="footer-legal">"Legal" Column HTML</Label>
                                <Textarea id="footer-legal" value={config.footer.legalColumn} onChange={(e) => handleInputChange('footer.legalColumn', e.target.value)} rows={8} />
                                 <p className="text-xs text-muted-foreground mt-2">Leave blank to hide this section.</p>
                            </div>
                            <div>
                                <Label htmlFor="footer-socials">"Socials" Column HTML</Label>
                                <Textarea id="footer-socials" value={config.footer.socialsColumn} onChange={(e) => handleInputChange('footer.socialsColumn', e.target.value)} rows={8} />
                                <p className="text-xs text-muted-foreground mt-2">Leave blank to hide this section.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center gap-4">
                    <Button onClick={() => handleSave('Homepage & Footer')} disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save All Homepage &amp; Footer Settings
                    </Button>
                    <p className="text-sm text-muted-foreground">Press 'Save' to update the site instantly.</p>
                </div>
            </div>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>Update your public contact information. This is separate from footer content.</CardDescription>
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
                <div className="flex items-center gap-4">
                    <Button onClick={() => handleSave('Contact Info')} disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Contact Information
                    </Button>
                     <p className="text-sm text-muted-foreground">Press 'Save' to update the site instantly.</p>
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
                  <Label htmlFor="terms-and-conditions">Terms &amp; Conditions</Label>
                  <Textarea id="terms-and-conditions" value={config.legal.termsAndConditions} onChange={(e) => handleInputChange('legal.termsAndConditions', e.target.value)} rows={10} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="refund-policy">Refund Policy</Label>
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

    