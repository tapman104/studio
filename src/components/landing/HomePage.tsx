
'use client';

import { AuthProvider } from '@/hooks/use-auth';
import { SiteConfig } from '@/lib/site-config';
import Link from 'next/link';
import { Smartphone, Home, Info, Phone, LogIn } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';

function HomePageContent({ config }: { config: SiteConfig }) {
  const { user, loading } = useAuth();
  
  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container h-14 flex items-center">
          <Link href="/" className="flex items-center gap-2 font-bold font-headline text-lg">
            <Smartphone className="h-6 w-6 text-primary" />
            <span>4U Care</span>
          </Link>
          <nav className="ml-auto hidden md:flex items-center gap-6 text-sm font-medium">
            <Link className="transition-colors hover:text-primary" href="#">Home</Link>
            <Link className="transition-colors hover:text-primary" href="#about">About Us</Link>
            <Link className="transition-colors hover:text-primary" href="#contact">Appointment</Link>
            <Link className="transition-colors hover:text-primary" href="#contact">Contact</Link>
          </nav>
          <div className="ml-4">
              {!loading && (
                user ? (
                  <Button asChild>
                    <Link href="/account">Go to Dashboard</Link>
                  </Button>
                ) : (
                  <Button asChild variant="secondary">
                     <Link href="/login"><LogIn className="mr-2 h-4 w-4" />Login</Link>
                  </Button>
                )
              )}
            </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section 
            id="hero"
            className="section container py-20 md:py-32"
            dangerouslySetInnerHTML={{ __html: config.homepage.heroHtml }}
        />
        
        {/* Features Section */}
        <section 
            id="features"
            className="section container py-20 md:py-24 bg-muted"
            dangerouslySetInnerHTML={{ __html: config.homepage.featuresHtml }}
        />

        {/* About Section */}
        <section 
            id="about"
            className="section container py-20 md:py-24"
            dangerouslySetInnerHTML={{ __html: config.homepage.aboutHtml }}
        />

        {/* Contact Section */}
        <section 
            id="contact"
            className="section container py-20 md:py-24 bg-muted"
            dangerouslySetInnerHTML={{ __html: config.homepage.contactHtml }}
        />
      </main>

      {/* Footer */}
      <footer 
        id="footer-section" 
        className="footer py-8"
        dangerouslySetInnerHTML={{ __html: config.footerHtml }}
      />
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
