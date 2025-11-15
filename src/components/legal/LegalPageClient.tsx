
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
import type { SiteFooterConfig, LegalContentConfig } from '@/types';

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

type LegalPageClientProps = {
    initialContent: LegalContentConfig;
}
  

export default function LegalPageClient({ initialContent }: LegalPageClientProps) {
    const { user, loading: authLoading } = useAuth();
    const [legalContent, setLegalContent] = React.useState<LegalContentConfig>(initialContent);
    const [loading, setLoading] = React.useState(true);
    
    React.useEffect(() => {
        const legalDocRef = doc(db, 'siteConfig', 'legal');
        const unsubscribe = onSnapshot(legalDocRef, (doc) => {
          if (doc.exists()) {
            setLegalContent(doc.data() as LegalContentConfig);
          }
          setLoading(false);
        }, (error) => {
          console.error("Error fetching legal content:", error);
          setLoading(false);
        });
    
        return () => unsubscribe();
      }, []);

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
              {!authLoading && (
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
                    {loading ? (
                         <div className="space-y-4">
                            <Skeleton className="h-10 w-1/2" />
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-10 w-1/2" />
                            <Skeleton className="h-20 w-full" />
                         </div>
                    ) : (
                    <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                        <AccordionItem value="item-1" id="terms">
                            <AccordionTrigger className="text-xl font-semibold">Terms & Conditions</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                <div className="space-y-4" dangerouslySetInnerHTML={{ __html: legalContent.termsAndConditions || '' }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-2" id="privacy">
                            <AccordionTrigger className="text-xl font-semibold">Privacy Policy</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                 <div className="space-y-4" dangerouslySetInnerHTML={{ __html: legalContent.privacyPolicy || '' }} />
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-3" id="legal">
                            <AccordionTrigger className="text-xl font-semibold">Legal Notice</AccordionTrigger>
                            <AccordionContent className="prose max-w-none text-muted-foreground pt-4">
                                <div className="space-y-4" dangerouslySetInnerHTML={{ __html: legalContent.refundPolicy || '' }} />
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                    )}
                </CardContent>
            </Card>
          </div>
      </div>
       <Footer />
    </div>
  );
}
