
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

export default function AdminSettingsPage() {
  const { toast } = useToast();

  // General State
  const [siteTitle, setSiteTitle] = useState("4uCare - Professional Device Repair");
  const [faviconUrl, setFaviconUrl] = useState("/favicon.ico");
  
  // Footer State
  const [footerDescription, setFooterDescription] = useState("© 2024 4u care. All rights reserved.");
  const [footerLinks, setFooterLinks] = useState("Privacy Policy\nTerms of Service");

  // Homepage State
  const [heroTitle, setHeroTitle] = useState("Expert Care for Your Devices");
  const [heroSubtitle, setHeroSubtitle] = useState("Fast, reliable, and professional repairs for all your electronics. We bring your devices back to life.");
  const [heroCta, setHeroCta] = useState("Get a Free Quote");
  
  const [servicesTitle, setServicesTitle] = useState("Our Core Services");
  const [servicesSubtitle, setServicesSubtitle] = useState("We specialize in a wide range of electronic repairs. Here are some of our most requested services.");

  const [screenRepairTitle, setScreenRepairTitle] = useState("Cracked Screen Replacement");
  const [screenRepairDesc, setScreenRepairDesc] = useState("Don't let a shattered screen ruin your day. We provide quick and affordable screen replacements for all major phone and tablet brands, using only high-quality parts.");
  const [screenRepairFeatures, setScreenRepairFeatures] = useState("OEM-quality replacement screens\nSame-day service available\nIncludes a 90-day warranty");

  const [batteryTitle, setBatteryTitle] = useState("Expert Battery Replacement");
  const [batteryDesc, setBatteryDesc] = useState("Is your device dying too quickly? A new battery can restore its life. We offer fast battery replacement services to get you back to full power in no time.");
  const [batteryFeatures, setBatteryFeatures] = useState("High-capacity, certified batteries\nProfessional installation\nImproves performance and longevity");

  const [waterTitle, setWaterTitle] = useState("Water Damage Restoration");
  const [waterDesc, setWaterDesc] = useState("Accidents happen. If your device took a dive, turn it off immediately and bring it to us. Our diagnostic and cleaning process can often save water-damaged electronics.");
  const [waterFeatures, setWaterFeatures] = useState("Advanced ultrasonic cleaning\nComponent-level diagnostics\nHigh success rate for recovery");

  // Contact State
  const [contactEmail, setContactEmail] = useState("contact@4ucare.com");
  const [contactPhone, setContactPhone] = useState("1-800-555-4CARE");
  const [contactAddress, setContactAddress] = useState("123 Repair Rd, Tech City, 12345");
  const [facebookUrl, setFacebookUrl] = useState("https://facebook.com/your-page");
  const [instagramUrl, setInstagramUrl] = useState("https://instagram.com/your-profile");
  const [linkedinUrl, setLinkedinUrl] = useState("https://linkedin.com/company/your-company");
  const [twitterUrl, setTwitterUrl] = useState("https://twitter.com/your-handle");

  // Legal State
  const [privacyPolicy, setPrivacyPolicy] = useState("Your privacy is important to us. It is 4uCare's policy to respect your privacy regarding any information we may collect from you across our website...");
  const [termsOfService, setTermsOfService] = useState("By accessing the website at https://4ucare.com, you are agreeing to be bound by these terms of service, all applicable laws and regulations...");

  const handleSave = (section: string) => {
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
                <Label htmlFor="footer-links">Footer Links</Label>
                <Textarea 
                  id="footer-links" 
                  value={footerLinks}
                  onChange={(e) => setFooterLinks(e.target.value)}
                />
                 <p className="text-sm text-muted-foreground">
                  Enter one link label per line. The URL will be configured elsewhere.
                </p>
              </div>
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
                <Button onClick={() => handleSave('Footer')}>Save Footer Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}

    