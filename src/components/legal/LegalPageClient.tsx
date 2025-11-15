
'use client';

import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Smartphone, LogIn, LayoutDashboard, User, Shield, Youtube, Send } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeSwitcher } from '../ThemeSwitcher';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Skeleton } from '../ui/skeleton';
import type { SiteFooterConfig } from '@/types';

const legalContent = {
    termsAndConditions: `<h4>Diagnosis Charges:</h4>
<p>A small fee may apply if you choose not to proceed with the repair after diagnosis.</p>
<h4 class="mt-4">Data Safety:</h4>
<p>Please back up your data before giving the device. We are not responsible for any data loss.</p>
<h4 class="mt-4">Warranty:</h4>
<ul class="list-disc list-inside space-y-1 mt-2">
  <li>Hardware parts (like screen, battery) may come with limited warranty (15–90 days).</li>
  <li>Software services (like OS install, unlock) have no warranty unless mentioned.</li>
  <li>Physical or water damage after repair voids the warranty.</li>
</ul>
<h4 class="mt-4">Time & Delays:</h4>
<p>Repair time depends on the issue and parts availability. We'll try our best to deliver fast, but no fixed guarantee.</p>
<h4 class="mt-4">Payment:</h4>
<p>Full payment must be made when the repaired device is returned.</p>
<h4 class="mt-4">Unclaimed Devices:</h4>
<p>Devices not collected within 30 days may be sold, recycled, or disposed of.</p>
<h4 class="mt-4">Liability:</h4>
<p>We are not liable for:</p>
<ul class="list-disc list-inside space-y-1 mt-2">
  <li>Further internal issues after repair (especially in water-damaged phones)</li>
  <li>Data loss</li>
  <li>Cosmetic damage during opening old/damaged devices</li>
</ul>
<h4 class="mt-4">Jurisdiction:</h4>
<p>All disputes are subject to local court (e.g., Palakkad, Kerala) jurisdiction.</p>
<p class="mt-6">Thank you for choosing GalaxyUnlock. We value your trust and strive to provide honest, quality service.</p>
`,
    privacyPolicy: `<h4>Information Collection</h4>
<p>We collect only the essential personal details, such as: Name, Email address, Phone number. This information is used solely for: Customer support and service updates, Warranty and licensing purposes, Communication related to your service requests.</p>
<h4 class="mt-4">Usage Data</h4>
<p>We may collect anonymous usage data to: Improve service quality, Enhance user experience, Diagnose technical issues.</p>
<h4 class="mt-4">Data Sharing</h4>
<p>Your information is never sold or shared with third parties, except: When required by law, When necessary for technical support or repair tracking.</p>
<h4 class="mt-4">Security</h4>
<p>We use standard industry practices to secure your information. However, please note that no digital method of data storage or transmission is 100% secure.</p>
<h4 class="mt-4">Cookies</h4>
<p>Our website may use cookies to improve your experience. You can disable cookies at any time through your browser settings.</p>
<h4 class="mt-4">Changes to This Policy</h4>
<p>We may update this Privacy Policy without prior notice. Please check this page periodically for the latest version.</p>
<p class="mt-6">📧 For any privacy-related questions or concerns, feel free to contact us at 4Ucare@outlook.com</p>
`,
    refundPolicy: `<h4>Legal Framework (India):</h4>
<ul class="list-disc list-inside space-y-1 mt-2">
    <li><strong>Right to Repair (Consumer Rights Act, 2019):</strong> We adhere to principles ensuring your right to repair your devices.</li>
    <li><strong>Information Technology Act, 2000:</strong> All our digital service operations comply with this act.</li>
    <li><strong>Telegraph Act, 1885 & TRAI Guidelines:</strong> Relevant for telecommunication device services.</li>
</ul>
<p class="mt-4">IMEI changing or tampering without proper authority is strictly illegal in India. Only authorized agencies (police, OEM) or with valid proof are allowed to request or perform such changes.</p>
<h4 class="mt-4">📜 Legal Notice:</h4>
<ul class="list-disc list-inside space-y-1 mt-2">
    <li>We provide software and unlocking services only for legitimate purposes and with full customer consent under Indian laws.</li>
    <li>We do not support illegal IMEI tampering or unauthorized access.</li>
    <li>All services comply with the Right to Repair and IT Act 2000 regulations.</li>
</ul>
<p class="mt-4 font-bold text-destructive">⚠️ Misuse of tools for illegal activity is strictly prohibited.</p>
`,
  };


function Footer() {
    const [footerConfig, setFooterConfig] = React.useState<SiteFooterConfig | null>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
      const footerDocRef = doc(db, 'siteConfig', 'footer');
      const unsubscribe = onSnapshot(footerDocRef, (doc) => {
        if (doc.exists()) {
          setFooterConfig(doc.data() as SiteFooterConfig);
        } else {
          setFooterConfig(null);
        }
        setLoading(false);
      }, (error) => {
        console.error("Error fetching footer:", error);
        setLoading(false);
        setFooterConfig(null);
      });
  
      return () => unsubscribe();
    }, []);

    if (loading) {
      return (
        <footer id="footer-section" className="footer">
            <div className="container mx-auto px-6">
                <Skeleton className="h-[150px] w-full" />
            </div>
        </footer>
      )
    }

    const SocialIcon = ({ Icon, href }: { Icon: React.ElementType, href?: string }) => {
        if (!href) return null;
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                <Icon className="h-6 w-6" />
            </a>
        )
    };

    return (
        <footer id="footer-section" className="footer">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* About Section */}
                    <div className="md:col-span-2">
                        <h4 className="text-xl font-bold text-white mb-2">{footerConfig?.aboutTitle}</h4>
                        <p className="max-w-md text-sm text-gray-400">{footerConfig?.aboutDescription}</p>
                    </div>
                    {/* Contact Section */}
                    <div>
                        <h4 className="font-semibold text-white mb-4">{footerConfig?.contactTitle}</h4>
                        <div className="space-y-2 text-sm text-gray-400 whitespace-pre-line">
                           {footerConfig?.contactAddress}
                        </div>
                        <div className="flex space-x-4 mt-4">
                            <SocialIcon Icon={Youtube} href={footerConfig?.contactYoutubeUrl} />
                            <SocialIcon Icon={Send} href={footerConfig?.contactTelegramUrl} />
                            {/* WhatsApp can be a simple link */}
                            {footerConfig?.contactWhatsappUrl && 
                                <a href={footerConfig.contactWhatsappUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                                </a>
                            }
                        </div>
                    </div>
                    {/* Legal Section */}
                    <div>
                        <h4 className="font-semibold text-white mb-4">{footerConfig?.legalTitle}</h4>
                        <ul className="space-y-2 text-sm">
                            {footerConfig?.legalTermsUrl && <li><a href={footerConfig.legalTermsUrl} className="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>}
                            {footerConfig?.legalPrivacyUrl && <li><a href={footerConfig.legalPrivacyUrl} className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>}
                            {footerConfig?.legalRefundUrl && <li><a href={footerConfig.legalRefundUrl} className="text-gray-400 hover:text-white transition-colors">Legal Notice</a></li>}
                        </ul>
                    </div>
                </div>
                <div className="border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
                    <p>{footerConfig?.copyrightText}</p>
                </div>
            </div>
        </footer>
    );
}
  

export default function LegalPageClient() {
    const { user, loading } = useAuth();
    
    const getInitials = (name: string) => {
      return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

  return (
    <div className="bg-background text-foreground min-h-screen">
       <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container h-14 flex items-center">
          <Link href="/" className="flex items-center gap-2 font-bold font-headline text-lg">
            <Smartphone className="h-6 w-6 text-primary" />
            <span>GalaxyUnlock</span>
          </Link>
           <nav className="ml-auto hidden md:flex items-center gap-6 text-sm font-medium">
            <Link className="transition-colors hover:text-primary" href="/">Home</Link>
            <Link className="transition-colors hover:text-primary" href="/#about">About Us</Link>
            <Link className="transition-colors hover:text-primary" href="/#footer-section">Contact</Link>
          </nav>
           <div className="ml-4 flex items-center">
              {!loading && (
                user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" size="icon" className="rounded-full">
                        <Avatar>
                          <AvatarImage src={user?.photoURL || undefined} />
                          <AvatarFallback>{user?.displayName ? getInitials(user.displayName) : 'U'}</AvatarFallback>
                        </Avatar>
                        <span className="sr-only">Toggle user menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>My Account</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="cursor-pointer">
                        <Link href="/account"><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer">
                          <Link href={`/${user?.role}/profile`}><User className="mr-2 h-4 w-4" />Profile</Link>
                      </DropdownMenuItem>
                       {user?.role === 'admin' && (
                          <DropdownMenuItem asChild className="cursor-pointer">
                              <Link href="/admin"><Shield className="mr-2 h-4 w-4" />Admin Panel</Link>
                          </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <ThemeSwitcher />
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button asChild>
                     <Link href="/login"><LogIn className="mr-2 h-4 w-4" />Login</Link>
                  </Button>
                )
              )}
            </div>
        </div>
      </header>
      <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-headline font-bold tracking-tight sm:text-5xl">Legal Documents</h1>
                <p className="mt-4 text-lg text-muted-foreground">
                    Our policies on privacy, terms, and legal notices.
                </p>
            </div>
            <Card>
                <CardContent className="p-6">
                    <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                        <AccordionItem value="item-1" id="terms">
                            <AccordionTrigger className="text-xl font-semibold">Terms & Conditions</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                <div className="space-y-4" dangerouslySetInnerHTML={{ __html: legalContent.termsAndConditions }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-2" id="privacy">
                            <AccordionTrigger className="text-xl font-semibold">Privacy Policy</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                 <div className="space-y-4" dangerouslySetInnerHTML={{ __html: legalContent.privacyPolicy }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-3" id="legal">
                            <AccordionTrigger className="text-xl font-semibold">Legal Notice</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                <div className="space-y-4" dangerouslySetInnerHTML={{ __html: legalContent.refundPolicy }} />
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </CardContent>
            </Card>
          </div>
      </div>
       <Footer />
    </div>
  );
}
