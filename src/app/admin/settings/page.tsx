
'use client';

import { useState } from "react";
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
import { siteConfig } from "@/lib/site-config";

export default function AdminSettingsPage() {
  const { toast } = useToast();

  // General State
  const [siteTitle, setSiteTitle] = useState(siteConfig.general.siteTitle);
  const [faviconUrl, setFaviconUrl] = useState(siteConfig.general.faviconUrl);
  
  // Footer State
  const [footerDescription, setFooterDescription] = useState(siteConfig.footer.description);
  const [footerLinks, setFooterLinks] = useState(siteConfig.footer.links.join('\n'));

  // Homepage State
  const [heroTitle, setHeroTitle] = useState(siteConfig.homepage.hero.title);
  const [heroSubtitle, setHeroSubtitle] = useState(siteConfig.homepage.hero.subtitle);
  const [heroCta, setHeroCta] = useState(siteConfig.homepage.hero.cta);
  
  const [servicesTitle, setServicesTitle] = useState(siteConfig.homepage.services.title);
  const [servicesSubtitle, setServicesSubtitle] = useState(siteConfig.homepage.services.subtitle);

  const [screenRepairTitle, setScreenRepairTitle] = useState(siteConfig.homepage.services.tabs.screen.title);
  const [screenRepairDesc, setScreenRepairDesc] = useState(siteConfig.homepage.services.tabs.screen.description);
  const [screenRepairFeatures, setScreenRepairFeatures] = useState(siteConfig.homepage.services.tabs.screen.features.join('\n'));

  const [batteryTitle, setBatteryTitle] = useState(siteConfig.homepage.services.tabs.battery.title);
  const [batteryDesc, setBatteryDesc] = useState(siteConfig.homepage.services.tabs.battery.description);
  const [batteryFeatures, setBatteryFeatures] = useState(siteConfig.homepage.services.tabs.battery.features.join('\n'));

  const [waterTitle, setWaterTitle] = useState(siteConfig.homepage.services.tabs.water.title);
  const [waterDesc, setWaterDesc] = useState(siteConfig.homepage.services.tabs.water.description);
  const [waterFeatures, setWaterFeatures] = useState(siteConfig.homepage.services.tabs.water.features.join('\n'));

  // Contact State
  const [contactEmail, setContactEmail] = useState(siteConfig.contact.email);
  const [contactPhone, setContactPhone] = useState(siteConfig.contact.phone);
  const [contactAddress, setContactAddress] = useState(siteConfig.contact.address);
  const [facebookUrl, setFacebookUrl] = useState(siteConfig.contact.socials.facebook);
  const [instagramUrl, setInstagramUrl] = useState(siteConfig.contact.socials.instagram);
  const [linkedinUrl, setLinkedinUrl] = useState(siteConfig.contact.socials.linkedin);
  const [twitterUrl, setTwitterUrl] = useState(siteConfig.contact.socials.twitter);

  // Legal State
  const [privacyPolicy, setPrivacyPolicy] = useState(siteConfig.legal.privacyPolicy);
  const [termsOfService, setTermsOfService] = useState(siteConfig.legal.termsOfService);

  const handleSave = (section: string) => {
    // In a real application, you would save this data to a database or a config file.
    toast({
      title: "Settings Saved",
      description: `Your ${section} settings have been updated.`,
    });
  };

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
                <Input id="site-title" value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} />
                <p className="text-sm text-muted-foreground">
                  The title that appears in the browser tab.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="favicon-url">Favicon URL</Label>
                <Input id="favicon-url" value={faviconUrl} onChange={(e) => setFaviconUrl(e.target.value)} />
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
                <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="hero">
                        <AccordionTrigger>Hero Section</AccordionTrigger>
                        <AccordionContent className="space-y-4 px-1">
                            <div className="space-y-2">
                                <Label htmlFor="hero-title">Title</Label>
                                <Input id="hero-title" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="hero-subtitle">Subtitle</Label>
                                <Textarea id="hero-subtitle" value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="hero-cta">Call to Action Button Text</Label>
                                <Input id="hero-cta" value={heroCta} onChange={(e) => setHeroCta(e.target.value)} />
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="services">
                        <AccordionTrigger>Services Section</AccordionTrigger>
                        <AccordionContent className="space-y-6 px-1">
                            <div className="space-y-2">
                                <Label htmlFor="services-title">Section Title</Label>
                                <Input id="services-title" value={servicesTitle} onChange={(e) => setServicesTitle(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="services-subtitle">Section Subtitle</Label>
                                <Textarea id="services-subtitle" value={servicesSubtitle} onChange={(e) => setServicesSubtitle(e.target.value)} />
                            </div>

                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="screen">
                                    <AccordionTrigger className="text-sm">Screen Repair Tab</AccordionTrigger>
                                    <AccordionContent className="space-y-4 px-1 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="screen-title">Title</Label>
                                            <Input id="screen-title" value={screenRepairTitle} onChange={(e) => setScreenRepairTitle(e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="screen-desc">Description</Label>
                                            <Textarea id="screen-desc" value={screenRepairDesc} onChange={(e) => setScreenRepairDesc(e.target.value)} />
                                        </div>
                                         <div className="space-y-2">
                                            <Label htmlFor="screen-features">Features (one per line)</Label>
                                            <Textarea id="screen-features" value={screenRepairFeatures} onChange={(e) => setScreenRepairFeatures(e.target.value)} rows={3} />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="battery">
                                    <AccordionTrigger className="text-sm">Battery Replacement Tab</AccordionTrigger>
                                     <AccordionContent className="space-y-4 px-1 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="battery-title">Title</Label>
                                            <Input id="battery-title" value={batteryTitle} onChange={(e) => setBatteryTitle(e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="battery-desc">Description</Label>
                                            <Textarea id="battery-desc" value={batteryDesc} onChange={(e) => setBatteryDesc(e.target.value)} />
                                        </div>
                                         <div className="space-y-2">
                                            <Label htmlFor="battery-features">Features (one per line)</Label>
                                            <Textarea id="battery-features" value={batteryFeatures} onChange={(e) => setBatteryFeatures(e.target.value)} rows={3} />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                 <AccordionItem value="water">
                                    <AccordionTrigger className="text-sm">Water Damage Tab</AccordionTrigger>
                                     <AccordionContent className="space-y-4 px-1 pt-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="water-title">Title</Label>
                                            <Input id="water-title" value={waterTitle} onChange={(e) => setWaterTitle(e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="water-desc">Description</Label>
                                            <Textarea id="water-desc" value={waterDesc} onChange={(e) => setWaterDesc(e.target.value)} />
                                        </div>
                                         <div className="space-y-2">
                                            <Label htmlFor="water-features">Features (one per line)</Label>
                                            <Textarea id="water-features" value={waterFeatures} onChange={(e) => setWaterFeatures(e.target.value)} rows={3} />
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
                  <Input id="contact-email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-phone">Contact Phone</Label>
                  <Input id="contact-phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-address">Business Address</Label>
                  <Input id="contact-address" value={contactAddress} onChange={(e) => setContactAddress(e.target.value)} />
                </div>

                <Separator />

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="facebook-url">Facebook URL</Label>
                      <Input 
                        id="facebook-url" 
                        value={facebookUrl}
                        onChange={(e) => setFacebookUrl(e.target.value)}
                      />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="instagram-url">Instagram URL</Label>
                      <Input 
                        id="instagram-url" 
                        value={instagramUrl}
                        onChange={(e) => setInstagramUrl(e.target.value)}
                      />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="linkedin-url">LinkedIn URL</Label>
                      <Input 
                        id="linkedin-url" 
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                      />
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="twitter-url">Twitter URL</Label>
                      <Input 
                        id="twitter-url" 
                        value={twitterUrl}
                        onChange={(e) => setTwitterUrl(e.target.value)}
                      />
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
                  <Textarea 
                    id="privacy-policy" 
                    value={privacyPolicy}
                    onChange={(e) => setPrivacyPolicy(e.target.value)}
                    rows={10}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="terms-of-service">Terms of Service</Label>
                  <Textarea 
                    id="terms-of-service" 
                    value={termsOfService}
                    onChange={(e) => setTermsOfService(e.target.value)}
                    rows={10}
                  />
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
                <Textarea 
                  id="footer-description" 
                  value={footerDescription}
                  onChange={(e) => setFooterDescription(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Copyright information or any custom text for the footer.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="footer-links">Footer Links (not yet implemented)</Label>
                <Textarea 
                  id="footer-links" 
                  value={footerLinks}
                  onChange={(e) => setFooterLinks(e.target.value)}
                  disabled
                />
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

    