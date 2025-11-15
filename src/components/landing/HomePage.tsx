'use client';

import React from 'react';
import { AuthProvider } from '@/hooks/use-auth';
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

function Footer() {
    const [footerHtml, setFooterHtml] = React.useState('');

    // In a real app, you might fetch this from a CMS or a remote config
    React.useEffect(() => {
        const staticFooterHtml = `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div class="lg:col-span-1">
                <h4 class="text-2xl font-serif font-bold text-white mb-4">
                  GalaxyUnlock
                </h4>
                <p class="max-w-md text-sm text-gray-400">Your one-stop solution for all software & hardware needs. We are committed to providing top-notch service and 100% customer satisfaction.</p>
              </div>
              <div>
                <h4 class="font-semibold text-white mb-4">Socials</h4>
                <ul class="space-y-2 text-sm">
                  <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Facebook</a></li>
                  <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Instagram</a></li>
                  <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Twitter</a></li>
                </ul>
              </div>
              <div>
                <h4 class="font-semibold text-white mb-4">Contact</h4>
                <ul class="space-y-2 text-sm">
                    <li>
                      <a
                        href="mailto:4ucare@outlook.com"
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        4ucare@outlook.com
                      </a>
                    </li>
                    <li>
                      <span class="text-gray-400">+91 89999 03240</span>
                    </li>
                    <li>
                      <span class="text-gray-400">4u mobile kanjikode palakkad</span>
                    </li>
                  </ul>
              </div>
              <div>
                <h4 class="font-semibold text-white mb-4">Legal</h4>
                  <ul class="space-y-2 text-sm">
                    <li><a href="/legal#terms" class="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
                    <li><a href="/legal#privacy" class="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
                    <li><a href="/legal#legal" class="text-gray-400 hover:text-white transition-colors">Legal Notice</a></li>
                  </ul>
              </div>
          </div>
          <div class="border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
              <p>
                &copy; 2024 GalaxyUnlock. All Rights Reserved.
              </p>
            </div>
        `;
        setFooterHtml(staticFooterHtml);
    }, []);

    return (
        <footer id="footer-section" className="footer">
            <div className="container mx-auto px-6" dangerouslySetInnerHTML={{ __html: footerHtml }} />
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
        <section id="hero" className="w-full py-16 md:py-20 lg:py-24 bg-background">
          <div className="container px-4 md:px-6">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight animate-fade-in-down">Welcome to GalaxyUnlock</h1>
              <p className="mt-4 text-lg md:text-xl text-muted-foreground animate-fade-in-up">Your one-stop solution for all software & hardware needs.</p>
              <div className="mt-8 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                <Link href="/customer/new-order" className="inline-block bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-primary/90 transition-transform transform hover:scale-105">
                  Book an Appointment
                </Link>
              </div>
            </div>
          </div>
        </section>
        
        <section id="features" className="w-full py-16 md:py-20 lg:py-24 bg-muted">
          <div className="container px-4 md:px-6">
            <div>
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
          </div>
        </section>

        <section id="about" className="relative w-full py-16 md:py-20 lg:py-24 bg-background bg-cover bg-center" style={{backgroundImage: "url('https://picsum.photos/seed/tech-team/1200/800')"}}>
          <div className="absolute inset-0 bg-black/70"></div>
            <div className="container relative px-4 md:px-6 text-center text-white">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold font-headline mb-4">About GalaxyUnlock</h2>
                    <p className="text-gray-300 mb-4">GalaxyUnlock is a trusted provider of software and hardware solutions, dedicated to delivering top-notch services to businesses and individuals in 4u mobile kanjikode palakkad and beyond.</p>
                    <p className="text-gray-300 mb-4">Our team of certified experts ensures seamless technical support, innovative software development, and reliable hardware maintenance. We are committed to 100% customer satisfaction and strive to exceed expectations with every project, big or small.</p>
                    <p className="text-gray-300">With years of experience and a passion for technology, we've built a reputation for quality service and exceptional results. Our customer-centric approach ensures that your needs are always our top priority.</p>
                </div>
            </div>
        </section>

        <section id="contact" className="w-full py-16 md:py-20 lg:py-24 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h2 className="text-3xl font-bold font-headline mb-4">Get In Touch</h2>
                <div className="space-y-4 text-muted-foreground">
                  <p><strong>Contact Details</strong></p>
                  <p>WhatsApp: +91 89999 03240</p>
                  <p>Email: 4ucare@outlook.com</p>
                  <p>Address: 4u mobile kanjikode palakkad</p>
                  <p>Follow Us: @aravindachu2355</p>
                  <p>Business Hours: Mon-Sat: 9:00 AM - 7:00 PM</p>
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold font-headline mb-4">Why Choose Us?</h3>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Certified technicians with 5+ years experience</li>
                  <li>Genuine parts with warranty</li>
                  <li>Quick turnaround time</li>
                  <li>Competitive pricing</li>
                  <li>100% satisfaction guarantee</li>
                </ul>
              </div>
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
