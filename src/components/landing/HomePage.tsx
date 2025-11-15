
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


function Footer({ config }: { config: SiteConfig }) {
    return (
        <footer id="footer-section" className="footer">
            <div className="container mx-auto text-center">
                <p>{config.footer.copyright}</p>
                <p className="text-sm text-muted-foreground mt-2">{config.footer.description}</p>
                <div className="mt-4 flex justify-center items-center space-x-2">
                    {config.footer.links.map((link, index) => (
                        <React.Fragment key={link.href}>
                            <Link href={link.href} className="hover:text-primary text-sm">
                                {link.label}
                            </Link>
                            {index < config.footer.links.length - 1 && <span>&bull;</span>}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </footer>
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
            <span>GalaxyUnlock</span>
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
        <section 
            id="hero"
            className="section container"
            dangerouslySetInnerHTML={{ __html: config.homepage.heroHtml }}
        />
        
        <section 
            id="features"
            className="section container bg-muted"
            dangerouslySetInnerHTML={{ __html: config.homepage.featuresHtml }}
        />

        <section 
            id="about"
            className="section container"
            dangerouslySetInnerHTML={{ __html: config.homepage.aboutHtml }}
        />

        <section 
            id="contact"
            className="section container bg-muted"
            dangerouslySetInnerHTML={{ __html: config.homepage.contactHtml }}
        />
      </main>
      
      <Footer config={config} />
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
