
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { updateSiteFooterConfig, updateSiteLegalConfig } from '@/lib/firebase/firestore.client';
import type { SiteFooterConfig, LegalContentConfig } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

type SettingsClientProps = {
  initialFooterConfig: SiteFooterConfig;
  initialLegalConfig: LegalContentConfig;
}

export default function SettingsClient({ initialFooterConfig, initialLegalConfig }: SettingsClientProps) {
  const [footerConfig, setFooterConfig] = useState<SiteFooterConfig>(initialFooterConfig);
  const [legalConfig, setLegalConfig] = useState<LegalContentConfig>(initialLegalConfig);

  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('footer');
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (activeTab === 'footer') {
      setFooterConfig(prev => ({ ...prev, [name]: value }));
    } else if (activeTab === 'legal') {
        setLegalConfig(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (activeTab === 'footer') {
        await updateSiteFooterConfig(footerConfig);
      } else if (activeTab === 'legal') {
        await updateSiteLegalConfig(legalConfig);
      }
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

        <Tabs defaultValue="footer" onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="general" disabled>General</TabsTrigger>
                <TabsTrigger value="contact" disabled>Contact &amp; Social</TabsTrigger>
                <TabsTrigger value="legal">Legal Pages</TabsTrigger>
                <TabsTrigger value="footer">Footer</TabsTrigger>
            </TabsList>
            
            <TabsContent value="legal">
                <Card>
                    <CardHeader>
                        <CardTitle>Legal Content</CardTitle>
                        <CardDescription>
                        Manage the content of your legal pages (Terms, Privacy, etc.).
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                         <div className="space-y-2">
                            <Label htmlFor="termsAndConditions">Terms & Conditions</Label>
                            <Textarea id="termsAndConditions" name="termsAndConditions" value={legalConfig.termsAndConditions || ''} onChange={handleInputChange} rows={10} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="privacyPolicy">Privacy Policy</Label>
                            <Textarea id="privacyPolicy" name="privacyPolicy" value={legalConfig.privacyPolicy || ''} onChange={handleInputChange} rows={10} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="refundPolicy">Legal Notice/Refund Policy</Label>
                            <Textarea id="refundPolicy" name="refundPolicy" value={legalConfig.refundPolicy || ''} onChange={handleInputChange} rows={10} />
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
                        <CardTitle>Footer Content</CardTitle>
                        <CardDescription>
                        Manage the content displayed in the site-wide footer.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        {/* Section 1: About */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">About Section</h3>
                            <div className="space-y-2">
                                <Label htmlFor="aboutTitle">About Title</Label>
                                <Input id="aboutTitle" name="aboutTitle" value={footerConfig.aboutTitle || ''} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="aboutDescription">About Description</Label>
                                <Textarea id="aboutDescription" name="aboutDescription" value={footerConfig.aboutDescription || ''} onChange={handleInputChange} />
                            </div>
                        </div>

                        {/* Section 2: Contact */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Contact Section</h3>
                            <div className="space-y-2">
                                <Label htmlFor="contactTitle">Contact Title</Label>
                                <Input id="contactTitle" name="contactTitle" value={footerConfig.contactTitle || ''} onChange={handleInputChange} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="contactAddress">Contact Details (Address, Email, etc.)</Label>
                                <Textarea id="contactAddress" name="contactAddress" value={footerConfig.contactAddress || ''} onChange={handleInputChange} placeholder="4u mobile kanjikode palakkad&#10;Email: 4ucare@outlook.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contactWhatsappUrl">WhatsApp URL</Label>
                                <Input id="contactWhatsappUrl" name="contactWhatsappUrl" value={footerConfig.contactWhatsappUrl || ''} onChange={handleInputChange} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="contactYoutubeUrl">YouTube URL</Label>
                                <Input id="contactYoutubeUrl" name="contactYoutubeUrl" value={footerConfig.contactYoutubeUrl || ''} onChange={handleInputChange} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="contactTelegramUrl">Telegram URL</Label>
                                <Input id="contactTelegramUrl" name="contactTelegramUrl" value={footerConfig.contactTelegramUrl || ''} onChange={handleInputChange} />
                            </div>
                        </div>

                         {/* Section 3: Legal */}
                         <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Legal Section Links</h3>
                            <div className="space-y-2">
                                <Label htmlFor="legalTitle">Legal Title</Label>
                                <Input id="legalTitle" name="legalTitle" value={footerConfig.legalTitle || ''} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="legalPrivacyUrl">Privacy Policy URL</Label>
                                <Input id="legalPrivacyUrl" name="legalPrivacyUrl" value={footerConfig.legalPrivacyUrl || ''} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="legalTermsUrl">Terms of Service URL</Label>
                                <Input id="legalTermsUrl" name="legalTermsUrl" value={footerConfig.legalTermsUrl || ''} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="legalRefundUrl">Legal Notice URL</Label>
                                <Input id="legalRefundUrl" name="legalRefundUrl" value={footerConfig.legalRefundUrl || ''} onChange={handleInputChange} />
                            </div>
                        </div>

                        {/* Section 4: Branding */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Branding Section</h3>
                            <div className="space-y-2">
                                <Label htmlFor="copyrightText">Copyright Text</Label>
                                <Input id="copyrightText" name="copyrightText" value={footerConfig.copyrightText || ''} onChange={handleInputChange} />
                            </div>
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
