
'use client';

import React from 'react';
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
import { ThemeSwitcher } from '../ThemeSwitcher';


function Footer({ html }: { html: string }) {
  // Use a client component for the footer to avoid hydration issues with onSnapshot
  const [footerHtml, setFooterHtml] = React.useState(html);
  
  // In a real app, you would use onSnapshot here to listen for real-time updates.
  // For this example, we'll just use the initial server-props.
  // useEffect(() => {
  //   const unsub = onSnapshot(doc(db, "siteConfig", "footer"), (doc) => {
  //     if (doc.exists()) {
  //       setFooterHtml(doc.data().html);
  //     }
  //   });
  //   return () => unsub();
  // }, []);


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

      <main>
        <section id="hero" className="w-full py-20 md:py-32 lg:py-40">
           <div
            className="container px-4 md:px-6"
            dangerouslySetInnerHTML={{ __html: config.homepage.heroHtml }}
          />
        </section>
        
        <section id="features" className="w-full py-20 md:py-32 lg:py-40 bg-muted">
          <div
            className="container px-4 md:px-6"
            dangerouslySetInnerHTML={{ __html: config.homepage.featuresHtml }}
            />
        </section>

        <section id="about" className="w-full py-20 md:py-32 lg:py-40">
          <div
            className="container px-4 md:px-6"
            dangerouslySetInnerHTML={{ __html: config.homepage.aboutHtml }}
          />
        </section>

        <section id="contact" className="w-full py-20 md:py-32 lg:py-40 bg-muted">
          <div
            className="container px-4 md:px-6"
            dangerouslySetInnerHTML={{ __html: config.homepage.contactHtml }}
          />
        </section>
      </main>
      
      <Footer html={config.footer.html} />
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
