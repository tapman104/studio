'use client';

import React, { useState, useEffect } from 'react';
import { onSnapshot, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { AuthProvider } from '@/hooks/use-auth';
import { SiteConfig } from '@/lib/site-config';
import Link from 'next/link';
import { Smartphone, LogIn, LayoutDashboard, User, Shield } from 'lucide-react';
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


function Footer() {
  const [footerHtml, setFooterHtml] = useState('');

  useEffect(() => {
    const footerDocRef = doc(db, 'siteConfig', 'footer');
    const unsubscribe = onSnapshot(footerDocRef, (doc) => {
      if (doc.exists()) {
        setFooterHtml(doc.data().html || '');
      } else {
        // Fallback content if the document doesn't exist
        setFooterHtml('<p>Footer content not found.</p>');
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <footer
      id="footer-section"
      className="footer"
      dangerouslySetInnerHTML={{ __html: footerHtml }}
    />
  );
}

function HomePageContent({ config }: { config: SiteConfig }) {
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
            <span>{config.general.siteTitle}</span>
          </Link>
          <nav className="ml-auto hidden md:flex items-center gap-6 text-sm font-medium">
            <Link className="transition-colors hover:text-primary" href="#hero">Home</Link>
            <Link className="transition-colors hover:text-primary" href="#features">About Us</Link>
            <Link className="transition-colors hover:text-primary" href="#contact">Contact</Link>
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

      <main>
        <section id="hero" className="section">
          <div
            className="container"
            dangerouslySetInnerHTML={{ __html: config.homepage.heroHtml }}
          />
        </section>
        
        <section id="features" className="section bg-muted">
          <div
            className="container"
            dangerouslySetInnerHTML={{ __html: config.homepage.featuresHtml }}
            />
        </section>

        <section id="about" className="section">
          <div
            className="container"
            dangerouslySetInnerHTML={{ __html: config.homepage.aboutHtml }}
          />
        </section>

        <section id="contact" className="section bg-muted">
          <div
            className="container"
            dangerouslySetInnerHTML={{ __html: config.homepage.contactHtml }}
          />
        </section>
      </main>
      
      <Footer />
    </div>
  );
}

export default function HomePage({ config }: { config: SiteConfig }) {
    return (
      <AuthProvider>
        <HomePageContent config={config} />
      </AuthProvider>
    );
  }
