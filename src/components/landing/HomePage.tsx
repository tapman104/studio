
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
import type { SiteConfig } from '@/types';

function Footer({ content }: { content: SiteConfig | null }) {
    if (!content) {
      return (
        <footer id="footer-section" className="footer">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Skeleton className="h-[150px] w-full" />
            </div>
        </footer>
      )
    }

    const { footer, contact } = content;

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
                    <div className="md:col-span-2">
                        <h4 className="text-xl font-bold text-white mb-2">{footer?.aboutTitle}</h4>
                        <p className="max-w-md text-sm text-gray-400">{footer?.aboutDescription}</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-4">{contact?.title}</h4>
                        <div className="space-y-2 text-sm text-gray-400 whitespace-pre-line">
                           {contact?.address}
                        </div>
                        <div className="flex space-x-4 mt-4">
                            <SocialIcon Icon={Youtube} href={contact?.youtubeUrl} />
                            <SocialIcon Icon={Send} href={contact?.telegramUrl} />
                            {contact?.whatsappUrl && 
                                <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                                </a>
                            }
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-4">{footer?.legalTitle}</h4>
                        <ul className="space-y-2 text-sm">
                           <li><a href="/legal#terms" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
                           <li><a href="/legal#privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
                           <li><a href="/legal#legal" className="text-gray-400 hover:text-white transition-colors">Legal Notice</a></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
                    <p>{footer?.copyrightText}</p>
                </div>
            </div>
        </footer>
    );
}

function HomePageContent() {
  const { user, loading: authLoading } = useAuth();
  const [content, setContent] = React.useState<SiteConfig | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const contentDocRef = doc(db, 'siteConfig', 'content');
    const unsubscribe = onSnapshot(contentDocRef, (doc) => {
      if (doc.exists()) {
        setContent(doc.data() as SiteConfig);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching site content:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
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
                    { !authLoading && (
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
              {loading ? <Skeleton className="h-16 w-3/4 mx-auto" /> : <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight animate-fade-in-down">{content?.hero?.title}</h1> }
              {loading ? <Skeleton className="h-8 w-1/2 mx-auto mt-4" /> : <p className="mt-4 text-lg md:text-xl text-muted-foreground animate-fade-in-up">{content?.hero?.subtitle}</p>}
              <div className="mt-8 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                {loading ? <Skeleton className="h-12 w-48 mx-auto" /> : 
                <Link href="/customer/new-order" className="inline-block bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-primary/90 transition-transform transform hover:scale-105">
                  {content?.hero?.buttonText}
                </Link>}
              </div>
            </div>
          </div>
        </section>
        
        <section id="features" className="w-full py-12 md:py-16 lg:py-20 bg-muted">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
               {loading ? <Skeleton className="h-12 w-1/2 mx-auto" /> : <h2 className="text-3xl md:text-4xl font-bold font-headline">{content?.services?.title}</h2>}
            </div>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="p-6 bg-card rounded-lg shadow-md space-y-2">
                    <Skeleton className="h-6 w-1/3 mx-auto" />
                    <Skeleton className="h-4 w-full" />
                     <Skeleton className="h-4 w-5/6 mx-auto" />
                  </div>
                ))
              ) : (
                content?.services?.features?.map((feature, index) => (
                  <div key={index} className="p-6 bg-card rounded-lg shadow-md animate-fade-in-up" style={{animationDelay: `${index * 0.2}s`}}>
                    <h3 className="text-xl font-bold font-headline mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section id="about" className="relative w-full py-12 md:py-16 lg:py-20 bg-background bg-cover bg-center">
          <div className="absolute inset-0 bg-black/70"></div>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-white relative">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">About 4u care</h2>
                    <p className="text-gray-300 mb-4">4u care is a trusted provider of software and hardware solutions, dedicated to delivering top-notch services to businesses and individuals in 4u mobile kanjikode palakkad and beyond.</p>
                    <p className="text-gray-300 mb-4">Our team of certified experts ensures seamless technical support, innovative software development, and reliable hardware maintenance. We are committed to 100% customer satisfaction and strive to exceed expectations with every project, big or small.</p>
                    <p className="text-gray-300">With years of experience and a passion for technology, we've built a reputation for quality service and exceptional results. Our customer-centric approach ensures that your needs are always our top priority.</p>
                </div>
            </div>
        </section>
      </main>
      
      <Footer content={content} />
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

    