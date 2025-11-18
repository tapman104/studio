
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { updateSiteContentConfig } from '@/lib/firebase/firestore.client';
import type { SiteConfig } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

type SettingsClientProps = {
  initialContent: SiteConfig;
}

export default function SettingsClient({ initialContent }: SettingsClientProps) {
  const [content, setContent] = useState<SiteConfig>(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Handle nested service feature editing
    if (name.startsWith('feature-')) {
      const [_, indexStr, field] = name.split('-');
      const index = parseInt(indexStr, 10);
      
      setContent(prev => {
        const newFeatures = [...(prev.services?.features || [])];
        if (!newFeatures[index]) newFeatures[index] = { title: '', description: '' };
        newFeatures[index] = { ...newFeatures[index], [field]: value };
        return { ...prev, services: { ...prev.services, features: newFeatures }};
      });
      return;
    }

    // Handle nested properties
    const keys = name.split('.');
    if (keys.length > 1) {
        const [section, key] = keys;
        setContent(prev => ({
            ...prev,
            [section]: {
                // @ts-ignore
                ...prev[section],
                [key]: value,
            }
        }));
    } else {
        setContent(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSiteContentConfig(content);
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

        <Tabs defaultValue="hero">
            <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="hero">Hero</TabsTrigger>
                <TabsTrigger value="services">Services Section</TabsTrigger>
                <TabsTrigger value="contact">Contact & Social</TabsTrigger>
                <TabsTrigger value="legal">Legal Pages</TabsTrigger>
                <TabsTrigger value="footer">Footer</TabsTrigger>
            </TabsList>

            <TabsContent value="hero">
                 <Card>
                    <CardHeader>
                        <CardTitle>Homepage Hero</CardTitle>
                        <CardDescription>Manage the content of the main hero section on your homepage.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="hero.title">Hero Title</Label>
                            <Input id="hero.title" name="hero.title" value={content.hero?.title || ''} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="hero.subtitle">Hero Subtitle</Label>
                            <Input id="hero.subtitle" name="hero.subtitle" value={content.hero?.subtitle || ''} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="hero.buttonText">Hero Button Text</Label>
                            <Input id="hero.buttonText" name="hero.buttonText" value={content.hero?.buttonText || ''} onChange={handleInputChange} />
                        </div>
                         <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Hero Settings
                        </Button>
                    </CardContent>
                </Card>
            </TabsContent>
            
            <TabsContent value="services">
                 <Card>
                    <CardHeader>
                        <CardTitle>Services Section</CardTitle>
                        <CardDescription>Manage the content displayed in the "Our Core Services" section of the homepage.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                         <div className="space-y-2">
                            <Label htmlFor="services.title">Section Title</Label>
                            <Input id="services.title" name="services.title" value={content.services?.title || ''} onChange={handleInputChange} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {(content.services?.features || []).map((feature, index) => (
                                <div key={index} className="p-4 border rounded-lg space-y-2">
                                     <Label htmlFor={`feature-${index}-title`}>Feature {index + 1} Title</Label>
                                    <Input id={`feature-${index}-title`} name={`feature-${index}-title`} value={feature.title} onChange={handleInputChange} />
                                    <Label htmlFor={`feature-${index}-description`}>Feature {index + 1} Description</Label>
                                    <Textarea id={`feature-${index}-description`} name={`feature-${index}-description`} value={feature.description} onChange={handleInputChange} />
                                </div>
                            ))}
                        </div>
                         <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Services Settings
                        </Button>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="contact">
                 <Card>
                    <CardHeader>
                        <CardTitle>Contact & Social</CardTitle>
                        <CardDescription>Manage the contact details and social media links displayed on your site, primarily in the footer.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                         <div className="space-y-2">
                            <Label htmlFor="contact.title">Contact Title</Label>
                            <Input id="contact.title" name="contact.title" value={content.contact?.title || ''} onChange={handleInputChange} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="contact.address">Contact Details (Address, Email, etc.)</Label>
                            <Textarea id="contact.address" name="contact.address" value={content.contact?.address || ''} onChange={handleInputChange} placeholder="4u mobile kanjikode palakkad&#10;Email: 4ucare@outlook.com" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contact.whatsappUrl">WhatsApp URL</Label>
                            <Input id="contact.whatsappUrl" name="contact.whatsappUrl" value={content.contact?.whatsappUrl || ''} onChange={handleInputChange} placeholder="https://wa.me/..." />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="contact.youtubeUrl">YouTube URL</Label>
                            <Input id="contact.youtubeUrl" name="contact.youtubeUrl" value={content.contact?.youtubeUrl || ''} onChange={handleInputChange} placeholder="https://youtube.com/..." />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="contact.telegramUrl">Telegram URL</Label>
                            <Input id="contact.telegramUrl" name="contact.telegramUrl" value={content.contact?.telegramUrl || ''} onChange={handleInputChange} placeholder="https://t.me/..." />
                        </div>

                         <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Contact Settings
                        </Button>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="legal">
                <Card>
                    <CardHeader>
                        <CardTitle>Legal Content</CardTitle>
                        <CardDescription>Manage the content of your legal pages (Terms, Privacy, etc.). Use HTML for formatting.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                         <div className="space-y-2">
                            <Label htmlFor="legal.termsAndConditions">Terms & Conditions</Label>
                            <Textarea id="legal.termsAndConditions" name="legal.termsAndConditions" value={content.legal?.termsAndConditions || ''} onChange={handleInputChange} rows={10} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="legal.privacyPolicy">Privacy Policy</Label>
                            <Textarea id="legal.privacyPolicy" name="legal.privacyPolicy" value={content.legal?.privacyPolicy || ''} onChange={handleInputChange} rows={10} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="legal.refundPolicy">Legal Notice/Refund Policy</Label>
                            <Textarea id="legal.refundPolicy" name="legal.refundPolicy" value={content.legal?.refundPolicy || ''} onChange={handleInputChange} rows={10} />
                        </div>
                         <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Legal Content
                        </Button>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="footer">
                <Card>
                    <CardHeader>
                        <CardTitle>Footer Content & Structure</CardTitle>
                        <CardDescription>Manage the titles and branding text displayed in the site-wide footer. Links are managed in other tabs.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div className="space-y-2">
                            <Label htmlFor="footer.aboutTitle">About Title</Label>
                            <Input id="footer.aboutTitle" name="footer.aboutTitle" value={content.footer?.aboutTitle || ''} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="footer.aboutDescription">About Description</Label>
                            <Textarea id="footer.aboutDescription" name="footer.aboutDescription" value={content.footer?.aboutDescription || ''} onChange={handleInputChange} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="footer.legalTitle">Legal Title</Label>
                            <Input id="footer.legalTitle" name="footer.legalTitle" value={content.footer?.legalTitle || ''} onChange={handleInputChange} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="footer.copyrightText">Copyright Text</Label>
                            <Input id="footer.copyrightText" name="footer.copyrightText" value={content.footer?.copyrightText || ''} onChange={handleInputChange} />
                        </div>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Footer Settings
                        </Button>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    </div>
  );
}

    