
'use client';

import React from 'react';
import { AuthProvider } from '@/hooks/use-auth';
import Link from 'next/link';
import { Smartphone, LogIn, LayoutDashboard, User, Shield, Youtube, Send } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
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
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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

function HomePageContent() {
  const { user, loading } = useAuth();
  
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };
  
  return (
    <div className="bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="h-14 flex items-center">
                <Link href="/" className="flex items-center gap-2 font-bold font-headline text-lg">
                    <Smartphone className="h-6 w-6 text-primary" />
                    <span>4u care</span>
                </Link>
                <nav className="ml-auto hidden md:flex items-center gap-6 text-sm font-medium">
                    <Link className="transition-colors hover:text-primary" href="#hero">Home</Link>
                    <Link className="transition-colors hover:text-primary" href="#features">About Us</Link>
                    <Link className="transition-colors hover:text-primary" href="#footer-section">Contact</Link>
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
            </div>
      </header>

      <main>
        <section id="hero" className="w-full py-12 md:py-16 lg:py-20 bg-background">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight animate-fade-in-down">Welcome to 4u care</h1>
              <p className="mt-4 text-lg md:text-xl text-muted-foreground animate-fade-in-up">Your one-stop solution for all software &amp; hardware needs.</p>
              <div className="mt-8 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                <Link href="/customer/new-order" className="inline-block bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-primary/90 transition-transform transform hover:scale-105">
                  Book an Appointment
                </Link>
              </div>
            </div>
          </div>
        </section>
        
        <section id="features" className="w-full py-12 md:py-16 lg:py-20 bg-muted">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold font-headline">Our Core Services</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="p-6 bg-card rounded-lg shadow-md animate-slide-in-left">
                <h3 className="text-xl font-bold font-headline mb-2">Software Solutions</h3>
                <p className="text-muted-foreground">Crafting custom software and providing expert support to ensure your digital tools run flawlessly.</p>
              </div>
              <div className="p-6 bg-card rounded-lg shadow-md animate-fade-in-up">
                <h3 className="text-xl font-bold font-headline mb-2">Hardware Services</h3>
                <p className="text-muted-foreground">We offer trusted mobile hardware repairs for all brands and models. Get quick service with genuine parts and full customer satisfaction.</p>
              </div>
              <div className="p-6 bg-card rounded-lg shadow-md animate-slide-in-right">
                <h3 className="text-xl font-bold font-headline mb-2">24/7 Technical Support</h3>
                <p className="text-muted-foreground">Our round-the-clock remote service quickly resolves any software or hardware challenge to minimize your downtime.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="relative w-full py-12 md:py-16 lg:py-20 bg-background bg-cover bg-center">
          <div className="absolute inset-0 bg-black/70"></div>
            <div className="container relative px-4 md:px-6 text-center text-white">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">About 4u care</h2>
                    <p className="text-gray-300 mb-4">4u care is a trusted provider of software and hardware solutions, dedicated to delivering top-notch services to businesses and individuals in 4u mobile kanjikode palakkad and beyond.</p>
                    <p className="text-gray-300 mb-4">Our team of certified experts ensures seamless technical support, innovative software development, and reliable hardware maintenance. We are committed to 100% customer satisfaction and strive to exceed expectations with every project, big or small.</p>
                    <p className="text-gray-300">With years of experience and a passion for technology, we've built a reputation for quality service and exceptional results. Our customer-centric approach ensures that your needs are always our top priority.</p>
                </div>
            </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}

export default function HomePage() {
    return (
      <AuthProvider>
        <HomePageContent />
      </AuthProvider>
    );
  }

    